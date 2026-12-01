import { afterEach, describe, expect, it, vi } from 'vitest';
import { COMBAT, buttonBit } from '@eof/engine';
import { DEFAULT_BINDINGS, InputAdapter } from './input';

const make = () => new InputAdapter({ deadzone: 0.15, aimAssist: true, bindings: DEFAULT_BINDINGS });
const p = { x: 0, y: 0, fx: 1, fy: 0 };
afterEach(() => vi.unstubAllGlobals());

describe('modal e troca de dispositivo', () => {
  const pad = () => ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false })) });
  it('botão A segurado através de clear não vira outra interação', () => {
    const g = pad(); g.buttons[0]!.pressed = true;
    vi.stubGlobal('navigator', { getGamepads: () => [g] });
    const a = make(); a.clear();
    expect(a.sample(1, p, []).pressed & buttonBit('interact')).toBe(0);
    g.buttons[0]!.pressed = false; a.sample(2, p, []);
    g.buttons[0]!.pressed = true;
    expect(a.sample(3, p, []).pressed & buttonBit('interact')).not.toBe(0);
  });
  it('analógico mantido não rouba a mira do mouse; novo gesto devolve controle ao gamepad', () => {
    const g = pad(); g.axes[3] = 0.8;
    vi.stubGlobal('navigator', { getGamepads: () => [g] });
    const a = make(); a.sample(1, p, []);
    expect(a.lastDevice).toBe('gamepad');
    a.lastDevice = 'keyboard'; a.mouseAim = { x: 100, y: 0 };
    const mouse = a.sample(2, p, []);
    expect(a.lastDevice).toBe('keyboard');
    expect(mouse.aimY).toBe(0);
    g.axes[3] = -0.8;
    expect(a.sample(3, p, []).aimY).toBeLessThan(0);
    expect(a.lastDevice).toBe('gamepad');
  });
});

describe('mobile combat adapter', () => {
  it('repeats the basic attack only at the existing weapon cadence, then stops on release', () => {
    const a = make(); const t = a.touch;
    t.held.add('attackLight'); t.pressedQueue.push('attackLight');
    const cycle = COMBAT.light.windup + COMBAT.light.active + COMBAT.light.recovery;
    const attacks: number[] = [];
    for (let tick = 1; tick <= cycle * 3; tick++) {
      if (a.sample(tick, p, []).pressed & buttonBit('attackLight')) attacks.push(tick);
    }
    expect(attacks).toEqual([1, cycle + 1, cycle * 2 + 1]);
    t.held.clear();
    expect(a.sample(cycle * 4, p, []).pressed & buttonBit('attackLight')).toBe(0);
  });
  it('keeps manual touch aim independent of movement and never snaps it to an assisted target', () => {
    const a = make();
    Object.assign(a.touch, { moveX: 0, moveY: 1, aiming: true, manualAim: true, aimX: 1, aimY: 0 });
    a.touch.pressedQueue.push('attackLight');
    expect(a.sample(1, p, [{ x: 40, y: 10 }])).toMatchObject({ moveX: 0, moveY: 1, aimX: 1, aimY: 0 });
    expect(a.lastDevice).toBe('touch');
  });
  it('retains assisted targeting for a quick tap', () => {
    const a = make(); a.touch.pressedQueue.push('attackLight');
    expect(a.sample(1, p, [{ x: 40, y: 10 }]).aimY).toBeGreaterThan(0);
  });
  it('carries a released aimed attack through the next simulation tick exactly once', () => {
    const a = make();
    Object.assign(a.touch, { aimCommit: true, manualAim: true, aimX: 0, aimY: -1 });
    a.touch.pressedQueue.push('attackHeavy');
    expect(a.sample(1, p, [])).toMatchObject({ aimX: 0, aimY: -1, pressed: buttonBit('attackHeavy') });
    expect(a.sample(2, p, [])).toMatchObject({ pressed: 0, aimX: 0, aimY: 0 });
  });
  it('clears aim, sprint and repetitions on lifecycle reset', () => {
    const a = make();
    Object.assign(a.touch, { moveX: 1, aimX: 1, aiming: true, manualAim: true, aimCommit: true, aimAction: 'attackHeavy', sprintToggle: true });
    a.touch.held.add('attackLight'); a.touch.pressedQueue.push('attackHeavy');
    a.clear();
    expect(a.sample(100, p, [])).toMatchObject({ moveX: 0, aimX: 0, held: 0, pressed: 0 });
    expect(a.touch).toMatchObject({ aimAction: null, aiming: false, aimCommit: false, sprintToggle: false });
  });
});
