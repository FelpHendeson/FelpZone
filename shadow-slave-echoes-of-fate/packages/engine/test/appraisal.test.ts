import { describe, expect, it } from 'vitest';
import { appraise, APPRAISAL_MAX, dispatch, verdictFor } from '../src/index';
import { cid, leaveVigilia, interactWith, newNightmare, talk } from './bot';

const ALL = ['iara', 'neral', 'sela', 'tovin'];

describe('F4.5 — avaliação pelo desvio do curso histórico', () => {
  it('curso esperado (nada mudou) é comum e sem desvios', () => {
    const s = newNightmare(3);
    const a = appraise(s, null, []);
    expect(a.feats).toEqual([]);
    expect(a.verdict).toBe('comum');
    expect(a.summary).toMatch(/curso esperado/);
  });

  it('salvar todos e resolver não é nota máxima automática; matar o monstro sozinho também não', () => {
    const s = newNightmare(3);
    s.flags['scenarioTicks'] = 1800 * 15; // depois da crise da água
    const all = appraise(s, 'evacuate_cistern', ALL);
    expect(all.deviation).toBe(9);
    expect(all.verdict).toBe('excelente');
    const k = newNightmare(3);
    k.flags['scenarioTicks'] = 1800 * 15;
    k.entities['creature']!.action = 'dead';
    const kill = appraise(k, 'repel_creature', []);
    expect(kill.verdict).toBe('comum');
    expect(kill.feats.map((f) => f.id)).toEqual(['cerco', 'criatura']);
  });

  it('gloriosa exige mudar várias coisas ao mesmo tempo', () => {
    const s = newNightmare(3);
    s.flags['tovin_confessed'] = true; s.flags['neral_yielded'] = true; s.flags['tovin_reassured'] = true;
    s.flags['scenarioTicks'] = 1800 * 8;
    const a = appraise(s, 'negotiate_exit', ALL);
    expect(a.verdict).toBe('glorioso');
    expect(a.deviation).toBeLessThanOrEqual(APPRAISAL_MAX);
  });

  it('repetir esquivas, golpes, conversas e exposição ao perigo não muda nada', () => {
    const s = newNightmare(3);
    s.flags['scenarioTicks'] = 1800 * 15;
    const before = appraise(s, 'evacuate_cistern', ['iara']);
    s.stats.dodges = 500; s.stats.hitsLanded = 500; s.stats.talks = 500; s.stats.threatTicks = 60 * 900; s.stats.actsUnderThreat = 99;
    expect(appraise(s, 'evacuate_cistern', ['iara'])).toEqual(before);
  });

  it('limiares fixos e determinísticos', () => {
    expect([0, 4.4, 4.5, 7.4, 7.5, 10.4, 10.5, APPRAISAL_MAX].map(verdictFor)).toEqual(['comum', 'comum', 'notavel', 'notavel', 'excelente', 'excelente', 'glorioso', 'glorioso']);
  });

  it('resolução real pela negociação registra a avaliação no estado, uma vez', () => {
    const s = newNightmare(13);
    interactWith(s, 'trava'); dispatch(s, { id: cid(), type: 'closeModal' });
    interactWith(s, 'registro'); dispatch(s, { id: cid(), type: 'closeModal' });
    talk(s, 'tovin', 'tovin_accuse');
    talk(s, 'neral', 'neral_confront');
    interactWith(s, 'sino');
    interactWith(s, 'portao_selado');
    interactWith(s, 'portao_selado');
    leaveVigilia(s);
    expect(s.phase).toBe('evaluation');
    const ap = s.evaluation!.appraisal!;
    expect(ap.feats.some((f) => f.id === 'verdade')).toBe(true);
    expect(['notavel', 'excelente', 'glorioso']).toContain(ap.verdict);
    const again = JSON.stringify(s.evaluation);
    dispatch(s, { id: 'continuar', type: 'closeModal' });
    dispatch(s, { id: 'continuar', type: 'closeModal' });
    expect(JSON.stringify(s.evaluation)).toBe(again);
    expect(s.chronicle.filter((e) => e.type === 'aspectGranted')).toHaveLength(1);
  });
});
