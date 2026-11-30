import { ABILITY_NAMES, catalog, mapById } from '@eof/content';
import { TILE } from './constants';
import { emit } from './events';
import { setAction } from './combat';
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
} as const;

/** Efeitos da F4.3 (saves antigos guardam só o Aspecto; o catálogo define o efeito atual). */
export const LEGACY_EFFECTS: Record<string, string> = { mark_passage: 'salt_line', memorize_route: 'fresh_tracks', sense_absence: 'swallow_sound' };

export type AbilityRejection = 'rank' | 'sem_aspecto' | 'recarga' | 'essencia_bloqueada' | 'sem_passagem' | 'sem_rastro';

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

function reject(state: GameState, p: Entity, reason: AbilityRejection): void {
  emit(state, 'actionRejected', p.id, { reason, button: 'skill1' });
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
  const out: NonNullable<AbilityState['tracks']>['points'] = [];
  for (const [id, list] of Object.entries(state.abilities?.trail ?? {}).sort(([a], [b]) => (a < b ? -1 : 1))) {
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

/** Aplicado a cada tick após o controle do jogador: zera o ruído; correr, atacar, esquivar, interagir ou ser atingido encerram. */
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
export function abilityView(state: GameState, mapId: string): Pick<PlayerView, 'ability' | 'abilityFx'> {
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
  return {
    ability,
    abilityFx: {
      marks,
      tracks: tr ? tr.points.map(({ x, y, kind, age, dx, dy, trail }) => ({ x, y, kind, age, dx, dy, trail })) : [],
      tracksRatio: tr ? (tr.until - state.tick) / ABILITY_RULES.fresh_tracks.showTicks : 0,
      silentRatio: silent,
    },
  };
}
