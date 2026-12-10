/**
 * Gerador pseudoaleatório com semente (mulberry32), sem estado escondido.
 * Recebe o estado atual e devolve [valor entre 0 e 1, próximo estado].
 */
export function proximo(estado: number): [number, number] {
  const t = (estado + 0x6d2b79f5) >>> 0;
  let r = Math.imul(t ^ (t >>> 15), 1 | t);
  r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
  return [((r ^ (r >>> 14)) >>> 0) / 4294967296, t];
}
