import type { GameEvent } from '@eof/engine';
import type { Settings } from './settings';

/**
 * Áudio 100% sintetizado (WebAudio), sem arquivos nem licenças externas (doc 16).
 * Camadas ambiente/SFX independentes, desbloqueio por gesto, cooldown por tipo (AUD-04),
 * nenhum sinal depende só de áudio (AUD-03). O jogo funciona mudo.
 */
export class AudioBus {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private sfx: GainNode | null = null;
  private ambient: GainNode | null = null;
  private drone: OscillatorNode[] = [];
  private last = new Map<string, number>();
  private voices = 0;

  constructor(private settings: Settings['volume']) {}

  /** Chamar em gesto do usuário. */
  unlock(): void {
    if (this.ctx) { void this.ctx.resume(); return; }
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    this.ctx = new Ctor();
    this.master = this.ctx.createGain();
    this.sfx = this.ctx.createGain();
    this.ambient = this.ctx.createGain();
    this.sfx.connect(this.master);
    this.ambient.connect(this.master);
    this.master.connect(this.ctx.destination);
    this.apply(this.settings);
  }

  apply(v: Settings['volume']): void {
    this.settings = v;
    if (!this.ctx || !this.master || !this.sfx || !this.ambient) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(v.muted ? 0 : v.master, t, 0.05);
    this.sfx.gain.setTargetAtTime(v.sfx, t, 0.05);
    this.ambient.gain.setTargetAtTime(v.ambient * 0.25, t, 0.05);
  }

  suspend(): void { void this.ctx?.suspend(); }
  resume(): void { void this.ctx?.resume(); }

  /** Drone ambiente por reino: pesadelo grave e dissonante; desperto mais claro; sonhos (F5) oco, com batimento lento. */
  setAmbient(realm: 'pesadelo' | 'desperto' | 'sonhos' | null): void {
    if (!this.ctx || !this.ambient) return;
    for (const o of this.drone) { try { o.stop(); } catch { /* já parado */ } }
    this.drone = [];
    if (!realm) return;
    const freqs = realm === 'pesadelo' ? [55, 58.3, 110.5] : realm === 'sonhos' ? [73.4, 74.1, 146.8] : [98, 147, 196.2];
    for (const f of freqs) {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      g.gain.value = 0.18;
      o.connect(g).connect(this.ambient);
      o.start();
      this.drone.push(o);
    }
  }

  private tone(freq: number, dur: number, type: OscillatorType, gain: number, slide = 0): void {
    if (!this.ctx || !this.sfx || this.voices > 10) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.sfx);
    this.voices++;
    o.onended = () => { this.voices--; };
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  private noise(dur: number, gain: number, hp = 800): void {
    if (!this.ctx || !this.sfx || this.voices > 10) return;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    let x = 1;
    for (let i = 0; i < len; i++) { x = (x * 16807) % 2147483647; d[i] = ((x / 2147483647) * 2 - 1) * (1 - i / len); }
    const src = this.ctx.createBufferSource();
    const f = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    f.type = 'highpass'; f.frequency.value = hp;
    g.gain.value = gain;
    src.buffer = buf;
    src.connect(f).connect(g).connect(this.sfx);
    this.voices++;
    src.onended = () => { this.voices--; };
    src.start();
  }

  private ready(type: string, cooldownMs: number): boolean {
    const now = performance.now();
    if ((this.last.get(type) ?? 0) + cooldownMs > now) return false;
    this.last.set(type, now);
    return true;
  }

  onEvent(e: GameEvent): void {
    if (!this.ctx) return;
    switch (e.type) {
      case 'hit': if (this.ready('hit', 60)) { this.noise(0.08, 0.5, 600); this.tone(e.data?.['target'] === 'player' ? 110 : 180, 0.15, 'square', 0.15, -60); } break;
      case 'telegraph': if (this.ready('tel', 300)) this.tone(320, 0.5, 'sawtooth', 0.06, 260); break;
      case 'blocked': if (this.ready('blk', 80)) this.tone(900, 0.1, 'triangle', 0.2, -300); break;
      case 'dodge': if (this.ready('dodge', 100)) this.noise(0.12, 0.15, 2000); break;
      case 'clueFound': this.tone(523, 0.25, 'sine', 0.15); this.tone(784, 0.4, 'sine', 0.1); break;
      case 'itemPicked': if (this.ready('item', 100)) this.tone(660, 0.12, 'triangle', 0.15, 200); break;
      case 'bellRung': this.tone(392, 2.5, 'sine', 0.3); this.tone(587, 2.2, 'sine', 0.12); break;
      case 'grateOpened': case 'gateOpened': this.noise(0.6, 0.35, 300); this.tone(80, 0.6, 'sawtooth', 0.1); break;
      case 'death': this.tone(140, 1.2, 'sine', 0.25, -100); break;
      case 'scenarioEvent': case 'warning': this.tone(220, 0.9, 'triangle', 0.12, -40); break;
      case 'abilityUsed': this.tone(440, 0.8, 'sine', 0.15, 440); break;
      // F5: marcos de Veyr (dois toques graves), chamado da matilha, linha sentida, Defeito, Gateway
      case 'markerRung': this.tone(196, 2.2, 'sine', 0.28); this.tone(196, 1.6, 'sine', 0.2, -8); break;
      case 'packCall': if (this.ready('pack', 900)) { this.tone(262, 1.1, 'triangle', 0.12, -40); this.tone(277, 1.1, 'triangle', 0.08, -40); } break;
      case 'lineSensed': if (this.ready('line', 400)) this.tone(988, 0.35, 'sine', 0.12, -200); break;
      case 'flawWarning': case 'flawTriggered': this.tone(180, 1.4, 'sine', 0.18, -60); break;
      case 'bridgeFixed': case 'farolOpened': this.noise(0.5, 0.3, 400); this.tone(110, 0.5, 'triangle', 0.1); break;
      case 'gatewayCrossed': this.tone(392, 3, 'sine', 0.2, 392); this.tone(588, 3, 'sine', 0.1, 588); break;
      case 'actionRejected': if (this.ready('rej', 300)) this.tone(150, 0.12, 'square', 0.08); break;
      default: break;
    }
  }
}
