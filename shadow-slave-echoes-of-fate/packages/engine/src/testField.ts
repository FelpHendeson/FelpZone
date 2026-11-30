import { catalog } from '@eof/content';
import { createGame, dispatch } from './game';
import { finishNightmare } from './evaluation';
import { spawnPoint } from './world';
import type { GameState } from './types';

export type TestAspect = 'asp_guardiao' | 'asp_cartografo' | 'asp_vazio';
export const TEST_MAP = 'campo_testes';

/** Explicit, ephemeral QA fixture. Never used by campaign creation/progression. */
export function createTestField(aspectId: TestAspect = 'asp_guardiao'): GameState {
  const aspect = catalog.aspects.find((a) => a.id === aspectId);
  if (!aspect) throw new Error('Aspecto de teste inexistente');
  const s = createGame({ seed: 'campo-testes-v1', trajectoryId: `test-field-${aspectId}` });
  dispatch(s, { id: 'lab-create', type: 'createCharacter', payload: {
    name: 'Visitante de testes', appearance: { body: 1, hair: 1, skin: 1, hairColor: 2 },
    origin: 'manutencao', aptitude: 'vigor', experiences: ['exp_arquivo', 'exp_irmaos', 'exp_promessa'], mode: 'padrao',
  } });
  dispatch(s, { id: 'lab-begin', type: 'beginNightmare' });
  const creature = structuredClone(s.entities['creature']!);
  finishNightmare(s, 'evacuate_cistern');
  s.evaluation!.aspectId = aspect.id; s.evaluation!.aspectRank = aspect.rank; s.evaluation!.flawId = aspect.flawId;
  dispatch(s, { id: 'lab-awake', type: 'closeModal' });
  const player = s.entities['player']!;
  const dummy = s.entities['dummy']!;
  player.mapId = TEST_MAP; player.pos = spawnPoint(TEST_MAP, 'start'); player.facing = { x: 1, y: 0 };
  dummy.mapId = TEST_MAP; dummy.pos = spawnPoint(TEST_MAP, 'dummy');
  creature.id = 'lab_creature'; creature.mapId = TEST_MAP; creature.pos = spawnPoint(TEST_MAP, 'hostile');
  creature.facing = { x: -1, y: 0 }; creature.name = 'Rastejante de teste'; delete creature.ai;
  s.entities = { player, dummy, lab_creature: creature };
  s.objects = {
    lab_registro: { id: 'lab_registro', label: 'Registro atrás da parede', kind: 'clue', mapId: TEST_MAP, x: 7, y: 2, used: 0 },
    lab_caixa: { id: 'lab_caixa', label: 'Caixa de teste', kind: 'loot', mapId: TEST_MAP, x: 4, y: 2, used: 0 },
  };
  s.inventory = [{ id: 'lab-cano', itemId: 'cano', qty: 1 }, { id: 'lab-agua', itemId: 'cantil', qty: 3 }, { id: 'lab-bandagem', itemId: 'bandagem', qty: 3 }];
  s.memories = []; s.knowledge = []; s.explored = {}; s.abilities = { cooldownUntil: 0 };
  s.flags = { testField: true, soulRank: 1, creature_roams: true };
  s.needs = { thirst: 0, fatigue: 0 }; s.eventLog = []; s.chronicle = []; s.tick = 0; s.revision = 0; s.nextId = 0;
  delete s.modal;
  return s;
}

/** Called only by the test runtime, never via a campaign Command. */
export function controlTestField(s: GameState, action: 'recover' | 'cooldown' | 'effects' | 'map' | 'release' | 'recall'): void {
  if (s.flags['testField'] !== true || s.entities['player']?.mapId !== TEST_MAP) throw new Error('Comando exclusivo do campo de testes');
  const p = s.entities['player']!;
  if (action === 'recover') {
    p.hp = p.hpMax; p.stamina = p.staminaMax; p.wounds = []; p.action = 'idle'; p.actionTicks = 0; p.actionTotal = 0;
    p.invuln = 0; delete p.attack; delete p.buffered; s.phase = 'awakened'; s.needs = { thirst: 0, fatigue: 0 };
    delete s.deathCause; delete s.flags['playerDead']; delete s.flags['terminalMinute']; delete s.modal;
  }
  if (action === 'cooldown') { s.abilities ??= { cooldownUntil: 0 }; s.abilities.cooldownUntil = 0; }
  if (action === 'effects') s.abilities = { cooldownUntil: 0 };
  if (action === 'map') s.explored = {};
  if (action === 'release' || action === 'recall') {
    const c = s.entities['lab_creature']!;
    c.hp = c.hpMax; c.pos = spawnPoint(TEST_MAP, 'hostile'); c.action = 'idle'; c.actionTicks = 0; c.actionTotal = 0;
    c.wounds = []; c.vel = { x: 0, y: 0 }; c.facing = { x: -1, y: 0 }; delete c.attack; delete c.buffered;
    if (action === 'release') c.ai = { mode: 'hunt', targetId: 'player', timer: 0 };
    else delete c.ai;
  }
  s.revision++;
}
