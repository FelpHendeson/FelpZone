import catalogJson from '../../../data/catalog.json' with { type: 'json' };
import mapsJson from '../../../data/maps.json' with { type: 'json' };
import vigiliaJson from '../../../data/vigilia.json' with { type: 'json' };

export interface MapDef {
  id: string;
  name: string;
  realm: string;
  tiles: string[];
  spawns: Record<string, [number, number]>;
  exits: { id: string; x: number; y: number; w: number; h: number; to: string; spawn: string; blockedByFlag?: string }[];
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

export const catalog = catalogJson as unknown as Catalog;
export const maps = (mapsJson as unknown as { maps: MapDef[] }).maps;
export const vigilia = vigiliaJson as unknown as Vigilia;
export const rawContent = { catalog: catalogJson, maps: mapsJson, vigilia: vigiliaJson };

export const mapById: Record<string, MapDef> = Object.fromEntries(maps.map((m) => [m.id, m]));
export const itemById: Record<string, ItemDef> = Object.fromEntries(vigilia.items.map((i) => [i.id, i]));
export const clueById: Record<string, ClueDef> = Object.fromEntries(vigilia.clues.map((c) => [c.id, c]));

export const SOUL_RANK_NAMES = ['Humano', 'Adormecido', 'Desperto', 'Ascendente', 'Transcendente', 'Supremo', 'Sagrado', 'Divino'] as const;
export const ASPECT_RANK_NAMES = ['', 'Adormecido', 'Desperto', 'Ascendente', 'Transcendente', 'Supremo', 'Sagrado', 'Divino'] as const;

export const ABILITY_NAMES: Record<string, { name: string; text: string }> = {
  mark_passage: { name: 'Marca do Limiar', text: 'Grava uma marca protetora numa passagem próxima. Sem custo de essência no Rank Adormecido.' },
  sense_breach: { name: 'Sentir Violação', text: 'Sente quem atravessa uma passagem marcada (Desperto).' },
  memorize_route: { name: 'Memorizar Rota', text: 'Fixa o traçado da área atual no mapa por ressonância.' },
  trace_echo: { name: 'Seguir o Eco', text: 'Ouve trajetos recentes (Desperto).' },
  sense_absence: { name: 'Sentir Ausência', text: 'Percebe o que falta: objetos ocultos e lugares vazios próximos.' },
  suppress_presence: { name: 'Suprimir Presença', text: 'Reduz a própria presença (Desperto).' },
};

export { validateContent, type ValidationIssue } from './validate';
