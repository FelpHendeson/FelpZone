import { describe, expect, it } from 'vitest';
import {
  createGame, dispatch, FixedLoop, msToTicks, ReplayRecorder, replay, rngInit, rngNextU32, serialize, load, stateHash, step,
  type Command, type GameState, type InputFrame,
} from '../src/index';
import { CREATION, frame } from './bot';

/** Gera sequência pseudo-aleatória de inputs (fixa) para simular um jogador. */
function scriptedInputs(s: GameState, n: number, salt: number): InputFrame[] {
  const r = rngInit(salt);
  const out: InputFrame[] = [];
  let mx = 0; let my = 0;
  for (let i = 0; i < n; i++) {
    if (i % 30 === 0) { mx = (rngNextU32(r) % 3) - 1; my = (rngNextU32(r) % 3) - 1; }
    const press: ('attackLight' | 'dodge' | 'interact')[] = [];
    const roll = rngNextU32(r) % 100;
    if (roll < 3) press.push('attackLight');
    else if (roll < 5) press.push('dodge');
    else if (roll < 6) press.push('interact');
    out.push(frame({ ...s, tick: s.tick + i } as GameState, { moveX: mx, moveY: my, aimX: mx || 1, aimY: my, press, hold: roll % 7 === 0 ? ['sprint'] : [] }));
  }
  return out;
}

function playRecorded(seed: number, ticks: number) {
  const s = createGame({ seed });
  const rec = new ReplayRecorder(seed);
  const cmds: Command[] = [
    { id: 'c1', type: 'createCharacter', payload: CREATION },
    { id: 'c2', type: 'beginNightmare' },
    { id: 'c3', type: 'closeModal' },
  ];
  for (const c of cmds) { rec.command(s.tick, c); dispatch(s, c); }
  const inputs = scriptedInputs(s, ticks, seed ^ 0xabc);
  let n = 0;
  for (const f of inputs) {
    const fr = { ...f, tick: s.tick + 1 };
    rec.input(fr);
    step(s, fr);
    if (s.modal) { const c: Command = { id: `close${n++}`, type: 'closeModal' }; rec.command(s.tick, c); dispatch(s, c); }
  }
  return { state: s, log: rec.finish(s) };
}

describe('determinismo e replay (QA-01 / QA-17)', () => {
  it('converte ms em ticks com arredondamento documentado', () => {
    expect(msToTicks(180)).toBe(11);
    expect(msToTicks(100)).toBe(6);
    expect(msToTicks(650)).toBe(39);
    expect(msToTicks(1)).toBe(1);
    expect(msToTicks(0)).toBe(0);
  });

  it('mesma seed e mesmos inputs produzem o mesmo hash', () => {
    const a = playRecorded(42, 3000);
    const b = playRecorded(42, 3000);
    expect(stateHash(a.state)).toBe(stateHash(b.state));
    const c = playRecorded(43, 3000);
    expect(stateHash(c.state)).not.toBe(stateHash(a.state));
  });

  it('replay por tick reproduz o estado final', () => {
    const { state, log } = playRecorded(99, 2500);
    const again = replay(JSON.parse(JSON.stringify(log)));
    expect(again.tick).toBe(state.tick);
    expect(stateHash(again)).toBe(log.finalHash);
  });

  it('serialize/load preserva o estado e a continuação é idêntica', () => {
    const { state } = playRecorded(5, 1200);
    const copy = load(serialize(state));
    expect(stateHash(copy)).toBe(stateHash(state));
    for (let i = 0; i < 600; i++) { step(state, frame(state, { moveX: 1 })); step(copy, frame(copy, { moveX: 1 })); }
    expect(stateHash(copy)).toBe(stateHash(state));
  });

  it('render a 30 e 60 FPS produz a mesma lógica por tick', () => {
    const TARGET = 1200;
    const run = (frameMs: number) => {
      const s = createGame({ seed: 3 });
      dispatch(s, { id: 'a', type: 'createCharacter', payload: CREATION });
      dispatch(s, { id: 'b', type: 'beginNightmare' });
      dispatch(s, { id: 'c', type: 'closeModal' });
      const loop = new FixedLoop();
      let frames = 0;
      while (s.tick < TARGET) {
        frames++;
        const n = loop.advance(frameMs);
        for (let i = 0; i < n && s.tick < TARGET; i++) {
          // input amostrado por tick (InputAdapter), independe do FPS
          const t = s.tick + 1;
          step(s, frame(s, { moveX: Math.floor(t / 120) % 2 ? 1 : -1, moveY: Math.floor(t / 200) % 2 ? 1 : 0, press: t % 97 === 0 ? ['attackLight'] : [] }));
        }
      }
      return { s, frames };
    };
    const a = run(1000 / 30);
    const b = run(1000 / 60);
    expect(a.frames).toBeLessThan(b.frames);
    expect(a.s.tick).toBe(b.s.tick);
    expect(stateHash(a.s)).toBe(stateHash(b.s));
  });

  it('FixedLoop limita 5 passos por frame e descarta backlog; pausa não avança', () => {
    const loop = new FixedLoop();
    expect(loop.advance(1000)).toBe(5);
    expect(loop.droppedMs).toBeGreaterThan(0);
    expect(loop.advance(16.6667)).toBe(1);
    loop.pause();
    expect(loop.advance(1000)).toBe(0);
    loop.resume();
    expect(loop.advance(10)).toBe(0);
    expect(loop.advance(7)).toBe(1);
  });
});
