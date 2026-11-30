/**
 * F5 — utilitários de teste. Fixtures só preparam o ponto de partida (Adormecido com um Aspecto escolhido);
 * a jornada em si é jogada por InputFrame e comandos de diálogo/confirmação, como na interface.
 */
import { createGame, dispatch, getPlayerView, step, TILE, type GameState } from '../src/index';
import { finishNightmare } from '../src/evaluation';
import { CREATION, cid, expectOk, frame, interactWith, walkTo } from './bot';
import type { TestAspect } from '../src/testField';

export function adormecido(aspectId: TestAspect, seed = 21, mode: 'padrao' | 'cronica' = 'padrao'): GameState {
  const s = createGame({ seed });
  expectOk(dispatch(s, { id: cid(), type: 'createCharacter', payload: { ...CREATION, mode } }));
  expectOk(dispatch(s, { id: cid(), type: 'beginNightmare' }));
  expectOk(dispatch(s, { id: cid(), type: 'closeModal' }));
  finishNightmare(s, 'evacuate_cistern');
  const a = { asp_guardiao: 2, asp_cartografo: 3, asp_vazio: 6 }[aspectId];
  s.evaluation!.aspectId = aspectId; s.evaluation!.aspectRank = a;
  s.evaluation!.flawId = { asp_guardiao: 'flaw_hospitalidade', asp_cartografo: 'flaw_segredos', asp_vazio: 'flaw_vinculos' }[aspectId];
  expectOk(dispatch(s, { id: cid(), type: 'closeModal' }));
  return s;
}

export const at = (mapId: string, tx: number, ty: number) => ({ mapId, x: tx * TILE + 16, y: ty * TILE + 16 });

/** Escolhe uma opção do modal aberto (diálogo/confirmação), como o botão da interface. */
export function choose(s: GameState, optionId: string): void {
  const r = dispatch(s, { id: cid(), type: 'dialogChoice', payload: { optionId } });
  if (!r.ok) throw new Error(`opção ${optionId} rejeitada: ${r.reason} (modal ${s.modal?.title})`);
}

export function close(s: GameState): void {
  if (s.modal) dispatch(s, { id: cid(), type: 'closeModal' });
}

/** Conversa: aproxima, abre o diálogo e escolhe as opções em ordem. */
export function converse(s: GameState, target: string, ...options: string[]): string[] {
  if (!interactWith(s, target)) throw new Error(`não alcançou ${target}`);
  let lines: string[] = [];
  for (const o of options) { choose(s, o); lines = s.modal?.lines ?? lines; }
  close(s);
  return lines;
}

/** Usa uma tecla (skill1/skill2) e devolve se foi executada (evento abilityUsed no tick). */
export function press(s: GameState, button: 'skill1' | 'skill2', aim?: { x: number; y: number }): boolean {
  const before = s.chronicle.filter((e) => e.type === 'abilityUsed').length;
  step(s, frame(s, { press: [button], aimX: aim?.x ?? 0, aimY: aim?.y ?? 0 }));
  for (let i = 0; i < 35; i++) step(s, frame(s));
  return s.chronicle.filter((e) => e.type === 'abilityUsed').length > before;
}

export function wait(s: GameState, ticks: number): void {
  for (let i = 0; i < ticks && !s.modal; i++) step(s, frame(s));
}

/** Preparação mínima pela interface: falar com Oren, estudar duas pastas e deitar para o solstício. */
export function prepareAndSleep(s: GameState, studies: [string, string]): void {
  converse(s, 'oren', 'oren_solstice');
  for (const d of studies) {
    if (!interactWith(s, 'arquivo_triagem')) throw new Error('arquivo inalcançável');
    choose(s, `study:${d}`);
    close(s);
  }
  if (!interactWith(s, 'symptom_bed')) throw new Error('leito inalcançável');
  choose(s, 'solstice');
  if (s.phase !== 'dream') throw new Error(`fase após o solstício: ${s.phase}`);
  close(s); // travessia
}

export { walkTo, interactWith, getPlayerView };
