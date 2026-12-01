import { catalog } from '@eof/content';
import { COS, msToTicks } from './constants';
import { clampUnit, inArc, len, normalize, q, type Vec } from './math';
import { lineOfSight, moveCircle } from './world';
import { isWarded } from './ward';
import type { ActionButton, AttackKind, Entity, GameState, InputFrame } from './types';
import { buttonBit } from './types';
import { emit, nextId } from './events';

/** Parâmetros de 07-combate / 17-balanceamento convertidos em ticks (msToTicks). */
export const P = {
  moveSpeed: 110 / 60,
  sprintSpeed: 165 / 60,
  light: { windup: msToTicks(180), active: msToTicks(100), recovery: msToTicks(260), cost: 12, range: 48, cosHalf: COS.deg50, potency: 20 },
  heavy: { windup: msToTicks(400), active: msToTicks(140), recovery: msToTicks(500), cost: 25, range: 58, cosHalf: COS.deg60, potency: 38 },
  dodge: { ticks: msToTicks(220), iframes: msToTicks(100), cost: 20, distance: 64 },
  blockCosHalf: COS.deg55,
  staminaRegenPerTick: 15 / 60,
  staminaDelay: msToTicks(700),
  buffer: msToTicks(100),
  stagger: msToTicks(300),
  sprintDrainPerTick: 10 / 60,
  humanCoef: 0.55,
} as const;

const salt = catalog.combatProfiles.find((c) => c.id === 'combat_salt')!;
const lunge = salt.attacks[0]!;
export const CREATURE = {
  speed: salt.moveSpeed / 60,
  radius: salt.colliderRadius,
  windup: msToTicks(lunge.windupMs),
  active: msToTicks(lunge.activeMs),
  recovery: msToTicks(lunge.recoveryMs),
  reach: lunge.reach,
  damage: lunge.damage,
  dashPerTick: 4,
  hitRadius: 14,
} as const;

/** F5: perfil de ataque por espécie (catálogo). Sem espécie = Rastejante de Sal, com os mesmos números de antes. */
export interface CreatureSpec { windup: number; active: number; recovery: number; reach: number; damage: number; dashPerTick: number; hitRadius: number; sweep: boolean; speed: number }
const SPECS: Record<string, CreatureSpec> = {};
for (const cre of catalog.creatures) {
  const prof = catalog.combatProfiles.find((p) => p.id === cre.combatProfileId);
  const atk = prof?.attacks[0];
  if (!prof || !atk) continue;
  const sweep = cre.behavior === 'hunt_sound_pack';
  SPECS[cre.id] = {
    windup: msToTicks(atk.windupMs), active: msToTicks(atk.activeMs), recovery: msToTicks(atk.recoveryMs), reach: atk.reach, damage: atk.damage,
    dashPerTick: sweep ? 0 : 4, hitRadius: 14, sweep, speed: prof.moveSpeed / 60,
  };
}
export function creatureSpec(e: Entity): CreatureSpec {
  return SPECS[e.species ?? 'cre_salt'] ?? SPECS['cre_salt']!;
}

const has = (mask: number, b: ActionButton) => (mask & buttonBit(b)) !== 0;

/** Valida e inicia ação; custo cobrado uma única vez no início válido (COM-01). */
function tryStart(state: GameState, e: Entity, button: ActionButton, input: InputFrame): boolean {
  if (e.action === 'dead' || e.action === 'stagger') return false;
  // Esquiva interrompe a preparação do leve ou a recuperação; nunca o contato ativo.
  if (button === 'dodge' && e.stamina >= P.dodge.cost && (e.action === 'recovery' || (e.action === 'windup' && e.attack?.kind === 'light'))) {
    e.attack = undefined;
    e.buffered = undefined;
    setAction(e, 'idle', 0);
  }
  const busy = e.action === 'windup' || e.action === 'active' || e.action === 'recovery' || e.action === 'dodge' || e.action === 'interact';
  if (busy) return false;
  if (button === 'attackLight' || button === 'attackHeavy') {
    const spec = button === 'attackLight' ? P.light : P.heavy;
    if (e.stamina < spec.cost) { emit(state, 'actionRejected', e.id, { reason: 'stamina', button }); return true; }
    e.stamina -= spec.cost;
    e.staminaDelay = P.staminaDelay;
    const aim = normalize(input.aimX, input.aimY);
    if (aim.x !== 0 || aim.y !== 0) e.facing = aim;
    setAction(e, 'windup', spec.windup);
    e.attack = { id: nextId(state, 'atk'), kind: button === 'attackLight' ? 'light' : 'heavy', hit: [] };
    e.noise = Math.max(e.noise, 120);
    return true;
  }
  if (button === 'dodge') {
    if (e.stamina < P.dodge.cost) { emit(state, 'actionRejected', e.id, { reason: 'stamina', button }); return true; }
    e.stamina -= P.dodge.cost;
    e.staminaDelay = P.staminaDelay;
    const mv = clampUnit(input.moveX, input.moveY);
    const dir = len(mv.x, mv.y) > 0.2 ? normalize(mv.x, mv.y) : { x: -e.facing.x, y: -e.facing.y };
    e.dodgeDir = dir;
    setAction(e, 'dodge', P.dodge.ticks);
    state.stats.dodges++;
    e.noise = Math.max(e.noise, 100);
    emit(state, 'dodge', e.id);
    return true;
  }
  return false;
}

export function setAction(e: Entity, action: Entity['action'], ticks: number): void {
  e.action = action;
  e.actionTicks = ticks;
  e.actionTotal = ticks;
}

/** Processa input do jogador (movimento, mira, ações). Retorna true se pediu interação. */
export function playerControl(state: GameState, e: Entity, input: InputFrame): { interact: boolean } {
  if (e.action === 'dead') return { interact: false };
  // mira independente do movimento
  const aim = normalize(input.aimX, input.aimY);
  const canTurn = e.action !== 'active' && e.action !== 'dodge' && e.action !== 'stagger';
  if (canTurn && (aim.x !== 0 || aim.y !== 0)) e.facing = aim;

  // botões pressionados → tentativa ou buffer
  let interact = false;
  for (const b of ['attackLight', 'attackHeavy', 'dodge'] as ActionButton[]) {
    if (has(input.pressed, b)) {
      if (!tryStart(state, e, b, input)) e.buffered = { button: b, ticks: P.buffer };
    }
  }
  if (has(input.pressed, 'interact')) interact = true;
  if (has(input.pressed, 'sprint')) e.sprintToggle = !e.sprintToggle;
  if (e.buffered && e.buffered.ticks > 0) {
    if (tryStart(state, e, e.buffered.button, input)) e.buffered = undefined;
    else if (--e.buffered.ticks <= 0) e.buffered = undefined;
  }

  // bloqueio (segurado)
  const wantsBlock = has(input.held, 'block');
  if (wantsBlock && (e.action === 'idle' || e.action === 'move' || e.action === 'sprint')) setAction(e, 'block', 0);
  if (!wantsBlock && e.action === 'block') setAction(e, 'idle', 0);

  // locomoção
  const mv = clampUnit(input.moveX, input.moveY);
  const moving = len(mv.x, mv.y) > 0.05;
  const attacking = (e.action === 'windup' || e.action === 'active' || e.action === 'recovery') && !!e.attack;
  if (attacking) {
    const speed = P.moveSpeed * (e.attack?.kind === 'heavy' ? 0.35 : 0.7);
    const before = e.pos;
    e.pos = moveCircle(state, e.mapId, e.pos, e.radius, mv.x * speed, mv.y * speed);
    e.vel = { x: e.pos.x - before.x, y: e.pos.y - before.y };
  } else if (e.action !== 'dodge') e.vel = { x: 0, y: 0 };
  if (e.action === 'idle' || e.action === 'move' || e.action === 'sprint' || e.action === 'block') {
    const sprintHeld = has(input.held, 'sprint') || e.sprintToggle === true;
    const fatigued = state.needs.fatigue >= 100 ? 0.85 : 1;
    let speed = P.moveSpeed * fatigued;
    let next: Entity['action'] = moving ? 'move' : 'idle';
    if (e.action === 'block') { speed *= 0.45; next = 'block'; }
    else if (sprintHeld && moving && e.stamina > 1) {
      speed = P.sprintSpeed * fatigued;
      next = 'sprint';
      const drain = state.character?.origin === 'mensageiro' ? P.sprintDrainPerTick * 0.6 : P.sprintDrainPerTick;
      e.stamina = Math.max(0, e.stamina - drain);
      e.staminaDelay = P.staminaDelay;
      state.stats.sprintTicks++;
    }
    if (next !== 'block') e.action = next;
    if (moving) {
      e.pos = moveCircle(state, e.mapId, e.pos, e.radius, mv.x * speed, mv.y * speed);
      if (aim.x === 0 && aim.y === 0 && next !== 'block') e.facing = normalize(mv.x, mv.y);
      e.noise = Math.max(e.noise, next === 'sprint' ? 200 : 70 * len(mv.x, mv.y));
    }
    e.vel = { x: moving ? mv.x * speed : 0, y: moving ? mv.y * speed : 0 };
  }
  return { interact };
}

/** Avança temporizadores de ação de qualquer ator e resolve hits na janela ativa. */
export function advanceAction(state: GameState, e: Entity): void {
  if (e.action === 'dead') return;
  if (e.invuln > 0) e.invuln--;
  if (e.action === 'dodge' && e.dodgeDir) {
    const per = P.dodge.distance / P.dodge.ticks;
    e.pos = moveCircle(state, e.mapId, e.pos, e.radius, e.dodgeDir.x * per, e.dodgeDir.y * per, isWarded(e));
    const elapsed = e.actionTotal - e.actionTicks;
    const start = Math.floor((P.dodge.ticks - P.dodge.iframes) / 2);
    e.invuln = elapsed >= start && elapsed < start + P.dodge.iframes ? 1 : 0;
  }
  if (e.action === 'active' && e.attack) resolveHits(state, e);
  if (e.actionTicks > 0) {
    e.actionTicks--;
    if (e.actionTicks === 0) transition(state, e);
  }
  // stamina
  if (e.staminaDelay > 0) e.staminaDelay--;
  else if (e.action !== 'sprint' && e.action !== 'block') {
    const thirstPenalty = e.kind === 'player' && state.needs.thirst >= 70 ? 0.5 : 1;
    e.stamina = Math.min(effectiveStaminaMax(state, e), e.stamina + P.staminaRegenPerTick * thirstPenalty);
  }
}

export function effectiveStaminaMax(state: GameState, e: Entity): number {
  if (e.kind === 'player' && state.needs.fatigue >= 80) return Math.round(e.staminaMax * 0.7);
  return e.staminaMax;
}

function transition(state: GameState, e: Entity): void {
  switch (e.action) {
    case 'windup': {
      const spec = e.attack?.kind === 'heavy' ? P.heavy : P.light;
      setAction(e, 'active', e.kind === 'creature' ? creatureSpec(e).active : spec.active);
      break;
    }
    case 'active': {
      // golpe do jogador que não tocou ninguém: feedback de erro (F4.1)
      if (e.kind === 'player' && e.attack && e.attack.hit.length === 0) emit(state, 'miss', e.id, { kind: e.attack.kind });
      const spec = e.attack?.kind === 'heavy' ? P.heavy : P.light;
      setAction(e, 'recovery', e.kind === 'creature' ? creatureSpec(e).recovery : spec.recovery);
      break;
    }
    case 'recovery':
    case 'dodge':
    case 'stagger':
    case 'interact':
    case 'cast':
      e.attack = undefined;
      e.dodgeDir = undefined;
      e.invuln = 0;
      setAction(e, 'idle', 0);
      break;
    default:
      break;
  }
}

/** Hitbox x hurtbox; cada instância atinge cada alvo uma vez (COM-01). */
function resolveHits(state: GameState, attacker: Entity): void {
  const atk = attacker.attack!;
  const targets = Object.keys(state.entities).sort();
  for (const id of targets) {
    if (id === attacker.id) continue;
    const t = state.entities[id]!;
    if (t.mapId !== attacker.mapId || t.action === 'dead') continue;
    if (atk.hit.includes(t.id)) continue;
    if (!hostile(attacker, t)) continue;
    let touching: boolean;
    if (attacker.kind === 'creature' && creatureSpec(attacker).sweep) {
      // F5 Sineiro: varredura em arco à frente (120°), alcance do perfil
      touching = inArc(attacker.pos, attacker.facing, t.pos, creatureSpec(attacker).reach, t.radius, COS.deg60);
    } else if (attacker.kind === 'creature') {
      // investida: hitbox circular à frente do corpo
      const hx = attacker.pos.x + attacker.facing.x * (attacker.radius + 2);
      const hy = attacker.pos.y + attacker.facing.y * (attacker.radius + 2);
      touching = len(t.pos.x - hx, t.pos.y - hy) <= CREATURE.hitRadius + t.radius;
    } else {
      const spec = atk.kind === 'heavy' ? P.heavy : P.light;
      touching = inArc(attacker.pos, attacker.facing, t.pos, spec.range, t.radius, spec.cosHalf);
    }
    if (!touching) continue;
    if (!lineOfSight(state, attacker.mapId, attacker.pos, t.pos)) continue;
    atk.hit.push(t.id);
    applyHit(state, attacker, t, atk.kind);
  }
}

export function hostile(a: Entity, b: Entity): boolean {
  if (a.kind === 'creature') return b.kind !== 'creature';
  return b.kind === 'creature';
}

export function potencyOf(attacker: Entity, kind: AttackKind): number {
  if (kind === 'creature') return creatureSpec(attacker).damage;
  return kind === 'heavy' ? P.heavy.potency : P.light.potency;
}

/** Golpe pelas juntas (por trás/lado da carapaça) vale 1,5×. */
export function computeDamageMod(attacker: Entity, target: Entity): number {
  if (target.kind !== 'creature') return 1;
  const toAttacker = normalize(attacker.pos.x - target.pos.x, attacker.pos.y - target.pos.y);
  return toAttacker.x * target.facing.x + toAttacker.y * target.facing.y < -0.3 ? 1.5 : 1;
}

/** COM-02: dano = max(0, potência*R*qualidade*mod − proteção). */
export function computeDamage(attacker: Entity, target: Entity, kind: AttackKind): number {
  // juntas frágeis (F4.5): por trás/lado a carapaça não protege e o golpe vale 1,5×; de frente, a proteção inteira
  const mod = computeDamageMod(attacker, target);
  const raw = potencyOf(attacker, kind) * attacker.rankCoef * 1 * mod - (mod > 1 ? 0 : target.protection);
  return Math.max(0, Math.round(raw * 100) / 100);
}

function applyHit(state: GameState, attacker: Entity, target: Entity, kind: AttackKind): void {
  if (target.invuln > 0) {
    if (target.kind === 'player') state.stats.evaded = (state.stats.evaded ?? 0) + 1;
    emit(state, 'hitEvaded', target.id, { by: attacker.id });
    return;
  }
  let damage = computeDamage(attacker, target, kind);
  if (target.action === 'block') {
    const toAttacker = normalize(attacker.pos.x - target.pos.x, attacker.pos.y - target.pos.y);
    const dot = toAttacker.x * target.facing.x + toAttacker.y * target.facing.y;
    if (dot >= P.blockCosHalf) {
      const staminaCost = damage * 1.5;
      if (target.stamina >= staminaCost) {
        target.stamina -= staminaCost;
        target.staminaDelay = P.staminaDelay;
        if (target.kind === 'player') state.stats.blocks++;
        emit(state, 'blocked', target.id, { by: attacker.id, cost: Math.round(staminaCost) });
        return;
      }
      // quebra de guarda
      target.stamina = 0;
      setAction(target, 'stagger', P.stagger * 2);
      emit(state, 'guardBreak', target.id, { by: attacker.id });
      damage = Math.round(damage * 0.5 * 100) / 100;
    }
  }
  target.hp = Math.max(0, Math.round((target.hp - damage) * 100) / 100);
  // boneco de treino: nunca morre, recompõe ao se esgotar
  if (target.training && target.hp <= target.hpMax * 0.2) target.hp = target.hpMax;
  if (attacker.kind === 'player') state.stats.hitsLanded++;
  if (target.kind === 'player') { state.stats.hitsTaken++; state.stats.damageTaken += damage; }
  emit(state, 'hit', attacker.id, { target: target.id, damage, kind });
  if (target.kind !== 'creature' && damage >= 15) {
    const severity = damage >= 30 ? 'grave' : 'leve';
    target.wounds.push({ severity, bleedPerSec: severity === 'grave' ? 0.6 : 0.15, treated: false });
    emit(state, 'wound', target.id, { severity });
  }
  if (target.hp <= 0) {
    kill(state, target, attacker.kind === 'creature' ? (attacker.species ? attacker.name : 'Rastejante de Sal') : attacker.name);
    // F5.2: o Feitiço anuncia a quem a alma pertence — registro objetivo (espécie, Rank e Classe do catálogo)
    if (attacker.kind === 'player' && target.kind === 'creature' && !target.training) {
      const sp = target.species ?? 'cre_salt';
      const cre = catalog.creatures.find((c) => c.id === sp);
      emit(state, 'creatureSlain', 'player', { target: target.id, species: sp, name: cre?.name ?? target.name, rank: cre?.rank ?? 1, cores: cre?.cores ?? 1, x: Math.round(target.pos.x), y: Math.round(target.pos.y) }, true);
    }
    return;
  }
  // stagger conforme vulnerabilidade
  if (target.kind === 'creature') {
    // F4.5: a antecipação da investida é comprometida (não é cancelada por golpe frontal). O pesado
    // desequilibra a criatura só na janela de recuperação após a investida ou pelas juntas (por trás),
    // fora do contato. Antes, pesado repetido cancelava todas as investidas (vitória sem dano).
    const exposed = target.action === 'recovery' || (computeDamageMod(attacker, target) > 1 && target.action !== 'active' && target.action !== 'windup');
    if (kind === 'heavy' && exposed) { setAction(target, 'stagger', msToTicks(450)); target.attack = undefined; }
  } else if (damage >= 10 && target.action !== 'dodge') {
    setAction(target, 'stagger', P.stagger);
    target.attack = undefined;
    target.interactTarget = undefined;
  }
  // knockback leve
  const kb = normalize(target.pos.x - attacker.pos.x, target.pos.y - attacker.pos.y);
  target.pos = moveCircle(state, target.mapId, target.pos, target.radius, kb.x * 6, kb.y * 6, isWarded(target));
}

export function kill(state: GameState, e: Entity, cause: string): void {
  e.hp = 0;
  setAction(e, 'dead', 0);
  e.attack = undefined;
  e.vel = { x: 0, y: 0 };
  emit(state, 'death', e.id, { cause }, true);
}

/** Sangramento por segundo ativo (COM-03). */
export function bleed(state: GameState, e: Entity, tick: number): void {
  if (e.action === 'dead' || tick % 60 !== 0) return;
  let total = 0;
  for (const w of e.wounds) if (!w.treated) total += w.bleedPerSec;
  if (total > 0) {
    e.hp = Math.max(0, Math.round((e.hp - total) * 100) / 100);
    if (e.hp <= 0) kill(state, e, 'sangramento');
  }
}

export function faceToward(e: Entity, p: Vec): void {
  const d = normalize(p.x - e.pos.x, p.y - e.pos.y);
  if (d.x !== 0 || d.y !== 0) e.facing = { x: q(d.x), y: q(d.y) };
}
