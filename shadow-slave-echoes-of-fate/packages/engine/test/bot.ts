/**
 * Bot de teste: joga apenas por InputFrame/Command, como um jogador real (sem tocar no estado).
 */
import {
  buttonBit, CREATURE, createGame, dispatch, emptyInput, findPathLocal, getPlayerView, mapRoute, step, TILE,
  type ActionButton, type CharacterCreation, type GameState, type InputFrame,
} from '../src/index';
import { exitCenter } from '../src/world';

export const CREATION: CharacterCreation = {
  name: 'Teste', appearance: { body: 1, hair: 0, skin: 1, hairColor: 2 }, origin: 'manutencao', aptitude: 'vigor',
  experiences: ['exp_arquivo', 'exp_irmaos', 'exp_promessa'], mode: 'padrao',
};

let cmdSeq = 0;
export const cid = () => `cmd${++cmdSeq}`;

export function newNightmare(seed = 7): GameState {
  const s = createGame({ seed });
  expectOk(dispatch(s, { id: cid(), type: 'createCharacter', payload: CREATION }));
  expectOk(dispatch(s, { id: cid(), type: 'beginNightmare' }));
  expectOk(dispatch(s, { id: cid(), type: 'closeModal' }));
  return s;
}

export function expectOk(r: { ok: boolean; reason?: string }): void {
  if (!r.ok) throw new Error(`comando rejeitado: ${r.reason}`);
}

export function frame(s: GameState, opts: Partial<InputFrame> & { press?: ActionButton[]; hold?: ActionButton[] } = {}): InputFrame {
  const f = emptyInput(s.tick + 1);
  f.moveX = opts.moveX ?? 0;
  f.moveY = opts.moveY ?? 0;
  f.aimX = opts.aimX ?? 0;
  f.aimY = opts.aimY ?? 0;
  for (const b of opts.press ?? []) f.pressed |= buttonBit(b);
  for (const b of opts.hold ?? []) f.held |= buttonBit(b);
  return f;
}

export function idle(s: GameState, ticks: number): void {
  for (let i = 0; i < ticks; i++) step(s, frame(s));
}

/** A revisão da Vigília só termina após a saída jogável; o bot usa a interação real. */
export function leaveVigilia(s: GameState): void {
  if (!s.flags['nightmareAftermath'] || s.phase !== 'nightmare') return;
  if (s.modal) expectOk(dispatch(s, { id: cid(), type: 'closeModal' }));
  if (!interactWith(s, 'marco_estrada', 4000)) {
    if ((s.phase as string) === 'ended') return; // ferimentos podem matar durante a saída; não é softlock
    throw new Error('não alcançou a saída da Vigília');
  }
  expectOk(dispatch(s, { id: cid(), type: 'dialogChoice', payload: { optionId: 'vigilia_leave' } }));
}

const player = (s: GameState) => s.entities['player']!;

/** Caminha até um ponto (multi-mapa). Retorna true se chegou. */
export function walkTo(s: GameState, goal: { mapId: string; x: number; y: number }, maxTicks = 4000, within = 10, sprint = false): boolean {
  // para quando a fase muda (fim da prova, morte); F5: vale para qualquer fase viva (nightmare, dream, awakened…)
  const phase0 = s.phase === 'evaluation' || s.phase === 'ended' ? 'nightmare' : s.phase;
  for (let t = 0; t < maxTicks; t++) {
    const p = player(s);
    if (p.action === 'dead' || s.phase !== phase0) return false;
    if (s.modal) dispatch(s, { id: cid(), type: 'closeModal' });
    let target = goal as { x: number; y: number };
    if (p.mapId !== goal.mapId) {
      const route = mapRoute(s, p.mapId, goal.mapId);
      if (!route || !route[0]) return false;
      const c = exitCenter(p.mapId, route[0].exitId);
      // atravessa a saída: alvo um pouco além do centro
      target = c;
    } else if (Math.hypot(p.pos.x - goal.x, p.pos.y - goal.y) <= within) return true;
    const path = findPathLocal(s, p.mapId, p.pos, target, p.radius);
    let next = path?.[0] ?? target;
    if (path && path.length > 1 && Math.hypot(next.x - p.pos.x, next.y - p.pos.y) < 6) next = path[1]!;
    const dx = next.x - p.pos.x;
    const dy = next.y - p.pos.y;
    const l = Math.hypot(dx, dy) || 1;
    step(s, frame(s, { moveX: dx / l, moveY: dy / l, hold: sprint ? ['sprint'] : [] }));
  }
  return false;
}

export const tile = (mapId: string, tx: number, ty: number) => ({ mapId, x: tx * TILE + 16, y: ty * TILE + 16 });

/** Interage com o objeto/NPC indicado: aproxima, pressiona interagir e aguarda canalização. */
export function interactWith(s: GameState, id: string, maxTicks = 3000): boolean {
  for (let attempt = 0; attempt < 6; attempt++) {
    const o = s.objects[id];
    const n = s.entities[id];
    const goal = o ? tile(o.mapId, o.x, o.y) : n ? { mapId: n.mapId, x: n.pos.x, y: n.pos.y } : null;
    if (!goal) return false;
    walkTo(s, goal, maxTicks, o ? 30 : 30);
    // aproximação fina
    for (let i = 0; i < 40; i++) {
      const v = getPlayerView(s);
      if (v.interactPrompt?.objectId === id) break;
      const p = player(s);
      const tgt = s.objects[id] ? tile(s.objects[id]!.mapId, s.objects[id]!.x, s.objects[id]!.y) : { x: s.entities[id]!.pos.x, y: s.entities[id]!.pos.y };
      const dx = tgt.x - p.pos.x; const dy = tgt.y - p.pos.y; const l = Math.hypot(dx, dy) || 1;
      step(s, frame(s, { moveX: dx / l, moveY: dy / l }));
    }
    if (getPlayerView(s).interactPrompt?.objectId !== id) continue;
    step(s, frame(s, { press: ['interact'] }));
    // aguarda canalização
    for (let i = 0; i < 400 && player(s).action === 'interact'; i++) step(s, frame(s));
    return true;
  }
  return false;
}

export function talk(s: GameState, npcId: string, optionId: string): string[] {
  if (!interactWith(s, npcId)) throw new Error(`não alcançou ${npcId}`);
  if (s.modal?.npcId !== npcId) throw new Error(`modal errado: ${s.modal?.title}`);
  const r = dispatch(s, { id: cid(), type: 'dialogChoice', payload: { optionId } });
  if (!r.ok) throw new Error(`opção ${optionId} rejeitada: ${r.reason}`);
  const lines = s.modal?.lines ?? [];
  dispatch(s, { id: cid(), type: 'closeModal' });
  return lines;
}

/** Combate simples: aproxima, ataca, esquiva no telegraph. */
export function fightCreature(s: GameState, maxTicks = 9000): boolean {
  for (let t = 0; t < maxTicks; t++) {
    const p = player(s);
    const c = s.entities['creature']!;
    if (c.action === 'dead') return true;
    if (s.phase !== 'nightmare') return false;
    if (p.action === 'dead') return false;
    if (s.modal) dispatch(s, { id: cid(), type: 'closeModal' });
    if (c.mapId !== p.mapId) { walkTo(s, { mapId: c.mapId, x: c.pos.x, y: c.pos.y }, 60, 40); continue; }
    if (p.action === 'idle' || p.action === 'move') {
      if (p.hp < 80 && s.inventory.some((i) => i.itemId === 'bandagem') && p.wounds.some((w) => !w.treated)) dispatch(s, { id: cid(), type: 'useItem', payload: { itemId: 'bandagem' } });
      if (s.needs.thirst > 65 && s.inventory.some((i) => i.itemId === 'cantil')) dispatch(s, { id: cid(), type: 'useItem', payload: { itemId: 'cantil' } });
    }
    const dx = c.pos.x - p.pos.x; const dy = c.pos.y - p.pos.y; const d = Math.hypot(dx, dy) || 1;
    // A expansão exige reservar fôlego; repetir esquiva durante outra esquiva gasta o buffer sem intenção.
    if (p.action === 'dodge') { step(s, frame(s, { aimX: dx, aimY: dy })); continue; }
    if (p.stamina < 45 && c.action !== 'windup' && c.action !== 'active' && p.action !== 'windup' && p.action !== 'active') {
      step(s, frame(s, { moveX: -dx / d, moveY: -dy / d, aimX: dx, aimY: dy })); continue;
    }
    if (c.action === 'windup' && d < 110) {
      // F4.5: a criatura corrige a mira nos primeiros 2/3 da antecipação; esquivar cedo não adianta.
      // Esquiva lateral só no último terço; antes disso, espera fora da linha.
      if (c.actionTicks <= Math.floor(CREATURE.windup / 3)) step(s, frame(s, { moveX: -dy / d, moveY: dx / d, aimX: dx, aimY: dy, press: ['dodge'] }));
      else step(s, frame(s, { aimX: dx, aimY: dy }));
      continue;
    }
    if (c.action === 'recovery' || c.action === 'stagger') {
      // janela de punição: contorna para as juntas (atrás) e golpeia pesado
      const bx = c.pos.x - c.facing.x * 34 - p.pos.x; const by = c.pos.y - c.facing.y * 34 - p.pos.y; const bd = Math.hypot(bx, by) || 1;
      if (bd > 12 && c.actionTicks > 12) step(s, frame(s, { moveX: bx / bd, moveY: by / bd, aimX: dx, aimY: dy }));
      else if (d > 52) step(s, frame(s, { moveX: dx / d, moveY: dy / d, aimX: dx, aimY: dy }));
      else step(s, frame(s, { aimX: dx, aimY: dy, press: [p.stamina > 30 ? 'attackHeavy' : 'attackLight'] }));
      continue;
    }
    if (d > 100) { step(s, frame(s, { moveX: dx / d, moveY: dy / d, aimX: dx, aimY: dy })); continue; }
    // mantém distância esperando o telegraph
    step(s, frame(s, { aimX: dx, aimY: dy }));
  }
  return s.entities['creature']!.action === 'dead';
}
