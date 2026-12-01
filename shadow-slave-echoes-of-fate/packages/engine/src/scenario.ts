import { catalog, clueById, itemById, npcDefById, objectDefById } from '@eof/content';
import { SCENARIO_MINUTE_TICKS, TILE, msToTicks } from './constants';
import { dist, type Vec } from './math';
import { globalNoise, inLight, ringBell } from './ai';
import { setAction } from './combat';
import { emit } from './events';
import { lineOfSight } from './world';
import type { Entity, GameState, Modal } from './types';
import { finishNightmare } from './evaluation';
import { aftermathTalk, beginVigiliaAftermath, completePump, vigiliaChoice, vigiliaInteraction } from './vigiliaExpansion';
import { F5_DIALOGS, buildF5Dialog, completeF5Channel, f5Choice, f5ObjectLabel, openF5Dialog, startF5Interaction } from './dream';

// ---------------------------------------------------------------- inventário

export function hasItem(state: GameState, itemId: string, qty = 1): boolean {
  return (state.inventory.find((s) => s.itemId === itemId)?.qty ?? 0) >= qty;
}

export function addItem(state: GameState, itemId: string, qty: number): void {
  if (qty <= 0) return;
  const s = state.inventory.find((x) => x.itemId === itemId);
  if (s) s.qty += qty;
  else state.inventory.push({ id: `inv_${itemId}`, itemId, qty });
}

/** Remove quantidade; rejeita se faltar (estoque nunca negativo — ECO/QA-14). */
export function removeItem(state: GameState, itemId: string, qty: number): boolean {
  const s = state.inventory.find((x) => x.itemId === itemId);
  if (!s || s.qty < qty || qty <= 0) return false;
  s.qty -= qty;
  if (s.qty === 0) state.inventory = state.inventory.filter((x) => x !== s);
  return true;
}

export function know(state: GameState, id: string): boolean {
  return state.knowledge.includes(id);
}

export function learn(state: GameState, id: string): void {
  if (!state.knowledge.includes(id)) state.knowledge.push(id);
}

const minuteOf = (state: GameState) => Math.floor(Number(state.flags['scenarioTicks'] ?? 0) / SCENARIO_MINUTE_TICKS);

// ---------------------------------------------------------------- interação

export function interactReach(state: GameState): number {
  return state.character?.aptitude === 'atencao' ? 58 : 44;
}

export interface Interactable { kind: 'object' | 'npc'; id: string; label: string; pos: Vec }

export function findInteractable(state: GameState, p: Entity): Interactable | null {
  const reach = interactReach(state);
  const score = (pos: Vec, d: number) => {
    const dx = pos.x - p.pos.x; const dy = pos.y - p.pos.y; const l = Math.sqrt(dx * dx + dy * dy) || 1;
    return d - 22 * ((dx * p.facing.x + dy * p.facing.y) / l);
  };
  let best: Interactable | null = null;
  let bestD = Infinity;
  for (const id of Object.keys(state.objects).sort()) {
    const o = state.objects[id]!;
    if (o.mapId !== p.mapId || o.removed) continue;
    const pos = { x: o.x * TILE + TILE / 2, y: o.y * TILE + TILE / 2 };
    const d = dist(pos, p.pos);
    if (d > reach + 14) continue;
    // grades, portões e o vão da ponte ficam no próprio obstáculo: a linha de visão termina neles
    if (o.kind !== 'grate' && o.kind !== 'gate' && o.kind !== 'citadel_gate' && o.kind !== 'gap' && !lineOfSight(state, p.mapId, p.pos, pos)) continue;
    const sc = score(pos, d);
    if (sc < bestD) { bestD = sc; best = { kind: 'object', id, label: objectLabel(state, id), pos }; }
  }
  for (const id of Object.keys(state.entities).sort()) {
    const n = state.entities[id]!;
    if (n.kind !== 'npc' || n.mapId !== p.mapId || n.action === 'dead' || (n.ai?.mode === 'escaped' && !state.flags['nightmareAftermath'])) continue;
    const d = dist(n.pos, p.pos);
    if (d > reach + 10) continue;
    const sc = score(n.pos, d);
    if (sc < bestD) { bestD = sc; best = { kind: 'npc', id, label: `Falar com ${n.name}`, pos: n.pos }; }
  }
  return best;
}

export function objectLabel(state: GameState, id: string): string {
  const o = state.objects[id]!;
  const def = objectDefById[id];
  const base = def?.label ?? o.label ?? id;
  const f5 = f5ObjectLabel(state, o);
  if (f5) return f5;
  switch (o.kind) {
    case 'symptom_bed': return state.phase === 'awakened' ? 'Dormir até o solstício' : base;
    case 'brazier': return o.lit ? 'Braseiro aceso' : 'Acender braseiro';
    case 'grate': return o.open ? 'Entrar no canal antigo' : 'Forçar a grade';
    case 'gate': return o.open ? 'Atravessar o portão' : 'Abrir o portão';
    case 'barrel': return `${base} (${o.stock ?? 0})`;
    case 'bell': return 'Tocar o sino';
    case 'clue': return `Examinar: ${base}`;
    case 'item': return `Pegar: ${base}`;
    default: return base;
  }
}

function notice(state: GameState, title: string, lines: string[]): void {
  state.modal = { kind: 'notice', title, lines, options: [{ id: 'close', label: 'Continuar' }] };
}

function channel(state: GameState, p: Entity, objectId: string, ms: number, noise: number): void {
  const factor = state.character?.origin === 'manutencao' ? 0.75 : 1;
  setAction(p, 'interact', msToTicks(ms * factor));
  p.interactTarget = objectId;
  p.noise = Math.max(p.noise, noise);
}

/** Inicia interação. Ações instantâneas resolvem aqui; canalizadas completam em completeChannel. */
export function startInteraction(state: GameState, p: Entity): void {
  if (p.action !== 'idle' && p.action !== 'move' && p.action !== 'sprint') return;
  const target = findInteractable(state, p);
  if (!target) return;
  if (state.phase === 'nightmare' && threatPerceived(state, p)) state.stats.actsUnderThreat = (state.stats.actsUnderThreat ?? 0) + 1;
  if (target.kind === 'npc') { openDialog(state, target.id); return; }
  const o = state.objects[target.id]!;
  const def = objectDefById[o.id];
  if (state.flags['testField'] === true && o.label) {
    state.modal = { kind: 'inspect', objectId: o.id, title: o.label, lines: ['Objeto do campo de testes. Serve de referência de posição para comparar alcance e linha de visão.'], options: [{ id: 'close', label: 'Fechar' }] };
    return;
  }
  if (startF5Interaction(state, p, o)) return;
  if (vigiliaInteraction(state, o)) return;
  switch (o.kind) {
    case 'poster':
      state.modal = { kind: 'inspect', objectId: o.id, title: def?.label ?? 'Cartaz', lines: [def?.text ?? ''], options: [{ id: 'close', label: 'Fechar' }] };
      break;
    case 'barrel': {
      if ((o.stock ?? 0) <= 0) { notice(state, 'Barril vazio', ['Não resta água aqui.']); break; }
      o.stock = (o.stock ?? 0) - 1;
      state.needs.thirst = Math.max(0, state.needs.thirst - 50);
      emit(state, 'drink', p.id, { object: o.id, left: o.stock });
      break;
    }
    case 'symptom_bed':
      state.modal = {
        kind: 'confirm', objectId: o.id, title: 'Leito de observação',
        lines: ['A febre aperta as têmporas. Se você se deitar, o sono virá — e com ele a prova.', 'Esta escolha é irreversível.'],
        options: [{ id: 'sleep', label: 'Deitar e ceder ao sono' }, { id: 'close', label: 'Ainda não' }],
      };
      break;
    case 'clue': {
      const clue = def?.clue ? clueById[def.clue] : undefined;
      if (!clue) break;
      const first = !know(state, clue.id);
      learn(state, clue.id);
      if (first) { state.stats.cluesInspected++; emit(state, 'clueFound', p.id, { clue: clue.id }); }
      state.modal = { kind: 'inspect', objectId: o.id, title: clue.title, lines: [clue.text], options: [{ id: 'close', label: 'Guardar na memória' }] };
      break;
    }
    case 'bed':
      state.modal = {
        kind: 'confirm', objectId: o.id, title: 'Descansar',
        lines: ['Descansar avança 1 minuto de cenário (30 s de vigília). O mundo continua sem você.', 'Reduz fadiga. Rejeitado se houver ameaça percebida.'],
        options: [{ id: 'rest', label: 'Descansar' }, { id: 'close', label: 'Cancelar' }],
      };
      break;
    case 'item': {
      if (o.removed) break; // idempotente
      o.removed = true;
      addItem(state, def!.item!, def!.qty ?? 1);
      emit(state, 'itemPicked', p.id, { item: def!.item!, qty: def!.qty ?? 1, object: o.id });
      break;
    }
    case 'grate': {
      if (!o.open) {
        if (!hasItem(state, 'pe_de_cabra')) { notice(state, 'Grade do canal', ['A ferrugem prendeu as barras. Com uma alavanca, talvez.']); break; }
        channel(state, p, o.id, 3000, 180);
        break;
      }
      // grade aberta = entrada do canal antigo
      if (!state.flags['evacuating']) {
        notice(state, 'Canal antigo', ['O canal sai do outro lado da muralha. Mas fugir sozinho deixa as outras quatro pessoas presas aqui dentro.', 'Quem cuida da água teria que conduzir a saída.']);
        break;
      }
      resolve(state, 'evacuate_cistern');
      break;
    }
    case 'brazier':
      if (o.lit) break;
      if (!hasItem(state, 'pederneira')) { notice(state, 'Braseiro', ['Há carvão, mas nada para acendê-lo.']); break; }
      channel(state, p, o.id, 1500, 40);
      break;
    case 'bell':
      channel(state, p, o.id, 900, 400);
      break;
    case 'gate': {
      if (o.open) { resolve(state, 'negotiate_exit'); break; }
      if (!hasItem(state, 'chave_portao')) { notice(state, 'Portão selado', ['A fechadura exige a chave. Alguém a guardou.']); break; }
      const neral = state.entities['neral'];
      const blocking = neral && neral.action !== 'dead' && !state.flags['neral_yielded'] && neral.mapId === 'portao';
      if (blocking) { notice(state, 'Neral', ['“Larga essa chave. Enquanto eu comandar esta muralha, o portão fica fechado.”', 'Ele está de guarda. É preciso tirar dele o comando — ou esperar que se afaste.']); break; }
      state.flags['gate_opening'] = true;
      channel(state, p, o.id, 4000, 260);
      const c = state.entities['creature'];
      if (!(c && c.ai?.mode === 'distracted')) globalNoise(state, { mapId: 'portao', x: o.x * TILE + 16, y: o.y * TILE + 16 });
      break;
    }
    default:
      break;
  }
}

export function completeChannel(state: GameState, p: Entity): void {
  const id = p.interactTarget;
  p.interactTarget = undefined;
  if (!id) return;
  const o = state.objects[id];
  if (!o) return;
  switch (o.kind) {
    case 'pump': completePump(state); break;
    case 'grate':
      o.open = true;
      emit(state, 'grateOpened', p.id, undefined, true);
      if (state.flags['iara_convinced'] && !state.flags['evacuating']) startEvacuation(state);
      break;
    case 'brazier': {
      o.lit = true;
      const lit = Object.values(state.objects).filter((x) => x.kind === 'brazier' && x.lit).length;
      emit(state, 'braziersLit', p.id, { count: lit });
      if (!state.stats.approaches.includes('luz')) state.stats.approaches.push('luz');
      break;
    }
    case 'bell':
      ringBell(state);
      state.flags['bell_rung_tick'] = state.tick;
      emit(state, 'bellRung', p.id);
      if (!state.stats.approaches.includes('distracao')) state.stats.approaches.push('distracao');
      break;
    case 'gate':
      o.open = true;
      state.flags['gate_opening'] = false;
      emit(state, 'gateOpened', p.id, undefined, true);
      break;
    default:
      completeF5Channel(state, p, o);
      break;
  }
}

function startEvacuation(state: GameState): void {
  state.flags['evacuating'] = true;
  emit(state, 'evacuation', 'iara', undefined, true);
  if (!state.stats.approaches.includes('evacuacao')) state.stats.approaches.push('evacuacao');
}

// ---------------------------------------------------------------- diálogos (handlers tipados)

interface DialogOption { id: string; label: string; available: (s: GameState) => boolean; apply: (s: GameState) => string[] }

const trust = (s: GameState, id: string) => s.entities[id]?.ai?.trust ?? 0;
const addTrust = (s: GameState, id: string, v: number) => {
  const ai = s.entities[id]?.ai;
  if (ai) ai.trust = Math.max(-100, Math.min(100, (ai.trust ?? 0) + v));
};
const once = (s: GameState, flag: string) => { if (s.flags[flag]) return false; s.flags[flag] = true; return true; };

const DIALOGS: Record<string, { greeting: (s: GameState) => string; options: DialogOption[] }> = {
  dalva: {
    greeting: (s) => s.phase === 'desperto'
      ? '“Desperto. Vi pouca gente voltar com esse olhar.”'
      : s.phase === 'awakened'
        ? 'Dalva larga a caneta quando você se mexe. “Calma. Não levanta de uma vez. Você arrancou o soro duas vezes enquanto dormia.”'
        : 'Dalva encosta os dedos no seu pulso e olha o relógio. “Tá mais rápido. Você conseguiu dormir alguma coisa desde ontem?”',
    options: [
      { id: 'dalva_ask', label: 'O que acontece quando eu dormir?', available: (s) => s.phase === 'symptoms',
        apply: () => ['“Eu queria ter uma resposta melhor. É uma prova, mas eu não sei qual vai ser a sua.”', 'Ela afrouxa a pulseira de observação. “Se encontrar gente lá dentro, escuta. Você não precisa resolver tudo batendo.”'] },
      { id: 'dalva_after', label: 'E agora?', available: (s) => s.phase === 'awakened',
        apply: () => ['“Primeiro, água. Depois você me conta o que conseguir.”', '“Oren, da Diretoria, tá na sala norte. Ele vai falar do solstício. Eu já pedi pra esperar você comer, mas pode ir quando estiver de pé.”'] },
      { id: 'dalva_nightmare', label: 'Tinha gente lá. Parecia de verdade.', available: (s) => s.phase === 'awakened',
        apply: (s) => [s.evaluation?.survivors.length ? '“Você lembra o nome de alguém?” Dalva espera. Não pega a caneta. “Pode falar. Eu tô ouvindo.”' : 'Dalva puxa a cadeira para perto. “Não precisa me contar tudo agora.”', '“Tem gente que acorda achando que foi só um sonho. Depois passa dias esperando ouvir uma voz de lá. Você não é o primeiro.”'] },
      { id: 'dalva_exit', label: 'Posso sair da clínica?', available: (s) => s.phase === 'awakened',
        apply: () => ['“Não antes do solstício. Porta de triagem só abre com ordem médica, e a minha ordem é você ficar.”'] },
      { id: 'dalva_others', label: 'Mais alguém do meu solstício voltou?', available: (s) => s.phase === 'desperto',
        apply: (s) => [s.flags['ilseOutcome'] === 'farol' ? '“Uma moça chamada Ilse acordou na ala leste, pouco depois de você. Perguntou se você estava bem.”' : '“Do seu turno, ninguém mais acordou. Ainda.”'] },
    ],
  },
  iara: {
    greeting: (s) => minuteOf(s) >= 12
      ? '“Acabou. A cisterna tá raspando o fundo. Mais umas horas e alguém cai de sede antes daquela coisa achar a gente.”'
      : 'Iara segura uma caneca contra a luz. Não chega à metade. “A bomba tá ligada desde a troca de turno. Olha isso.” Ela bate com a unha no estanho. “Você é da manutenção, não é?”',
    options: [
      { id: 'iara_ask', label: 'Por que a água some tão rápido?', available: () => true,
        apply: (s) => { if (once(s, 'iara_ask')) addTrust(s, 'iara', 4); learn(s, 'k_agua'); return ['“Sei o que você tá pensando. Não, ninguém andou pegando escondido. Eu anoto até o que derrama.”', s.flags['vigiliaExpanded'] ? '“O livro tá ali. E a oficina fica ao sul do corredor. A bomba não costuma fazer aquele barulho.”' : '“O livro tá ali, se quiser conferir. A conta fecha. O nível é que não.”']; } },
      { id: 'iara_pump', label: 'Fechei o dreno. A água parou de escapar.', available: (s) => !!s.flags['pumpFixed'] && !s.flags['iara_pump'],
        apply: (s) => { s.flags['iara_pump'] = true; addTrust(s, 'iara', 12); return ['Iara pousa a caneca. Fica escutando por um instante. “Parou mesmo.”', '“Obrigada. Vai dar pra encher os cantis de quem sair. Agora só falta fazer o capitão deixar.”']; } },
      { id: 'iara_evacuate', label: 'Tem um canal velho debaixo da cisterna. Dá pra sair por ele.',
        available: (s) => !s.flags['iara_convinced'] && (know(s, 'clue_pegadas') || know(s, 'clue_bombas') || !!s.flags['sela_canal']),
        apply: (s) => {
          const evidence = (know(s, 'clue_livro') ? 1 : 0) + (know(s, 'clue_pegadas') ? 1 : 0) + (know(s, 'clue_bombas') ? 1 : 0) + (s.flags['sela_canal'] ? 1 : 0);
          if (evidence < 2 && trust(s, 'iara') < 20) { return ['“Você viu a saída ou tá achando que ela existe? Não é a mesma coisa.”', '“Confere as pegadas perto da grade. Ou fala com a mulher que apareceu molhada ontem. Preciso de alguma coisa além de um desenho.”']; }
          s.flags['iara_convinced'] = true;
          addTrust(s, 'iara', 10);
          emit(s, 'promise', 'player', { npc: 'iara', promise: 'abrir_canal' });
          if (s.objects['grade']?.open) { startEvacuation(s); return ['“Então é agora. Eu junto todo mundo; você mantém aquilo longe da grade.”']; }
          return ['“Tá. Abre aquela grade e eu levo todo mundo.”', '“Vai precisar de uma alavanca. Aquela ferrugem não solta na mão.”'];
        } },
      { id: 'iara_go', label: 'A grade tá aberta. Chama todo mundo.',
        available: (s) => !!s.flags['iara_convinced'] && !s.flags['evacuating'] && !!s.objects['grade']?.open,
        apply: (s) => { startEvacuation(s); return ['“Já vou. Não deixa aquilo chegar perto do canal.”']; } },
      { id: 'iara_water', label: 'Me arruma um pouco de água?', available: (s) => !s.flags['iara_water'] && trust(s, 'iara') >= 10,
        apply: (s) => { s.flags['iara_water'] = true; addItem(s, 'cantil', 1); addTrust(s, 'iara', -3); const ai = s.entities['iara']?.ai; if (ai) ai.debt = (ai.debt ?? 0) + 1; return ['“Toma. E lembra que é a cota de outra pessoa.”']; } },
    ],
  },
  neral: {
    greeting: (s) => s.flags['neral_yielded'] ? 'Neral se afasta da passagem. “A chave é com você.”' : 'Neral está consertando a fivela do escudo. A tira já arrebentou uma vez. “Se foi a Iara que mandou, a resposta continua sendo não.”',
    options: [
      { id: 'neral_ask', label: 'Por que o portão foi selado?', available: () => true,
        apply: (s) => { if (once(s, 'neral_ask')) addTrust(s, 'neral', 3); return ['“Na última vigília, seis saíram pra buscar lenha. Um voltou. Ele ficou batendo até a mão quebrar.”', 'Ele passa a tira por dentro da fivela. “A gente abriu. Foi assim que a cisterna ficou daquele jeito.”']; } },
      { id: 'neral_resist', label: 'Vamos atrás da criatura. Juntos.', available: (s) => !s.flags['resistance'] && !s.flags['neral_yielded'],
        apply: (s) => {
          const c = s.entities['creature'];
          const ok = trust(s, 'neral') >= 8 || minuteOf(s) >= 12 || s.stats.hitsLanded > 0 || (c !== undefined && c.hp < c.hpMax);
          if (!ok) { if (once(s, 'neral_refused')) addTrust(s, 'neral', 2); return ['Ele olha para o cano na sua mão, depois para o próprio escudo. “Eu mal consigo levantar isso.”', '“A coisa recua do fogo. Se acender os braseiros e achar um jeito de ferir, eu consigo ajudar.”']; }
          s.flags['resistance'] = true;
          if (!s.stats.approaches.includes('alianca')) s.stats.approaches.push('alianca');
          emit(s, 'promise', 'player', { npc: 'neral', promise: 'resistencia' });
          return ['“Tá. Ela foge da luz: acende os braseiros da cisterna e eu seguro a atenção dela.”'];
        } },
      { id: 'neral_confront', label: 'O registro tem a sua rubrica na ordem de selar.', available: (s) => know(s, 'clue_toques') && !s.flags['neral_yielded'],
        apply: (s) => {
          if (hasItem(s, 'chave_portao') || know(s, 'clue_marca')) {
            s.flags['neral_yielded'] = true;
            addTrust(s, 'neral', -5);
            if (!s.stats.approaches.includes('negociacao')) s.stats.approaches.push('negociacao');
            emit(s, 'promise', 'player', { npc: 'neral', promise: 'rendicao' });
            return ['“…Eu só queria que ninguém morresse na névoa.”', '“Faz o que quiser com o portão. Eu não vou impedir. Mas não diz que eu não avisei.”'];
          }
          addTrust(s, 'neral', -6);
          return ['“Rubrica não fecha trava. Alguém pôs a mão naquele ferro, e não fui eu.”', '(Falta ligar a ordem a quem fechou a trava.)'];
        } },
    ],
  },
  tovin: {
    greeting: (s) => s.flags['tovin_confessed'] ? 'Tovin esfrega o bolso vazio. “Você falou com ele? O que ele disse?”' : 'Tovin conta as ferramentas e perde a conta quando vê você. Começa de novo. “Tá faltando uma chave. Quer dizer, uma peça. Tô procurando.”',
    options: [
      { id: 'tovin_ask', label: 'Você tá nervoso.', available: () => true,
        apply: (s) => { if (once(s, 'tovin_ask')) addTrust(s, 'tovin', 2); return ['“Não dormi. Cada vez que fecha o olho, parece que o sino toca de novo.”', 'Ele olha para o corredor. “Você ouviu três toques, mais cedo?”']; } },
      { id: 'tovin_reassure', label: 'Ninguém vai te castigar por falar a verdade.', available: (s) => !s.flags['tovin_reassured'],
        apply: (s) => { s.flags['tovin_reassured'] = true; addTrust(s, 'tovin', 8); emit(s, 'promise', 'player', { npc: 'tovin', promise: 'proteger' }); return ['“…Você jura?”', '(Você prometeu protegê-lo.)']; } },
      { id: 'tovin_accuse', label: 'A trava foi forçada com ferramenta de aprendiz.', available: (s) => know(s, 'clue_marca') && !s.flags['tovin_confessed'],
        apply: (s) => {
          if (know(s, 'clue_toques') || trust(s, 'tovin') >= 15) {
            s.flags['tovin_confessed'] = true;
            addItem(s, 'chave_portao', 1);
            learn(s, 'k_tovin_chave');
            emit(s, 'dialog', 'tovin', { revealed: 'chave' });
            return ['“Ele mandou! Três toques e ninguém sai, foi o que ele disse. Eu só fiz o que mandaram.”', '“Toma a chave. Eu não aguento mais ficar com isso.”'];
          }
          addTrust(s, 'tovin', -5);
          const ai = s.entities['tovin']?.ai; if (ai) ai.fear = (ai.fear ?? 0) + 10;
          return ['“São da oficina, não são minhas.” Ele segura o bolso com força. “Se você tiver a ordem escrita, mostra. Não vou ser o único a levar a culpa.”'];
        } },
    ],
  },
  sela: {
    greeting: (s) => s.flags['sela_canal'] ? 'Sela prende o cabelo com um pedaço de corda. “A água tá mais baixa. Se for abrir a grade, vai logo.”' : 'Sela torce a barra da roupa. A poça aos pés dela está ficando branca de sal. “A água eu não peguei do barril. Pode avisar a mulher lá de cima.”',
    options: [
      { id: 'sela_ask', label: 'Como você entrou aqui?', available: () => true,
        apply: (s) => { if (once(s, 'sela_ask')) addTrust(s, 'sela', 4); return ['“Tentei o portão primeiro. Mandaram esperar do lado de fora.”', 'Ela puxa a manga sobre um arranhão. “Achei outro lugar. Não vou esperar o capitão mudar de ideia pra sair.”']; } },
      { id: 'sela_canal', label: 'Aquelas pegadas junto à grade são suas.', available: (s) => !s.flags['sela_canal'] && (know(s, 'clue_pegadas') || trust(s, 'sela') >= 8),
        apply: (s) => { s.flags['sela_canal'] = true; addTrust(s, 'sela', 6); learn(s, 'k_canal'); return ['“São. O canal velho sai do outro lado da muralha. A grade cede com uma alavanca — mas faz barulho, e aquilo escuta tudo.”']; } },
      { id: 'sela_follow', label: 'Vem pro alojamento. Aqui não é seguro.', available: (s) => !s.flags['sela_follow'],
        apply: (s) => { s.flags['sela_follow'] = true; s.stats.npcsProtected++; addTrust(s, 'sela', 5); return ['“…Por enquanto.”']; } },
    ],
  },
};

function npcTitle(id: string): string {
  const def = npcDefById[id];
  return def ? `${def.name} — ${def.role}` : id;
}

export function openDialog(state: GameState, npcId: string): void {
  if (state.flags['nightmareAftermath']) { aftermathTalk(state, npcId); return; }
  if (F5_DIALOGS[npcId]) { openF5Dialog(state, npcId); return; }
  const d = DIALOGS[npcId];
  if (!d) return;
  state.stats.talks++;
  state.modal = buildDialogModal(state, npcId, [d.greeting(state)]);
}

function buildDialogModal(state: GameState, npcId: string, lines: string[]): Modal {
  const d = DIALOGS[npcId]!;
  const options = d.options.filter((o) => o.available(state)).map((o) => ({ id: o.id, label: o.label }));
  options.push({ id: 'close', label: 'Encerrar conversa' });
  return { kind: 'dialog', npcId, title: npcTitle(npcId), lines, options };
}

/** Escolha de diálogo/confirmação. Opção indisponível é rejeitada sem efeito. */
export function chooseOption(state: GameState, optionId: string): { ok: boolean; reason?: string } {
  const m = state.modal;
  if (!m) return { ok: false, reason: 'sem modal' };
  if (!m.options.some((o) => o.id === optionId)) return { ok: false, reason: 'opção indisponível' };
  if (optionId === 'close') { state.modal = undefined; return { ok: true }; }
  if (m.kind === 'confirm') {
    if (vigiliaChoice(state, optionId)) return { ok: true };
    const f5 = f5Choice(state, optionId);
    if (f5) return f5;
    state.modal = undefined;
    if (optionId === 'sleep') return { ok: true, reason: 'beginNightmare' };
    if (optionId === 'rest') return { ok: true, reason: 'rest' };
    return { ok: true };
  }
  if (m.kind === 'dialog' && m.npcId && F5_DIALOGS[m.npcId]) {
    const opt = F5_DIALOGS[m.npcId]!.options.find((o) => o.id === optionId);
    if (!opt || !opt.available(state)) return { ok: false, reason: 'opção indisponível' };
    const lines = opt.apply(state);
    emit(state, 'dialog', m.npcId, { option: optionId });
    // a opção pode ter aberto outra apresentação (conclusão do capítulo); só reconstrói o diálogo se ele continuar aberto
    if (state.modal && state.modal.kind === 'dialog') state.modal = buildF5Dialog(state, m.npcId, lines.length ? lines : [F5_DIALOGS[m.npcId]!.greeting(state)]);
    return { ok: true };
  }
  if (m.kind === 'dialog' && m.npcId) {
    const opt = DIALOGS[m.npcId]!.options.find((o) => o.id === optionId);
    if (!opt || !opt.available(state)) return { ok: false, reason: 'opção indisponível' };
    const lines = opt.apply(state);
    emit(state, 'dialog', m.npcId, { option: optionId });
    if (!state.stats.approaches.includes('dialogo')) state.stats.approaches.push('dialogo');
    if (state.modal && state.modal.kind === 'dialog') state.modal = buildDialogModal(state, m.npcId, lines);
    return { ok: true };
  }
  state.modal = undefined;
  return { ok: true };
}

// ---------------------------------------------------------------- relógio e eventos

const nightmare = catalog.nightmares.find((n) => n.id === 'nm_vigilia')!;
/** [A] Extensão documentada: minuto 22 aviso de rachaduras, minuto 30 desabamento final (fracasso). */
export const FINAL_COLLAPSE_MINUTE = 30;

export function scenarioClock(state: GameState): void {
  if (state.flags['nightmareAftermath']) return;
  const t = Number(state.flags['scenarioTicks'] ?? 0) + 1;
  state.flags['scenarioTicks'] = t;
  if (t % SCENARIO_MINUTE_TICKS !== 0) return;
  const minute = t / SCENARIO_MINUTE_TICKS;
  for (const ev of nightmare.events) {
    if (ev.atScenarioMinute !== minute || state.scenarioEventsFired.includes(ev.id)) continue;
    state.scenarioEventsFired.push(ev.id);
    applyScenarioEvent(state, ev.effect);
    emit(state, 'scenarioEvent', undefined, { id: ev.id, effect: ev.effect, minute }, true);
  }
  if (minute === 22 && !state.flags['collapse']) emit(state, 'warning', undefined, { text: 'Rachaduras se espalham pelo teto da passagem da cisterna.' }, true);
  if (minute >= FINAL_COLLAPSE_MINUTE && state.phase === 'nightmare') {
    const p = state.entities['player'];
    if (p && p.action !== 'dead') {
      p.hp = 0;
      setAction(p, 'dead', 0);
      emit(state, 'death', 'player', { cause: 'A vigília desabou sem que o cerco fosse resolvido' }, true);
    }
  }
}

function applyScenarioEvent(state: GameState, effect: string): void {
  switch (effect) {
    case 'patrol':
      state.flags['patrol'] = true;
      break;
    case 'water_critical':
      if (state.flags['pumpFixed']) { emit(state, 'warning', undefined, { text: 'O turno da água chegou. Desta vez, Iara ainda tem o que distribuir.' }, true); break; }
      state.flags['water_critical'] = true;
      for (const o of Object.values(state.objects)) if (o.kind === 'barrel' && o.mapId !== 'clinica') o.stock = Math.max(0, (o.stock ?? 0) - 1);
      break;
    case 'creature_attack':
      state.flags['creature_roams'] = true;
      break;
    case 'structural_failure': {
      state.flags['collapse'] = true;
      // entidades sobre o entulho são empurradas para o corredor (sem prender dentro de parede)
      for (const e of Object.values(state.entities)) {
        if (e.mapId === 'corredor' && e.pos.y > 10 * TILE - e.radius) e.pos = { x: e.pos.x, y: 9 * TILE + 8 };
      }
      break;
    }
    default:
      break;
  }
}

/** Necessidades por segundo ativo (ECO-02). */
export function needsTick(state: GameState, p: Entity): void {
  if (state.tick % 60 !== 0 || p.action === 'dead') return;
  const sprinting = p.action === 'sprint' ? 1.5 : 1;
  const crit = state.flags['water_critical'] && state.phase === 'nightmare' ? 2 : 1;
  // F5: no Reino dos Sonhos a sede e o cansaço pesam (menos que no cerco, mais que na clínica)
  const thirstRate = state.phase === 'nightmare' ? 0.2 : state.phase === 'dream' ? 0.1 : 0.05;
  const fatigueRate = state.phase === 'nightmare' ? 0.06 : state.phase === 'dream' ? 0.05 : 0.02;
  state.needs.thirst = Math.min(100, Math.round((state.needs.thirst + thirstRate * sprinting * crit) * 100) / 100);
  state.needs.fatigue = Math.min(100, Math.round((state.needs.fatigue + fatigueRate * sprinting) * 100) / 100);
  if (state.needs.thirst >= 100) {
    p.hp = Math.max(0, Math.round((p.hp - 0.4) * 100) / 100);
    if (p.hp <= 0) { setAction(p, 'dead', 0); emit(state, 'death', p.id, { cause: 'desidratação' }, true); }
  }
}

export function threatPerceived(state: GameState, p: Entity): boolean {
  for (const e of Object.values(state.entities)) {
    if (e.kind !== 'creature' || e.training || e.action === 'dead' || e.mapId !== p.mapId) continue;
    if (dist(e.pos, p.pos) < 320 && (lineOfSight(state, p.mapId, p.pos, e.pos) || dist(e.pos, p.pos) < 120)) return true;
  }
  return false;
}

// ---------------------------------------------------------------- resolução

export function checkPassiveResolutions(state: GameState): void {
  if (state.phase !== 'nightmare' || state.flags['nightmareAftermath']) return;
  const c = state.entities['creature'];
  if (c && (c.action === 'dead' || c.ai?.mode === 'escaped' || c.ai?.repelled) && !state.flags['resolved']) {
    if (!state.stats.approaches.includes('confronto')) state.stats.approaches.push('confronto');
    // a criatura afastada/derrotada encerra o cerco quando ela some de fato
    if (c.action === 'dead' || c.ai?.mode === 'escaped') resolve(state, 'repel_creature');
  }
  // sneaking perto da ameaça (furtividade)
  const p = state.entities['player'];
  if (p && c && c.mapId === p.mapId && c.action !== 'dead' && p.action === 'move' && dist(p.pos, c.pos) < 200 && c.ai?.mode !== 'hunt') state.stats.sneakTicksNearThreat++;
  void inLight;
}

export function resolve(state: GameState, resolutionId: string): void {
  if (state.flags['resolved']) return; // encerramento atômico (GDD-05)
  if (!state.entities['player'] || state.entities['player'].action === 'dead' || state.entities['player'].hp <= 0) return;
  state.flags['resolved'] = true;
  state.flags['resolution'] = resolutionId;
  emit(state, 'resolution', 'player', { id: resolutionId }, true);
  if (state.flags['vigiliaExpanded']) beginVigiliaAftermath(state);
  else finishNightmare(state, resolutionId);
}

export { itemById };
