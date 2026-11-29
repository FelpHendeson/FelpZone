/** Paleta do projeto (docs/14-arte.md) e utilitários determinísticos de cor/ruído. */
export const PAL = {
  abismo: '#101219',
  obsidiana: '#1A1D26',
  marfim: '#E7DFD0',
  ouro: '#B7A078',
  cinzas: '#44424A',
  essencia: '#8A9FC8',
  perigo: '#D47B72',
  ruinas: '#55695D',
} as const;

export const PALN = {
  abismo: 0x101219,
  obsidiana: 0x1a1d26,
  marfim: 0xe7dfd0,
  ouro: 0xb7a078,
  cinzas: 0x44424a,
  essencia: 0x8a9fc8,
  perigo: 0xd47b72,
  ruinas: 0x55695d,
} as const;

export const SKIN = ['#E2C3A4', '#B68763', '#6A4734'] as const;
export const HAIR = ['#231C1B', '#5B3A27', '#8E877B', '#7A3A2C'] as const;

/** Hash inteiro determinístico (xorshift-mult). */
export function hash2(x: number, y: number, seed = 0): number {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 2246822519)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return h >>> 0;
}

/** Valor em [0,1) determinístico. */
export function rnd(x: number, y: number, seed = 0): number {
  return hash2(x, y, seed) / 4294967296;
}

/** Gerador sequencial determinístico (mulberry32). */
export function seqRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgb(r: number, g: number, b: number, a = 1): string {
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return a >= 1 ? `rgb(${c(r)},${c(g)},${c(b)})` : `rgba(${c(r)},${c(g)},${c(b)},${a})`;
}

/** Mistura duas cores hex (t=0 -> a, t=1 -> b). */
export function mix(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  return rgb(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

/** Escurece (k<1) ou clareia (k>1) uma cor hex. */
export function shade(hex: string, k: number): string {
  const [r, g, b] = hexToRgb(hex);
  if (k <= 1) return rgb(r * k, g * k, b * k);
  const t = k - 1;
  return rgb(r + (255 - r) * t, g + (255 - g) * t, b + (255 - b) * t);
}

export function hexNum(hex: string): number {
  return parseInt(hex.slice(1), 16);
}
