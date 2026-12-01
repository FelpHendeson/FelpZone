import { ABILITY_NAMES, catalog } from '@eof/content';
import type { GameEvent, GameState } from '@eof/engine';

/**
 * F5.2 — a voz do Feitiço. Na novel o Feitiço comunica fatos da alma do portador como anúncios curtos entre
 * colchetes [C: forma]; aqui os textos são originais em português [O] e derivam só de eventos autoritativos da
 * própria trajetória (o que a alma do personagem recebe), nunca de informação oculta do mundo.
 */
export interface SpellMessage { id: string; text: string; tone: 'kill' | 'gain' | 'rank' | 'aspect' | 'flaw' }

const CLASS = ['Besta', 'Monstro', 'Demônio', 'Diabo', 'Tirano', 'Terror', 'Titã'];
const FEM_CLASS = new Set(['Besta']);
const RANK: [string, string][] = [['Adormecida', 'Adormecido'], ['Desperta', 'Desperto'], ['Caída', 'Caído'], ['Corrompida', 'Corrompido'], ['Grande', 'Grande'], ['Amaldiçoada', 'Amaldiçoado'], ['Profana', 'Profano']];

/** "uma Besta Adormecida", "um Monstro Desperto", "um Diabo Caído"… (Rank e Classe do catálogo). */
export function creatureTitle(rank: number, cores: number): string {
  const cls = CLASS[Math.max(0, Math.min(6, cores - 1))]!;
  const fem = FEM_CLASS.has(cls);
  const adj = RANK[Math.max(0, Math.min(6, rank - 1))]![fem ? 0 : 1];
  return `${fem ? 'uma' : 'um'} ${cls} ${adj}`;
}

const memName = (id: unknown) => catalog.memories.find((m) => m.id === id)?.name ?? String(id);
const NUM = ['zero', 'um', 'dois', 'três', 'quatro'];

export function spellMessages(e: GameEvent, s: GameState): SpellMessage[] {
  const d = e.data ?? {};
  const out: SpellMessage[] = [];
  const push = (text: string, tone: SpellMessage['tone']) => out.push({ id: `${e.id}:${out.length}`, text, tone });
  switch (e.type) {
    case 'creatureSlain':
      push(`Você matou ${creatureTitle(Number(d['rank'] ?? 1), Number(d['cores'] ?? 1))}: ${String(d['name'] ?? '')}.`, 'kill');
      break;
    case 'loot': {
      const shards = Number(d['shards'] ?? 0);
      if (shards > 0) push(shards === 1 ? 'Você recebeu um estilhaço de alma.' : `Você recebeu ${NUM[shards] ?? shards} estilhaços de alma.`, 'gain');
      const frag = Number(d['fragments'] ?? 0);
      if (frag > 0) push(`Sua alma absorve ${frag} fragmentos. Fragmentos de alma: ${Number(s.flags['fragments'] ?? 0)}/1000.`, 'gain');
      if (d['memory']) push(`Você recebeu uma Memória: ${memName(d['memory'])}.`, 'gain');
      break;
    }
    case 'rankChanged':
      if (Number(d['to']) === 2) push('Seu núcleo da alma se transforma. Rank da alma: Desperto.', 'rank');
      break;
    case 'abilityUsed': {
      // só na primeira vez que cada habilidade responde
      const effect = String(d['effect'] ?? '');
      const first = s.chronicle.filter((x) => x.type === 'abilityUsed' && x.data?.['effect'] === effect).length === 1;
      if (first) push(`${Number(d['rank'] ?? 1) === 2 ? 'Habilidade de Desperto' : 'Seu Aspecto responde'}: ${ABILITY_NAMES[effect]?.name ?? effect}.`, 'aspect');
      break;
    }
    case 'flawTriggered':
      push(`Defeito: ${String(d['bond'] ?? 'uma voz')} se apaga da sua memória.`, 'flaw');
      break;
    case 'vestige':
      push(`Você encontrou um vestígio da sua prova: ${String(d['nightmare'] ?? 'Primeiro Pesadelo')}.`, 'rank');
      break;
    case 'gatewayCrossed':
      push('Você atravessou um Gateway. Âncora: Farol Mudo.', 'rank');
      break;
    default:
      break;
  }
  return out;
}
