import { describe, expect, it } from 'vitest';
import { createTestField, type ViewEntity } from '@eof/engine';
import { GameRuntime } from './GameRuntime';
import { DEFAULT_SETTINGS } from './settings';

describe('mira assistida respeita a percepção da PlayerView', () => {
  it.each(['heard', 'seen', 'dead'] as const)('toque rápido com criatura %s', (mode) => {
    const rt = new GameRuntime(createTestField(), { ...DEFAULT_SETTINGS, aimAssist: true }, true);
    const p = rt.state.entities['player']!;
    const target: ViewEntity = {
      id: 'alvo', kind: 'creature', name: '', perception: mode === 'heard' ? 'heard' : 'seen',
      x: p.pos.x + 60, y: p.pos.y + 20, fx: 0, fy: 1, radius: 18,
      action: mode === 'dead' ? 'dead' : 'idle', actionProgress: 0, hpRatio: mode === 'dead' ? 0 : 1,
    };
    // A fronteira do runtime recebe a view filtrada; a assistência usa o adaptador real.
    rt.view.entities = [target];
    rt.input.touch.pressedQueue.push('attackLight');
    expect(rt.frame(rt.loop.stepMs, null)).toBe(1);
    if (mode === 'seen') expect(p.facing.y).toBeGreaterThan(0);
    else expect(p.facing).toEqual({ x: 1, y: 0 });
    rt.dispose();
  });
});
