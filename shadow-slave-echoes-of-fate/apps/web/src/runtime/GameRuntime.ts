import {
  createGame, createTestField, controlTestField, dispatch, FixedLoop, getPlayerView, load, step, LIVE_PHASES, type TestAspect, type Command, type CommandResult, type GameState, type PlayerView,
} from '@eof/engine';
import { InputAdapter } from './input';
import { spellMessages, type SpellMessage } from './spell';
import { AudioBus } from './audio';
import { readSave, writeSave, type Slot } from './storage';
import type { Settings } from './settings';

export type PauseReason = 'menu' | 'blur' | 'hidden' | 'gamepad' | 'contextlost' | 'sheet' | 'testField' | null;

type Listener = (v: PlayerView) => void;

let cmdCounter = 0;
const newCmdId = () => `ui-${Date.now().toString(36)}-${(++cmdCounter).toString(36)}`;

/**
 * Dono do estado autoritativo no cliente. Phaser chama frame(dt); React assina a PlayerView
 * (~10 Hz, imediato em mudanças de modal/fase). Pausa e background não simulam (sem catch-up).
 */
export class GameRuntime {
  state: GameState;
  readonly loop = new FixedLoop();
  readonly input: InputAdapter;
  readonly audio: AudioBus;
  view: PlayerView;
  prevPositions = new Map<string, { x: number; y: number }>();
  pauseReason: PauseReason = null;
  private listeners = new Set<Listener>();
  private lastEmit = 0;
  private lastModalKey = '';
  private lastPhase = '';
  private lastAutosaveTick = 0;
  private seenEvents = new Set<string>();
  /** cursor sobre o eventLog autoritativo do motor (ids ev<n> crescentes) */
  private eventCursor = 0;
  private detach: (() => void) | null = null;
  profile = 'perfil-1';
  saveError: string | null = null;
  onCheckpoint: (() => void) | null = null;
  /** F5.2: anúncios do Feitiço (eventos da própria alma) e histórico recente para a ficha */
  onSpell: ((m: SpellMessage[]) => void) | null = null;
  spellLog: SpellMessage[] = [];
  fps = 60;
  private fpsAcc = 0;
  private fpsFrames = 0;

  constructor(state: GameState | null, public settings: Settings, readonly isTestField = false) {
    this.state = state ?? createGame({ seed: (Date.now() ^ (Math.random() * 0x7fffffff)) >>> 0 });
    this.input = new InputAdapter({ deadzone: settings.deadzone, aimAssist: settings.aimAssist, bindings: settings.bindings });
    this.input.gameplayBlocked = !!this.state.modal || !LIVE_PHASES.includes(this.state.phase);
    this.audio = new AudioBus(settings.volume);
    this.view = getPlayerView(this.state);
    this.lastPhase = this.state.phase;
    this.eventCursor = this.state.nextId;
  }

  attach(): void {
    if (this.detach) return;
    const offInput = this.input.attach(window);
    const onVis = () => {
      if (document.visibilityState === 'hidden') { this.pause('hidden'); void this.save('auto'); }
    };
    const onBlur = () => { if (!this.loop.isPaused) this.pause('blur'); };
    this.input.onGamepadLost = () => { if (LIVE_PHASES.includes(this.state.phase)) this.pause('gamepad'); };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('blur', onBlur);
    window.addEventListener('pagehide', onVis);
    this.detach = () => {
      offInput();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('pagehide', onVis);
    };
  }

  dispose(): void { this.detach?.(); this.detach = null; this.audio.setAmbient(null); }

  applySettings(s: Settings): void {
    this.settings = s;
    this.input.settings = { deadzone: s.deadzone, aimAssist: s.aimAssist, bindings: s.bindings };
    this.audio.apply(s.volume);
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    fn(this.view);
    return () => this.listeners.delete(fn);
  }

  private emit(force = false): void {
    const now = performance.now();
    if (!force && now - this.lastEmit < 100) return;
    this.lastEmit = now;
    for (const l of this.listeners) l(this.view);
  }

  pause(reason: Exclude<PauseReason, null>): void {
    this.pauseReason = reason;
    this.input.gameplayBlocked = true;
    this.loop.pause();
    this.input.clear();
    this.audio.suspend();
    this.emit(true);
  }

  /** Retorno explícito do jogador (UX-06). */
  resume(): void {
    this.pauseReason = null;
    this.input.gameplayBlocked = !!this.state.modal || !LIVE_PHASES.includes(this.state.phase);
    this.input.clear();
    this.loop.resume();
    this.audio.unlock();
    this.audio.resume();
    this.emit(true);
  }

  get paused(): boolean { return this.loop.isPaused; }

  command(cmd: Omit<Command, 'id'> & { id?: string }): CommandResult {
    if (this.isTestField && !['useItem', 'closeModal'].includes(cmd.type)) return { ok: false, reason: 'Comando de campanha indisponível no campo de testes.' };
    const full = { ...cmd, id: cmd.id ?? newCmdId() } as Command;
    const r = dispatch(this.state, full);
    this.refresh(true);
    return r;
  }

  /** Chamado pelo Phaser a cada frame de render. */
  frame(deltaMs: number, aimWorld: { x: number; y: number } | null): number {
    this.fpsAcc += deltaMs; this.fpsFrames++;
    if (this.fpsAcc >= 1000) { this.fps = Math.round((this.fpsFrames * 1000) / this.fpsAcc); this.fpsAcc = 0; this.fpsFrames = 0; }
    this.input.mouseAim = aimWorld;
    if (this.state.modal || !LIVE_PHASES.includes(this.state.phase)) {
      // diálogos/menus pausam o mundo: o accumulator não guarda backlog
      this.loop.pause(); if (!this.pauseReason) this.loop.resume();
      this.input.clear();
      this.refresh(false);
      return 0;
    }
    const n = this.loop.advance(deltaMs);
    for (let i = 0; i < n; i++) {
      if (i === n - 1) {
        this.prevPositions.clear();
        for (const e of this.view.entities) this.prevPositions.set(e.id, { x: e.x, y: e.y });
        this.prevPositions.set('player', { x: this.view.player.x, y: this.view.player.y });
      }
      const p = this.state.entities['player'];
      const hostiles = this.view.entities.filter((e) => e.kind === 'creature' && e.action !== 'dead' && e.perception === 'seen');
      const f = this.input.sample(this.state.tick + 1, p ? { x: p.pos.x, y: p.pos.y, fx: p.facing.x, fy: p.facing.y } : null, hostiles);
      step(this.state, f);
      if (this.state.modal) break;
    }
    if (n > 0) this.refresh(false);
    return n;
  }

  private refresh(force: boolean): void {
    this.input.gameplayBlocked = !!this.state.modal || !!this.pauseReason || !LIVE_PHASES.includes(this.state.phase);
    this.view = getPlayerView(this.state);
    for (const e of this.view.recentEvents) {
      if (this.seenEvents.has(e.id)) continue;
      this.seenEvents.add(e.id);
      this.audio.onEvent(e);
    }
    // Eventos de sistema (checkpoint) vêm do log autoritativo, não da PlayerView filtrada:
    // a view só expõe eventos perceptíveis e nunca incluía 'checkpoint' (causa do QA-F41-01).
    this.processSystemEvents();
    if (this.seenEvents.size > 500) this.seenEvents = new Set([...this.seenEvents].slice(-200));
    const modalKey = this.state.modal ? `${this.state.modal.title}|${this.state.modal.lines.join('|')}` : '';
    const phaseChanged = this.state.phase !== this.lastPhase;
    if (phaseChanged) {
      this.lastPhase = this.state.phase;
      const ph = this.state.phase;
      this.audio.setAmbient(ph === 'nightmare' ? 'pesadelo' : ph === 'dream' ? 'sonhos' : ph === 'symptoms' || ph === 'awakened' || ph === 'desperto' ? 'desperto' : null);
      void this.save('auto');
    }
    // autosave a cada 30 s de jogo ativo
    if (this.state.tick - this.lastAutosaveTick >= 1800) { this.lastAutosaveTick = this.state.tick; void this.save('auto'); }
    this.emit(force || modalKey !== this.lastModalKey || phaseChanged);
    this.lastModalKey = modalKey;
  }

  private processSystemEvents(): void {
    let max = this.eventCursor;
    for (const e of this.state.eventLog) {
      const n = Number(e.id.slice(2));
      if (!(n > this.eventCursor)) continue;
      if (n > max) max = n;
      const msgs = spellMessages(e, this.state);
      if (msgs.length) { this.spellLog = [...this.spellLog, ...msgs].slice(-30); this.onSpell?.(msgs); }
      // Conclusão precisa sobreviver a reload ainda na apresentação, sem esperar os 30 s do autosave.
      if (e.type === 'chapterComplete') void this.save('auto');
      // Crônica: checkpoints sinalizados no Pesadelo e, na F5, no Reino dos Sonhos (chegada, troca de área, abrigo)
      if (e.type === 'checkpoint' && this.state.mode === 'cronica' && (this.state.phase === 'nightmare' || this.state.phase === 'dream')) {
        void this.save('checkpoint').then((ok) => { if (ok) this.onCheckpoint?.(); });
      }
    }
    this.eventCursor = max;
  }

  /** Restaura o último checkpoint da MESMA trajetória. */
  async restoreCheckpoint(): Promise<{ ok: true } | { ok: false; reason: string }> {
    if (this.isTestField) return { ok: false, reason: 'Campo de testes não usa checkpoints.' };
    const s = await readSave(this.profile, 'checkpoint').catch(() => null);
    if (!s) return { ok: false, reason: 'Nenhum checkpoint disponível.' };
    const st = load(JSON.stringify(s.envelope.state));
    if (st.trajectoryId !== this.state.trajectoryId) return { ok: false, reason: 'O checkpoint salvo pertence a outra trajetória.' };
    if ((st.phase !== 'nightmare' && st.phase !== 'dream') || st.entities['player']?.action === 'dead') return { ok: false, reason: 'Checkpoint inválido para retomada.' };
    this.replaceState(st);
    this.resume();
    void this.save('auto');
    return { ok: true };
  }

  async save(slot: Slot): Promise<boolean> {
    // Hard boundary: no manual, automatic, checkpoint or background write for lab state.
    if (this.isTestField || this.state.flags['testField'] === true) return false;
    if (this.state.phase === 'creation') return false;
    try {
      await writeSave(this.profile, slot, this.state, `${this.state.character?.name ?? ''} — ${this.view.mapName}`);
      this.saveError = null;
      return true;
    } catch (e) {
      this.saveError = e instanceof Error ? e.message : String(e);
      this.emit(true);
      return false;
    }
  }

  /** Substitui o estado (load/import/checkpoint) sem recriar Phaser. */
  replaceState(s: GameState): void {
    if (this.isTestField !== (s.flags['testField'] === true)) throw new Error('Campanha e campo de testes não podem trocar estados.');
    this.state = s;
    this.seenEvents = new Set(s.eventLog.map((e) => e.id));
    this.eventCursor = s.nextId;
    this.lastPhase = s.phase;
    this.lastAutosaveTick = s.tick;
    this.prevPositions.clear();
    this.refresh(true);
  }

  resetTestField(aspect: TestAspect): void {
    if (!this.isTestField) throw new Error('Não é uma sessão de testes.');
    this.input.clear();
    this.replaceState(createTestField(aspect));
  }

  controlTestField(action: Parameters<typeof controlTestField>[1]): void {
    if (!this.isTestField) throw new Error('Não é uma sessão de testes.');
    this.input.clear();
    controlTestField(this.state, action);
    this.refresh(true);
  }
}
