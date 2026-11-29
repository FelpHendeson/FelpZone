import { createGame, dispatch, step, stateHash } from './game';
import type { Command, GameState, InputFrame } from './types';
import { emptyInput } from './types';

/** Registro de partida: seed + entradas esparsas por tick + comandos com o tick em que foram aplicados. */
export interface ReplayLog {
  version: 1;
  seed: number;
  entries: ({ k: 'i'; f: InputFrame } | { k: 'c'; tick: number; cmd: Command })[];
  finalTick: number;
  finalHash?: string;
}

export class ReplayRecorder {
  readonly log: ReplayLog;
  private last: InputFrame | null = null;
  constructor(seed: number) { this.log = { version: 1, seed, entries: [], finalTick: 0 }; }
  input(f: InputFrame): void {
    const l = this.last;
    const changed = !l || l.moveX !== f.moveX || l.moveY !== f.moveY || l.aimX !== f.aimX || l.aimY !== f.aimY || f.pressed !== 0 || f.released !== 0 || l.held !== f.held;
    if (changed) this.log.entries.push({ k: 'i', f: { ...f } });
    this.last = { ...f, pressed: 0, released: 0 };
  }
  command(tick: number, cmd: Command): void { this.log.entries.push({ k: 'c', tick, cmd }); }
  finish(state: GameState): ReplayLog { this.log.finalTick = state.tick; this.log.finalHash = stateHash(state); return this.log; }
}

/** Reproduz o log por tick e retorna o estado final. */
export function replay(log: ReplayLog): GameState {
  const state = createGame({ seed: log.seed });
  let held: InputFrame = emptyInput(0);
  let i = 0;
  const entries = log.entries;
  const applyCommandsAt = (tick: number) => {
    while (i < entries.length) {
      const e = entries[i]!;
      if (e.k === 'c' && e.tick === tick) { dispatch(state, e.cmd); i++; continue; }
      break;
    }
  };
  let guard = 0;
  while (state.tick < log.finalTick && guard++ < 10_000_000) {
    applyCommandsAt(state.tick);
    let frame: InputFrame = { ...held, tick: state.tick + 1, pressed: 0, released: 0 };
    const e = entries[i];
    if (e && e.k === 'i' && e.f.tick === state.tick + 1) {
      frame = e.f;
      held = { ...e.f, pressed: 0, released: 0 };
      i++;
    }
    const before = state.tick;
    step(state, frame);
    if (state.tick === before) {
      // modal aberto: comandos registrados neste tick o fecham
      applyCommandsAt(state.tick);
      if (state.modal && !(entries[i]?.k === 'c')) break;
    }
  }
  applyCommandsAt(state.tick);
  return state;
}
