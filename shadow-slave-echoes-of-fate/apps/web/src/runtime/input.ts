import { COMBAT, buttonBit, clampUnit, emptyInput, normalize, type ActionButton, type InputFrame } from '@eof/engine';

/** Ações de UI que não vão para o motor (InputAdapter da doc 23). */
export type UiAction = 'pause' | 'inventory' | 'map' | 'spell';
export type Device = 'keyboard' | 'gamepad' | 'touch';

export type Binding = Record<ActionButton | 'moveUp' | 'moveDown' | 'moveLeft' | 'moveRight' | UiAction, string[]>;

export const DEFAULT_BINDINGS: Binding = {
  moveUp: ['KeyW', 'ArrowUp'], moveDown: ['KeyS', 'ArrowDown'], moveLeft: ['KeyA', 'ArrowLeft'], moveRight: ['KeyD', 'ArrowRight'],
  attackLight: ['Mouse0', 'KeyJ'], attackHeavy: ['Mouse2', 'KeyK'], block: ['ControlLeft', 'ControlRight', 'KeyL'],
  dodge: ['Space'], sprint: ['ShiftLeft', 'ShiftRight'], interact: ['KeyE'],
  skill1: ['KeyQ'], skill2: ['KeyR'], skill3: ['KeyF'], skill4: ['KeyC'],
  memory1: ['Digit1'], memory2: ['Digit2'], memory3: ['Digit3'], memory4: ['Digit4'],
  pause: ['Escape', 'KeyP'], inventory: ['KeyI'], map: ['KeyM'], spell: ['Tab'],
};

/** Estado escrito pelos controles touch (overlay React). Vetores em [-1,1]. */
export interface TouchState {
  moveX: number; moveY: number;
  aimX: number; aimY: number; aiming: boolean;
  aimAction: 'attackLight' | 'attackHeavy' | 'skill1' | 'skill2' | null;
  aimCancelled: boolean; manualAim: boolean; aimCommit: boolean;
  held: Set<ActionButton>;
  pressedQueue: ActionButton[];
  sprintToggle: boolean;
}

export interface InputSettings {
  deadzone: number;
  aimAssist: boolean;
  bindings: Binding;
}

const GAMEPAD_MAP: { index: number; action: ActionButton }[] = [
  { index: 7, action: 'attackLight' }, // RT/R2
  { index: 6, action: 'attackHeavy' }, // LT/L2
  { index: 4, action: 'block' }, // LB/L1
  { index: 1, action: 'dodge' }, // B/Círculo
  { index: 10, action: 'sprint' }, // L3
  { index: 0, action: 'interact' }, // A/Cruz
  { index: 2, action: 'skill1' }, // X/Quadrado
  { index: 3, action: 'skill2' }, // Y/Triângulo
  { index: 12, action: 'memory1' }, { index: 15, action: 'memory2' }, { index: 13, action: 'memory3' }, { index: 14, action: 'memory4' },
];

/** Deadzone radial com reescala (sem saltos na borda). */
export function applyDeadzone(x: number, y: number, dz: number): { x: number; y: number } {
  const m = Math.hypot(x, y);
  if (m < dz) return { x: 0, y: 0 };
  const scaled = Math.min(1, (m - dz) / (1 - dz));
  return { x: (x / m) * scaled, y: (y / m) * scaled };
}

/**
 * Converte teclado/mouse, gamepad e touch em InputFrame por tick, com bordas (pressed/released)
 * acumuladas entre ticks para não perder toques rápidos. Blur/cancel limpa tudo (QA-19).
 */
export class InputAdapter {
  private keys = new Set<string>();
  private edgeQueue = new Set<string>();
  private uiQueue: UiAction[] = [];
  private lastHeldMask = 0;
  private gpPrev: boolean[] = [];
  private gpPrevAxes: number[] = [];
  private gpSprintToggle = false;
  private seq = 0;
  lastDevice: Device = 'keyboard';
  mouseAim: { x: number; y: number } | null = null;
  pointerInWorld = false;
  gamepadConnected = false;
  onGamepadLost: (() => void) | null = null;
  onUi: ((a: UiAction) => void) | null = null;
  enabled = true;
  /** Modais possuem o teclado; Tab, Espaço e setas continuam nativos. */
  gameplayBlocked = false;
  private nextTouchAttackTick = 0;
  readonly touch: TouchState = { moveX: 0, moveY: 0, aimX: 0, aimY: 0, aiming: false, aimAction: null, aimCancelled: false, manualAim: false, aimCommit: false, held: new Set(), pressedQueue: [], sprintToggle: false };

  constructor(public settings: InputSettings) {}

  attach(target: Window): () => void {
    const down = (e: KeyboardEvent) => {
      if (isTextField(e.target)) return;
      const code = e.code;
      if (this.gameplayBlocked) {
        if (code === 'Escape' && !e.repeat) { e.preventDefault(); this.onUi?.('pause'); }
        return;
      }
      if (e.target instanceof Element && e.target.closest('button') && ['Space', 'Enter', 'Tab'].includes(code)) return;
      this.lastDevice = 'keyboard';
      const ui = this.uiFor(code);
      if (ui) { e.preventDefault(); if (!e.repeat) { this.uiQueue.push(ui); this.onUi?.(ui); } return; }
      if (this.isBound(code)) e.preventDefault();
      if (!this.keys.has(code)) this.edgeQueue.add(code);
      this.keys.add(code);
    };
    const up = (e: KeyboardEvent) => { this.keys.delete(e.code); };
    const blur = () => this.clear();
    const pdown = (e: PointerEvent) => {
      if (this.gameplayBlocked || e.pointerType !== 'mouse' || !(e.target instanceof HTMLCanvasElement)) return;
      this.lastDevice = 'keyboard';
      this.pointerInWorld = true;
      const code = `Mouse${e.button}`;
      if (!this.keys.has(code)) this.edgeQueue.add(code);
      this.keys.add(code);
    };
    const pup = (e: PointerEvent) => { if (e.pointerType === 'mouse') this.keys.delete(`Mouse${e.button}`); };
    const pmove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      this.pointerInWorld = e.target instanceof HTMLCanvasElement;
      if (this.pointerInWorld) this.lastDevice = 'keyboard';
    };
    const ctx = (e: MouseEvent) => { if (e.target instanceof HTMLCanvasElement) e.preventDefault(); };
    const gpc = () => { this.gamepadConnected = true; };
    const gpd = () => { this.gamepadConnected = navigator.getGamepads?.().some((g) => g) ?? false; this.clear(); this.onGamepadLost?.(); };
    target.addEventListener('keydown', down);
    target.addEventListener('keyup', up);
    target.addEventListener('blur', blur);
    target.addEventListener('pointerdown', pdown);
    target.addEventListener('pointerup', pup);
    target.addEventListener('pointermove', pmove);
    target.addEventListener('pointercancel', blur);
    target.addEventListener('contextmenu', ctx);
    target.addEventListener('gamepadconnected', gpc);
    target.addEventListener('gamepaddisconnected', gpd);
    return () => {
      target.removeEventListener('keydown', down);
      target.removeEventListener('keyup', up);
      target.removeEventListener('blur', blur);
      target.removeEventListener('pointerdown', pdown);
      target.removeEventListener('pointerup', pup);
      target.removeEventListener('pointermove', pmove);
      target.removeEventListener('pointercancel', blur);
      target.removeEventListener('contextmenu', ctx);
      target.removeEventListener('gamepadconnected', gpc);
      target.removeEventListener('gamepaddisconnected', gpd);
    };
  }

  private uiFor(code: string): UiAction | null {
    const b = this.settings.bindings;
    for (const a of ['pause', 'inventory', 'map', 'spell'] as UiAction[]) if (b[a].includes(code)) return a;
    return null;
  }

  private isBound(code: string): boolean {
    return Object.values(this.settings.bindings).some((codes) => codes.includes(code));
  }

  /** Limpa held/bordas (blur, visibilidade, desconexão, cancel). */
  clear(): void {
    this.keys.clear();
    this.edgeQueue.clear();
    this.touch.held.clear();
    this.touch.pressedQueue.length = 0;
    this.touch.moveX = 0; this.touch.moveY = 0; this.touch.aiming = false;
    this.touch.aimX = 0; this.touch.aimY = 0; this.touch.aimAction = null;
    this.touch.aimCancelled = false; this.touch.manualAim = false; this.touch.aimCommit = false;
    this.touch.sprintToggle = false; this.nextTouchAttackTick = 0;
    this.lastHeldMask = 0;
    // Um botão segurado ao fechar um diálogo não vira uma pressão nova no mundo.
    const pads = typeof navigator !== 'undefined' ? navigator.getGamepads?.() : [];
    const gp = Array.from(pads ?? []).find((p) => p?.connected);
    this.gpPrev = gp?.buttons.map((b) => b.pressed) ?? [];
    this.gpPrevAxes = gp ? [...gp.axes] : [];
  }

  consumeUi(): UiAction[] { const q = this.uiQueue; this.uiQueue = []; return q; }

  private codeDown(codes: string[]): boolean { return codes.some((c) => this.keys.has(c)); }
  private codeEdge(codes: string[]): boolean { return codes.some((c) => this.edgeQueue.has(c)); }

  /** Amostra um InputFrame para o próximo tick. `player` e `hostiles` servem só à mira assistida. */
  sample(tick: number, player: { x: number; y: number; fx: number; fy: number } | null, hostiles: { x: number; y: number }[]): InputFrame {
    const f = emptyInput(tick);
    f.sequence = ++this.seq;
    if (!this.enabled) { this.edgeQueue.clear(); this.touch.pressedQueue.length = 0; return f; }
    const b = this.settings.bindings;
    let held = 0;
    let pressed = 0;

    // teclado
    let kx = (this.codeDown(b.moveRight) ? 1 : 0) - (this.codeDown(b.moveLeft) ? 1 : 0);
    let ky = (this.codeDown(b.moveDown) ? 1 : 0) - (this.codeDown(b.moveUp) ? 1 : 0);
    const actions: ActionButton[] = ['attackLight', 'attackHeavy', 'block', 'dodge', 'sprint', 'interact', 'skill1', 'skill2', 'skill3', 'skill4', 'memory1', 'memory2', 'memory3', 'memory4'];
    for (const a of actions) {
      if (this.codeDown(b[a])) held |= buttonBit(a);
      if (this.codeEdge(b[a])) pressed |= buttonBit(a);
    }
    this.edgeQueue.clear();
    let ax = 0; let ay = 0;
    if (this.mouseAim && this.lastDevice === 'keyboard' && player) { ax = this.mouseAim.x - player.x; ay = this.mouseAim.y - player.y; }

    // gamepad (Gamepad API, mapeamento "standard"; desconhecido cai em eixos 0–3)
    const pads = typeof navigator !== 'undefined' && navigator.getGamepads ? navigator.getGamepads() : [];
    const gp = Array.from(pads ?? []).find((p) => p && p.connected);
    if (gp) {
      this.gamepadConnected = true;
      const dz = this.settings.deadzone;
      const l = applyDeadzone(gp.axes[0] ?? 0, gp.axes[1] ?? 0, dz);
      const r = applyDeadzone(gp.axes[2] ?? 0, gp.axes[3] ?? 0, dz);
      const any = l.x !== 0 || l.y !== 0 || r.x !== 0 || r.y !== 0 || gp.buttons.some((bt) => bt.pressed);
      const changed = gp.buttons.some((bt, i) => bt.pressed && !this.gpPrev[i]) || gp.axes.some((a, i) => Math.abs(a - (this.gpPrevAxes[i] ?? 0)) > 0.05);
      if (any && changed) this.lastDevice = 'gamepad';
      this.gpPrevAxes = [...gp.axes];
      if (l.x !== 0 || l.y !== 0) { kx = l.x; ky = l.y; }
      if (this.lastDevice === 'gamepad' && (r.x !== 0 || r.y !== 0)) { ax = r.x; ay = r.y; }
      for (const { index, action } of GAMEPAD_MAP) {
        const down = gp.buttons[index]?.pressed ?? false;
        const was = this.gpPrev[index] ?? false;
        if (action === 'sprint') { if (down && !was) this.gpSprintToggle = !this.gpSprintToggle; continue; }
        if (down) held |= buttonBit(action);
        if (down && !was) pressed |= buttonBit(action);
      }
      if (this.gpSprintToggle && (l.x !== 0 || l.y !== 0)) held |= buttonBit('sprint');
      if (l.x === 0 && l.y === 0) this.gpSprintToggle = false;
      const start = gp.buttons[9]?.pressed ?? false;
      const view = gp.buttons[8]?.pressed ?? false;
      if (start && !this.gpPrev[9]) { this.uiQueue.push('pause'); this.onUi?.('pause'); }
      if (view && !this.gpPrev[8]) { this.uiQueue.push('spell'); this.onUi?.('spell'); }
      this.gpPrev = gp.buttons.map((bt) => bt.pressed);
    }

    // touch
    const t = this.touch;
    if (t.moveX !== 0 || t.moveY !== 0 || t.aiming || t.aimCommit || t.held.size > 0 || t.pressedQueue.length > 0) this.lastDevice = 'touch';
    if (t.moveX !== 0 || t.moveY !== 0) { kx = t.moveX; ky = t.moveY; }
    for (const a of t.held) held |= buttonBit(a);
    for (const a of t.pressedQueue) pressed |= buttonBit(a);
    // Repetition belongs to the adapter, at the weapon cadence; damage stays in the engine.
    // Deliberately no per-tick spam while the weapon is recovering or stamina is empty.
    if (t.pressedQueue.includes('attackLight')) this.nextTouchAttackTick = tick + COMBAT.light.windup + COMBAT.light.active + COMBAT.light.recovery;
    else if (t.held.has('attackLight') && !t.aimCancelled && tick >= this.nextTouchAttackTick) {
      pressed |= buttonBit('attackLight');
      this.nextTouchAttackTick = tick + COMBAT.light.windup + COMBAT.light.active + COMBAT.light.recovery;
    }
    t.pressedQueue.length = 0;
    if (t.sprintToggle && (t.moveX !== 0 || t.moveY !== 0)) held |= buttonBit('sprint');
    const touchAim = t.aiming || t.aimCommit;
    if (touchAim && (t.aimX !== 0 || t.aimY !== 0)) { ax = t.aimX; ay = t.aimY; }

    const mv = clampUnit(kx, ky);
    f.moveX = mv.x; f.moveY = mv.y;

    // mira assistida opcional: cone limitado, só alvos visíveis na PlayerView (COM-05)
    const wantsAttack = (pressed & (buttonBit('attackLight') | buttonBit('attackHeavy'))) !== 0;
    if (this.settings.aimAssist && player && wantsAttack && this.lastDevice !== 'keyboard' && !(touchAim && t.manualAim)) {
      const base = ax !== 0 || ay !== 0 ? normalize(ax, ay) : (mv.x !== 0 || mv.y !== 0 ? normalize(mv.x, mv.y) : { x: player.fx, y: player.fy });
      let best: { x: number; y: number } | null = null;
      let bestD = 130;
      for (const h of hostiles) {
        const d = Math.hypot(h.x - player.x, h.y - player.y);
        if (d > bestD || d < 1) continue;
        const dir = { x: (h.x - player.x) / d, y: (h.y - player.y) / d };
        if (dir.x * base.x + dir.y * base.y < 0.82) continue; // ~35°
        best = dir; bestD = d;
      }
      if (best) { ax = best.x; ay = best.y; }
    }
    f.aimX = ax; f.aimY = ay;
    f.held = held;
    f.pressed = pressed;
    f.released = this.lastHeldMask & ~held;
    this.lastHeldMask = held;
    t.aimCommit = false;
    return f;
  }
}

function isTextField(t: EventTarget | null): boolean {
  return t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement || t instanceof HTMLSelectElement;
}
