import catalogJson from '../../../data/catalog.json' with { type: 'json' };
import mapsJson from '../../../data/maps.json' with { type: 'json' };
import vigiliaJson from '../../../data/vigilia.json' with { type: 'json' };
import baciaJson from '../../../data/bacia.json' with { type: 'json' };

export interface MapDef {
  id: string;
  name: string;
  realm: string;
  /** F5: alcance de visão (px) — a neblina da Bacia reduz a visão de todos */
  sight?: number;
  /** F5: área escura (aqueduto) */
  dark?: boolean;
  tiles: string[];
  spawns: Record<string, [number, number]>;
  /** blockedByFlag: fechada quando a flag é verdadeira; requiresFlag: aberta só quando a flag é verdadeira (F5) */
  exits: { id: string; x: number; y: number; w: number; h: number; to: string; spawn: string; blockedByFlag?: string; requiresFlag?: string }[];
  /** passagens internas (portas) usadas por habilidades contextuais; coordenadas em tiles */
  passages?: { id: string; x: number; y: number; w: number; h: number; name: string }[];
}

export interface ObjectDef {
  id: string;
  map: string;
  kind: string;
  x: number;
  y: number;
  label: string;
  clue?: string;
  item?: string;
  qty?: number;
  stock?: number;
  text?: string;
}

export interface NpcDef {
  id: string;
  name: string;
  role: string;
  map: string;
  spawn: string;
  trust: number;
  goal: string;
  appearance: { body: number; hair: number; skin: number; hairColor: number };
}

export interface ItemDef { id: string; name: string; kind: string; usable: boolean }
export interface ClueDef { id: string; title: string; text: string }

export interface AspectDef {
  id: string;
  name: string;
  rank: number;
  affinities: string[];
  flawId: string;
  abilities: { rank: number; effect: string; cost: number }[];
}

export interface CombatProfile {
  id: string;
  moveSpeed: number;
  colliderRadius: number;
  attacks: { id: string; windupMs: number; activeMs: number; recoveryMs: number; reach: number; damage: number }[];
}

export interface Catalog {
  schemaVersion: number;
  aspects: AspectDef[];
  flaws: { id: string; name: string; rule: string }[];
  creatures: { id: string; name: string; rank: number; cores: number; habitat: string; behavior: string; memoryId: string; combatProfileId: string }[];
  memories: { id: string; name: string; rank: number; tier: number; enchantments: string[] }[];
  factions: { id: string; name: string; goal: string }[];
  nightmares: { id: string; name: string; rank: number; locations: string[]; creatureIds: string[]; resolutionIds: string[]; events: { id: string; effect: string; atScenarioMinute: number }[] }[];
  timebase: { simulationHz: number; scenarioMinuteSeconds: number };
  combatProfiles: CombatProfile[];
}

export interface Vigilia {
  schemaVersion: number;
  provenance: string;
  items: ItemDef[];
  clues: ClueDef[];
  objects: ObjectDef[];
  npcs: NpcDef[];
  creation: {
    origins: { id: string; name: string; text: string; affinities: string[] }[];
    aptitudes: { id: string; name: string; text: string }[];
    experiences: { id: string; text: string; affinity: string }[];
  };
}

/** F5: preparação na clínica e primeira jornada ao Reino dos Sonhos (Bacia dos Sinos, Farol Mudo). */
export interface Bacia {
  schemaVersion: number;
  provenance: string;
  items: ItemDef[];
  clues: ClueDef[];
  objects: ObjectDef[];
  npcs: NpcDef[];
}

export const catalog = catalogJson as unknown as Catalog;
export const maps = (mapsJson as unknown as { maps: MapDef[] }).maps;
export const vigilia = vigiliaJson as unknown as Vigilia;
export const bacia = baciaJson as unknown as Bacia;
export const rawContent = { catalog: catalogJson, maps: mapsJson, vigilia: vigiliaJson, bacia: baciaJson };

export const mapById: Record<string, MapDef> = Object.fromEntries(maps.map((m) => [m.id, m]));
export const itemById: Record<string, ItemDef> = Object.fromEntries([...vigilia.items, ...bacia.items].map((i) => [i.id, i]));
export const clueById: Record<string, ClueDef> = Object.fromEntries([...vigilia.clues, ...bacia.clues].map((c) => [c.id, c]));
/** Todos os objetos declarados. Os da F5 são instanciados sob demanda (saves anteriores não os têm). */
export const objectDefs: ObjectDef[] = [...vigilia.objects, ...bacia.objects];
export const objectDefById: Record<string, ObjectDef> = Object.fromEntries(objectDefs.map((o) => [o.id, o]));
export const npcDefs: NpcDef[] = [...vigilia.npcs, ...bacia.npcs];
export const npcDefById: Record<string, NpcDef> = Object.fromEntries(npcDefs.map((n) => [n.id, n]));

export const SOUL_RANK_NAMES = ['Humano', 'Adormecido', 'Desperto', 'Ascendente', 'Transcendente', 'Supremo', 'Sagrado', 'Divino'] as const;
export const ASPECT_RANK_NAMES = ['', 'Adormecido', 'Desperto', 'Ascendente', 'Transcendente', 'Supremo', 'Sagrado', 'Divino'] as const;

/**
 * F4.5 — identidade revisada dos Aspectos [O]. `text` = instrução prática (o que faz e seus limites);
 * `flavor` = frase curta de mundo. Ranks ≥ 2 são direção de expansão, não implementados.
 */
export const ABILITY_NAMES: Record<string, { name: string; text: string; flavor?: string }> = {
  salt_line: { name: 'Linha de Sal', flavor: 'O sal da muralha lembra para quem foi posto.', text: 'Risca sal numa porta ou passagem estreita a até 3 passos. Criaturas hostis não a cruzam por 45 s; pessoas passam. Uma linha por vez. Recarga 3 s.' },
  hear_the_line: { name: 'Ouvir a Linha', flavor: 'O sal lembra quem passou por ele e conta a quem o riscou.', text: 'Desperto · 8 de essência. Enquanto sua Linha de Sal durar, você sente cada pessoa que a atravessa e cada criatura que esbarra nela, mesmo fora de vista ou em outra área. Exige uma linha ativa. Recarga 2 s.' },
  salt_wall: { name: 'Muro de Sal', text: 'Ergue uma barreira física curta (Ascendente, não implementado).' },
  sentinel_form: { name: 'Forma de Sentinela', text: 'Transformação defensiva (Transcendente, não implementado).' },
  sworn_refuge: { name: 'Refúgio Jurado', text: 'Um lugar inteiro sob juramento (Supremo, especulação).' },
  fresh_tracks: { name: 'Pegadas Frescas', flavor: 'Todo chão guarda quem passou. Quase ninguém sabe ler.', text: 'Mostra por 10 s os rastros deixados por pessoas e criaturas a até 7 passos, de 2 a 25 s atrás, com a direção em que seguiram. Nunca mostra onde alguém está agora. Recarga 8 s.' },
  old_tracks: { name: 'Rastro Antigo', flavor: 'O chão esquece devagar. Você aprendeu a ler o que ele quase esqueceu.', text: 'Desperto · 8 de essência. Mostra por 12 s rastros deixados de 25 s a 10 min atrás, a até 9 passos, com a direção. Nunca mostra onde alguém está agora. Recarga 6 s.' },
  swallow_sound: { name: 'Engolir o Som', flavor: 'Você aprende a guardar o barulho que faz, como quem prende o fôlego.', text: 'Por 6 s, andar, parar e bloquear não fazem som — o que caça pela vibração não ouve você. Correr, atacar, esquivar, interagir ou ser ferido quebram o silêncio. Recarga 15 s.' },
  steal_voice: { name: 'Roubar a Voz', flavor: 'Você aprendeu a guardar o barulho dos outros. Toda voz guardada pesa.', text: 'Desperto · 10 de essência. Cala por 6 s uma pessoa ou criatura à sua frente, a até 5 passos: ela não faz barulho e não consegue chamar outras. Aciona o Defeito: no terceiro uso você esquece a voz de alguém que ama (há aviso antes). Recarga 12 s.' },
};

/** Identidade dos Aspectos (F4.5) [O]: o que o portador é, poder perceptível e limite. */
export const ASPECT_INFO: Record<string, { flavor: string; limits: string }> = {
  asp_guardiao: { flavor: 'Quem guardou portas por tempo demais aprende que o perigo respeita certos limites — se alguém os traçar.', limits: 'Só passagens estreitas; o sal se espalha e a linha não fere nada.' },
  asp_cartografo: { flavor: 'Você lê o chão como quem lê um registro: cada passo deixou uma linha escrita.', limits: 'Só o passado recente e próximo; nada de onde alguém está agora.' },
  asp_vazio: { flavor: 'Seu barulho passa a ser seu: você pode guardá-lo por um instante, como um fôlego.', limits: 'Silêncio curto e frágil; qualquer gesto brusco devolve o som.' },
};

export { validateContent, type ValidationIssue } from './validate';
