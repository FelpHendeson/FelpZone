/**
 * RNG determinístico (sfc32) com estado serializável. Somente operações inteiras de 32 bits.
 * Lógico e visual usam instâncias separadas (TDD-01).
 */
export type RngState = [number, number, number, number];

export function seedFromString(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

export function rngInit(seed: number): RngState {
  const s: RngState = [0x9e3779b9, 0x243f6a88, 0xb7e15162, seed >>> 0];
  for (let i = 0; i < 15; i++) rngNextU32(s);
  return s;
}

export function rngNextU32(s: RngState): number {
  let [a, b, c, d] = s;
  a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0;
  const t = (((a + b) >>> 0) + d) >>> 0;
  d = (d + 1) >>> 0;
  a = b ^ (b >>> 9);
  b = (c + (c << 3)) >>> 0;
  c = ((c << 21) | (c >>> 11)) >>> 0;
  c = (c + t) >>> 0;
  s[0] = a >>> 0; s[1] = b; s[2] = c; s[3] = d;
  return t;
}

/** Float em [0,1). */
export function rngFloat(s: RngState): number {
  return rngNextU32(s) / 4294967296;
}

export function rngInt(s: RngState, minIncl: number, maxIncl: number): number {
  return minIncl + Math.floor(rngFloat(s) * (maxIncl - minIncl + 1));
}

/** Escolha ponderada estável; pesos não negativos. Retorna índice. */
export function rngWeighted(s: RngState, weights: readonly number[]): number {
  let total = 0;
  for (const w of weights) total += Math.max(0, w);
  if (total <= 0) return 0;
  let r = rngFloat(s) * total;
  for (let i = 0; i < weights.length; i++) {
    r -= Math.max(0, weights[i] ?? 0);
    if (r < 0) return i;
  }
  return weights.length - 1;
}

/** RNG derivado de forma pura (ex.: loot por evento de morte; sem reroll por reload). */
export function rngDerived(seed: number, key: string): RngState {
  return rngInit((seed ^ seedFromString(key)) >>> 0);
}
