import { ABILITY_NAMES, catalog, mapById, vigilia } from '@eof/content';
import { TILE } from './constants';
import { emit } from './events';
import { setAction } from './combat';
import { isSolidTile, lineOfSight } from './world';
import type { AbilityState, Entity, GameState, PlayerView } from './types';

/**
 * Habilidades Rank 1 do Aspecto (F4.3). Regras contextuais, sem projétil nem cone de dano.
 * Adaptações [A] documentadas em docs/05-aspectos.md § "Habilidades Rank 1 implementadas".
 *
 * Ordem de validação (ASP-02/ASP-03 e aceite de Aspectos): fase/Rank da alma → avaliação → ação livre →
 * recarga → custo (Adormecido não controla essência) → alvo válido. Qualquer rejeição ocorre ANTES de
 * iniciar o cast, sem consumir tempo, recarga ou recurso.
 */
export const ABILITY_RULES = {
  castTicks: 30,
  mark_passage: { reachPx: 3 * TILE, cooldownTicks: 2 * 60 },
  memorize_route: { cooldownTicks: 2 * 60 },
  sense_absence: { radiusTiles: 8, durationTicks: 10 * 60, cooldownTicks: 12 * 60 },
} as const;

export type AbilityRejection = 'rank' | 'sem_aspecto' | 'recarga' | 'essencia_bloqueada' | 'sem_passagem' | 'rota_memorizada';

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
  return best && bestD <= ABILITY_RULES.mark_passage.reachPx ? best : undefined;
}

function abilities(state: GameState): AbilityState {
  // saves anteriores à F4.3 não têm o campo: criado sob demanda, sem migração de schema
  state.abilities ??= { cooldownUntil: 0 };
  return state.abilities;
}

function rankOneAbility(state: GameState) {
  const ev = state.evaluation;
  if (!ev) return undefined;
  return catalog.aspects.find((a) => a.id === ev.aspectId)?.abilities.find((a) => a.rank === 1);
}

function mapFullyKnown(state: GameState, mapId: string): boolean {
  const m = mapById[mapId];
  if (!m) return true;
  const s = state.explored[mapId] ?? '';
  return s.length === m.tiles.length * m.tiles[0]!.length && !s.includes('0');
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
  if (ab.effect === 'mark_passage') {
    const ps = nearestPassage(p);
    if (!ps) { reject(state, p, 'sem_passagem'); return false; }
    // Rank 1: uma única marca ativa; nova marca substitui a anterior
    st.mark = { passageId: ps.id, mapId: ps.mapId, x: ps.x, y: ps.y, w: ps.w, h: ps.h, name: ps.name, tick: state.tick };
    begin(state, p, st, ABILITY_RULES.mark_passage.cooldownTicks);
    emit(state, 'abilityUsed', p.id, { effect: ab.effect, name, target: ps.name, x: p.pos.x, y: p.pos.y }, true);
    return true;
  }
  if (ab.effect === 'memorize_route') {
    if (mapFullyKnown(state, p.mapId)) { reject(state, p, 'rota_memorizada'); return false; }
    const m = mapById[p.mapId]!;
    state.explored[p.mapId] = '1'.repeat(m.tiles.length * m.tiles[0]!.length);
    begin(state, p, st, ABILITY_RULES.memorize_route.cooldownTicks);
    emit(state, 'abilityUsed', p.id, { effect: ab.effect, name, target: m.name, x: p.pos.x, y: p.pos.y }, true);
    return true;
  }
  if (ab.effect === 'sense_absence') {
    const found = senseAbsence(state, p);
    begin(state, p, st, ABILITY_RULES.sense_absence.cooldownTicks);
    emit(state, 'abilityUsed', p.id, { effect: ab.effect, name, objects: found.objects, places: found.places, x: p.pos.x, y: p.pos.y }, true);
    return true;
  }
  // efeito sem regra Rank 1 implementada: falha antes do custo (não deve ocorrer com o catálogo atual)
  reject(state, p, 'sem_aspecto');
  return false;
}

function begin(state: GameState, p: Entity, st: AbilityState, cooldown: number): void {
  setAction(p, 'cast', ABILITY_RULES.castTicks);
  st.cooldownUntil = state.tick + cooldown;
}

/**
 * Sentir Ausência: dentro do raio, ignora paredes para (1) revelar no mapa conhecido os lugares vazios
 * (piso livre) e (2) sinalizar objetos fora da linha de visão. Não revela pessoas nem criaturas.
 */
function senseAbsence(state: GameState, p: Entity): { objects: number; places: number } {
  const m = mapById[p.mapId]!;
  const w = m.tiles[0]!.length; const h = m.tiles.length;
  const R = ABILITY_RULES.sense_absence.radiusTiles;
  const cx = Math.floor(p.pos.x / TILE); const cy = Math.floor(p.pos.y / TILE);
  let s = state.explored[p.mapId] ?? '';
  if (s.length !== w * h) s = '0'.repeat(w * h);
  const arr = s.split('');
  let places = 0;
  for (let y = Math.max(0, cy - R); y <= Math.min(h - 1, cy + R); y++) {
    for (let x = Math.max(0, cx - R); x <= Math.min(w - 1, cx + R); x++) {
      if ((x - cx) ** 2 + (y - cy) ** 2 > R * R) continue;
      if (isSolidTile(state, p.mapId, x, y)) continue;
      const i = y * w + x;
      if (arr[i] !== '1') { arr[i] = '1'; places++; }
    }
  }
  state.explored[p.mapId] = arr.join('');
  const points: { x: number; y: number; label: string }[] = [];
  for (const o of Object.values(state.objects).sort((a, b) => (a.id < b.id ? -1 : 1))) {
    if (o.mapId !== p.mapId || o.removed) continue;
    if ((o.x - cx) ** 2 + (o.y - cy) ** 2 > R * R) continue;
    const c = { x: o.x * TILE + TILE / 2, y: o.y * TILE + TILE / 2 };
    if (lineOfSight(state, p.mapId, p.pos, c)) continue;
    points.push({ ...c, label: vigilia.objects.find((x) => x.id === o.id)?.label ?? o.label ?? o.id });
  }
  abilities(state).sensed = { mapId: p.mapId, until: state.tick + ABILITY_RULES.sense_absence.durationTicks, points };
  return { objects: points.length, places };
}

/** Fatia de PlayerView: somente o que o próprio personagem marcou/percebeu no mapa atual. */
export function abilityView(state: GameState, mapId: string): Pick<PlayerView, 'ability' | 'abilityFx'> {
  const ab = rankOneAbility(state);
  const st = state.abilities;
  const cdTotal = ab ? cooldownFor(ab.effect) : 0;
  const remaining = st ? Math.max(0, st.cooldownUntil - state.tick) : 0;
  const ability = ab && Number(state.flags['soulRank'] ?? 0) >= 1 ? {
    effect: ab.effect,
    name: ABILITY_NAMES[ab.effect]?.name ?? ab.effect,
    cooldownRatio: cdTotal > 0 ? Math.min(1, remaining / cdTotal) : 0,
    hint: ab.effect === 'mark_passage' ? markHint(state)
      : ab.effect === 'memorize_route' ? (mapFullyKnown(state, mapId) ? 'rota desta área já fixada' : 'fixa o traçado desta área')
        : 'revela vazios e objetos fora de vista',
  } : null;
  const marks = st?.mark && st.mark.mapId === mapId ? [{ x: st.mark.x * TILE, y: st.mark.y * TILE, w: st.mark.w * TILE, h: st.mark.h * TILE, name: st.mark.name }] : [];
  const sensed = st?.sensed && st.sensed.mapId === mapId && state.tick < st.sensed.until ? st.sensed : undefined;
  return {
    ability,
    abilityFx: {
      marks,
      sensed: sensed ? sensed.points.map((pt) => ({ ...pt })) : [],
      sensedRatio: sensed ? (sensed.until - state.tick) / ABILITY_RULES.sense_absence.durationTicks : 0,
    },
  };
}

function markHint(state: GameState): string {
  const near = nearestPassageFor(state);
  const mk = state.abilities?.mark;
  if (mk && near && near.id === mk.passageId && near.mapId === mk.mapId) return 'esta passagem já está marcada';
  if (near) return mk ? 'passagem ao alcance (substitui a marca atual)' : 'passagem ao alcance';
  return mk ? `marca ativa: ${mk.name}` : 'aproxime-se de uma porta ou passagem';
}

function nearestPassageFor(state: GameState): Passage | undefined {
  const p = state.entities['player'];
  return p ? nearestPassage(p) : undefined;
}

function cooldownFor(effect: string): number {
  if (effect === 'mark_passage') return ABILITY_RULES.mark_passage.cooldownTicks;
  if (effect === 'memorize_route') return ABILITY_RULES.memorize_route.cooldownTicks;
  if (effect === 'sense_absence') return ABILITY_RULES.sense_absence.cooldownTicks;
  return 0;
}
