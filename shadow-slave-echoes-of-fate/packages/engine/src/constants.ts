/** Base de tempo fixa (COM-01 / TDD-01). */
export const TICK_HZ = 60;
export const DT = 1 / TICK_HZ;
/** Máximo de passos por frame de render; backlog excedente é descartado, nunca simulado. */
export const MAX_STEPS_PER_FRAME = 5;
/** 1 minuto de cenário = 30 s ativos (catalog.timebase). */
export const SCENARIO_MINUTE_TICKS = 30 * TICK_HZ;
/** IA de decisão a 10 Hz (NPC-03 / TDD-02). */
export const AI_INTERVAL_TICKS = 6;
export const TILE = 32;

/**
 * Converte ms em ticks. Arredondamento documentado: Math.round (meio para cima),
 * mínimo 1 tick para qualquer duração positiva.
 */
export function msToTicks(ms: number): number {
  if (ms <= 0) return 0;
  return Math.max(1, Math.round((ms * TICK_HZ) / 1000));
}

export const SCHEMA_VERSION = 1;
export const CONTENT_VERSION = '0.5.1';

/** Cosseno pré-calculado (evita trigonometria na lógica para reprodutibilidade entre runtimes). */
export const COS = {
  deg50: 0.6427876096865394, // arco 100° (ataque leve)
  deg55: 0.573576436351046, // arco 110° (bloqueio)
  deg45: 0.7071067811865476, // cone de visão 90°
  deg60: 0.5, // arco 120° (pesado)
  deg15: 0.9659258262890683, // assistência de mira
} as const;
