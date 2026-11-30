import type { RngState } from './rng';
import type { Vec } from './math';

// ---------------------------------------------------------------- Input

export type ActionButton =
  | 'attackLight' | 'attackHeavy' | 'block' | 'dodge' | 'sprint' | 'interact'
  | 'skill1' | 'skill2' | 'skill3' | 'skill4'
  | 'memory1' | 'memory2' | 'memory3' | 'memory4';

export const ACTION_BUTTONS: readonly ActionButton[] = [
  'attackLight', 'attackHeavy', 'block', 'dodge', 'sprint', 'interact',
  'skill1', 'skill2', 'skill3', 'skill4', 'memory1', 'memory2', 'memory3', 'memory4',
];

/** Frame de input abstrato por tick (TDD Contratos). Bits: ordem de ACTION_BUTTONS. */
export interface InputFrame {
  tick: number;
  actorId: string;
  moveX: number;
  moveY: number;
  /** direção de mira (não precisa ser unitária; 0,0 = manter) */
  aimX: number;
  aimY: number;
  pressed: number;
  held: number;
  released: number;
  sequence: number;
}

export function buttonBit(b: ActionButton): number {
  return 1 << ACTION_BUTTONS.indexOf(b);
}

export function emptyInput(tick: number, actorId = 'player'): InputFrame {
  return { tick, actorId, moveX: 0, moveY: 0, aimX: 0, aimY: 0, pressed: 0, held: 0, released: 0, sequence: 0 };
}

// ---------------------------------------------------------------- Commands / Events

export type Command =
  | { id: string; type: 'createCharacter'; payload: CharacterCreation; expectedRevision?: number }
  | { id: string; type: 'beginNightmare'; payload?: undefined; expectedRevision?: number }
  | { id: string; type: 'dialogChoice'; payload: { optionId: string }; expectedRevision?: number }
  | { id: string; type: 'closeModal'; payload?: undefined; expectedRevision?: number }
  | { id: string; type: 'useItem'; payload: { itemId: string }; expectedRevision?: number }
  | { id: string; type: 'rest'; payload?: undefined; expectedRevision?: number }
  | { id: string; type: 'finishMvp'; payload?: undefined; expectedRevision?: number };

export type CommandType = Command['type'];

export interface CommandResult {
  ok: boolean;
  reason?: string;
  duplicate?: boolean;
}

export interface GameEvent {
  id: string;
  tick: number;
  type: string;
  actorId?: string;
  data?: Record<string, string | number | boolean | null>;
  causeId?: string;
}

// ---------------------------------------------------------------- Character

export type Origin = 'manutencao' | 'triagem' | 'mensageiro';
export type Aptitude = 'vigor' | 'folego' | 'atencao';
export type Affinity = 'protecao' | 'juramento' | 'investigacao' | 'movimento' | 'isolamento' | 'furtividade';

export interface Appearance {
  body: number; // 0..2
  hair: number; // 0..2
  skin: number; // 0..2
  hairColor: number; // 0..3
}

export interface CharacterCreation {
  name: string;
  appearance: Appearance;
  origin: Origin;
  aptitude: Aptitude;
  experiences: string[]; // exatamente 3 ids
  mode: 'padrao' | 'cronica';
}

// ---------------------------------------------------------------- Entities

export type ActionState =
  | 'idle' | 'move' | 'sprint'
  | 'windup' | 'active' | 'recovery'
  | 'dodge' | 'block' | 'stagger' | 'interact' | 'cast' | 'dead';

export type AttackKind = 'light' | 'heavy' | 'creature';

export interface AttackInstance {
  /** id único da instância: um alvo é atingido no máximo uma vez por instância */
  id: string;
  kind: AttackKind;
  hit: string[];
}

export type EntityKind = 'player' | 'npc' | 'creature';

export interface Wound { severity: 'leve' | 'grave' | 'critico'; bleedPerSec: number; treated: boolean }

export interface Entity {
  id: string;
  kind: EntityKind;
  name: string;
  mapId: string;
  pos: Vec;
  facing: Vec;
  vel: Vec;
  radius: number;
  action: ActionState;
  /** ticks restantes do estado de ação atual */
  actionTicks: number;
  /** ticks totais do estado (para animação) */
  actionTotal: number;
  attack?: AttackInstance;
  hp: number;
  hpMax: number;
  stamina: number;
  staminaMax: number;
  staminaDelay: number;
  protection: number;
  /** multiplicador de rank (R) — nunca escala com o jogador */
  rankCoef: number;
  wounds: Wound[];
  /** buffer de input (ticks restantes) */
  buffered?: { button: ActionButton; ticks: number };
  sprintToggle?: boolean;
  /** i-frames restantes */
  invuln: number;
  /** ruído emitido no último tick (raio em unidades) */
  noise: number;
  dodgeDir?: Vec;
  interactTarget?: string;
  appearance?: Appearance;
  ai?: AiState;
  /** boneco de treino da clínica: alvo seguro, não ameaça, não morre */
  training?: boolean;
  /** F5: espécie da criatura (catálogo). Ausente = Rastejante de Sal (saves anteriores). */
  species?: string;
  /** F5: Roubar a Voz — sem som próprio e sem chamar outros até este tick */
  mutedUntil?: number;
}

export type AiMode =
  | 'idle' | 'wander' | 'investigate' | 'hunt' | 'telegraph' | 'lunge' | 'recover' | 'flee' | 'distracted'
  | 'goto' | 'fight' | 'evacuate' | 'escaped';

export interface AiState {
  mode: AiMode;
  targetId?: string;
  goal?: { mapId: string; x: number; y: number };
  path?: { mapId: string; x: number; y: number }[];
  pathGoalKey?: string;
  /** mapa para onde a navegação atual se dirige (autoriza atravessar portas) */
  navMap?: string;
  lastHeard?: { mapId: string; x: number; y: number; tick: number };
  timer: number;
  /** NPC: agenda/intenção atual (rótulo de utilidade) */
  intent?: string;
  /** NPC: relacionamento com jogador (NPC-01) */
  trust?: number;
  fear?: number;
  debt?: number;
  affinity?: number;
  repelled?: boolean;
  /** F5: território da criatura do Reino dos Sonhos (não muda de área para caçar) */
  home?: { mapId: string; x: number; y: number };
  /** F5: NPC acompanhando o jogador (pedido aceito, pode ser desfeito) */
  follow?: boolean;
}

// ---------------------------------------------------------------- World

export interface MapExit { id: string; x: number; y: number; w: number; h: number; to: string; spawn: string; blockedByFlag?: string }

export interface MapObjectState {
  id: string;
  /** Optional label for objects in isolated test fixtures. */
  label?: string;
  kind: string;
  mapId: string;
  x: number;
  y: number;
  used: number;
  stock?: number;
  lit?: boolean;
  open?: boolean;
  removed?: boolean;
}

export interface ItemStack { id: string; itemId: string; qty: number }

export interface MemoryInstance { id: string; memoryId: string; ownerId: string; state: 'selada' | 'invocada' | 'danificada' }

/**
 * Fases da trajetória. F5: 'awakened' = Adormecido no Reino Desperto (preparação para o solstício);
 * 'dream' = primeira jornada ao Reino dos Sonhos (Bacia dos Sinos); 'desperto' = de volta pelo Gateway, Rank Desperto.
 * 'ended' = trajetória encerrada (morte; ou, em saves anteriores à F5, o antigo botão de fim do MVP).
 */
export type NightmarePhase = 'creation' | 'symptoms' | 'nightmare' | 'evaluation' | 'awakened' | 'dream' | 'desperto' | 'ended';
export const PHASES: readonly NightmarePhase[] = ['creation', 'symptoms', 'nightmare', 'evaluation', 'awakened', 'dream', 'desperto', 'ended'];
/** fases em que o mundo é simulado em tempo real */
export const LIVE_PHASES: readonly NightmarePhase[] = ['symptoms', 'nightmare', 'awakened', 'dream', 'desperto'];

export interface Evaluation {
  resolution: string | null;
  score: number;
  dimensions: { objetivo: number; adaptacao: number; risco: number; impacto: number; descoberta: number };
  survivors: string[];
  dead: string[];
  aspectId: string;
  aspectRank: number;
  flawId: string;
  affinityScores: Record<Affinity, number>;
  shards: number;
  memories: string[];
  attributes: string[];
  /** leitura do Feitiço: interpretações ligadas a fatos da partida */
  insights?: string[];
  /** F4.5: avaliação pelo desvio do curso histórico esperado (ver docs/04-narrativa.md). Ausente em saves anteriores. */
  appraisal?: Appraisal;
}

export type Verdict = 'comum' | 'notavel' | 'excelente' | 'glorioso';
export interface Appraisal {
  verdict: Verdict;
  /** soma dos pesos dos desvios produzidos */
  deviation: number;
  max: number;
  /** relato breve do Feitiço, em terceira pessoa, construído só com fatos da partida */
  summary: string;
  /** desvios efetivos em relação ao curso esperado */
  feats: { id: string; text: string; weight: number }[];
  remark: string;
}

export interface Modal {
  kind: 'dialog' | 'inspect' | 'notice' | 'confirm';
  npcId?: string;
  objectId?: string;
  title: string;
  lines: string[];
  options: { id: string; label: string }[];
  /** apresentação especial (a simulação continua pausada enquanto o modal existir): F4.5 entrada do Pesadelo;
   *  F5 travessia ao Reino dos Sonhos, Despertar pelo Gateway e conclusão do capítulo */
  sequence?: 'entrada' | 'travessia' | 'despertar' | 'conclusao';
}

export interface Stats {
  hitsLanded: number;
  hitsTaken: number;
  damageTaken: number;
  dodges: number;
  blocks: number;
  sprintTicks: number;
  sneakTicksNearThreat: number;
  /** ticks com ameaça percebida (exposição ao risco) — F4.1 */
  threatTicks?: number;
  /** F4.5: golpes inimigos evitados por esquiva (i-frames) */
  evaded?: number;
  /** interações concluídas sob ameaça percebida — F4.1 */
  actsUnderThreat?: number;
  cluesInspected: number;
  talks: number;
  promisesKept: number;
  npcsProtected: number;
  approaches: string[];
}

export interface GameState {
  schemaVersion: number;
  contentVersion: string;
  seed: number;
  rngState: RngState;
  tick: number;
  revision: number;
  phase: NightmarePhase;
  mode: 'padrao' | 'cronica';
  character?: CharacterCreation;
  entities: Record<string, Entity>;
  objects: Record<string, MapObjectState>;
  inventory: ItemStack[];
  memories: MemoryInstance[];
  needs: { thirst: number; fatigue: number };
  flags: Record<string, boolean | number | string>;
  knowledge: string[];
  explored: Record<string, string>; // mapId -> bitstring (base36 chunk) de tiles vistos
  scenarioEventsFired: string[];
  processedCommands: string[];
  eventLog: GameEvent[];
  chronicle: GameEvent[];
  stats: Stats;
  modal?: Modal;
  evaluation?: Evaluation;
  deathCause?: string;
  nextId: number;
  checkpoint?: string;
  /** identidade da trajetória (personagem): checkpoints/saves só restauram a mesma trajetória */
  trajectoryId?: string;
  /** F4.3: estado das habilidades do Aspecto. Opcional: saves anteriores carregam sem migração. */
  abilities?: AbilityState;
  /** F5: essência (só existe a partir do Desperto: controle consciente) */
  essence?: { value: number; max: number };
  /** F5: inventário material deixado no Reino Desperto durante a primeira jornada (volta no Despertar) */
  stored?: ItemStack[];
}

export interface AbilityState {
  /** tick a partir do qual a habilidade pode ser usada de novo */
  cooldownUntil: number;
  /** Linha de Sal ativa (uma por vez). Coordenadas em tiles. Campo `mark` mantido da F4.3 por compatibilidade de save. */
  mark?: { passageId: string; mapId: string; x: number; y: number; w: number; h: number; name: string; tick: number; until?: number };
  /** Pegadas Frescas: amostras recentes de pessoas/criaturas (só existe se o Aspecto lê rastros). */
  trail?: Record<string, { m: string; x: number; y: number; t: number }[]>;
  /** rastros lidos, visíveis até `until` (px de mundo; idade em s; direção do passo seguinte) */
  tracks?: { mapId: string; until: number; points: { x: number; y: number; kind: 'pessoa' | 'criatura'; age: number; dx: number; dy: number; trail: number }[] };
  /** Engolir o Som: silêncio até este tick */
  silentUntil?: number;
  /** F5 (Desperto): recarga da segunda habilidade */
  cooldown2Until?: number;
  /** Ouvir a Linha: escuta a linha atual até este tick; quem já foi sentido (id → tick) */
  listenUntil?: number;
  heard?: Record<string, number>;
  /** Rastro Antigo: amostras esparsas (2 s) por até 10 min */
  oldTrail?: Record<string, { m: string; x: number; y: number; t: number }[]>;
  /** Roubar a Voz: usos (Defeito Vozes que se Apagam) e vozes esquecidas */
  voiceUses?: number;
  forgottenVoices?: string[];
}

// ---------------------------------------------------------------- PlayerView

export interface ViewEntity {
  id: string;
  kind: EntityKind;
  name: string;
  x: number;
  y: number;
  fx: number;
  fy: number;
  radius: number;
  action: ActionState;
  actionProgress: number;
  attackKind?: AttackKind;
  hpRatio: number;
  appearance?: Appearance;
  speciesId?: string;
  /** F5: calado por Roubar a Voz */
  muted?: boolean;
  intentLabel?: string;
  /** F4.5: 'seen' = visto (corpo desenhado); 'heard' = só ouvido (posição aproximada, sem identidade) */
  perception?: 'seen' | 'heard';
}

export interface ViewObject { id: string; kind: string; x: number; y: number; lit?: boolean; open?: boolean; label: string }

export interface PlayerView {
  tick: number;
  phase: NightmarePhase;
  mapId: string;
  mapName: string;
  player: ViewEntity & {
    hp: number; hpMax: number; stamina: number; staminaMax: number;
    essence: number | null; essenceMax: number | null;
    wounds: { severity: string; treated: boolean }[];
    bleeding: boolean;
  };
  entities: ViewEntity[];
  objects: ViewObject[];
  interactPrompt: { objectId: string; label: string } | null;
  needs: { thirst: number; fatigue: number };
  inventory: { itemId: string; name: string; qty: number; usable: boolean }[];
  memories: { id: string; name: string; state: string }[];
  knowledge: { id: string; title: string; text: string }[];
  scenarioMinute: number | null;
  objectives: string[];
  modal?: Modal;
  evaluation?: Evaluation & { aspectName: string; flawName: string; flawRule: string; abilityName: string; aspectRankName: string };
  character?: { name: string; origin: Origin; aptitude: Aptitude; appearance: Appearance; mode: 'padrao' | 'cronica' };
  soulRank: number;
  deathCause?: string;
  explored: string;
  recentEvents: GameEvent[];
  threatPerceived: boolean;
  /** saídas físicas do mapa atual com destino (orientação) */
  exits: { id: string; x: number; y: number; w: number; h: number; toName: string; blocked: boolean }[];
  /** estado físico visível do mapa atual (entulho após ruptura) */
  collapsed: boolean;
  /** habilidade Rank 1 disponível (Adormecido) com recarga 0..1 e dica de contexto */
  ability: { effect: string; name: string; cooldownRatio: number; hint: string } | null;
  /** F5: segunda habilidade (Desperto) — custo em essência, recarga 0..1, dica; null antes do Despertar */
  ability2: { effect: string; name: string; cost: number; cooldownRatio: number; hint: string; affordable: boolean } | null;
  /** F5: plano atual (render/atmosfera) e alcance de visão da área */
  realm: string;
  sight: number;
  dark: boolean;
  /** F5: capítulo concluído (Despertar e treino) */
  chapterComplete: boolean;
  /** F5: fragmentos de alma absorvidos (saturação, adaptação) e vozes apagadas pelo Defeito (registro do próprio personagem) */
  soulFragments: number;
  forgottenVoices: string[];
  /** efeitos de habilidade no mapa atual: linha de sal (px, fração restante), rastros lidos, silêncio (fração restante) */
  abilityFx: {
    marks: { x: number; y: number; w: number; h: number; name: string; ratio: number }[];
    tracks: { x: number; y: number; kind: 'pessoa' | 'criatura'; age: number; dx: number; dy: number; trail: number }[];
    tracksRatio: number;
    silentRatio: number;
  };
}
