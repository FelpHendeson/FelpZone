import { catalog, npcDefById } from '@eof/content';
import { spawnPoint, tileCenter } from './world';
import type { Entity, GameState } from './types';

export function makeEntity(partial: Partial<Entity> & Pick<Entity, 'id' | 'kind' | 'name' | 'mapId' | 'pos'>): Entity {
  return {
    facing: { x: 0, y: 1 }, vel: { x: 0, y: 0 }, radius: 12, action: 'idle', actionTicks: 0, actionTotal: 0,
    hp: 100, hpMax: 100, stamina: 100, staminaMax: 100, staminaDelay: 0, protection: 0, rankCoef: 0.55,
    wounds: [], invuln: 0, noise: 0,
    ...partial,
  };
}

/**
 * Base física do personagem. A aptidão soma vida/fôlego; o Rank da alma Desperto (F5, docs/06) dá uma base maior e
 * golpes um pouco mais fortes — a mudança principal do Rank é o controle de essência e a segunda habilidade.
 */
export function playerBase(state: GameState): { hpMax: number; stMax: number; rankCoef: number } {
  const c = state.character!;
  const awake = Number(state.flags['soulRank'] ?? 0) >= 2;
  return {
    hpMax: 100 + (c.aptitude === 'vigor' ? 15 : 0) + (awake ? 20 : 0),
    stMax: 100 + (c.aptitude === 'folego' ? 20 : 0) + (awake ? 15 : 0),
    rankCoef: awake ? 0.7 : 0.55,
  };
}

export function spawnPlayer(state: GameState, mapId: string, spawn: string): void {
  const c = state.character!;
  const { hpMax, stMax, rankCoef } = playerBase(state);
  const prev = state.entities['player'];
  state.entities['player'] = makeEntity({
    id: 'player', kind: 'player', name: c.name.trim(), mapId, pos: spawnPoint(mapId, spawn),
    hp: prev?.hp ?? hpMax, hpMax, stamina: stMax, staminaMax: stMax, rankCoef, appearance: c.appearance, wounds: prev?.wounds ?? [],
  });
}

const NPC_HP: Record<string, number> = { neral: 90, brann: 110, oren: 120 };

export function spawnNpc(state: GameState, id: string, overrideMap?: string, overrideSpawn?: string): Entity {
  const def = npcDefById[id]!;
  const mapId = overrideMap ?? def.map;
  const hp = NPC_HP[id] ?? 60;
  const e = makeEntity({
    id, kind: 'npc', name: def.name, mapId, pos: spawnPoint(mapId, overrideSpawn ?? def.spawn),
    hp, hpMax: hp, appearance: def.appearance,
    ai: { mode: 'goto', timer: 0, trust: def.trust, fear: 0, debt: 0, affinity: 0 },
  });
  state.entities[id] = e;
  return e;
}

/** Rastejante de Sal do Primeiro Pesadelo (sem espécie gravada: compatível com saves anteriores). */
export function spawnCreature(state: GameState): void {
  const cre = catalog.creatures.find((c) => c.id === 'cre_salt')!;
  const prof = catalog.combatProfiles.find((p) => p.id === cre.combatProfileId)!;
  state.entities['creature'] = makeEntity({
    id: 'creature', kind: 'creature', name: cre.name, mapId: 'cisterna', pos: spawnPoint('cisterna', 'creature'),
    radius: prof.colliderRadius, hp: 70, hpMax: 70, stamina: 100, staminaMax: 100, protection: 7,
    rankCoef: 2.5 ** (cre.rank - 1), facing: { x: 1, y: 0 },
    ai: { mode: 'wander', timer: 0 },
  });
}

/** Valores fixos por espécie (VIS-02: força da entidade, nunca do jogador). */
const DREAM_STATS: Record<string, { hp: number; protection: number }> = {
  cre_bell: { hp: 55, protection: 3 },
  cre_salt: { hp: 70, protection: 7 },
};

/** F5: criatura do Reino dos Sonhos com território próprio (não troca de área para caçar). */
export function spawnDreamCreature(state: GameState, id: string, speciesId: string, mapId: string, spawn: string): Entity {
  const cre = catalog.creatures.find((c) => c.id === speciesId)!;
  const prof = catalog.combatProfiles.find((p) => p.id === cre.combatProfileId)!;
  const st = DREAM_STATS[speciesId]!;
  const pos = spawnPoint(mapId, spawn);
  const e = makeEntity({
    id, kind: 'creature', name: cre.name, mapId, pos, species: speciesId,
    radius: prof.colliderRadius, hp: st.hp, hpMax: st.hp, stamina: 100, staminaMax: 100, protection: st.protection,
    rankCoef: 2.5 ** (cre.rank - 1), facing: { x: -1, y: 0 },
    ai: { mode: 'wander', timer: 0, home: { mapId, x: pos.x, y: pos.y } },
  });
  state.entities[id] = e;
  return e;
}

/** Boneco de treino (saco de areia da fisioterapia): alvo seguro para praticar golpes. */
export function spawnDummy(state: GameState): void {
  state.entities['dummy'] = makeEntity({
    id: 'dummy', kind: 'creature', name: 'Saco de treino', mapId: 'clinica', pos: tileCenter(6, 9),
    radius: 13, hp: 200, hpMax: 200, protection: 0, rankCoef: 0, facing: { x: 0, y: -1 }, training: true,
  });
}
