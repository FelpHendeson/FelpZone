/**
 * BAL-04: simulação headless por seeds com estratégias de bot distintas.
 * Rápido por padrão (24 seeds). `SIM_SEEDS=1000 npm run simulate` para a bateria completa.
 */
import { describe, expect, it } from 'vitest';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dispatch, rngInit, rngNextU32, type GameState } from '../src/index';
import { cid, leaveVigilia, fightCreature, idle, interactWith, newNightmare, talk, tile, walkTo } from './bot';

type Strategy = 'evacuacao' | 'confronto' | 'negociacao' | 'passivo';
const STRATS: Strategy[] = ['evacuacao', 'confronto', 'negociacao', 'passivo'];

function close(s: GameState) { if (s.modal) dispatch(s, { id: cid(), type: 'closeModal' }); }

function play(seed: number, strat: Strategy): GameState {
  const s = newNightmare(seed);
  const r = rngInit(seed);
  try {
    if (strat === 'evacuacao') {
      interactWith(s, 'livro'); close(s);
      interactWith(s, 'caixote_ferramentas');
      if (rngNextU32(r) % 2) interactWith(s, 'sino');
      interactWith(s, 'pegadas'); close(s);
      talk(s, 'sela', 'sela_canal');
      interactWith(s, 'grade');
      talk(s, 'iara', 'iara_evacuate');
      interactWith(s, 'grade');
    } else if (strat === 'confronto') {
      if (rngNextU32(r) % 2) { interactWith(s, 'item_pederneira'); }
      walkTo(s, tile('cisterna', 13, 3), 4000, 16);
      fightCreature(s, 14000);
    } else if (strat === 'negociacao') {
      interactWith(s, 'trava'); close(s);
      interactWith(s, 'registro'); close(s);
      talk(s, 'tovin', 'tovin_accuse');
      talk(s, 'neral', 'neral_confront');
      if (rngNextU32(r) % 3) interactWith(s, 'sino');
      interactWith(s, 'portao_selado');
      interactWith(s, 'portao_selado');
    } else {
      // passivo: perambula e bebe água — não resolve o cerco
      for (let i = 0; i < 60 && s.phase === 'nightmare'; i++) {
        interactWith(s, 'barril_alo'); close(s);
        idle(s, 900);
      }
    }
  } catch { /* bot travou (ex.: NPC morto): registra resultado como está */ }
  leaveVigilia(s);
  // completa o tempo sem resolver
  let guard = 0;
  while (s.phase === 'nightmare' && guard++ < 40) { close(s); idle(s, 1800); }
  return s;
}

const N = Number(process.env['SIM_SEEDS'] ?? 24);

describe('BAL-04 simulação headless', () => {
  it(`${N} seeds × estratégias: sem softlock, rotas resolvem, falha é possível`, () => {
    const rows: { seed: number; strat: Strategy; outcome: string; minute: number; cause?: string; hp: number; risco: number | null; nota: number | null }[] = [];
    for (let i = 0; i < N; i++) {
      const seed = 1000 + i;
      const strat = STRATS[i % STRATS.length]!;
      const s = play(seed, strat);
      const outcome = s.phase === 'evaluation' ? String(s.flags['resolution']) : s.phase === 'ended' ? 'morte' : s.phase;
      rows.push({ seed, strat, outcome, minute: Math.floor(Number(s.flags['scenarioTicks'] ?? 0) / 1800), cause: s.deathCause, hp: Math.round(s.entities['player']?.hp ?? 0), risco: s.evaluation?.dimensions.risco ?? null, nota: s.evaluation?.score ?? null });
      // sem softlock: toda partida termina em avaliação ou fim
      expect(['evaluation', 'ended']).toContain(s.phase);
    }
    const by = (st: Strategy) => rows.filter((r) => r.strat === st);
    const winRate = (st: Strategy) => by(st).filter((r) => r.outcome !== 'morte').length / Math.max(1, by(st).length);
    const summary = {
      seeds: N,
      conclusao: rows.filter((r) => r.outcome !== 'morte').length / rows.length,
      porEstrategia: Object.fromEntries(STRATS.map((st) => {
        const ok = by(st).filter((r) => r.risco !== null);
        const avg = (k: 'risco' | 'nota') => (ok.length ? Math.round((ok.reduce((a, r) => a + (r[k] ?? 0), 0) / ok.length) * 1000) / 1000 : null);
        return [st, { taxa: winRate(st), n: by(st).length, riscoMedio: avg('risco'), notaMedia: avg('nota') }];
      })),
      causasDeMorte: rows.filter((r) => r.cause).reduce<Record<string, number>>((acc, r) => { acc[r.cause!] = (acc[r.cause!] ?? 0) + 1; return acc; }, {}),
      resolucoes: rows.reduce<Record<string, number>>((acc, r) => { acc[r.outcome] = (acc[r.outcome] ?? 0) + 1; return acc; }, {}),
    };
    if (process.env['SIM_OUT']) {
      mkdirSync('docs/evidencias', { recursive: true });
      writeFileSync(process.env['SIM_OUT'], JSON.stringify({ summary, rows }, null, 2));
    }
    console.log(JSON.stringify(summary));
    // ao menos duas resoluções distintas aparecem e a estratégia passiva nunca conclui
    expect(Object.keys(summary.resolucoes).filter((k) => k !== 'morte').length).toBeGreaterThanOrEqual(2);
    expect(winRate('passivo')).toBe(0);
  }, 600_000);
});
