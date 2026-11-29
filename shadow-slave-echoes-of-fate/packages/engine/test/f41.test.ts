import { describe, expect, it } from 'vitest';
import { createGame, dispatch, getPlayerView, step, TILE } from '../src/index';
import { riskScore } from '../src/evaluation';
import { CREATION, cid, frame, idle, interactWith, newNightmare, talk } from './bot';

describe('F4.1 — critério de risco (DESIGN-F41-06)', () => {
  it('evacuação que entra na cisterna sob ameaça percebida tem risco > 0', () => {
    const s = newNightmare(11);
    interactWith(s, 'livro'); dispatch(s, { id: cid(), type: 'closeModal' });
    interactWith(s, 'caixote_ferramentas');
    // sem sino: entra na cisterna com a criatura presente
    interactWith(s, 'pegadas'); dispatch(s, { id: cid(), type: 'closeModal' });
    talk(s, 'sela', 'sela_canal');
    expect(s.stats.threatTicks ?? 0).toBeGreaterThan(0);
    expect(riskScore(s)).toBeGreaterThan(0);
  });

  it('receber dano sozinho não aumenta o risco', () => {
    const s = newNightmare(5);
    const before = riskScore(s);
    s.stats.damageTaken = 90;
    s.stats.hitsTaken = 6;
    expect(riskScore(s)).toBe(before);
  });
});

describe('F4.1 — leitura de combate e treino', () => {
  it('golpe no vazio emite "miss"; golpe no boneco emite "hit" e o boneco não morre', () => {
    const s = createGame({ seed: 3 });
    dispatch(s, { id: 'c', type: 'createCharacter', payload: CREATION });
    expect(s.modal?.title).toMatch(/Clínica/); // introdução dos sintomas pausa o mundo
    dispatch(s, { id: 'c2', type: 'closeModal' });
    const p = s.entities['player']!;
    const d = s.entities['dummy']!;
    expect(d.training).toBe(true);
    expect(getPlayerView(s).threatPerceived).toBe(false);
    // golpe no vazio (mira para longe do boneco)
    step(s, frame(s, { aimX: 0, aimY: 1, press: ['attackLight'] }));
    idle(s, 30);
    expect(s.eventLog.some((e) => e.type === 'miss')).toBe(true);
    // encosta no boneco e golpeia várias vezes
    p.pos = { x: d.pos.x + 34, y: d.pos.y };
    for (let i = 0; i < 40; i++) { step(s, frame(s, { aimX: -1, aimY: 0, press: ['attackLight'] })); idle(s, 30); }
    expect(s.eventLog.some((e) => e.type === 'hit' && e.data?.['target'] === 'dummy')).toBe(true);
    expect(d.action).not.toBe('dead');
    expect(d.hp).toBeGreaterThan(0);
    expect(s.phase).toBe('symptoms');
  });

  it('PlayerView expõe saídas com destino e marca as bloqueadas', () => {
    const s = newNightmare(4);
    const v = getPlayerView(s);
    expect(v.exits).toEqual([expect.objectContaining({ toName: 'Corredor da Muralha', blocked: false })]);
    const p = s.entities['player']!;
    p.mapId = 'corredor'; p.pos = { x: 16 * TILE, y: 4 * TILE };
    s.flags['collapse'] = true;
    const ex = getPlayerView(s).exits.find((e) => e.toName === 'Cisterna');
    expect(ex?.blocked).toBe(true);
  });

  it('objetivos derivam só do conhecimento adquirido', () => {
    const s = newNightmare(6);
    const before = getPlayerView(s).objectives.join(' ');
    expect(before).not.toMatch(/canal|Sela|aprendiz|chave/i);
    interactWith(s, 'livro'); dispatch(s, { id: cid(), type: 'closeModal' });
    const after = getPlayerView(s).objectives.join(' ');
    expect(after).toMatch(/água escoando/);
    expect(after).not.toMatch(/Sela|aprendiz|chave/i);
  });
});
