import { maps, mapById, type MapDef } from '@eof/content';
import { TILE } from './constants';
import { q, type Vec } from './math';
import type { GameState } from './types';
import { wardBlocks } from './ward';

/** Tiles sólidos por padrão. G/P/R dependem de estado (grade/portão/ruptura). */
const ALWAYS_SOLID = new Set(['#', '~', 'b', 'c', 't', 'o']);

export interface Grid {
  def: MapDef;
  w: number;
  h: number;
}

const grids: Record<string, Grid> = Object.fromEntries(
  maps.map((m) => [m.id, { def: m, w: m.tiles[0]?.length ?? 0, h: m.tiles.length }]),
);

export function grid(mapId: string): Grid {
  const g = grids[mapId];
  if (!g) throw new Error(`mapa desconhecido: ${mapId}`);
  return g;
}

export function tileAt(mapId: string, tx: number, ty: number): string {
  const g = grid(mapId);
  if (tx < 0 || ty < 0 || tx >= g.w || ty >= g.h) return '#';
  return g.def.tiles[ty]?.[tx] ?? '#';
}

export function isSolidTile(state: GameState, mapId: string, tx: number, ty: number): boolean {
  const ch = tileAt(mapId, tx, ty);
  if (ALWAYS_SOLID.has(ch)) return true;
  if (ch === 'G') return !state.objects['grade']?.open;
  if (ch === 'P') return !state.objects['portao_selado']?.open;
  if (ch === 'R') return state.flags['collapse'] === true;
  // F5: vão da ponte (aberto com a prancha) e portão da Cidadela do Farol
  if (ch === 'X') return state.flags['bridge_fixed'] !== true;
  if (ch === 'D') return state.flags['farol_open'] !== true;
  // fora da grade = sólido, exceto aberturas de saída (tratadas como piso)
  return false;
}

export const tileCenter = (tx: number, ty: number): Vec => ({ x: tx * TILE + TILE / 2, y: ty * TILE + TILE / 2 });

/** Círculo colide com algum tile sólido? */
export function circleBlocked(state: GameState, mapId: string, x: number, y: number, r: number, ward = false): boolean {
  // ward = ator é criatura hostil: Linha de Sal e abrigos elevados (H) a bloqueiam
  if (ward && wardBlocks(state, mapId, x, y, r)) return true;
  const g = grid(mapId);
  const minX = Math.floor((x - r) / TILE);
  const maxX = Math.floor((x + r) / TILE);
  const minY = Math.floor((y - r) / TILE);
  const maxY = Math.floor((y + r) / TILE);
  for (let ty = minY; ty <= maxY; ty++) {
    for (let tx = minX; tx <= maxX; tx++) {
      // fora dos limites: sólido somente se não houver saída nesse ponto
      const outside = tx < 0 || ty < 0 || tx >= g.w || ty >= g.h;
      if (outside) {
        if (!exitAtTile(state, mapId, clampI(tx, 0, g.w - 1), clampI(ty, 0, g.h - 1))) {
          if (rectCircle(tx * TILE, ty * TILE, TILE, TILE, x, y, r)) return true;
        }
        continue;
      }
      if (!isSolidTile(state, mapId, tx, ty) && !(ward && tileAt(mapId, tx, ty) === 'H')) continue;
      if (rectCircle(tx * TILE, ty * TILE, TILE, TILE, x, y, r)) return true;
    }
  }
  return false;
}

const clampI = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);

function rectCircle(rx: number, ry: number, rw: number, rh: number, cx: number, cy: number, r: number): boolean {
  const nx = cx < rx ? rx : cx > rx + rw ? rx + rw : cx;
  const ny = cy < ry ? ry : cy > ry + rh ? ry + rh : cy;
  const dx = cx - nx;
  const dy = cy - ny;
  return dx * dx + dy * dy < r * r - 1e-6;
}

/** Saída utilizável agora: blockedByFlag fecha quando verdadeira; requiresFlag (F5) só abre quando verdadeira. */
export function exitOpen(state: GameState, e: { blockedByFlag?: string; requiresFlag?: string }): boolean {
  if (e.blockedByFlag && state.flags[e.blockedByFlag] === true) return false;
  if (e.requiresFlag && state.flags[e.requiresFlag] !== true) return false;
  return true;
}

export function exitAtTile(state: GameState, mapId: string, tx: number, ty: number) {
  for (const e of grid(mapId).def.exits) {
    if (!exitOpen(state, e)) continue;
    if (tx >= e.x && tx < e.x + e.w && ty >= e.y && ty < e.y + e.h) return e;
  }
  return undefined;
}

/**
 * Move círculo com sub-passos (≤ r/2 por sub-passo) e resolução por eixo.
 * Impede tunneling em esquiva/investida (QA-18). Retorna posição final.
 */
export function moveCircle(state: GameState, mapId: string, pos: Vec, r: number, dx: number, dy: number, wardIn = false): Vec {
  // quem já está sobre a marca pode sair dela (não fica preso)
  const ward = wardIn && !wardBlocks(state, mapId, pos.x, pos.y, r);
  const total = Math.sqrt(dx * dx + dy * dy);
  if (total < 1e-9) return pos;
  const steps = Math.max(1, Math.ceil(total / Math.max(1, r / 2)));
  const sx = dx / steps;
  const sy = dy / steps;
  let x = pos.x;
  let y = pos.y;
  for (let i = 0; i < steps; i++) {
    let movedX = false;
    let movedY = false;
    if (!circleBlocked(state, mapId, x + sx, y, r, ward)) { x += sx; movedX = true; }
    if (!circleBlocked(state, mapId, x, y + sy, r, ward)) { y += sy; movedY = true; }
    // deslizamento em quinas: eixo bloqueado tenta contornar com pequeno desvio perpendicular
    if (!movedX && sx !== 0 && Math.abs(sx) >= Math.abs(sy)) {
      const n = Math.abs(sx);
      if (!circleBlocked(state, mapId, x + sx * 0.5, y + n, r, ward)) { x += sx * 0.5; y += n; }
      else if (!circleBlocked(state, mapId, x + sx * 0.5, y - n, r, ward)) { x += sx * 0.5; y -= n; }
    } else if (!movedY && sy !== 0 && Math.abs(sy) > Math.abs(sx)) {
      const n = Math.abs(sy);
      if (!circleBlocked(state, mapId, x + n, y + sy * 0.5, r, ward)) { x += n; y += sy * 0.5; }
      else if (!circleBlocked(state, mapId, x - n, y + sy * 0.5, r, ward)) { x -= n; y += sy * 0.5; }
    }
  }
  return { x: q(x), y: q(y) };
}

/** Linha de visão por amostragem DDA de tiles (paredes bloqueiam; água não). */
export function lineOfSight(state: GameState, mapId: string, a: Vec, b: Vec): boolean {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.sqrt(dx * dx + dy * dy);
  const steps = Math.ceil(d / (TILE / 4));
  for (let i = 1; i < steps; i++) {
    const x = a.x + (dx * i) / steps;
    const y = a.y + (dy * i) / steps;
    const tx = Math.floor(x / TILE);
    const ty = Math.floor(y / TILE);
    const ch = tileAt(mapId, tx, ty);
    if (ch === '#' || ch === 'o' || ch === 'G' && isSolidTile(state, mapId, tx, ty) || ch === 'P' && isSolidTile(state, mapId, tx, ty) || ch === 'R' && isSolidTile(state, mapId, tx, ty) || ch === 'D' && isSolidTile(state, mapId, tx, ty)) return false;
  }
  return true;
}

/**
 * Visão do jogador (F4.5): como lineOfSight, mas grade de barras fechada não bloqueia o olhar
 * (antes quem estava atrás da grade sumia). Portão maciço, paredes, pilares e entulho continuam bloqueando.
 */
export function sightLine(state: GameState, mapId: string, a: Vec, b: Vec): boolean {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.sqrt(dx * dx + dy * dy);
  const steps = Math.ceil(d / (TILE / 4));
  for (let i = 1; i < steps; i++) {
    const tx = Math.floor((a.x + (dx * i) / steps) / TILE);
    const ty = Math.floor((a.y + (dy * i) / steps) / TILE);
    const ch = tileAt(mapId, tx, ty);
    if (ch === '#' || ch === 'o' || (ch === 'P' || ch === 'R' || ch === 'D') && isSolidTile(state, mapId, tx, ty)) return false;
  }
  return true;
}

/** Vê alguma parte do corpo do alvo (centro ou bordas laterais), não só o centro exato. */
export function seesBody(state: GameState, mapId: string, from: Vec, to: Vec, radius: number): boolean {
  if (sightLine(state, mapId, from, to)) return true;
  const dx = to.x - from.x; const dy = to.y - from.y; const d = Math.sqrt(dx * dx + dy * dy) || 1;
  const px = (-dy / d) * radius * 0.85; const py = (dx / d) * radius * 0.85;
  return sightLine(state, mapId, from, { x: to.x + px, y: to.y + py }) || sightLine(state, mapId, from, { x: to.x - px, y: to.y - py });
}

// ---------------------------------------------------------------- Pathfinding

export interface Waypoint { mapId: string; x: number; y: number }

/** BFS em grade (4-conexo + diagonais livres). Retorna centros de tile, sem o inicial. */
export function findPathLocal(state: GameState, mapId: string, from: Vec, to: Vec, radius: number, hostile = false): Vec[] | null {
  const g = grid(mapId);
  const sx = clampI(Math.floor(from.x / TILE), 0, g.w - 1);
  const sy = clampI(Math.floor(from.y / TILE), 0, g.h - 1);
  let gx = clampI(Math.floor(to.x / TILE), 0, g.w - 1);
  let gy = clampI(Math.floor(to.y / TILE), 0, g.h - 1);
  const idx = (x: number, y: number) => y * g.w + x;
  const prev = new Int32Array(g.w * g.h).fill(-2);
  const passable = (x: number, y: number) => x >= 0 && y >= 0 && x < g.w && y < g.h && !isSolidTile(state, mapId, x, y) && !(hostile && tileAt(mapId, x, y) === 'H')
    && (radius <= 12 || !circleBlocked(state, mapId, x * TILE + TILE / 2, y * TILE + TILE / 2, Math.min(radius, 15)));
  // alvo sólido (objeto/móvel): mira o vizinho caminhável mais próximo da origem
  let retargeted = false;
  if (!passable(gx, gy)) {
    let best = -1; let bestD = Infinity;
    for (const [ddx, ddy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] as [number, number][]) {
      const nx = gx + ddx; const ny = gy + ddy;
      if (!passable(nx, ny)) continue;
      const d = (nx * TILE + 16 - from.x) ** 2 + (ny * TILE + 16 - from.y) ** 2;
      if (d < bestD) { bestD = d; best = idx(nx, ny); }
    }
    if (best < 0) return null;
    gx = best % g.w; gy = (best - gx) / g.w; retargeted = true;
  }
  const queue: number[] = [idx(sx, sy)];
  prev[idx(sx, sy)] = -1;
  const dirs: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  let head = 0;
  let found = false;
  while (head < queue.length) {
    const cur = queue[head++]!;
    const cx = cur % g.w;
    const cy = (cur - cx) / g.w;
    if (cx === gx && cy === gy) { found = true; break; }
    for (const [ddx, ddy] of dirs) {
      const nx = cx + ddx;
      const ny = cy + ddy;
      if (!passable(nx, ny)) continue;
      if (ddx !== 0 && ddy !== 0 && (!passable(cx + ddx, cy) || !passable(cx, cy + ddy))) continue;
      const ni = idx(nx, ny);
      if (prev[ni] !== -2) continue;
      prev[ni] = cur;
      queue.push(ni);
    }
  }
  if (!found) return null;
  const out: Vec[] = [];
  let c = idx(gx, gy);
  while (c !== idx(sx, sy) && c >= 0) {
    const x = c % g.w;
    out.push(tileCenter(x, (c - x) / g.w));
    c = prev[c]!;
  }
  out.reverse();
  // ponto final exato
  if (out.length > 0 && !retargeted) out[out.length - 1] = { x: to.x, y: to.y };
  return out;
}

/** Sequência de mapas pelo grafo de saídas (BFS). */
export function mapRoute(state: GameState, from: string, to: string): { mapId: string; exitId: string }[] | null {
  if (from === to) return [];
  const prev: Record<string, { from: string; exitId: string } | null> = { [from]: null };
  const queue = [from];
  while (queue.length) {
    const cur = queue.shift()!;
    for (const e of grid(cur).def.exits) {
      if (!exitOpen(state, e)) continue;
      if (e.to in prev) continue;
      prev[e.to] = { from: cur, exitId: e.id };
      if (e.to === to) {
        const route: { mapId: string; exitId: string }[] = [];
        let m: string = to;
        while (prev[m]) { const p = prev[m]!; route.unshift({ mapId: p.from, exitId: p.exitId }); m = p.from; }
        return route;
      }
      queue.push(e.to);
    }
  }
  return null;
}

export function exitCenter(mapId: string, exitId: string): Vec {
  const e = grid(mapId).def.exits.find((x) => x.id === exitId)!;
  return { x: (e.x + e.w / 2) * TILE, y: (e.y + e.h / 2) * TILE };
}

export function spawnPoint(mapId: string, spawn: string): Vec {
  const s = mapById[mapId]?.spawns[spawn];
  if (!s) throw new Error(`spawn desconhecido ${mapId}.${spawn}`);
  return tileCenter(s[0], s[1]);
}
