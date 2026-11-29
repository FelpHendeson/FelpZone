import type { GameEvent, GameState } from './types';

const LOG_CAP = 300;
const CHRONICLE_TYPES = new Set([
  'death', 'clueFound', 'scenarioEvent', 'resolution', 'itemPicked', 'dialog', 'promise', 'loot',
  'aspectGranted', 'rankChanged', 'creatureRepelled', 'gateOpened', 'grateOpened', 'bellRung', 'braziersLit', 'evacuation',
]);

export function nextId(state: GameState, prefix: string): string {
  state.nextId += 1;
  return `${prefix}${state.nextId}`;
}

export function emit(
  state: GameState,
  type: string,
  actorId?: string,
  data?: GameEvent['data'],
  forceChronicle = false,
  causeId?: string,
): GameEvent {
  const ev: GameEvent = { id: nextId(state, 'ev'), tick: state.tick, type };
  if (actorId !== undefined) ev.actorId = actorId;
  if (data !== undefined) ev.data = data;
  if (causeId !== undefined) ev.causeId = causeId;
  state.eventLog.push(ev);
  if (state.eventLog.length > LOG_CAP) state.eventLog.splice(0, state.eventLog.length - LOG_CAP);
  if (forceChronicle || CHRONICLE_TYPES.has(type)) state.chronicle.push(ev);
  return ev;
}
