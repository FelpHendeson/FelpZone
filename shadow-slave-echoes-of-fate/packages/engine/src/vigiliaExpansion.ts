import { vigilia } from '@eof/content';
import { makeEntity } from './entities';
import { spawnPoint } from './world';
import { setAction } from './combat';
import { emit } from './events';
import { finishNightmare } from './evaluation';
import { addItem, learn } from './scenario';
import type { GameState, MapObjectState } from './types';

/** F5.1 [O/A]: revisão da Vigília. Apenas provas iniciadas nesta versão adotam o novo percurso. */
export function setupVigilia(state: GameState): void {
  state.flags['vigiliaExpanded'] = true;
  // Um save antigo ainda na clínica começa uma prova nova, mas não contém os objetos desta revisão.
  for (const o of vigilia.objects) {
    if ((o.map !== 'oficina' && o.map !== 'estrada') || state.objects[o.id]) continue;
    state.objects[o.id] = { id: o.id, kind: o.kind, mapId: o.map, x: o.x, y: o.y, used: 0, ...(o.stock !== undefined ? { stock: o.stock } : {}) };
  }
  const tool = state.objects['caixote_ferramentas'];
  if (tool && !tool.removed) Object.assign(tool, { mapId: 'oficina', x: 18, y: 3 });
  const c = state.entities['creature']!;
  c.hp = c.hpMax = 100;
  c.protection = 7;
  for (const [id, spawn] of [['cria_a', 'ninho_a'], ['cria_b', 'ninho_b']] as const) {
    const pos = spawnPoint('oficina', spawn);
    state.entities[id] = makeEntity({ id, name: 'Cria de Sal', kind: 'creature', species: 'cre_saltling', mapId: 'oficina', pos,
      radius: 11, hp: 32, hpMax: 32, protection: 1, rankCoef: 1,
      ai: { mode: 'wander', timer: 0, home: { mapId: 'oficina', ...pos } } });
  }
}

export function vigiliaInteraction(s: GameState, o: MapObjectState): boolean {
  if (o.kind === 'pump') {
    s.modal = { kind: 'confirm', objectId: o.id, title: 'Roda da comporta',
      lines: s.flags['pumpFixed'] ? ['A roda está no batente. A água já não escapa pelo dreno.'] : ['O cano treme a cada volta da bomba. No chão, água limpa corre para uma grelha. A roda da comporta ficou aberta.', 'Fechá-la leva alguns segundos e faz barulho. A cisterna vai parar de perder água.'],
      options: [...(!s.flags['pumpFixed'] ? [{ id: 'pump_close', label: 'Fechar a comporta' }] : []), { id: 'close', label: 'Deixar a roda' }] };
    return true;
  }
  if (o.kind === 'nightmare_exit') {
    s.modal = { kind: 'confirm', objectId: o.id, title: 'Além da Vigília', lines: ['Atrás de você, a muralha estala. A estrada desce até sumir na neblina.', 'Não há outra ordem para esperar.'], options: [{ id: 'vigilia_leave', label: 'Deixar a Vigília para trás' }, { id: 'close', label: 'Ficar mais um pouco' }] };
    return true;
  }
  return false;
}

/** Chamado antes de limpar a confirmação: cancelar nunca executa a ação. */
export function vigiliaChoice(s: GameState, id: string): boolean {
  if (id === 'pump_close' && s.modal?.objectId === 'roda_bombas') {
    s.modal = undefined;
    const p = s.entities['player']!;
    setAction(p, 'interact', 180); p.interactTarget = 'roda_bombas'; p.noise = 180;
    return true;
  }
  if (id === 'vigilia_leave' && s.modal?.objectId === 'marco_estrada' && s.flags['nightmareAftermath']) {
    s.modal = undefined;
    finishNightmare(s, String(s.flags['resolution']));
    return true;
  }
  return false;
}

export function completePump(s: GameState): void {
  if (s.flags['pumpFixed']) return;
  s.flags['pumpFixed'] = true;
  learn(s, 'k_dreno_fechado');
  // Reserva devolvida ao refúgio, sem fabricar água infinita nem premiar cliques repetidos.
  if (s.objects['barril_alo']) s.objects['barril_alo'].stock = (s.objects['barril_alo'].stock ?? 0) + 2;
  addItem(s, 'cantil', 1);
  emit(s, 'warning', 'player', { text: 'O cano para de tremer. A água fica na cisterna. Iara precisa saber.' });
}

/** A resolução abre um último trecho jogável. Não mata nem ressuscita NPCs. */
export function beginVigiliaAftermath(s: GameState): void {
  s.flags['nightmareAftermath'] = true;
  const p = s.entities['player']!;
  p.mapId = 'estrada'; p.pos = spawnPoint('estrada', 'arrival'); p.vel = { x: 0, y: 0 };
  p.attack = undefined; p.buffered = undefined; p.interactTarget = undefined;
  setAction(p, 'idle', 0);
  for (const id of ['iara', 'neral', 'tovin', 'sela']) {
    const n = s.entities[id];
    if (!n || n.action === 'dead') continue;
    n.mapId = 'estrada'; n.pos = spawnPoint('estrada', id); n.vel = { x: 0, y: 0 };
    n.attack = undefined; setAction(n, 'idle', 0);
    if (n.ai) { n.ai.mode = 'escaped'; n.ai.intent = 'recolher'; }
  }
  // Saves novos têm o marco; fallback aditivo para snapshots desta mesma revisão.
  const def = vigilia.objects.find((o) => o.id === 'marco_estrada')!;
  s.objects[def.id] ??= { id: def.id, kind: def.kind, mapId: def.map, x: def.x, y: def.y, used: 0 };
  const alive = ['iara', 'neral', 'tovin', 'sela'].filter((id) => s.entities[id] && s.entities[id]!.action !== 'dead').length;
  s.modal = { kind: 'notice', title: 'A estrada sob a muralha', lines: [
    s.flags['resolution'] === 'repel_creature' ? 'O caçador não vai voltar. Ainda assim, ninguém quer passar outra noite dentro daquela muralha.' : 'O ar de fora corta o rosto. Por um momento, ninguém fala. O barulho da Vigília fica para trás.',
    alive ? `${['', 'Uma pessoa alcançou', 'Duas pessoas alcançaram', 'Três pessoas alcançaram', 'Quatro pessoas alcançaram'][alive]} a estrada com você. Há coisas que só vão conseguir dizer agora.` : 'Ninguém saiu com você. Há espaço de sobra na estrada.',
    'Fale com quem ficou e siga até o marco de pedra, a leste. A prova ainda não terminou.',
    'Há água junto às pedras e ataduras no alforje. Cuide dos ferimentos antes de seguir.',
  ], options: [{ id: 'close', label: 'Descer para a estrada' }] };
  emit(s, 'checkpoint', 'player', { map: 'estrada' });
}

export function aftermathGreeting(s: GameState, id: string): string[] | null {
  if (!s.flags['nightmareAftermath']) return null;
  const lines: Record<string, string[]> = {
    iara: [s.flags['pumpFixed'] ? 'Iara toma um gole, tampa o cantil e limpa a boca com a manga. “A bomba. Foi você que fechou o dreno, né? Eu ouvi o cano parar.”' : 'Iara conta as pessoas outra vez. “Passei a noite contando copos. Quase esqueci de contar quem ia beber.”', '“Senta um pouco se precisar. Daqui a pouco a gente anda.”'],
    neral: [s.flags['neral_yielded'] ? 'Neral olha as próprias mãos. “Eu sabia que tinha gente do lado de fora. Quando mandei fechar.”' : 'Neral está sem a correia do sino. Deixou-a pendurada no portão. “Achei que a muralha era a única coisa que eu podia segurar.”', 'Ele procura alguma coisa para acrescentar. Não encontra.'],
    tovin: [s.flags['tovin_reassured'] ? 'Tovin anda alguns passos ao seu lado antes de falar. “Eu achei que você ia esquecer. O que falou de me proteger.”' : s.flags['tovin_confessed'] ? 'Tovin abre a mão. Há um semicírculo vermelho onde a chave ficou apertada por horas. “Ainda parece que eu tô segurando.”' : 'Tovin tira a chave do bolso e olha para a muralha. “Acho que não vai mais precisar.” Ele deixa a chave numa pedra.', 'Ele enfia a mão vazia no bolso.'],
    sela: [s.flags['sela_canal'] ? 'Sela aponta a boca do dreno, longe, ao pé da muralha. “Eu disse que cabia. Só não sabia se você ia acreditar em mim.”' : 'Sela para no meio da estrada, como se esperasse alguém mandar que voltasse. Ninguém manda.', '“Não vou ficar devendo um caminho. Se a gente se encontrar de novo, eu mostro outro.”'],
  };
  return lines[id] ?? null;
}

export function aftermathTalk(s: GameState, id: string): void {
  const lines = aftermathGreeting(s, id);
  if (!lines) return;
  s.modal = { kind: 'dialog', npcId: id, title: s.entities[id]!.name, lines, options: [{ id: 'close', label: 'Voltar à estrada' }] };
  emit(s, 'dialog', id, { aftermath: true });
}
