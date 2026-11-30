import { mapById } from '@eof/content';
import { COS, TILE } from './constants';
import { dist, normalize, q } from './math';
import { rngFloat } from './rng';
import { creatureSpec, faceToward, setAction } from './combat';
import { emit, nextId } from './events';
import { navigate } from './ai';
import { lineOfSight, moveCircle, tileAt } from './world';
import type { Entity, GameState } from './types';

/**
 * F5 — criaturas da Bacia dos Sinos (Reino dos Sonhos). Sem leitura de input nem escalonamento (COM-05/VIS-02):
 *  - percebem ruído (alcance = barulho emitido pelo alvo), visão curta em cone (a neblina limita a todos) e contato;
 *  - têm território (`ai.home`): não mudam de área para caçar e desistem além da coleira;
 *  - não sobem em abrigos elevados (tile H) — quem está lá em cima deixa de ser alvo;
 *  - Sineiro da Névoa chama a matilha ao achar presa (a menos que tenha a voz roubada) e é atraído por marcos tocados;
 *  - golpe com antecipação comprometida e visível (varredura do Sineiro; investida do Rastejante).
 */
export const DREAM_AI = {
  /** visão em cone na neblina: fração do alcance de visão da área, com teto */
  visionFrac: 0.4, visionMax: 140,
  leash: 13 * TILE,
  packRadius: 15 * TILE,
  lureTicks: 25 * 60,
  investigateTicks: 6 * 60,
  moveNoise: 80,
} as const;

export const isDreamCreature = (e: Entity): boolean => e.kind === 'creature' && !!e.ai?.home;

const onShelter = (t: Entity) => tileAt(t.mapId, Math.floor(t.pos.x / TILE), Math.floor(t.pos.y / TILE)) === 'H';
const muted = (state: GameState, e: Entity) => (e.mutedUntil ?? 0) > state.tick;

function vision(mapId: string): number {
  return Math.min(DREAM_AI.visionMax, (mapById[mapId]?.sight ?? 300) * DREAM_AI.visionFrac);
}

function perceives(state: GameState, c: Entity, t: Entity): boolean {
  if (t.mapId !== c.mapId || t.action === 'dead' || t.kind === 'creature') return false;
  if (onShelter(t)) return false;
  const home = c.ai!.home!;
  if (dist(t.pos, home) > DREAM_AI.leash) return false;
  const d = dist(c.pos, t.pos);
  if (t.noise > 0 && d <= t.noise) return true;
  if (d <= vision(c.mapId)) {
    const dir = normalize(t.pos.x - c.pos.x, t.pos.y - c.pos.y);
    if (dir.x * c.facing.x + dir.y * c.facing.y >= COS.deg45 && lineOfSight(state, c.mapId, c.pos, t.pos)) return true;
  }
  return d <= c.radius + t.radius + 10;
}

/** Chamado da matilha: outras da mesma espécie, na mesma área e no raio, vão investigar a presa. */
function packCall(state: GameState, c: Entity, t: Entity): void {
  if (muted(state, c)) return;
  let called = 0;
  for (const id of Object.keys(state.entities).sort()) {
    const o = state.entities[id]!;
    if (o === c || !isDreamCreature(o) || o.species !== c.species || o.mapId !== c.mapId || o.action === 'dead') continue;
    if (dist(o.pos, c.pos) > DREAM_AI.packRadius) continue;
    const m = o.ai!.mode;
    if (m === 'hunt' || m === 'telegraph' || m === 'lunge' || m === 'recover') continue;
    o.ai!.mode = 'investigate';
    o.ai!.lastHeard = { mapId: t.mapId, x: t.pos.x, y: t.pos.y, tick: state.tick };
    called++;
  }
  // o chamado é um som forte: quem está perto ouve de onde veio (posição aproximada, sem identidade)
  emit(state, 'packCall', undefined, { map: c.mapId, x: Math.round(c.pos.x / 16) * 16, y: Math.round(c.pos.y / 16) * 16, called });
}

export function dreamCreatureThink(state: GameState, c: Entity): void {
  const ai = c.ai!;
  if (c.action === 'dead') return;
  if (ai.mode === 'telegraph' || ai.mode === 'lunge' || ai.mode === 'recover') return; // comprometido
  if (c.action === 'stagger') return;
  const candidates = Object.keys(state.entities).sort().map((id) => state.entities[id]!).filter((t) => perceives(state, c, t));
  if (candidates.length > 0) {
    candidates.sort((a, b) => dist(c.pos, a.pos) - dist(c.pos, b.pos) || (a.id < b.id ? -1 : 1));
    const t = candidates[0]!;
    const fresh = ai.mode !== 'hunt';
    ai.mode = 'hunt';
    ai.targetId = t.id;
    ai.lastHeard = { mapId: t.mapId, x: t.pos.x, y: t.pos.y, tick: state.tick };
    if (fresh && c.species === 'cre_bell') packCall(state, c, t);
    return;
  }
  if (ai.mode === 'hunt' && ai.lastHeard) { ai.mode = 'investigate'; ai.targetId = undefined; ai.timer = DREAM_AI.investigateTicks; return; }
  if (ai.mode === 'investigate' && ai.timer > 0) return;
  if (ai.mode !== 'wander' || ai.timer <= 0 || !ai.goal) {
    const home = ai.home!;
    ai.mode = 'wander';
    ai.timer = 180 + Math.floor(rngFloat(state.rngState) * 240);
    ai.goal = { mapId: home.mapId, x: q(home.x + (rngFloat(state.rngState) - 0.5) * 7 * TILE), y: q(home.y + (rngFloat(state.rngState) - 0.5) * 5 * TILE) };
  }
}

export function dreamCreatureAct(state: GameState, c: Entity): void {
  const ai = c.ai!;
  if (c.action === 'dead') return;
  if (ai.timer > 0) ai.timer--;
  c.noise = 0;
  const spec = creatureSpec(c);

  if (ai.mode === 'telegraph') {
    if (c.action === 'stagger') { ai.mode = 'recover'; return; }
    const t = ai.targetId ? state.entities[ai.targetId] : undefined;
    // rastreia nos primeiros 2/3 da antecipação; depois o golpe está comprometido
    if (t && t.mapId === c.mapId && c.actionTicks > spec.windup / 3) faceToward(c, t.pos);
    if (c.action === 'active') ai.mode = 'lunge';
    return;
  }
  if (ai.mode === 'lunge') {
    if (c.action === 'active') {
      if (spec.dashPerTick > 0) c.pos = moveCircle(state, c.mapId, c.pos, c.radius, c.facing.x * spec.dashPerTick, c.facing.y * spec.dashPerTick, true);
      c.noise = 160;
    } else ai.mode = 'recover';
    return;
  }
  if (ai.mode === 'recover') {
    if (c.action === 'idle' || c.action === 'move') ai.mode = 'hunt';
    return;
  }
  if (c.action === 'stagger') return;

  const moving = (goal: { mapId: string; x: number; y: number }, speed: number) => {
    const arrived = navigate(state, c, goal, speed);
    if (!arrived) c.noise = DREAM_AI.moveNoise;
    return arrived;
  };
  if (ai.mode === 'hunt' && ai.targetId) {
    const t = state.entities[ai.targetId];
    if (!t || t.action === 'dead' || t.mapId !== c.mapId || onShelter(t) || dist(t.pos, ai.home!) > DREAM_AI.leash) {
      ai.mode = 'investigate'; ai.targetId = undefined; ai.timer = DREAM_AI.investigateTicks;
      return;
    }
    const d = dist(c.pos, t.pos);
    if (d <= spec.reach + t.radius - 6 && lineOfSight(state, c.mapId, c.pos, t.pos)) {
      faceToward(c, t.pos);
      setAction(c, 'windup', spec.windup);
      c.attack = { id: nextId(state, 'atk'), kind: 'creature', hit: [] };
      ai.mode = 'telegraph';
      emit(state, 'telegraph', c.id, { target: t.id });
      return;
    }
    moving({ mapId: c.mapId, x: t.pos.x, y: t.pos.y }, spec.speed);
    return;
  }
  if (ai.mode === 'investigate' && ai.lastHeard) {
    if (ai.lastHeard.mapId !== c.mapId || moving(ai.lastHeard, spec.speed * 0.9)) { if (ai.timer <= 0) ai.mode = 'wander'; }
    return;
  }
  if (ai.goal) {
    if (moving(ai.goal, spec.speed * 0.5)) ai.timer = Math.min(ai.timer, 30);
  }
  if (muted(state, c)) c.noise = 0;
}

/** Marco tocado: criaturas da área que não estão comprometidas vão até o som (Sineiros por mais tempo). */
export function lureToMarker(state: GameState, mapId: string, x: number, y: number): number {
  let n = 0;
  for (const id of Object.keys(state.entities).sort()) {
    const c = state.entities[id]!;
    if (!isDreamCreature(c) || c.mapId !== mapId || c.action === 'dead') continue;
    const m = c.ai!.mode;
    if (m === 'telegraph' || m === 'lunge' || m === 'recover') continue;
    c.ai!.mode = 'investigate';
    c.ai!.targetId = undefined;
    c.ai!.lastHeard = { mapId, x, y, tick: state.tick };
    c.ai!.timer = c.species === 'cre_bell' ? DREAM_AI.lureTicks : DREAM_AI.investigateTicks;
    n++;
  }
  return n;
}
