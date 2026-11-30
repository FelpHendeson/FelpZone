import { TILE } from './constants';
import type { Entity, GameState } from './types';

/** A Linha de Sal (campo `mark`) bloqueia criaturas hostis (não bonecos de treino, pessoas ou o jogador). */
export function wardBlocks(state: GameState, mapId: string, x: number, y: number, r: number): boolean {
  const mk = state.abilities?.mark;
  if (!mk || mk.mapId !== mapId || (mk.until !== undefined && state.tick >= mk.until)) return false;
  const x0 = mk.x * TILE; const y0 = mk.y * TILE;
  const x1 = x0 + mk.w * TILE; const y1 = y0 + mk.h * TILE;
  const nx = x < x0 ? x0 : x > x1 ? x1 : x;
  const ny = y < y0 ? y0 : y > y1 ? y1 : y;
  return (x - nx) ** 2 + (y - ny) ** 2 < r * r - 1e-6;
}

export const isWarded = (e: Entity): boolean => e.kind === 'creature' && !e.training;
