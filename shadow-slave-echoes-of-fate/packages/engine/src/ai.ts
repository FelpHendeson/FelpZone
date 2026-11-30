import { AI_INTERVAL_TICKS, COS, TILE, msToTicks } from './constants';
import { dist, len, normalize, q, type Vec } from './math';
import { rngFloat, rngWeighted } from './rng';
import { CREATURE, P, faceToward, setAction } from './combat';
import { emit, nextId } from './events';
import { isWarded } from './ward';
import { exitCenter, findPathLocal, lineOfSight, mapRoute, moveCircle, spawnPoint } from './world';
import type { Entity, GameState } from './types';

export const LIGHT_RADIUS = 104;
export const DISTRACTION_TICKS = msToTicks(40000);
const VISION = 170;
const NPC_SPEED = 80 / 60;
const NPC_FLEE_SPEED = 125 / 60;
const NPC_FOLLOW_SPEED = 105 / 60;

export function litBraziers(state: GameState, mapId: string): Vec[] {
  const out: Vec[] = [];
  for (const id of Object.keys(state.objects).sort()) {
    const o = state.objects[id]!;
    if (o.kind === 'brazier' && o.lit && o.mapId === mapId) out.push({ x: o.x * TILE + TILE / 2, y: o.y * TILE + TILE / 2 });
  }
  return out;
}

export function inLight(state: GameState, mapId: string, p: Vec, extra = 0): boolean {
  return litBraziers(state, mapId).some((b) => dist(b, p) <= LIGHT_RADIUS + extra);
}

// ---------------------------------------------------------------- navegação compartilhada

/** Move entidade em direção ao objetivo (multi-mapa). Retorna true se chegou. */
export function navigate(state: GameState, e: Entity, goal: { mapId: string; x: number; y: number }, speed: number, avoid?: (p: Vec) => boolean): boolean {
  const ai = e.ai!;
  ai.navMap = goal.mapId;
  let target: { mapId: string; x: number; y: number } = goal;
  if (goal.mapId !== e.mapId) {
    const route = mapRoute(state, e.mapId, goal.mapId);
    if (!route || route.length === 0) return false;
    const c = exitCenter(e.mapId, route[0]!.exitId);
    target = { mapId: e.mapId, x: c.x, y: c.y };
  }
  if (dist(e.pos, target) < 6 && goal.mapId === e.mapId) return true;
  const key = `${e.mapId}:${Math.floor(target.x / TILE)},${Math.floor(target.y / TILE)}`;
  if (!ai.path || ai.pathGoalKey !== key || (state.tick + hashId(e.id)) % 120 === 0) {
    const local = findPathLocal(state, e.mapId, e.pos, target, e.radius, isWarded(e));
    ai.path = local ? local.map((p) => ({ mapId: e.mapId, x: p.x, y: p.y })) : [];
    ai.pathGoalKey = key;
  }
  const next = ai.path[0];
  if (!next) {
    // sem caminho: aproximação direta (colisão impede atravessar)
    stepToward(state, e, target, speed, avoid);
    return false;
  }
  if (dist(e.pos, next) < Math.max(4, speed * 1.5)) ai.path.shift();
  stepToward(state, e, next, speed, avoid);
  return false;
}

function stepToward(state: GameState, e: Entity, p: Vec, speed: number, avoid?: (p: Vec) => boolean): void {
  const d = normalize(p.x - e.pos.x, p.y - e.pos.y);
  const dd = Math.min(speed, len(p.x - e.pos.x, p.y - e.pos.y));
  const cand = { x: e.pos.x + d.x * dd, y: e.pos.y + d.y * dd };
  if (avoid && avoid(cand) && !avoid(e.pos)) { e.vel = { x: 0, y: 0 }; return; }
  e.pos = moveCircle(state, e.mapId, e.pos, e.radius, d.x * dd, d.y * dd, isWarded(e));
  e.vel = { x: d.x * dd, y: d.y * dd };
  if (d.x !== 0 || d.y !== 0) e.facing = { x: q(d.x), y: q(d.y) };
  if (e.action === 'idle') e.action = 'move';
}

function hashId(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 997;
  return h;
}

// ---------------------------------------------------------------- Rastejante de Sal

function perceives(state: GameState, c: Entity, t: Entity): boolean {
  if (t.mapId !== c.mapId || t.action === 'dead') return false;
  const d = dist(c.pos, t.pos);
  // audição: ruído emitido pelo alvo (vibração)
  if (t.noise > 0 && d <= t.noise) return true;
  // visão: cone 90° + linha de visão
  if (d <= VISION) {
    const dir = normalize(t.pos.x - c.pos.x, t.pos.y - c.pos.y);
    if (dir.x * c.facing.x + dir.y * c.facing.y >= COS.deg45 && lineOfSight(state, c.mapId, c.pos, t.pos)) return true;
  }
  return d <= c.radius + t.radius + 10;
}

export function creatureThink(state: GameState, c: Entity): void {
  if (!c.ai) return; // alvo sem IA (ex.: boneco de treino)
  const ai = c.ai;
  if (c.action === 'dead' || ai.mode === 'escaped') return;
  if (ai.mode === 'telegraph' || ai.mode === 'lunge' || ai.mode === 'recover') return; // comprometido
  if (c.action === 'stagger') return;

  // afastamento por luz quando ferido (rota "afastar")
  if (!ai.repelled && c.hp <= c.hpMax * 0.35 && inLight(state, c.mapId, c.pos, 40)) {
    ai.repelled = true;
    ai.mode = 'flee';
    emit(state, 'creatureRepelled', c.id, { map: c.mapId }, true);
    return;
  }
  if (ai.mode === 'flee') return;

  if (ai.mode === 'distracted' && ai.timer > 0) return;

  const territory = state.flags['creature_roams'] === true ? null : 'cisterna';
  const candidates = Object.keys(state.entities).sort()
    .map((id) => state.entities[id]!)
    .filter((t) => t.kind !== 'creature' && perceives(state, c, t) && !inLight(state, t.mapId, t.pos));
  if (candidates.length > 0) {
    candidates.sort((a, b) => dist(c.pos, a.pos) - dist(c.pos, b.pos) || (a.id < b.id ? -1 : 1));
    const t = candidates[0]!;
    ai.mode = 'hunt';
    ai.targetId = t.id;
    ai.lastHeard = { mapId: t.mapId, x: t.pos.x, y: t.pos.y, tick: state.tick };
    return;
  }
  if (ai.mode === 'hunt' && ai.lastHeard) { ai.mode = 'investigate'; ai.targetId = undefined; return; }
  if (ai.mode === 'investigate' && ai.lastHeard && state.tick - ai.lastHeard.tick < 600) return;

  // vagar
  if (ai.mode !== 'wander' || ai.timer <= 0 || !ai.goal) {
    ai.mode = 'wander';
    ai.timer = 180 + Math.floor(rngFloat(state.rngState) * 240);
    if (territory) {
      const lair = spawnPoint('cisterna', 'lair');
      ai.goal = { mapId: 'cisterna', x: q(lair.x + (rngFloat(state.rngState) - 0.5) * 220), y: q(lair.y + (rngFloat(state.rngState) - 0.5) * 160) };
    } else {
      const opts = ['alojamento', 'corredor', 'cisterna', 'portao'];
      const m = opts[rngWeighted(state.rngState, [3, 3, 1, 2])]!;
      const sp = spawnPoint(m, m === 'cisterna' ? 'lair' : m === 'corredor' ? 'neral' : m === 'alojamento' ? 'start' : 'fromCorredor');
      ai.goal = { mapId: m, x: sp.x, y: sp.y };
    }
  }
}

export function creatureAct(state: GameState, c: Entity): void {
  if (!c.ai) return;
  const ai = c.ai;
  if (c.action === 'dead' || ai.mode === 'escaped') return;
  if (ai.timer > 0) ai.timer--;
  c.noise = 0;
  const avoidLight = (p: Vec) => inLight(state, c.mapId, p);

  if (ai.mode === 'telegraph') {
    if (c.action === 'stagger') { ai.mode = 'recover'; ai.timer = CREATURE.recovery; return; }
    const t = ai.targetId ? state.entities[ai.targetId] : undefined;
    if (t && t.mapId === c.mapId && c.actionTicks > CREATURE.windup / 3) faceToward(c, t.pos);
    if (c.action === 'active') ai.mode = 'lunge';
    return;
  }
  if (ai.mode === 'lunge') {
    if (c.action === 'active') {
      c.pos = moveCircle(state, c.mapId, c.pos, c.radius, c.facing.x * CREATURE.dashPerTick, c.facing.y * CREATURE.dashPerTick, true);
      c.noise = 160;
    } else { ai.mode = 'recover'; ai.timer = 0; }
    return;
  }
  if (ai.mode === 'recover') {
    if (c.action === 'idle' || c.action === 'move') ai.mode = 'hunt';
    return;
  }
  if (c.action === 'stagger') return;

  if (ai.mode === 'flee') {
    const canal = { mapId: 'cisterna', x: 23 * TILE + 16, y: 16 * TILE + 8 };
    if (navigate(state, c, canal, CREATURE.speed * 1.5) || (c.mapId === 'cisterna' && dist(c.pos, canal) < 40)) {
      ai.mode = 'escaped';
      c.mapId = '__fora';
      emit(state, 'creatureEscaped', c.id, undefined, true);
    }
    return;
  }
  if (ai.mode === 'distracted') {
    if (ai.timer <= 0) { ai.mode = 'wander'; ai.timer = 0; return; }
    const bell = { mapId: 'torre', x: 8 * TILE + 16, y: 9 * TILE + 16 };
    navigate(state, c, bell, CREATURE.speed * 1.2);
    return;
  }
  if (ai.mode === 'hunt' && ai.targetId) {
    const t = state.entities[ai.targetId];
    if (!t || t.action === 'dead') { ai.mode = 'wander'; ai.targetId = undefined; return; }
    if (t.mapId !== c.mapId) {
      navigate(state, c, { mapId: t.mapId, x: t.pos.x, y: t.pos.y }, CREATURE.speed, avoidLight);
      return;
    }
    const d = dist(c.pos, t.pos);
    if (d <= CREATURE.reach + t.radius - 6 && lineOfSight(state, c.mapId, c.pos, t.pos) && !inLight(state, c.mapId, t.pos)) {
      faceToward(c, t.pos);
      setAction(c, 'windup', CREATURE.windup);
      c.attack = { id: nextId(state, 'atk'), kind: 'creature', hit: [] };
      ai.mode = 'telegraph';
      emit(state, 'telegraph', c.id, { target: t.id });
      return;
    }
    navigate(state, c, { mapId: t.mapId, x: t.pos.x, y: t.pos.y }, CREATURE.speed, avoidLight);
    return;
  }
  if (ai.mode === 'investigate' && ai.lastHeard) {
    if (navigate(state, c, ai.lastHeard, CREATURE.speed * 0.9, avoidLight)) ai.mode = 'wander';
    return;
  }
  if (ai.goal) {
    if (navigate(state, c, ai.goal, CREATURE.speed * 0.6, avoidLight)) ai.timer = Math.min(ai.timer, 30);
  }
}

/** Distração do sino: criatura vai à torre por 40 s (não lê input; reage ao som). */
export function ringBell(state: GameState): void {
  for (const id of Object.keys(state.entities).sort()) {
    const c = state.entities[id]!;
    if (c.kind !== 'creature' || c.action === 'dead' || c.ai?.mode === 'escaped' || c.ai?.mode === 'flee') continue;
    if (c.ai!.mode === 'telegraph' || c.ai!.mode === 'lunge') continue;
    c.ai!.mode = 'distracted';
    c.ai!.timer = DISTRACTION_TICKS;
    c.ai!.targetId = undefined;
  }
}

/** Ruído global (portão rangendo): criatura investiga a origem. */
export function globalNoise(state: GameState, at: { mapId: string; x: number; y: number }): void {
  for (const id of Object.keys(state.entities).sort()) {
    const c = state.entities[id]!;
    if (c.kind !== 'creature' || c.action === 'dead' || !c.ai) continue;
    if (c.ai.mode === 'distracted' || c.ai.mode === 'escaped' || c.ai.mode === 'flee') continue;
    if (c.ai.mode === 'hunt' || c.ai.mode === 'telegraph' || c.ai.mode === 'lunge') continue;
    c.ai.mode = 'investigate';
    c.ai.lastHeard = { ...at, tick: state.tick };
  }
}

// ---------------------------------------------------------------- NPCs (utilidade)

interface Option { intent: string; utility: number; goal?: { mapId: string; x: number; y: number }; fight?: boolean }

function threatNear(state: GameState, n: Entity, radius: number): Entity | undefined {
  for (const id of Object.keys(state.entities).sort()) {
    const c = state.entities[id]!;
    if (c.kind !== 'creature' || c.action === 'dead' || c.mapId !== n.mapId || c.ai?.mode === 'escaped') continue;
    if (dist(c.pos, n.pos) <= radius && (lineOfSight(state, n.mapId, n.pos, c.pos) || dist(c.pos, n.pos) < 70)) return c;
  }
  return undefined;
}

const at = (mapId: string, spawn: string) => { const p = spawnPoint(mapId, spawn); return { mapId, x: p.x, y: p.y }; };
const tileGoal = (mapId: string, tx: number, ty: number) => ({ mapId, x: tx * TILE + 16, y: ty * TILE + 16 });

/** NPC-02: utilidade = benefício − risco − custo + urgência + compromisso. */
function npcOptions(state: GameState, n: Entity): Option[] {
  const f = state.flags;
  const minute = Math.floor(Number(f['scenarioTicks'] ?? 0) / 1800);
  const threat = threatNear(state, n, 150);
  const hurt = n.hp < n.hpMax * 0.45;
  const opts: Option[] = [];
  const home: Record<string, { mapId: string; x: number; y: number }> = {
    iara: at('alojamento', 'iara'),
    neral: at('corredor', 'neral'),
    tovin: at('alojamento', 'tovin'),
    sela: at('cisterna', 'sela'),
    dalva: tileGoal('clinica', 15, 7),
    oren: tileGoal('clinica', 15, 2),
    ilse: at('torres', 'ilse'),
    brann: at('farol', 'brann'),
  };
  opts.push({ intent: 'rotina', utility: 1, goal: home[n.id] });

  // F5: no Reino dos Sonhos não há alojamento — quem foge volta ao próprio refúgio (abrigo elevado, muralha do Farol)
  const dreamer = state.phase === 'dream';
  if (threat && !(n.id === 'neral' && f['resistance'])) opts.push({ intent: 'fugir', utility: 9 - (hurt ? 0 : 1), goal: dreamer ? home[n.id] : at('alojamento', 'iara') });
  if (hurt && state.phase === 'nightmare') opts.push({ intent: 'buscar_cuidado', utility: 4, goal: tileGoal('alojamento', 12, 6) });

  switch (n.id) {
    case 'iara':
      if (minute >= 12 && !f['evacuating']) opts.push({ intent: 'discutir_com_neral', utility: 3 + (minute - 12) * 0.1, goal: tileGoal('corredor', 14, 4) });
      if (f['evacuating']) opts.push({ intent: 'evacuar', utility: 7, goal: tileGoal('cisterna', 22, 15) });
      else if (f['iara_convinced']) opts.push({ intent: 'aguardar_grade', utility: 5, goal: tileGoal('cisterna', 14, 2) });
      break;
    case 'neral': {
      if (f['neral_yielded']) { opts.push({ intent: 'recolher', utility: 6, goal: tileGoal('alojamento', 18, 7) }); break; }
      if (f['resistance']) {
        const c = state.entities['creature'];
        if (c && c.action !== 'dead' && c.ai?.mode !== 'escaped') opts.push({ intent: 'cacar_criatura', utility: 8, goal: { mapId: c.mapId === '__fora' ? 'cisterna' : c.mapId, x: c.pos.x, y: c.pos.y }, fight: true });
      }
      if (minute >= 6) {
        const loop = [tileGoal('corredor', 16, 4), tileGoal('portao', 6, 6), tileGoal('corredor', 5, 2), tileGoal('torre', 8, 11)];
        const leg = Math.floor(state.tick / 1500) % loop.length;
        opts.push({ intent: 'patrulhar', utility: 2.5, goal: loop[leg] });
      }
      if (f['gate_opening']) opts.push({ intent: 'defender_portao', utility: 6, goal: tileGoal('portao', 11, 3) });
      break;
    }
    case 'tovin':
      if (minute >= 18 && !f['tovin_confessed']) opts.push({ intent: 'esconder_na_torre', utility: 3, goal: tileGoal('torre', 4, 6) });
      if (f['evacuating']) opts.push({ intent: 'evacuar', utility: 6.5, goal: tileGoal('cisterna', 21, 15) });
      break;
    case 'dalva':
      // F4.5: no Adormecido (e no Desperto, F5) a enfermeira faz rondas entre os leitos (há passos recentes para ler)
      if (state.phase === 'awakened' || state.phase === 'desperto') {
        const round = [tileGoal('clinica', 5, 8), tileGoal('clinica', 16, 8), tileGoal('clinica', 16, 11), tileGoal('clinica', 5, 11)];
        opts.push({ intent: 'ronda', utility: 2, goal: round[Math.floor(state.tick / 600) % round.length] });
      }
      break;
    case 'oren':
      // F5: no Desperto, Oren atravessa a porta da sala norte a cada 12 s (treino de Ouvir a Linha; passos para ler)
      if (state.phase === 'desperto') {
        const drill = [tileGoal('clinica', 15, 2), tileGoal('clinica', 13, 7)];
        opts.push({ intent: 'treino', utility: 2, goal: drill[Math.floor(state.tick / 720) % drill.length] });
      }
      break;
    case 'ilse': {
      // F5: Adormecida ferida no abrigo. Só anda com a perna enfaixada; segue o jogador se ele pedir;
      // sozinha, só tenta o Farol quando a ponte tiver passagem. Pode morrer no caminho (sem proteção de roteiro).
      const p = state.entities['player'];
      if (!f['ilse_treated']) { opts.push({ intent: 'esconder', utility: 5, goal: home['ilse'] }); break; }
      if (n.ai?.follow && p && p.action !== 'dead' && state.phase === 'dream') {
        opts.push({ intent: 'acompanhar', utility: 6, goal: { mapId: p.mapId, x: p.pos.x - p.facing.x * 34, y: p.pos.y - p.facing.y * 34 } });
      } else if (f['bridge_fixed'] || f['farol_open']) {
        opts.push({ intent: 'ir_ao_farol', utility: 4, goal: f['farol_open'] ? tileGoal('farol', 16, 7) : tileGoal('farol', 16, 12) });
      }
      break;
    }
    case 'sela':
      if (f['sela_follow'] || minute >= 18) opts.push({ intent: 'abrigar_se', utility: 4, goal: tileGoal('alojamento', 4, 8) });
      if (f['evacuating']) opts.push({ intent: 'evacuar', utility: 6.8, goal: tileGoal('cisterna', 22, 16) });
      break;
    default:
      break;
  }
  return opts;
}

export function npcThink(state: GameState, n: Entity): void {
  if (n.action === 'dead' || !n.ai || n.ai.mode === 'escaped') return;
  const opts = npcOptions(state, n);
  let best = -Infinity;
  const top: Option[] = [];
  for (const o of opts) {
    if (o.utility > best + 1e-9) { best = o.utility; top.length = 0; top.push(o); }
    else if (Math.abs(o.utility - best) <= 1e-9) top.push(o);
  }
  const pick = top.length > 1 ? top[rngWeighted(state.rngState, top.map(() => 1))]! : top[0]!;
  if (n.ai.intent !== pick.intent) emit(state, 'npcIntent', n.id, { intent: pick.intent });
  n.ai.intent = pick.intent;
  n.ai.goal = pick.goal;
  n.ai.mode = pick.fight ? 'fight' : pick.intent === 'fugir' ? 'flee' : pick.intent === 'evacuar' ? 'evacuate' : 'goto';
}

export function npcAct(state: GameState, n: Entity): void {
  if (n.action === 'dead' || !n.ai || n.ai.mode === 'escaped') return;
  n.noise = 0;
  if (n.action === 'stagger' || n.action === 'windup' || n.action === 'active' || n.action === 'recovery') return;
  const goal = n.ai.goal;
  if (!goal) return;
  if (n.ai.mode === 'fight') {
    const c = state.entities['creature'];
    if (c && c.mapId === n.mapId && c.action !== 'dead' && dist(c.pos, n.pos) <= P.light.range + c.radius - 4) {
      faceToward(n, c.pos);
      if (n.stamina >= P.light.cost && n.ai.timer <= 0) {
        n.stamina -= P.light.cost;
        setAction(n, 'windup', P.light.windup);
        n.attack = { id: nextId(state, 'atk'), kind: 'light', hit: [] };
        n.ai.timer = 70;
      }
      if (n.ai.timer > 0) n.ai.timer--;
      return;
    }
    if (n.ai.timer > 0) n.ai.timer--;
  }
  // F5: quem acompanha o jogador anda no passo dele (perna enfaixada: um pouco mais lento que 110)
  const speed = n.ai.mode === 'flee' ? NPC_FLEE_SPEED : n.ai.intent === 'acompanhar' ? NPC_FOLLOW_SPEED : NPC_SPEED;
  const arrived = navigate(state, n, goal, speed);
  n.noise = arrived ? 0 : 60;
  if (arrived) {
    n.vel = { x: 0, y: 0 };
    if (n.action === 'move') n.action = 'idle';
    // evacuação: com a grade aberta, o NPC deixa a vigília pelo canal (sai da simulação local)
    if (n.ai.mode === 'evacuate' && state.objects['grade']?.open && n.mapId === 'cisterna') {
      n.ai.mode = 'escaped';
      n.mapId = '__canal';
      emit(state, 'npcEvacuated', n.id, undefined, true);
    }
  }
}

export function shouldThink(state: GameState, id: string): boolean {
  return (state.tick + hashId(id)) % AI_INTERVAL_TICKS === 0;
}
