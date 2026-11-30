import { describe, expect, it, vi } from 'vitest';
import { createGame, createTestField } from '@eof/engine';
import { GameRuntime } from './GameRuntime';
import { DEFAULT_SETTINGS } from './settings';
import { readSave, writeSave } from './storage';

vi.mock('./storage', () => ({ readSave: vi.fn(), writeSave: vi.fn() }));

describe('limite entre laboratório e campanha', () => {
  it('nunca escreve ou lê um slot de campanha no runtime de testes', async () => {
    const rt = new GameRuntime(createTestField(), DEFAULT_SETTINGS, true);
    for (const slot of ['auto', 'manual', 'checkpoint'] as const) expect(await rt.save(slot)).toBe(false);
    expect((await rt.restoreCheckpoint()).ok).toBe(false);
    expect(writeSave).not.toHaveBeenCalled(); expect(readSave).not.toHaveBeenCalled();
    expect(rt.command({ type: 'finishMvp' }).ok).toBe(false);
    expect(() => rt.replaceState(createGame())).toThrow();
  });
  it('não permite comandos de teste ou troca para estado de laboratório na campanha', async () => {
    const rt = new GameRuntime(createGame(), DEFAULT_SETTINGS);
    expect(() => rt.resetTestField('asp_vazio')).toThrow();
    expect(() => rt.controlTestField('release')).toThrow();
    expect(() => rt.replaceState(createTestField())).toThrow();
    // Defense in depth: even a wrongly constructed runtime cannot persist a fixture.
    const wrong = new GameRuntime(createTestField(), DEFAULT_SETTINGS);
    expect(await wrong.save('auto')).toBe(false);
    expect(writeSave).not.toHaveBeenCalled();
  });
});
