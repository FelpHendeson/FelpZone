import { ABILITY_NAMES, ASPECT_RANK_NAMES, catalog, clueById, itemById, mapById, vigilia } from '@eof/content';
import { CONTENT_VERSION, SCENARIO_MINUTE_TICKS, SCHEMA_VERSION, TILE } from './constants';
import { dist } from './math';
import { rngInit, seedFromString } from './rng';
import { advanceAction, bleed, effectiveStaminaMax, playerControl } from './combat';
import { creatureAct, creatureThink, npcAct, npcThink, shouldThink } from './ai';
import { emit } from './events';
import { lineOfSight, exitAtTile, seesBody, spawnPoint, tileCenter } from './world';

/** Alcance de visão do jogador em px de mundo (cobre a área de tela nas câmeras atuais). */
export const SIGHT_RANGE = 600;
import {
  addItem, checkPassiveResolutions, chooseOption, completeChannel, findInteractable, needsTick,
  removeItem, scenarioClock, startInteraction, threatPerceived,
} from './scenario';
import { rollCreatureLoot } from './evaluation';
import { hashValue } from './hash';
import { abilityView, applySilence, castSkill1, rankOneAbility, recordTrails, tickAbilities } from './abilities';
import { isWarded } from './ward';
import type {
  CharacterCreation, Command, CommandResult, Entity, GameState, InputFrame, PlayerView, ViewEntity,
} from './types';
import { buttonBit, emptyInput } from './types';

const EXPERIENCE_IDS = new Set(vigilia.creation.experiences.map((e) => e.id));

function emptyStats(): GameState['stats'] {
  return { hitsLanded: 0, hitsTaken: 0, damageTaken: 0, dodges: 0, blocks: 0, sprintTicks: 0, sneakTicksNearThreat: 0, cluesInspected: 0, talks: 0, promisesKept: 0, npcsProtected: 0, approaches: [] };
}

function makeEntity(partial: Partial<Entity> & Pick<Entity, 'id' | 'kind' | 'name' | 'mapId' | 'pos'>): Entity {
  return {
    facing: { x: 0, y: 1 }, vel: { x: 0, y: 0 }, radius: 12, action: 'idle', actionTicks: 0, actionTotal: 0,
    hp: 100, hpMax: 100, stamina: 100, staminaMax: 100, staminaDelay: 0, protection: 0, rankCoef: 0.55,
    wounds: [], invuln: 0, noise: 0,
    ...partial,
  };
}

export interface GameConfig { seed?: number | string; trajectoryId?: string }

/** createGame(config, seed) — estado inicial na fase de criação (GDD-01: criação seedada). */
export function createGame(config: GameConfig = {}): GameState {
  const seed = typeof config.seed === 'string' ? seedFromString(config.seed) : (config.seed ?? 1) >>> 0;
  const state: GameState = {
    schemaVersion: SCHEMA_VERSION,
    contentVersion: CONTENT_VERSION,
    seed,
    rngState: rngInit(seed),
    tick: 0,
    revision: 0,
    phase: 'creation',
    mode: 'padrao',
    entities: {},
    objects: {},
    inventory: [],
    memories: [],
    needs: { thirst: 10, fatigue: 10 },
    flags: {},
    knowledge: [],
    explored: {},
    scenarioEventsFired: [],
    processedCommands: [],
    eventLog: [],
    chronicle: [],
    stats: emptyStats(),
    nextId: 0,
    trajectoryId: config.trajectoryId ?? `t-${seed.toString(36)}`,
  };
  for (const o of vigilia.objects) {
    state.objects[o.id] = { id: o.id, kind: o.kind, mapId: o.map, x: o.x, y: o.y, used: 0, ...(o.stock !== undefined ? { stock: o.stock } : {}), ...(o.kind === 'brazier' ? { lit: false } : {}), ...(o.kind === 'grate' || o.kind === 'gate' ? { open: false } : {}) };
  }
  return state;
}

export function validateCreation(c: CharacterCreation): string | null {
  if (typeof c.name !== 'string' || c.name.trim().length < 1 || c.name.length > 24) return 'nome deve ter 1–24 caracteres';
  if (!['manutencao', 'triagem', 'mensageiro'].includes(c.origin)) return 'origem inválida';
  if (!['vigor', 'folego', 'atencao'].includes(c.aptitude)) return 'aptidão inválida';
  if (!Array.isArray(c.experiences) || c.experiences.length !== 3 || new Set(c.experiences).size !== 3 || !c.experiences.every((e) => EXPERIENCE_IDS.has(e))) return 'escolha exatamente três experiências distintas';
  const a = c.appearance;
  if (!a || ![a.body, a.hair, a.skin].every((v) => Number.isInteger(v) && v >= 0 && v <= 2) || !Number.isInteger(a.hairColor) || a.hairColor < 0 || a.hairColor > 3) return 'aparência inválida';
  if (c.mode !== 'padrao' && c.mode !== 'cronica') return 'modo inválido';
  return null;
}

function spawnPlayer(state: GameState, mapId: string, spawn: string): void {
  const c = state.character!;
  const hpMax = 100 + (c.aptitude === 'vigor' ? 15 : 0);
  const stMax = 100 + (c.aptitude === 'folego' ? 20 : 0);
  const prev = state.entities['player'];
  state.entities['player'] = makeEntity({
    id: 'player', kind: 'player', name: c.name.trim(), mapId, pos: spawnPoint(mapId, spawn),
    hp: prev?.hp ?? hpMax, hpMax, stamina: stMax, staminaMax: stMax, appearance: c.appearance, wounds: prev?.wounds ?? [],
  });
}

function spawnNpc(state: GameState, id: string, overrideMap?: string, overrideSpawn?: string): void {
  const def = vigilia.npcs.find((n) => n.id === id)!;
  const mapId = overrideMap ?? def.map;
  state.entities[id] = makeEntity({
    id, kind: 'npc', name: def.name, mapId, pos: spawnPoint(mapId, overrideSpawn ?? def.spawn),
    hp: id === 'neral' ? 90 : 60, hpMax: id === 'neral' ? 90 : 60, appearance: def.appearance,
    ai: { mode: 'goto', timer: 0, trust: def.trust, fear: 0, debt: 0, affinity: 0 },
  });
}

function spawnCreature(state: GameState): void {
  const cre = catalog.creatures.find((c) => c.id === 'cre_salt')!;
  const prof = catalog.combatProfiles.find((p) => p.id === cre.combatProfileId)!;
  state.entities['creature'] = makeEntity({
    id: 'creature', kind: 'creature', name: cre.name, mapId: 'cisterna', pos: spawnPoint('cisterna', 'creature'),
    radius: prof.colliderRadius, hp: 70, hpMax: 70, stamina: 100, staminaMax: 100, protection: 7,
    rankCoef: 2.5 ** (cre.rank - 1), facing: { x: 1, y: 0 },
    ai: { mode: 'wander', timer: 0 },
  });
}


/** Boneco de treino (saco de areia da fisioterapia): alvo seguro para praticar golpes. */
function spawnDummy(state: GameState): void {
  state.entities['dummy'] = makeEntity({
    id: 'dummy', kind: 'creature', name: 'Saco de treino', mapId: 'clinica', pos: tileCenter(6, 9),
    radius: 13, hp: 200, hpMax: 200, protection: 0, rankCoef: 0, facing: { x: 0, y: -1 }, training: true,
  });
}

function beginSymptoms(state: GameState): void {
  state.phase = 'symptoms';
  spawnPlayer(state, 'clinica', 'start');
  spawnNpc(state, 'dalva', 'clinica', 'awake');
  spawnDummy(state);
  state.flags['symptomTicks'] = 0;
  state.modal = {
    kind: 'notice', title: 'Clínica de Triagem — Cinturão de Sal',
    lines: [
      'Três dias de febre. Na fila da triagem, você desmaiou e acordou com uma pulseira de observação no pulso.',
      'A enfermeira diz que é o Feitiço. Que o sono virá, e que ninguém sabe dizer o que existe do outro lado dele.',
      'Enquanto as pernas ainda obedecem, há um saco de treino no canto e cartazes nas paredes.',
    ],
    options: [{ id: 'close', label: 'Levantar-se' }],
  };
  emit(state, 'phase', 'player', { phase: 'symptoms' }, true);
}

function beginNightmare(state: GameState): void {
  if (state.phase !== 'symptoms') return;
  state.phase = 'nightmare';
  delete state.entities['dalva'];
  delete state.entities['dummy'];
  spawnPlayer(state, 'alojamento', 'start');
  const p = state.entities['player']!;
  p.hp = p.hpMax;
  addItem(state, 'cano', 1);
  for (const id of ['iara', 'neral', 'tovin', 'sela']) spawnNpc(state, id);
  spawnCreature(state);
  state.flags['scenarioTicks'] = 0;
  state.needs = { thirst: 25, fatigue: 20 };
  // F4.5: entrada apresentada como sequência (tempo em reverso → papel → controle). O modal mantém o mundo
  // pausado: sem dano, sem relógio. Recarregar no meio reapresenta a sequência do início, sem efeito colateral.
  state.modal = {
    kind: 'notice', title: 'A Vigília Partida', sequence: 'entrada',
    lines: [
      'Você é ajudante de manutenção da Vigília. Ninguém aqui sabe o seu nome; sabem que você conserta as bombas da cisterna.',
      'A água está acabando. O portão foi selado por dentro. Algo na cisterna caça pelo som.',
      'Rompa o cerco antes que a vigília caia.',
    ],
    options: [{ id: 'close', label: 'Assumir o controle' }],
  };
  emit(state, 'phase', 'player', { phase: 'nightmare' }, true);
  emit(state, 'checkpoint', 'player', { map: 'alojamento' });
}

function beginAwakened(state: GameState): void {
  if (state.phase !== 'evaluation') return;
  state.phase = 'awakened';
  for (const id of Object.keys(state.entities)) delete state.entities[id];
  spawnPlayer(state, 'clinica', 'awake');
  const p = state.entities['player']!;
  p.hp = p.hpMax;
  p.wounds = [];
  spawnNpc(state, 'dalva', 'clinica', 'start');
  spawnDummy(state);
  state.needs = { thirst: 20, fatigue: 30 };
  emit(state, 'phase', 'player', { phase: 'awakened' }, true);
}

// ---------------------------------------------------------------- dispatch

export function dispatch(state: GameState, cmd: Command): CommandResult {
  if (state.processedCommands.includes(cmd.id)) return { ok: true, duplicate: true };
  if (cmd.expectedRevision !== undefined && cmd.expectedRevision !== state.revision) return { ok: false, reason: 'revisão desatualizada' };
  const r = applyCommand(state, cmd);
  if (r.ok) {
    state.processedCommands.push(cmd.id);
    if (state.processedCommands.length > 200) state.processedCommands.splice(0, state.processedCommands.length - 200);
    state.revision++;
  }
  return r;
}

function applyCommand(state: GameState, cmd: Command): CommandResult {
  switch (cmd.type) {
    case 'createCharacter': {
      if (state.phase !== 'creation') return { ok: false, reason: 'fase inválida' };
      const err = validateCreation(cmd.payload);
      if (err) return { ok: false, reason: err };
      state.character = { ...cmd.payload, name: cmd.payload.name.trim(), experiences: [...cmd.payload.experiences] };
      state.mode = cmd.payload.mode;
      beginSymptoms(state);
      return { ok: true };
    }
    case 'beginNightmare':
      if (state.phase !== 'symptoms') return { ok: false, reason: 'fase inválida' };
      state.modal = undefined;
      beginNightmare(state);
      return { ok: true };
    case 'dialogChoice': {
      const r = chooseOption(state, cmd.payload.optionId);
      if (!r.ok) return r;
      if (r.reason === 'beginNightmare') beginNightmare(state);
      if (r.reason === 'rest') return rest(state);
      return { ok: true };
    }
    case 'closeModal':
      if (state.phase === 'evaluation') { beginAwakened(state); return { ok: true }; }
      if (!state.modal) return { ok: false, reason: 'sem modal' };
      state.modal = undefined;
      return { ok: true };
    case 'useItem':
      return consumeItem(state, cmd.payload.itemId);
    case 'rest':
      return rest(state);
    case 'finishMvp':
      if (state.phase !== 'awakened') return { ok: false, reason: 'fase inválida' };
      state.phase = 'ended';
      emit(state, 'mvpComplete', 'player', undefined, true);
      return { ok: true };
    default:
      return { ok: false, reason: 'comando desconhecido' };
  }
}

function consumeItem(state: GameState, itemId: string): CommandResult {
  const p = state.entities['player'];
  if (!p || p.action === 'dead') return { ok: false, reason: 'sem jogador' };
  const def = itemById[itemId];
  if (!def?.usable) return { ok: false, reason: 'item não utilizável' };
  if (p.action !== 'idle' && p.action !== 'move') return { ok: false, reason: 'ocupado' };
  if (itemId === 'bandagem' && !p.wounds.some((w) => !w.treated) && p.hp >= p.hpMax) return { ok: false, reason: 'sem ferimento a tratar' };
  if (!removeItem(state, itemId, 1)) return { ok: false, reason: 'sem estoque' };
  if (itemId === 'cantil') state.needs.thirst = Math.max(0, state.needs.thirst - 45);
  if (itemId === 'racao') state.needs.fatigue = Math.max(0, state.needs.fatigue - 25);
  if (itemId === 'bandagem') {
    const order = ['critico', 'grave', 'leve'];
    const w = p.wounds.filter((x) => !x.treated).sort((a, b) => order.indexOf(a.severity) - order.indexOf(b.severity))[0];
    if (w) w.treated = true;
    p.hp = Math.min(p.hpMax, p.hp + (state.character?.origin === 'triagem' ? 22 : 12));
  }
  emit(state, 'itemUsed', 'player', { item: itemId });
  return { ok: true };
}

/** Descanso confirmado: avança 1 minuto de cenário; rejeitado com ameaça percebida (ECO). */
function rest(state: GameState): CommandResult {
  const p = state.entities['player'];
  if (!p || state.phase !== 'nightmare') return { ok: false, reason: 'fase inválida' };
  if (threatPerceived(state, p)) {
    state.modal = { kind: 'notice', title: 'Impossível descansar', lines: ['Há uma ameaça por perto.'], options: [{ id: 'close', label: 'Continuar' }] };
    return { ok: false, reason: 'ameaça percebida' };
  }
  const hpBefore = p.hp;
  for (let i = 0; i < SCENARIO_MINUTE_TICKS; i++) {
    step(state, emptyInput(state.tick));
    if (p.hp < hpBefore || p.action === 'dead' || state.phase !== 'nightmare') break;
  }
  state.needs.fatigue = Math.max(0, state.needs.fatigue - 40);
  emit(state, 'rested', 'player');
  return { ok: true };
}

// ---------------------------------------------------------------- step

const RANK_SOUL_STEP = new Set(['nightmare', 'symptoms', 'awakened']);

/**
 * Avança exatamente um tick fixo. Não avança com modal aberto (diálogo/inspeção pausam — UX-06)
 * nem em fases sem simulação. A pausa externa é responsabilidade do FixedLoop (não chama step).
 */
export function step(state: GameState, input: InputFrame): void {
  if (state.modal) return;
  if (!RANK_SOUL_STEP.has(state.phase)) return;
  const p = state.entities['player'];
  if (!p) return;
  state.tick++;
  if (p.action === 'dead') { onPlayerDeath(state); return; }

  p.noise = 0;
  const hpBefore = p.hp;
  const { interact } = playerControl(state, p, input);
  if (interact) startInteraction(state, p);
  if (state.modal) { state.revision++; return; }

  if (p.action === 'interact' && p.actionTicks === 1) completeChannel(state, p);

  // A IA precisa ouvir o ruído já filtrado. Corrida/ataque e expiração encerram
  // o silêncio antes da percepção; dano recebido ainda é tratado no fim do tick.
  applySilence(state, p, hpBefore);

  // IA a 10 Hz, ordem estável por id
  // entidades fora de qualquer mapa (evacuadas/fugidas) não são simuladas localmente
  const ids = Object.keys(state.entities).sort().filter((id) => !state.entities[id]!.mapId.startsWith('__'));
  for (const id of ids) {
    const e = state.entities[id]!;
    if (e.kind === 'creature' && shouldThink(state, id)) creatureThink(state, e);
    if (e.kind === 'npc' && shouldThink(state, id)) npcThink(state, e);
  }
  for (const id of ids) {
    const e = state.entities[id]!;
    if (e.kind === 'creature') creatureAct(state, e);
    if (e.kind === 'npc') npcAct(state, e);
  }
  for (const id of ids) advanceAction(state, state.entities[id]!);
  separate(state, ids);
  for (const id of ids) transfer(state, state.entities[id]!);
  for (const id of ids) bleed(state, state.entities[id]!, state.tick);

  // mortes de criatura → loot único
  const c = state.entities['creature'];
  if (c && c.action === 'dead' && !state.flags['creatureLooted']) {
    state.flags['creatureLooted'] = true;
    const ev = [...state.chronicle].reverse().find((e) => e.type === 'death' && e.actorId === 'creature');
    rollCreatureLoot(state, ev?.id ?? `death_creature_${state.tick}`);
  }

  if (state.phase === 'nightmare') {
    scenarioClock(state);
    needsTick(state, p);
    checkPassiveResolutions(state);
    // exposição ao risco: tempo com ameaça percebida (critério de risco da avaliação)
    if (threatPerceived(state, p)) state.stats.threatTicks = (state.stats.threatTicks ?? 0) + 1;
  } else if (state.phase === 'symptoms') {
    const t = Number(state.flags['symptomTicks'] ?? 0) + 1;
    state.flags['symptomTicks'] = t;
    needsTick(state, p);
    if (t === 60 * 150) {
      state.modal = { kind: 'confirm', title: 'Os sintomas vencem', lines: ['Suas pernas cedem. Não há mais como resistir ao sono.'], options: [{ id: 'sleep', label: 'Fechar os olhos' }] };
    }
  } else if (state.phase === 'awakened') {
    needsTick(state, p);
    if (input.pressed & buttonBit('skill1')) castSkill1(state, p);
    recordTrails(state);
  }
  tickAbilities(state);
  applySilence(state, p, hpBefore);
  if (state.tick % 10 === 0) explore(state, p);
  if ((p.action as string) === 'dead') onPlayerDeath(state);
  state.revision++;
}

function onPlayerDeath(state: GameState): void {
  if (state.phase === 'ended' || state.flags['playerDead']) return;
  state.flags['playerDead'] = true;
  const ev = [...state.chronicle].reverse().find((e) => e.type === 'death' && e.actorId === 'player');
  state.deathCause = String(ev?.data?.['cause'] ?? 'ferimentos');
  // QA-F41-02: minuto terminal preservado no resultado (o relógio não volta a correr após o fim)
  if (state.flags['terminalMinute'] === undefined) state.flags['terminalMinute'] = Math.floor(Number(state.flags['scenarioTicks'] ?? 0) / SCENARIO_MINUTE_TICKS);
  state.phase = 'ended';
  state.modal = undefined;
  emit(state, 'trajectoryEnded', 'player', { cause: state.deathCause, mode: state.mode }, true);
}

/** Separação de círculos entre atores no mesmo mapa (ordem estável). */
function separate(state: GameState, ids: string[]): void {
  for (let i = 0; i < ids.length; i++) {
    const a = state.entities[ids[i]!]!;
    if (a.action === 'dead' || a.mapId.startsWith('__')) continue;
    for (let j = i + 1; j < ids.length; j++) {
      const b = state.entities[ids[j]!]!;
      if (b.action === 'dead' || b.mapId !== a.mapId) continue;
      const dx = b.pos.x - a.pos.x;
      const dy = b.pos.y - a.pos.y;
      const d = Math.sqrt(dx * dx + dy * dy);
      const min = a.radius + b.radius;
      if (d >= min || d < 1e-6) continue;
      const push = (min - d) / 2;
      const nx = dx / d;
      const ny = dy / d;
      const wa = a.kind === 'creature' ? 0.2 : 1;
      const wb = b.kind === 'creature' ? 0.2 : 1;
      if (a.invuln === 0 || a.action !== 'dodge') a.pos = movePushed(state, a, -nx * push * wa, -ny * push * wa);
      if (b.invuln === 0 || b.action !== 'dodge') b.pos = movePushed(state, b, nx * push * wb, ny * push * wb);
    }
  }
}

import { moveCircle } from './world';
function movePushed(state: GameState, e: Entity, dx: number, dy: number) {
  return moveCircle(state, e.mapId, e.pos, e.radius, dx, dy, isWarded(e));
}

/** Transição física por saída; NPCs e criatura usam as mesmas portas (sem teletransporte agregado). */
function transfer(state: GameState, e: Entity): void {
  if (e.action === 'dead' || e.mapId.startsWith('__')) return;
  const tx = Math.floor(e.pos.x / TILE);
  const ty = Math.floor(e.pos.y / TILE);
  const exit = exitAtTile(state, e.mapId, tx, ty);
  if (!exit) return;
  // NPC/criatura só atravessa se a navegação atual aponta para outro mapa
  if (e.kind !== "player" && (!e.ai?.navMap || e.ai.navMap === e.mapId)) return;
  const from = e.mapId;
  e.mapId = exit.to;
  e.pos = spawnPoint(exit.to, exit.spawn);
  if (e.ai) { e.ai.path = undefined; e.ai.pathGoalKey = undefined; }
  emit(state, 'mapTransfer', e.id, { from, to: exit.to });
  if (e.kind === 'player') {
    e.action = e.action === 'sprint' || e.action === 'move' ? e.action : 'idle';
    if (state.mode === 'cronica') emit(state, 'checkpoint', 'player', { map: exit.to });
  }
}

function explore(state: GameState, p: Entity): void {
  const m = mapById[p.mapId];
  if (!m) return;
  const w = m.tiles[0]!.length;
  const h = m.tiles.length;
  let s = state.explored[p.mapId] ?? '0'.repeat(w * h);
  if (s.length !== w * h) s = '0'.repeat(w * h);
  const arr = s.split('');
  const cx = Math.floor(p.pos.x / TILE);
  const cy = Math.floor(p.pos.y / TILE);
  const R = 6;
  for (let y = Math.max(0, cy - R); y <= Math.min(h - 1, cy + R); y++) {
    for (let x = Math.max(0, cx - R); x <= Math.min(w - 1, cx + R); x++) {
      if ((x - cx) ** 2 + (y - cy) ** 2 > R * R) continue;
      const i = y * w + x;
      if (arr[i] === '1') continue;
      if (lineOfSight(state, p.mapId, p.pos, { x: x * TILE + 16, y: y * TILE + 16 }) || Math.abs(x - cx) + Math.abs(y - cy) <= 1) arr[i] = '1';
    }
  }
  state.explored[p.mapId] = arr.join('');
}

// ---------------------------------------------------------------- PlayerView (filtrada)

/**
 * Próximos passos derivados SOMENTE do que o personagem já sabe (UX-F41-04).
 * Nunca menciona pistas, lugares ou segredos ainda não descobertos.
 */
const OBJECTIVES = (s: GameState): string[] => {
  if (s.flags['testField'] === true) return [
    'Campo de testes: sessão temporária, sem progresso na campanha.',
    'Use Q / Habilidade; abra o painel para trocar o Aspecto ou soltar a criatura.',
    'Linha de Sal: junto à passagem. Pegadas Frescas: depois que a criatura andar. Engolir o Som: ande por trás dela.',
    'Saco de treino ao sul para praticar golpes.',
  ];
  if (s.phase === 'symptoms') return ['Pratique no saco de treino e leia os cartazes.', 'Quando estiver pronto(a), deite-se no leito de observação.'];
  if (s.phase === 'awakened') return awakenedObjectives(s);
  if (s.phase !== 'nightmare') return [];
  const k = (id: string) => s.knowledge.includes(id);
  const has = (id: string) => s.inventory.some((i) => i.itemId === id);
  const f = s.flags;
  const p = s.entities['player'];
  const urgent: string[] = [];
  const out: string[] = [];
  if (p && p.wounds.some((w) => !w.treated)) urgent.push(has('bandagem') ? 'Você está sangrando: use uma bandagem (item rápido).' : 'Você está sangrando: procure bandagens — cuidar do ferimento vem antes de lutar.');
  if (s.needs.thirst >= 70) urgent.push('Sede alta: beba num barril ou cantil.');
  const minute = Math.floor(Number(f['scenarioTicks'] ?? 0) / SCENARIO_MINUTE_TICKS);
  if (f['evacuating']) out.push('Leve todos pelo canal antigo: entre pela grade aberta na cisterna.');
  else if (f['iara_convinced']) out.push(has('pe_de_cabra') ? 'Force a grade do canal na cisterna.' : 'Iara espera a grade aberta: você precisa de uma alavanca.');
  else if (k('clue_pegadas') || f['sela_canal']) out.push('Há provas de um canal: Iara, a responsável pela água, pode aceitar evacuar.');
  else if (k('clue_livro')) out.push('O livro indica água escoando por baixo da cisterna: descubra por onde ela sai.');
  if (s.objects['portao_selado']?.open) out.push('O portão está aberto: atravesse-o.');
  else if (has('chave_portao')) out.push(f['neral_yielded'] ? 'Abra o portão — o rangido atrai a criatura; uma distração ajuda.' : 'Você tem a chave, mas o capitão ainda comanda o portão.');
  else if (k('clue_marca') && k('clue_toques')) out.push('A ordem e a mão que selou o portão estão ligadas: confronte quem guardou a chave.');
  else if (k('clue_marca')) out.push('A trava foi forçada com ferramenta de aprendiz: quem cuida das ferramentas?');
  else if (k('clue_toques')) out.push('O registro liga o selo a uma ordem do capitão. Quem a executou?');
  if (f['resistance']) out.push('Enfrente ou afaste a criatura com o capitão; ela evita a luz.');
  if (out.length === 0) out.push('Investigue o refúgio: registros, marcas e pessoas guardam pistas.');
  if (f['collapse']) out.push('A passagem da cisterna desabou.');
  else if (minute >= 22) out.push('O teto da passagem da cisterna está cedendo.');
  return [...urgent, ...out, `Resolva o cerco antes do colapso (minuto ${minute}/30).`];
};

/**
 * Objetivos do Adormecido (F4.5): como usar a habilidade sorteada e onde esta versão termina.
 * A clínica fica fechada por regra do mundo (observação até o solstício), não por porta quebrada.
 */
function awakenedObjectives(s: GameState): string[] {
  const out = ['Seu registro do Feitiço (estrela ou Tab) mostra o Aspecto que você trouxe da prova.'];
  const effect = rankOneAbility(s)?.effect;
  const used = s.chronicle.some((e) => e.type === 'abilityUsed');
  const st = s.abilities;
  if (effect === 'salt_line') {
    out.push(st?.mark ? `Linha de Sal na ${st.mark.name.toLowerCase()}: criaturas hostis não a cruzam enquanto o sal durar.`
      : 'Linha de Sal: pare junto a uma porta estreita (há uma ao norte do salão) e use Q / Habilidade.');
  } else if (effect === 'fresh_tracks') {
    out.push(used ? 'Pegadas Frescas mostra por onde alguém passou nos últimos segundos — nunca onde está agora.' : 'Pegadas Frescas: depois que alguém andar por perto, use Q / Habilidade para ler o chão.');
  } else if (effect === 'swallow_sound') {
    out.push(used ? 'Engolir o Som cala seus passos por 6 s; correr, atacar ou ser ferido quebram o silêncio.' : 'Engolir o Som: use Q / Habilidade e ande — por alguns segundos você não faz barulho.');
  }
  out.push('A história desta versão termina aqui: você fica em observação até o solstício.');
  out.push('Para experimentar os três Aspectos e repetir o confronto, abra o Campo de testes no menu principal.');
  return out;
}

function viewEntity(e: Entity): ViewEntity {
  const v: ViewEntity = {
    id: e.id, kind: e.kind, name: e.name, x: e.pos.x, y: e.pos.y, fx: e.facing.x, fy: e.facing.y, radius: e.radius,
    action: e.action, actionProgress: e.actionTotal > 0 ? 1 - e.actionTicks / e.actionTotal : 0, hpRatio: e.hpMax > 0 ? e.hp / e.hpMax : 0,
  };
  if (e.attack) v.attackKind = e.attack.kind;
  if (e.appearance) v.appearance = e.appearance;
  if (e.kind === 'creature') v.speciesId = e.training ? 'dummy' : 'cre_salt';
  return v;
}

/** PlayerView: somente o que o personagem percebe (QA-15). Sem segredos nem posições ocultas. */
export function getPlayerView(state: GameState): PlayerView {
  const p = state.entities['player'];
  const mapId = p?.mapId ?? 'clinica';
  const entities: ViewEntity[] = [];
  let threat = false;
  for (const id of Object.keys(state.entities).sort()) {
    const e = state.entities[id]!;
    if (!p || e.id === 'player' || e.mapId !== mapId) continue;
    const d = dist(e.pos, p.pos);
    // F4.5: alcance cobre a área visível na tela; parte do corpo visível basta; perto (≤ 60) é sentido
    const visible = d <= 60 || (d <= SIGHT_RANGE && seesBody(state, mapId, p.pos, e.pos, e.radius));
    const heard = !visible && e.noise > 0 && d <= Math.max(e.noise, 90);
    if (!visible && !heard) continue;
    if (heard) {
      // só ouvido: posição aproximada (meio tile), sem nome, aparência, intenção nem ação — nada além do som
      entities.push({ id: `som:${e.id}`, kind: e.kind, name: '', x: Math.round(e.pos.x / 16) * 16, y: Math.round(e.pos.y / 16) * 16, fx: 0, fy: 1, radius: e.radius, action: 'idle', actionProgress: 0, hpRatio: 1, perception: 'heard' });
      if (e.kind === 'creature' && e.action !== 'dead' && !e.training) threat = true;
      continue;
    }
    const v = viewEntity(e);
    v.perception = 'seen';
    if (e.kind === 'npc' && e.ai?.intent) v.intentLabel = INTENT_LABEL[e.ai.intent] ?? undefined;
    if (e.kind === 'creature' && e.action !== 'dead' && !e.training) threat = true;
    entities.push(v);
  }
  const reachable = p ? findInteractable(state, p) : null;
  const ev = state.evaluation;
  const aspect = ev ? catalog.aspects.find((a) => a.id === ev.aspectId) : undefined;
  const flaw = ev ? catalog.flaws.find((f) => f.id === ev.flawId) : undefined;
  const ability = aspect?.abilities.find((a) => a.rank === 1);
  const soulRank = Number(state.flags['soulRank'] ?? 0);
  const base = p ?? ({ id: 'player', kind: 'player', name: '', mapId, pos: { x: 0, y: 0 }, facing: { x: 0, y: 1 }, radius: 12, action: 'idle', actionTicks: 0, actionTotal: 0, hp: 0, hpMax: 1, stamina: 0, staminaMax: 1, wounds: [] } as unknown as Entity);
  const view: PlayerView = {
    tick: state.tick,
    phase: state.phase,
    mapId,
    mapName: mapById[mapId]?.name ?? mapId,
    player: {
      ...viewEntity(base),
      hp: base.hp, hpMax: base.hpMax, stamina: base.stamina, staminaMax: p ? effectiveStaminaMax(state, p) : 1,
      essence: soulRank >= 1 ? 0 : null, essenceMax: soulRank >= 1 ? 100 : null,
      wounds: base.wounds.map((w) => ({ severity: w.severity, treated: w.treated })),
      bleeding: base.wounds.some((w) => !w.treated),
    },
    entities,
    objects: Object.values(state.objects)
      .filter((o) => o.mapId === mapId && !o.removed)
      .sort((a, b) => (a.id < b.id ? -1 : 1))
      .map((o) => {
        const v: PlayerView['objects'][number] = { id: o.id, kind: o.kind, x: o.x * TILE + TILE / 2, y: o.y * TILE + TILE / 2, label: vigilia.objects.find((x) => x.id === o.id)?.label ?? o.label ?? o.id };
        if (o.lit !== undefined) v.lit = o.lit;
        if (o.open !== undefined) v.open = o.open;
        return v;
      }),
    interactPrompt: reachable && !state.modal ? { objectId: reachable.id, label: reachable.label } : null,
    needs: { ...state.needs },
    inventory: state.inventory.map((s) => ({ itemId: s.itemId, name: itemById[s.itemId]?.name ?? s.itemId, qty: s.qty, usable: itemById[s.itemId]?.usable ?? false })),
    memories: state.memories.map((m) => ({ id: m.id, name: catalog.memories.find((x) => x.id === m.memoryId)?.name ?? m.memoryId, state: m.state })),
    knowledge: state.knowledge.filter((k) => clueById[k]).map((k) => ({ id: k, title: clueById[k]!.title, text: clueById[k]!.text })),
    scenarioMinute: state.phase === 'nightmare' ? Math.floor(Number(state.flags['scenarioTicks'] ?? 0) / SCENARIO_MINUTE_TICKS)
      : state.phase === 'ended' && typeof state.flags['terminalMinute'] === 'number' ? state.flags['terminalMinute'] as number : null,
    objectives: OBJECTIVES(state),
    soulRank,
    explored: state.explored[mapId] ?? '',
    recentEvents: state.eventLog.filter((e) => e.tick >= state.tick - 90 && PUBLIC_EVENTS.has(e.type) && (e.actorId === 'player' || e.actorId === undefined || entities.some((x) => x.id === e.actorId))).slice(-12),
    threatPerceived: threat,
    exits: (mapById[mapId]?.exits ?? []).map((x) => ({
      id: x.id, x: x.x * TILE, y: x.y * TILE, w: x.w * TILE, h: x.h * TILE,
      toName: mapById[x.to]?.name ?? x.to, blocked: !!x.blockedByFlag && state.flags[x.blockedByFlag] === true,
    })),
    collapsed: state.flags['collapse'] === true && mapId === 'corredor',
    ...abilityView(state, mapId),
  };
  if (state.modal) view.modal = state.modal;
  if (state.deathCause) view.deathCause = state.deathCause;
  if (state.character) view.character = { name: state.character.name, origin: state.character.origin, aptitude: state.character.aptitude, appearance: state.character.appearance, mode: state.character.mode };
  if (ev && aspect && flaw) {
    view.evaluation = {
      ...ev,
      aspectName: aspect.name,
      flawName: flaw.name,
      flawRule: FLAW_TEXT[flaw.rule] ?? flaw.rule,
      abilityName: ability ? (ABILITY_NAMES[ability.effect]?.name ?? ability.effect) : '—',
      aspectRankName: ASPECT_RANK_NAMES[ev.aspectRank] ?? String(ev.aspectRank),
    };
  }
  return view;
}

const PUBLIC_EVENTS = new Set(['hit', 'miss', 'blocked', 'guardBreak', 'hitEvaded', 'telegraph', 'death', 'dodge', 'clueFound', 'itemPicked', 'drink', 'itemUsed', 'scenarioEvent', 'warning', 'bellRung', 'grateOpened', 'gateOpened', 'braziersLit', 'evacuation', 'creatureRepelled', 'actionRejected', 'loot', 'abilityUsed', 'rested', 'wound', 'mapTransfer']);

const INTENT_LABEL: Record<string, string> = {
  rotina: 'rotina', fugir: 'fugindo', buscar_cuidado: 'ferido(a)', discutir_com_neral: 'indo discutir com o capitão',
  evacuar: 'evacuando', aguardar_grade: 'esperando a grade', recolher: 'recolhido', cacar_criatura: 'caçando a criatura',
  patrulhar: 'patrulhando', ronda: 'fazendo a ronda', defender_portao: 'indo ao portão', esconder_na_torre: 'escondendo-se', abrigar_se: 'abrigando-se',
};

const FLAW_TEXT: Record<string, string> = {
  block_direct_harm_to_guest: 'Não pode ferir diretamente alguém que acolheu voluntariamente, até encerrar o acolhimento.',
  block_rest_with_bound_question: 'Não descansa enquanto uma questão vinculada estiver sem resposta; pode renunciar formalmente pagando essência quando habilitada.',
  degrade_bond_on_deep_suppression: 'Calar vozes alheias (a partir do Desperto) apaga aos poucos a lembrança da voz de quem você ama, com limiar e aviso. Engolir o próprio som não aciona o Defeito.',
};

// ---------------------------------------------------------------- serialização

export function serialize(state: GameState): string {
  return JSON.stringify(state);
}

export function load(snapshot: string): GameState {
  const s = JSON.parse(snapshot) as GameState;
  if (s.schemaVersion !== SCHEMA_VERSION) throw new Error(`schemaVersion ${String(s.schemaVersion)} não suportada`);
  // saves v0.4 sem identidade: derivação estável (seed + nome), sem alterar outros campos
  if (!s.trajectoryId) s.trajectoryId = `legacy-${s.seed.toString(36)}-${hashValue(s.character?.name ?? '')}`;
  return s;
}

export function stateHash(state: GameState): string {
  return hashValue(state);
}
