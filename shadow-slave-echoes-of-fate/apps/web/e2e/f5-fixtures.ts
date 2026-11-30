/**
 * F5 — pontos de partida gerados pelo próprio engine e importados pela interface (mesmo caminho do import real).
 * Fixtures só preparam o INÍCIO; o percurso é jogado por teclado/toque e cliques.
 */
import { createGame, dispatch, emptyInput, makeEnvelope, step, type GameState } from '../../../packages/engine/src/index';
import { finishNightmare } from '../../../packages/engine/src/evaluation';
import { adormecido as preparedSleeper, at as eat, choose, close as eclose, converse, prepareAndSleep } from '../../../packages/engine/test/f5-helpers';
import { interactWith, walkTo as ewalk } from '../../../packages/engine/test/bot';
import { emit } from '../../../packages/engine/src/events';
import { load, serialize } from '../../../packages/engine/src/game';

export type Aspect = 'asp_guardiao' | 'asp_cartografo' | 'asp_vazio';
const FLAW: Record<Aspect, string> = { asp_guardiao: 'flaw_hospitalidade', asp_cartografo: 'flaw_segredos', asp_vazio: 'flaw_vinculos' };
const RANK: Record<Aspect, number> = { asp_guardiao: 2, asp_cartografo: 3, asp_vazio: 6 };

function adormecido(aspect: Aspect, seed: string, mode: 'padrao' | 'cronica'): GameState {
  const s = createGame({ seed });
  let n = 0;
  const cmd = (type: 'beginNightmare' | 'closeModal') => dispatch(s, { id: `f5-${++n}`, type } as never);
  dispatch(s, { id: 'f5-c', type: 'createCharacter', payload: {
    name: 'Felipa Ferreira', appearance: { body: 1, hair: 1, skin: 1, hairColor: 2 }, origin: 'manutencao', aptitude: 'vigor',
    experiences: ['exp_arquivo', 'exp_irmaos', 'exp_promessa'], mode,
  } });
  cmd('beginNightmare'); cmd('closeModal');
  finishNightmare(s, 'evacuate_cistern');
  s.evaluation!.aspectId = aspect; s.evaluation!.aspectRank = RANK[aspect]; s.evaluation!.flawId = FLAW[aspect];
  cmd('closeModal');
  for (let i = 0; i < 12; i++) step(s, emptyInput(s.tick + 1));
  return s;
}

const env = (s: GameState, label: string) => JSON.stringify(makeEnvelope(load(serialize(s)), 'e2e', label));

/**
 * Save no formato da v0.4.5 de uma trajetória encerrada pelo antigo botão "Encerrar sessão (fim do MVP)":
 * fase 'ended', evento mvpComplete, sem Oren nem arquivo (a clínica da v0.4.5).
 */
export function legacyMvpEndSave(aspect: Aspect = 'asp_guardiao', mode: 'padrao' | 'cronica' = 'padrao'): string {
  const s = adormecido(aspect, `F5-legacy-${aspect}`, mode);
  delete s.entities['oren']; delete s.objects['arquivo_triagem']; delete s.abilities;
  s.inventory.push({ id: 'inv_estilhaco', itemId: 'estilhaco', qty: 2 });
  s.phase = 'ended';
  emit(s, 'mvpComplete', 'player', undefined, true);
  return JSON.stringify(makeEnvelope(JSON.parse(JSON.stringify(s)) as GameState, 'e2e', 'v0.4.5 fim do MVP'));
}

/** Início da Bacia (depois do solstício, travessia já vista), para testes de rota específicos. */
export function dreamStartSave(aspect: Aspect, studies: [string, string], mode: 'padrao' | 'cronica' = 'padrao', seed = 'F5-dream'): string {
  const s = adormecido(aspect, `${seed}-${aspect}`, mode);
  let n = 0;
  for (const d of studies) { s.knowledge.push(d); n++; }
  s.flags['prepStudies'] = n; s.flags['oren_briefed'] = true;
  // abre o leito e confirma o solstício como a interface faria
  s.modal = { kind: 'confirm', objectId: 'symptom_bed', title: 'Dormir até o solstício', lines: [], options: [{ id: 'solstice', label: 'Deitar' }, { id: 'close', label: 'Ainda não' }] };
  const ok = dispatch(s, { id: 'f5-sol', type: 'dialogChoice', payload: { optionId: 'solstice' } });
  if (!ok.ok || s.phase !== 'dream') throw new Error(`fixture: ${ok.reason}`);
  dispatch(s, { id: 'f5-close', type: 'closeModal' });
  return env(s, `F5 Bacia ${aspect}`);
}

/** Desperto gerado pelo engine com entradas de bot (rota da ponte + protocolo), para testes de HUD e habilidades. */
export function despertoSave(aspect: Aspect): string {
  const s = preparedSleeper(aspect, 61);
  prepareAndSleep(s, ['dos_protocolo', 'dos_rotas']);
  for (const id of ['haste_baixio', 'bolsa_batedor']) interactWith(s, id);
  ewalk(s, eat('torres', 14, 17), 3000, 20); interactWith(s, 'prancha_torres');
  ewalk(s, eat('ponte', 2, 12), 4000, 20); interactWith(s, 'marco_3'); eclose(s);
  ewalk(s, eat('ponte', 1, 12), 600, 14); for (let i = 0; i < 300; i++) ewalk(s, eat('ponte', 1, 12), 1, 14);
  ewalk(s, eat('ponte', 2, 7), 600, 14); ewalk(s, eat('ponte', 12, 7), 900, 10); interactWith(s, 'vao_ponte'); eclose(s);
  ewalk(s, eat('farol', 13, 12), 4000, 20);
  converse(s, 'portao_farol', 'brann_protocol');
  interactWith(s, 'gateway_farol'); choose(s, 'cross_gateway'); eclose(s);
  if (s.phase !== 'desperto') throw new Error('fixture Desperto falhou');
  return JSON.stringify(makeEnvelope(load(serialize(s)), 'e2e', `F5 Desperto ${aspect}`));
}
