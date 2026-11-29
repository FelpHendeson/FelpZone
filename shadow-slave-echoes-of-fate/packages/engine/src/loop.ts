import { MAX_STEPS_PER_FRAME, TICK_HZ } from './constants';

/**
 * Accumulator de passo fixo (TDD-01): dt constante 1/60, no máximo 5 passos por frame,
 * backlog excedente descartado (nunca simulado). Pausa limpa o accumulator.
 */
export class FixedLoop {
  private acc = 0;
  private paused = false;
  readonly stepMs = 1000 / TICK_HZ;
  droppedMs = 0;

  /** Retorna quantos ticks executar neste frame. */
  advance(frameMs: number): number {
    if (this.paused) return 0;
    if (!Number.isFinite(frameMs) || frameMs < 0) return 0;
    this.acc += frameMs;
    let steps = Math.floor(this.acc / this.stepMs + 1e-9);
    if (steps > MAX_STEPS_PER_FRAME) {
      this.droppedMs += (steps - MAX_STEPS_PER_FRAME) * this.stepMs;
      steps = MAX_STEPS_PER_FRAME;
      this.acc = 0;
      return steps;
    }
    this.acc -= steps * this.stepMs;
    return steps;
  }

  /** fração [0,1) para interpolação de render entre snapshots */
  get alpha(): number {
    return Math.min(1, Math.max(0, this.acc / this.stepMs));
  }

  pause(): void { this.paused = true; this.acc = 0; }
  resume(): void { this.paused = false; this.acc = 0; }
  get isPaused(): boolean { return this.paused; }
}
