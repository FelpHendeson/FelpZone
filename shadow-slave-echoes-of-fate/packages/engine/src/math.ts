export interface Vec { x: number; y: number }

export const vec = (x: number, y: number): Vec => ({ x, y });
export const len = (x: number, y: number): number => Math.sqrt(x * x + y * y);
export const dist = (a: Vec, b: Vec): number => len(a.x - b.x, a.y - b.y);
export const dist2 = (a: Vec, b: Vec): number => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;

export function normalize(x: number, y: number): Vec {
  const l = len(x, y);
  if (l < 1e-9) return { x: 0, y: 0 };
  return { x: x / l, y: y / l };
}

/** Limita vetor analógico a magnitude 1 (diagonal de teclado não é mais rápida). */
export function clampUnit(x: number, y: number): Vec {
  const l = len(x, y);
  if (l <= 1) return { x, y };
  return { x: x / l, y: y / l };
}

/** Quantização de posição para reduzir deriva entre runtimes (1/256 u). */
export const q = (v: number): number => Math.round(v * 256) / 256;

export const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);

/** Ponto dentro de arco: direção unitária `dir`, cos do meio-ângulo. */
export function inArc(origin: Vec, dir: Vec, target: Vec, range: number, targetRadius: number, cosHalf: number): boolean {
  const dx = target.x - origin.x;
  const dy = target.y - origin.y;
  const d = len(dx, dy);
  if (d > range + targetRadius) return false;
  if (d < 1e-6) return true;
  // considera o raio do alvo alargando o arco de forma conservadora
  const dot = (dx * dir.x + dy * dir.y) / d;
  const slack = Math.min(1, targetRadius / Math.max(d, 1));
  return dot >= cosHalf - slack * 0.5;
}
