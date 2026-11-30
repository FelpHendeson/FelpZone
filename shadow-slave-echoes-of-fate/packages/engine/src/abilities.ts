import { ABILITY_NAMES, catalog, mapById } from '@eof/content';
import { TILE } from './constants';
import { emit } from './events';
import { setAction } from './combat';
import { seesBody } from './world';
import type { AbilityState, Entity, GameState, PlayerView } from './types';

/**
 * Habilidades de Adormecido (Rank 1 do Aspecto). F4.5 substitui a identidade da F4.3 (ver docs/05-aspectos.md):
 *  - salt_line      Linha de Sal (Sentinela de Sal)   → barreira temporária numa passagem estreita contra criaturas hostis.
 *  - fresh_tracks   Pegadas Frescas (Batedor de Rastros) → mostra no chão rastros recentes (2–25 s) de pessoas e criaturas.
 *  - swallow_sound  Engolir o Som (Ladrão de Ruído)   → por alguns segundos, andar e esperar não produzem som.
 * Nenhuma é projétil ou cone de dano. Adormecido não controla essência: custo > 0 é recusado antes do cast.
 *
 * Ordem de validação, sempre ANTES de iniciar o cast: Rank da alma → Aspecto → ator livre → recarga → custo → alvo.
 * Recusa = evento `actionRejected` com motivo; não consome tempo, recarga nem efeito.
 */
export const ABILITY_RULES = {
  castTicks: 30,
  salt_line: { reachPx: 3 * TILE, durationTicks: 45 * 60, cooldownTicks: 3 * 60 },
  fresh_tracks: { radiusPx: 7 * TILE, minAgeTicks: 2 * 60, maxAgeTicks: 25 * 60, showTicks: 10 * 60, cooldownTicks: 8 * 60, sampleTicks: 30 },
  swallow_sound: { durationTicks: 6 * 60, cooldownTicks: 15 * 60 },
  // F5 — segundas habilidades (Desperto; custo em essência vem do catálogo)
  hear_the_line: { cooldownTicks: 2 * 60, repeatTicks: 3 * 60 },
  old_tracks: { radiusPx: 9 * TILE, minAgeTicks: 25 * 60, maxAgeTicks: 600 * 60, showTicks: 12 * 60, cooldownTicks: 6 * 60, sampleTicks: 120 },
  steal_voice: { reachPx: 5 * TILE, durationTicks: 6 * 60, cooldownTicks: 12 * 60, flawThreshold: 3 },
} as const;

/** Efeitos da F4.3 (saves antigos guardam só o Aspecto; o catálogo define o efeito atual). */
export const LEGACY_EFFECTS: Record<string, string> = { mark_passage: 'salt_line', memorize_route: 'fresh_tracks', sense_absence: 'swallow_sound' };

export type AbilityRejection = 'rank' | 'sem_aspecto' | 'recarga' | 'essencia_bloqueada' | 'sem_passagem' | 'sem_rastro' | 'essencia' | 'sem_linha' | 'sem_alvo';

export interface Passage { id: string; mapId: string; x: number; y: number; w: number; h: number; name: string }

/** Passagens de um mapa: declaradas no conteúdo (portas internas) + saídas físicas. Coordenadas em tiles. */
export function passagesOf(mapId: string): Passage[] {
  const m = mapById[mapId];
  if (!m) return [];
  const out: Passage[] = (m.passages ?? []).map((p) => ({ ...p, mapId }));
  for (const e of m.exits) out.push({ id: e.id, mapId, x: e.x, y: e.y, w: e.w, h: e.h, name: `Saída para ${mapById[e.to]?.name ?? e.to}` });
  return out;
}

function rectDist(px: number, py: number, r: { x: number; y: number; w: number; h: number }): number {
  const x0 = r.x * TILE; const y0 = r.y * TILE; const x1 = x0 + r.w * TILE; const y1 = y0 + r.h * TILE;
  const dx = px < x0 ? x0 - px : px > x1 ? px - x1 : 0;
  const dy = py < y0 ? y0 - py : py > y1 ? py - y1 : 0;
  return Math.sqrt(dx * dx + dy * dy);
}

export function nearestPassage(p: Entity): Passage | undefined {
  let best: Passage | undefined;
  let bestD = Infinity;
  for (const ps of passagesOf(p.mapId)) {
    const d = rectDist(p.pos.x, p.pos.y, ps);
    if (d < bestD || (d === bestD && best && ps.id < best.id)) { best = ps; bestD = d; }
  }
  return best && bestD <= ABILITY_RULES.salt_line.reachPx ? best : undefined;
}

function abilities(state: GameState): AbilityState {
  // saves anteriores à F4.3 não têm o campo: criado sob demanda, sem migração de schema
  state.abilities ??= { cooldownUntil: 0 };
  return state.abilities;
}

/** Efeito atual da habilidade Rank 1 do Aspecto concedido (IDs da F4.3 mapeados para os atuais). */
export function rankOneAbility(state: GameState): { effect: string; cost: number } | undefined {
  const ev = state.evaluation;
  if (!ev) return undefined;
  const ab = catalog.aspects.find((a) => a.id === ev.aspectId)?.abilities.find((a) => a.rank === 1);
  if (!ab) return undefined;
  return { effect: LEGACY_EFFECTS[ab.effect] ?? ab.effect, cost: ab.cost };
}

function reject(state: GameState, p: Entity, reason: AbilityRejection, button: 'skill1' | 'skill2' = 'skill1'): void {
  emit(state, 'actionRejected', p.id, { reason, button });
}

/** F5: habilidade de Rank 2 do Aspecto (só utilizável a partir do Desperto). */
export function rankTwoAbility(state: GameState): { effect: string; cost: number } | undefined {
  const ev = state.evaluation;
  if (!ev) return undefined;
  const ab = catalog.aspects.find((a) => a.id === ev.aspectId)?.abilities.find((a) => a.rank === 2);
  return ab ? { effect: ab.effect, cost: ab.cost } : undefined;
}

/**
 * F5 — segunda habilidade (Desperto). Mesma ordem de validação antes do cast: Rank da alma (≥ Desperto) → Aspecto →
 * ator livre → recarga → essência → alvo. Recusa não consome essência, recarga nem tempo. Custo cobrado no início válido.
 */
export function castSkill2(state: GameState, p: Entity): boolean {
  if (Number(state.flags['soulRank'] ?? 0) < 2) { reject(state, p, 'rank', 'skill2'); return false; }
  const ab = rankTwoAbility(state);
  if (!ab) { reject(state, p, 'sem_aspecto', 'skill2'); return false; }
  if (p.action !== 'idle' && p.action !== 'move') return false;
  const st = abilities(state);
  if (state.tick < (st.cooldown2Until ?? 0)) { reject(state, p, 'recarga', 'skill2'); return false; }
  const es = state.essence;
  if (!es || es.value < ab.cost) { reject(state, p, 'essencia', 'skill2'); return false; }
  const name = ABILITY_NAMES[ab.effect]?.name ?? ab.effect;
  let data: Record<string, string | number | boolean | null> = {};
  let cooldown = 0;
  if (ab.effect === 'hear_the_line') {
    const mk = st.mark;
    if (!mk || (mk.until !== undefined && state.tick >= mk.until)) { reject(state, p, 'sem_linha', 'skill2'); return false; }
    st.listenUntil = mk.until ?? state.tick + ABILITY_RULES.salt_line.durationTicks;
    st.heard = {};
    cooldown = ABILITY_RULES.hear_the_line.cooldownTicks;
    data = { target: mk.name };
  } else if (ab.effect === 'old_tracks') {
    const R = ABILITY_RULES.old_tracks;
    const points = readTrail(state, p, st.oldTrail, R.minAgeTicks, R.maxAgeTicks, R.radiusPx);
    if (points.length === 0) { reject(state, p, 'sem_rastro', 'skill2'); return false; }
    st.tracks = { mapId: p.mapId, until: state.tick + R.showTicks, points };
    cooldown = R.cooldownTicks;
    data = { trails: new Set(points.map((x) => x.trail)).size };
  } else if (ab.effect === 'steal_voice') {
    const t = voiceTarget(state, p);
    if (!t) { reject(state, p, 'sem_alvo', 'skill2'); return false; }
    t.mutedUntil = state.tick + ABILITY_RULES.steal_voice.durationTicks;
    t.noise = 0;
    cooldown = ABILITY_RULES.steal_voice.cooldownTicks;
    data = { target: t.kind === 'creature' ? 'criatura' : 'pessoa' };
  } else { reject(state, p, 'sem_aspecto', 'skill2'); return false; }
  es.value -= ab.cost;
  setAction(p, 'cast', ABILITY_RULES.castTicks);
  st.cooldown2Until = state.tick + cooldown;
  emit(state, 'abilityUsed', p.id, { rank: 2, effect: ab.effect, name, cost: ab.cost, x: p.pos.x, y: p.pos.y, ...data }, true);
  if (ab.effect === 'steal_voice') voiceFlaw(state, p, st);
  return true;
}

/** Alvo de Roubar a Voz: pessoa ou criatura viva (não o boneco), à frente, visível e a até 5 passos. */
function voiceTarget(state: GameState, p: Entity): Entity | undefined {
  let best: Entity | undefined; let bestD = Infinity;
  for (const id of Object.keys(state.entities).sort()) {
    const e = state.entities[id]!;
    if (e.id === 'player' || e.training || e.action === 'dead' || e.mapId !== p.mapId) continue;
    const dx = e.pos.x - p.pos.x; const dy = e.pos.y - p.pos.y; const d = Math.hypot(dx, dy);
    if (d > ABILITY_RULES.steal_voice.reachPx + e.radius) continue;
    if (d > 1 && (dx * p.facing.x + dy * p.facing.y) / d < 0.5) continue;
    if (!seesBody(state, p.mapId, p.pos, e.pos, e.radius)) continue;
    if (d < bestD) { best = e; bestD = d; }
  }
  return best;
}

/** Vínculos que o Defeito Vozes que se Apagam pode apagar (vêm da criação). Registros objetivos nunca são apagados. */
function bondsOf(state: GameState): string[] {
  const exp = state.character?.experiences ?? [];
  const out: string[] = [];
  if (exp.includes('exp_irmaos')) out.push('a voz dos irmãos que você criou');
  if (exp.includes('exp_promessa')) out.push('a voz de quem ouviu a sua promessa');
  out.push('a voz de quem cuidou de você no abrigo', 'a voz de quem dividia a fila da ração com você');
  return out;
}

/** Defeito (ASP-03): aviso explícito no uso anterior ao limiar; no limiar, uma voz querida é esquecida. */
function voiceFlaw(state: GameState, p: Entity, st: AbilityState): void {
  const n = (st.voiceUses ?? 0) + 1;
  st.voiceUses = n;
  const T = ABILITY_RULES.steal_voice.flawThreshold;
  if (n % T === T - 1) emit(state, 'flawWarning', p.id, { flaw: 'flaw_vinculos', text: 'Mais uma voz roubada e você vai esquecer a voz de alguém que ama.' }, true);
  if (n % T === 0) {
    const forgotten = st.forgottenVoices ??= [];
    const bond = bondsOf(state).find((b) => !forgotten.includes(b));
    if (bond) { forgotten.push(bond); emit(state, 'flawTriggered', p.id, { flaw: 'flaw_vinculos', bond }, true); }
  }
}

/** Ouvir a Linha: quem esbarra na linha (criatura) ou a atravessa (pessoa) é sentido, mesmo fora de vista ou de área. */
function listenLine(state: GameState): void {
  const st = state.abilities;
  if (!st?.listenUntil) return;
  const mk = st.mark;
  if (!mk || state.tick >= st.listenUntil) { delete st.listenUntil; delete st.heard; return; }
  const x0 = mk.x * TILE; const y0 = mk.y * TILE; const x1 = x0 + mk.w * TILE; const y1 = y0 + mk.h * TILE;
  const heard = st.heard ??= {};
  for (const id of Object.keys(state.entities).sort()) {
    const e = state.entities[id]!;
    if (e.id === 'player' || e.mapId !== mk.mapId || e.action === 'dead' || e.training) continue;
    const m = e.radius + 6;
    if (e.pos.x < x0 - m || e.pos.x > x1 + m || e.pos.y < y0 - m || e.pos.y > y1 + m) continue;
    if (heard[id] !== undefined && state.tick - heard[id]! < ABILITY_RULES.hear_the_line.repeatTicks) continue;
    heard[id] = state.tick;
    emit(state, 'lineSensed', 'player', { who: e.kind === 'creature' ? 'criatura' : 'pessoa', line: mk.name, map: mapById[mk.mapId]?.name ?? mk.mapId }, true);
  }
}

/** Tenta usar a habilidade Rank 1. Retorna true se ela foi executada. */
export function castSkill1(state: GameState, p: Entity): boolean {
  if (Number(state.flags['soulRank'] ?? 0) < 1) { reject(state, p, 'rank'); return false; }
  const ab = rankOneAbility(state);
  if (!ab) { reject(state, p, 'sem_aspecto'); return false; }
  if (p.action !== 'idle' && p.action !== 'move') return false; // ocupado: entrada ignorada, sem custo
  const st = abilities(state);
  if (state.tick < st.cooldownUntil) { reject(state, p, 'recarga'); return false; }
  if (ab.cost > 0) { reject(state, p, 'essencia_bloqueada'); return false; }

  const name = ABILITY_NAMES[ab.effect]?.name ?? ab.effect;
  if (ab.effect === 'salt_line') {
    const ps = nearestPassage(p);
    if (!ps) { reject(state, p, 'sem_passagem'); return false; }
    // uma linha por vez; uma nova substitui a anterior. Dura um tempo limitado (o sal se espalha).
    st.mark = { passageId: ps.id, mapId: ps.mapId, x: ps.x, y: ps.y, w: ps.w, h: ps.h, name: ps.name, tick: state.tick, until: state.tick + ABILITY_RULES.salt_line.durationTicks };
    begin(state, p, st, ABILITY_RULES.salt_line.cooldownTicks);
    emit(state, 'abilityUsed', p.id, { effect: ab.effect, name, target: ps.name, x: p.pos.x, y: p.pos.y }, true);
    return true;
  }
  if (ab.effect === 'fresh_tracks') {
    const points = readTracks(state, p);
    if (points.length === 0) { reject(state, p, 'sem_rastro'); return false; }
    st.tracks = { mapId: p.mapId, until: state.tick + ABILITY_RULES.fresh_tracks.showTicks, points };
    begin(state, p, st, ABILITY_RULES.fresh_tracks.cooldownTicks);
    const people = new Set(points.filter((x) => x.kind === 'pessoa').map((x) => x.trail)).size;
    const creatures = new Set(points.filter((x) => x.kind === 'criatura').map((x) => x.trail)).size;
    emit(state, 'abilityUsed', p.id, { effect: ab.effect, name, people, creatures, x: p.pos.x, y: p.pos.y }, true);
    return true;
  }
  if (ab.effect === 'swallow_sound') {
    st.silentUntil = state.tick + ABILITY_RULES.swallow_sound.durationTicks;
    begin(state, p, st, ABILITY_RULES.swallow_sound.cooldownTicks);
    // o próprio gesto é silencioso: o cast não emite ruído
    p.noise = 0;
    emit(state, 'abilityUsed', p.id, { effect: ab.effect, name, seconds: ABILITY_RULES.swallow_sound.durationTicks / 60, x: p.pos.x, y: p.pos.y }, true);
    return true;
  }
  reject(state, p, 'sem_aspecto');
  return false;
}

function begin(state: GameState, p: Entity, st: AbilityState, cooldown: number): void {
  setAction(p, 'cast', ABILITY_RULES.castTicks);
  st.cooldownUntil = state.tick + cooldown;
}

// ---------------------------------------------------------------- Pegadas Frescas

/**
 * Amostra a cada 0,5 s as posições de pessoas e criaturas (não o boneco de treino nem o jogador) no Adormecido.
 * É o "chão" que o Batedor lê: só existe o que realmente passou, e só por 25 s.
 */
export function recordTrails(state: GameState): void {
  if (state.tick % ABILITY_RULES.fresh_tracks.sampleTicks !== 0) return;
  if (rankOneAbility(state)?.effect !== 'fresh_tracks') return;
  const st = abilities(state);
  // F5: Rastro Antigo — amostras esparsas (2 s) por 10 min, só a partir do Desperto (mantém o save enxuto)
  if (Number(state.flags['soulRank'] ?? 0) >= 2 && state.tick % ABILITY_RULES.old_tracks.sampleTicks === 0) {
    const old = st.oldTrail ??= {};
    for (const id of Object.keys(state.entities).sort()) {
      const e = state.entities[id]!;
      if (e.kind === 'player' || e.training || e.action === 'dead' || e.mapId.startsWith('__')) continue;
      const list = old[id] ??= [];
      const last = list[list.length - 1];
      if (!last || last.m !== e.mapId || Math.hypot(last.x - e.pos.x, last.y - e.pos.y) >= 10) list.push({ m: e.mapId, x: Math.round(e.pos.x), y: Math.round(e.pos.y), t: state.tick });
      while (list.length && state.tick - list[0]!.t > ABILITY_RULES.old_tracks.maxAgeTicks) list.shift();
    }
  }
  const trail = st.trail ??= {};
  for (const id of Object.keys(state.entities).sort()) {
    const e = state.entities[id]!;
    if (e.kind === 'player' || e.training || e.action === 'dead' || e.mapId.startsWith('__')) continue;
    const list = trail[id] ??= [];
    const last = list[list.length - 1];
    if (!last || last.m !== e.mapId || Math.hypot(last.x - e.pos.x, last.y - e.pos.y) >= 10) {
      list.push({ m: e.mapId, x: Math.round(e.pos.x), y: Math.round(e.pos.y), t: state.tick });
    }
    while (list.length && state.tick - list[0]!.t > ABILITY_RULES.fresh_tracks.maxAgeTicks) list.shift();
  }
}

function readTracks(state: GameState, p: Entity): NonNullable<AbilityState['tracks']>['points'] {
  const R = ABILITY_RULES.fresh_tracks;
  return readTrail(state, p, state.abilities?.trail, R.minAgeTicks, R.maxAgeTicks, R.radiusPx);
}

/** Lê amostras de rastro com idade entre min e max, no raio; nunca a posição atual de quem passou. */
function readTrail(state: GameState, p: Entity, source: AbilityState['trail'], minAgeTicks: number, maxAgeTicks: number, radiusPx: number): NonNullable<AbilityState['tracks']>['points'] {
  const R = { minAgeTicks, maxAgeTicks, radiusPx };
  const out: NonNullable<AbilityState['tracks']>['points'] = [];
  for (const [id, list] of Object.entries(source ?? {}).sort(([a], [b]) => (a < b ? -1 : 1))) {
    const e = state.entities[id];
    const kind = e?.kind === 'creature' ? 'criatura' : 'pessoa';
    for (let i = 0; i < list.length; i++) {
      const pt = list[i]!;
      const age = state.tick - pt.t;
      if (pt.m !== p.mapId || age < R.minAgeTicks || age > R.maxAgeTicks) continue; // nunca a posição atual
      if (Math.hypot(pt.x - p.pos.x, pt.y - p.pos.y) > R.radiusPx) continue;
      // quem ficou parado não deixa "rastro antigo" no lugar onde ainda está (nada de posição atual disfarçada)
      if (e && e.mapId === pt.m && Math.hypot(e.pos.x - pt.x, e.pos.y - pt.y) < 24) continue;
      const next = list[i + 1];
      const dx = next && next.m === pt.m ? next.x - pt.x : 0; const dy = next && next.m === pt.m ? next.y - pt.y : 0;
      const d = Math.hypot(dx, dy) || 1;
      out.push({ x: pt.x, y: pt.y, kind, age: Math.round(age / 6) / 10, dx: Math.round((dx / d) * 100) / 100, dy: Math.round((dy / d) * 100) / 100, trail: hashTrail(id) });
    }
  }
  return out;
}

/** Identifica rastros distintos sem expor o id/nome de quem passou. */
function hashTrail(id: string): number {
  let h = 7;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 9973;
  return h;
}

// ---------------------------------------------------------------- Engolir o Som

const SILENCE_BREAKERS = new Set(['sprint', 'windup', 'active', 'dodge', 'interact', 'stagger', 'dead']);

/** Antes da percepção da IA, filtra passos e encerra por ação/tempo; após o combate, encerra também por dano. */
export function applySilence(state: GameState, p: Entity, hpBefore: number): void {
  const st = state.abilities;
  if (!st?.silentUntil) return;
  if (state.tick >= st.silentUntil) { delete st.silentUntil; emit(state, 'abilityEnded', p.id, { effect: 'swallow_sound', reason: 'tempo' }); return; }
  if (SILENCE_BREAKERS.has(p.action) || p.hp < hpBefore) {
    delete st.silentUntil;
    emit(state, 'abilityEnded', p.id, { effect: 'swallow_sound', reason: p.hp < hpBefore ? 'ferido' : p.action });
    return;
  }
  p.noise = 0;
}

// ---------------------------------------------------------------- expiração e view

/** Expira efeitos temporários e limpa o resíduo da F4.3 (percepção antiga) — chamado a cada tick. */
export function tickAbilities(state: GameState): void {
  const st = state.abilities;
  if (!st) return;
  if (st.mark && st.mark.until === undefined) st.mark.until = state.tick + ABILITY_RULES.salt_line.durationTicks; // linha de save F4.3
  if (st.mark && state.tick >= st.mark.until!) { emit(state, 'abilityEnded', 'player', { effect: 'salt_line', reason: 'tempo' }); delete st.mark; }
  if (st.tracks && state.tick >= st.tracks.until) delete st.tracks;
  listenLine(state);
  if ('sensed' in st) delete (st as { sensed?: unknown }).sensed;
}

function markHint(state: GameState): string {
  const p = state.entities['player'];
  const near = p ? nearestPassage(p) : undefined;
  const mk = state.abilities?.mark;
  if (mk && near && near.id === mk.passageId && near.mapId === mk.mapId) return 'esta porta já tem sal';
  if (near) return mk ? 'porta ao alcance (troca a linha atual)' : 'porta ao alcance';
  return mk ? `linha ativa: ${mk.name}` : 'chegue a uma porta estreita';
}

function cooldownFor(effect: string): number {
  if (effect === 'salt_line') return ABILITY_RULES.salt_line.cooldownTicks;
  if (effect === 'fresh_tracks') return ABILITY_RULES.fresh_tracks.cooldownTicks;
  if (effect === 'swallow_sound') return ABILITY_RULES.swallow_sound.cooldownTicks;
  return 0;
}

/** Fatia de PlayerView: somente o que o próprio personagem fez/percebeu no mapa atual. */
export function abilityView(state: GameState, mapId: string): Pick<PlayerView, 'ability' | 'abilityFx' | 'ability2'> {
  const ab = rankOneAbility(state);
  const st = state.abilities;
  const cdTotal = ab ? cooldownFor(ab.effect) : 0;
  const remaining = st ? Math.max(0, st.cooldownUntil - state.tick) : 0;
  const silent = st?.silentUntil && state.tick < st.silentUntil ? (st.silentUntil - state.tick) / ABILITY_RULES.swallow_sound.durationTicks : 0;
  const ability = ab && Number(state.flags['soulRank'] ?? 0) >= 1 ? {
    effect: ab.effect,
    name: ABILITY_NAMES[ab.effect]?.name ?? ab.effect,
    cooldownRatio: cdTotal > 0 ? Math.min(1, remaining / cdTotal) : 0,
    hint: ab.effect === 'salt_line' ? markHint(state)
      : ab.effect === 'fresh_tracks' ? 'lê quem passou por aqui há pouco'
        : silent > 0 ? 'em silêncio — não corra nem ataque' : 'cala seus passos por 6 s',
  } : null;
  const mk = st?.mark && st.mark.mapId === mapId ? st.mark : undefined;
  const marks = mk ? [{ x: mk.x * TILE, y: mk.y * TILE, w: mk.w * TILE, h: mk.h * TILE, name: mk.name, ratio: mk.until ? Math.max(0, (mk.until - state.tick) / ABILITY_RULES.salt_line.durationTicks) : 1 }] : [];
  const tr = st?.tracks && st.tracks.mapId === mapId && state.tick < st.tracks.until ? st.tracks : undefined;
  const a2 = rankTwoAbility(state);
  const awake = Number(state.flags['soulRank'] ?? 0) >= 2;
  const cd2Total = a2?.effect === 'hear_the_line' ? ABILITY_RULES.hear_the_line.cooldownTicks : a2?.effect === 'old_tracks' ? ABILITY_RULES.old_tracks.cooldownTicks : ABILITY_RULES.steal_voice.cooldownTicks;
  const rem2 = st ? Math.max(0, (st.cooldown2Until ?? 0) - state.tick) : 0;
  const listening = !!st?.listenUntil && state.tick < st.listenUntil;
  const ability2 = a2 && awake ? {
    effect: a2.effect, name: ABILITY_NAMES[a2.effect]?.name ?? a2.effect, cost: a2.cost,
    cooldownRatio: Math.min(1, rem2 / cd2Total),
    affordable: (state.essence?.value ?? 0) >= a2.cost,
    hint: a2.effect === 'hear_the_line' ? (listening ? 'escutando a linha' : st?.mark ? 'escuta a sua linha' : 'precisa de uma Linha de Sal ativa')
      : a2.effect === 'old_tracks' ? 'lê rastros de até 10 min' : 'cala alguém à sua frente por 6 s',
  } : null;
  return {
    ability,
    ability2,
    abilityFx: {
      marks,
      tracks: tr ? tr.points.map(({ x, y, kind, age, dx, dy, trail }) => ({ x, y, kind, age, dx, dy, trail })) : [],
      tracksRatio: tr ? (tr.until - state.tick) / ABILITY_RULES.fresh_tracks.showTicks : 0,
      silentRatio: silent,
    },
  };
}
