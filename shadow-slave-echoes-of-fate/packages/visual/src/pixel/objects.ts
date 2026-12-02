/**
 * F5.5 — objetos interativos em pixel art 3/4 (16 × 16 px de arte em 32 unidades, fundo transparente).
 * Mesmas regras de tiles.ts: contorno colorido (nunca preto), luz do alto à esquerda, rampas de 4 tons.
 * Os objetos ficam EM PÉ (barril, braseiro, arquivo, porta) — antes eram vistos do teto e liam como ralos.
 * A cor nunca é o único sinal: itens e pistas têm o brilho em cruz; a saída tem a seta.
 */
import { PX_THEMES, drawPxTile } from './tiles';

type Px = (x: number, y: number, c: string) => void;
const rect = (px: Px, x: number, y: number, w: number, h: number, c: string) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, c); };

const N = PX_THEMES.pesadelo;
const S = PX_THEMES.sonhos;
const D = PX_THEMES.desperto;
const PAPER = ['#6e624c', '#b9ae97', '#d8cfbd', '#f1ead9'] as const;
const CLOTH = ['#3a2f22', '#6b5a40', '#8a7656', '#a89270'] as const;
const BRONZE = ['#2e2620', '#5b4a3a', '#8c7660', '#c9b08a'] as const;
const INK = '#3a3440';
const IVORY = '#fff6e6';
const SHADOW = 'rgba(5,6,10,0.42)';

function shadow(px: Px, x: number, y: number, w: number): void { rect(px, x + 1, y, w - 2, 1, SHADOW); rect(px, x, y + 1, w, 1, 'rgba(5,6,10,0.25)'); }
/** Brilho em cruz: o sinal de "aqui há algo para pegar/ler" (forma, não só cor). */
function sparkle(px: Px, x: number, y: number, c = IVORY): void { px(x, y - 1, c); px(x - 1, y, c); px(x, y, IVORY); px(x + 1, y, c); px(x, y + 1, c); }
/** Disco por distância (para anéis e rodas, sem curvas suavizadas). */
function disc(px: Px, cx: number, cy: number, fn: (d: number, x: number, y: number) => string | null): void {
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const c = fn(Math.hypot(x + 0.5 - cx, y + 0.5 - cy), x, y); if (c) px(x, y, c); }
}

function barrel(px: Px): void {
  const w = N.wood; const m = N.metal;
  shadow(px, 3, 14, 10);
  rect(px, 4, 4, 8, 10, w[2]); rect(px, 4, 4, 2, 10, w[3]); rect(px, 10, 4, 2, 10, w[1]);
  for (const y of [6, 11]) { rect(px, 4, y, 8, 1, m[1]); rect(px, 4, y, 2, 1, m[2]); }
  rect(px, 4, 2, 8, 2, w[1]); rect(px, 5, 2, 6, 1, w[3]); px(7, 3, w[0]); px(8, 2, w[0]);
  rect(px, 3, 3, 1, 11, w[0]); rect(px, 12, 3, 1, 11, w[0]); rect(px, 4, 1, 8, 1, w[0]); rect(px, 4, 14, 8, 1, w[0]);
}

function brazier(px: Px, lit: boolean): void {
  const m = N.metal;
  shadow(px, 3, 14, 10);
  for (const x of [4, 11]) rect(px, x, 10, 1, 4, m[1]);
  rect(px, 7, 10, 2, 3, m[0]);
  rect(px, 3, 6, 10, 3, m[2]); rect(px, 3, 6, 2, 3, m[3]); rect(px, 11, 6, 2, 3, m[1]); rect(px, 4, 9, 8, 1, m[1]);
  rect(px, 3, 5, 10, 1, m[3]);
  rect(px, 4, 4, 8, 1, '#120f14');
  const coal = lit ? ['#ffd890', '#e8a35a', '#d47b72'] : [m[1], m[2], '#2a2630'];
  for (let x = 4; x < 12; x++) px(x, 4, coal[(x * 7) % 3]!);
  rect(px, 2, 5, 1, 4, m[0]); rect(px, 13, 5, 1, 4, m[0]); rect(px, 3, 4, 1, 1, m[0]); rect(px, 12, 4, 1, 1, m[0]);
  if (lit) {
    for (const [x, y] of [[6, 3], [7, 2], [7, 3], [8, 1], [8, 2], [9, 2], [9, 3], [10, 3]] as const) px(x, y, '#e8a35a');
    for (const [x, y] of [[8, 3], [8, 2], [7, 3]] as const) px(x, y, '#ffe2a0');
  }
}

function poster(px: Px): void {
  rect(px, 12, 3, 1, 11, SHADOW); rect(px, 5, 14, 8, 1, SHADOW);
  rect(px, 4, 2, 8, 12, PAPER[2]); rect(px, 4, 2, 8, 1, PAPER[3]); rect(px, 4, 2, 1, 12, PAPER[3]);
  rect(px, 3, 2, 1, 12, PAPER[0]); rect(px, 12, 2, 1, 12, PAPER[0]); rect(px, 4, 14, 8, 1, PAPER[0]);
  rect(px, 5, 4, 6, 1, INK);
  for (const [y, w] of [[6, 5], [8, 4], [10, 3]] as const) rect(px, 5, y, w, 1, PAPER[1]);
  rect(px, 9, 10, 2, 2, '#a8483e'); px(9, 10, '#c9665a');
  px(7, 1, N.accent[3]); px(8, 1, N.accent[3]); px(7, 2, N.accent[1]);
}

function clue(px: Px): void {
  shadow(px, 3, 13, 9);
  rect(px, 4, 8, 7, 5, PAPER[2]); rect(px, 4, 8, 7, 1, PAPER[3]);
  rect(px, 3, 8, 1, 5, PAPER[0]); rect(px, 11, 8, 1, 5, PAPER[0]); rect(px, 4, 13, 7, 1, PAPER[0]);
  rect(px, 5, 10, 4, 1, INK); rect(px, 5, 11, 3, 1, PAPER[1]);
  px(10, 8, PAPER[1]); px(10, 9, PAPER[1]);
  sparkle(px, 12, 3, N.accent[3]);
}

function item(px: Px): void {
  const c = CLOTH;
  shadow(px, 4, 13, 9);
  rect(px, 7, 5, 2, 1, c[1]); rect(px, 6, 6, 4, 1, N.accent[2]);
  rect(px, 5, 7, 6, 1, c[2]); rect(px, 4, 8, 8, 4, c[2]); rect(px, 5, 12, 6, 1, c[1]);
  rect(px, 4, 8, 2, 4, c[3]); rect(px, 10, 8, 2, 4, c[1]); px(6, 7, c[3]);
  rect(px, 3, 8, 1, 4, c[0]); rect(px, 12, 8, 1, 4, c[0]); rect(px, 4, 13, 8, 1, c[0]); px(4, 7, c[0]); px(11, 7, c[0]); px(6, 4, c[0]); px(9, 4, c[0]);
  sparkle(px, 12, 3);
}

function bed(px: Px, clinic: boolean): void {
  const t = clinic ? D : N;
  const frame = clinic ? t.metal : t.wood;
  shadow(px, 1, 14, 14);
  rect(px, 2, 1, 12, 14, frame[2]);
  rect(px, 3, 2, 10, 3, PAPER[3]); rect(px, 3, 4, 10, 1, PAPER[2]);
  const blanket = clinic ? ['#3d4c66', '#5a6f8e', '#7d93b3'] : ['#3d3442', '#5a4e5e', '#7a6c7e'];
  rect(px, 3, 5, 10, 9, blanket[1]!); rect(px, 3, 5, 10, 1, blanket[2]!);
  for (let y = 8; y < 14; y += 3) rect(px, 3, y, 10, 1, blanket[0]!);
  rect(px, 1, 1, 1, 14, frame[0]); rect(px, 14, 1, 1, 14, frame[0]); rect(px, 2, 0, 12, 1, frame[0]); rect(px, 2, 15, 12, 1, frame[0]);
  rect(px, 2, 1, 12, 1, frame[3]);
  // leito de observação: prancheta presa ao pé (o objeto que se usa)
  if (clinic) { rect(px, 6, 12, 4, 3, PAPER[2]); rect(px, 7, 11, 2, 1, D.accent[3]); rect(px, 7, 13, 2, 1, INK); }
}

function canalExit(px: Px): void {
  const c = N.cap;
  disc(px, 8, 9, (d, _x, y) => (y < 3 || y > 14 ? null : d < 5.2 ? '#07080c' : d < 6.6 ? (y < 8 ? c[3] : c[2]) : d < 7.4 ? c[0] : null));
  rect(px, 3, 12, 10, 2, N.water[2]); rect(px, 4, 12, 3, 1, N.water[3]);
  rect(px, 2, 14, 12, 1, c[0]);
  for (const [x, y] of [[5, 6], [6, 7], [7, 8], [8, 8], [9, 7], [10, 6]] as const) px(x, y, IVORY);
}

function bell(px: Px): void {
  const b = BRONZE;
  shadow(px, 3, 14, 10);
  rect(px, 7, 1, 2, 1, b[0]); px(6, 2, b[0]); px(9, 2, b[0]);
  const rows: [number, number, number][] = [[3, 6, 4], [4, 5, 6], [5, 5, 6], [6, 5, 6], [7, 4, 8], [8, 4, 8], [9, 4, 8], [10, 3, 10], [11, 3, 10]];
  for (const [y, x, w] of rows) { rect(px, x, y, w, 1, b[2]); px(x, y, b[3]); px(x + 1, y, b[3]); px(x + w - 1, y, b[1]); px(x - 1, y, b[0]); px(x + w, y, b[0]); }
  rect(px, 3, 11, 10, 1, b[3]); rect(px, 2, 12, 12, 1, b[0]);
  rect(px, 5, 8, 6, 1, b[1]);
  rect(px, 7, 12, 2, 2, b[0]);
}

function marker(px: Px): void {
  const w = S.wall; const a = S.accent;
  shadow(px, 2, 14, 12);
  rect(px, 3, 10, 10, 4, w[2]); rect(px, 3, 10, 10, 1, w[3]); rect(px, 3, 13, 10, 1, w[1]);
  rect(px, 2, 10, 1, 4, w[0]); rect(px, 13, 10, 1, 4, w[0]); rect(px, 3, 14, 10, 1, w[0]);
  const rows: [number, number, number][] = [[2, 6, 4], [3, 5, 6], [4, 5, 6], [5, 4, 8], [6, 4, 8], [7, 4, 8], [8, 4, 8], [9, 3, 10]];
  for (const [y, x, wd] of rows) { rect(px, x, y, wd, 1, a[2]); px(x, y, a[3]); px(x + wd - 1, y, a[1]); px(x - 1, y, a[0]); px(x + wd, y, a[0]); }
  rect(px, 6, 1, 4, 1, a[0]);
  // dois sulcos: dois toques
  rect(px, 5, 5, 6, 1, a[0]); rect(px, 5, 7, 6, 1, a[0]);
  px(6, 4, IVORY);
}

function ladder(px: Px): void {
  const w = S.wood;
  for (const x of [4, 11]) { rect(px, x, 0, 1, 16, w[2]); rect(px, x + 1, 0, 1, 16, w[0]); }
  for (let y = 2; y < 16; y += 4) { rect(px, 5, y, 6, 1, w[3]); rect(px, 5, y + 1, 6, 1, w[0]); }
  sparkle(px, 13, 3);
}

function gateway(px: Px): void {
  const c = S.cap;
  disc(px, 8, 8, (d, x, y) => d < 2.6 ? '#f4f6fb' : d < 4.2 ? '#b4c2e2' : d < 5.3 ? '#6f82ad' : d < 7 ? (x + y < 15 ? c[3] : c[1]) : d < 7.8 ? c[0] : null);
  for (const [x, y] of [[8, 1], [14, 8], [8, 14], [1, 8]] as const) px(x, y, IVORY);
}

function dossier(px: Px): void {
  const m = D.metal;
  shadow(px, 3, 14, 11);
  rect(px, 4, 1, 8, 2, m[3]);
  rect(px, 4, 3, 8, 11, m[2]); rect(px, 4, 3, 1, 11, m[3]); rect(px, 11, 3, 1, 11, m[1]);
  for (const y of [6, 10]) rect(px, 4, y, 8, 1, m[0]);
  for (const y of [4, 7, 11]) { rect(px, 6, y, 4, 1, PAPER[3]); px(7, y + 1, m[0]); px(8, y + 1, m[0]); }
  rect(px, 3, 1, 1, 13, m[0]); rect(px, 12, 1, 1, 13, m[0]); rect(px, 4, 0, 8, 1, m[0]); rect(px, 4, 14, 8, 1, m[0]);
}

function pump(px: Px): void {
  const m = N.metal; const a = D.accent;
  rect(px, 7, 0, 2, 16, m[1]); rect(px, 7, 0, 1, 16, m[2]);
  disc(px, 8, 8, (d, x, y) => d >= 4.2 && d < 5.4 ? (x + y < 16 ? a[3] : a[2]) : d >= 5.4 && d < 6.2 ? a[0] : null);
  rect(px, 4, 8, 8, 1, a[1]); rect(px, 8, 4, 1, 8, a[1]);
  rect(px, 7, 7, 2, 2, m[3]);
}

function nightmareExit(px: Px): void {
  const c = N.cap;
  rect(px, 3, 1, 10, 14, c[2]); rect(px, 3, 1, 10, 1, c[3]); rect(px, 3, 1, 1, 14, c[3]);
  rect(px, 2, 1, 1, 14, c[0]); rect(px, 13, 1, 1, 14, c[0]); rect(px, 3, 0, 10, 1, c[0]);
  rect(px, 5, 3, 6, 12, '#07080c'); rect(px, 5, 12, 6, 3, '#1d2232');
  for (const [x, y] of [[6, 8], [7, 8], [8, 8], [9, 8], [8, 6], [9, 7], [8, 10], [9, 9]] as const) px(x, y, IVORY);
}

export type PxObjectName =
  | 'poster' | 'barrel' | 'symptom_bed' | 'clue' | 'bed' | 'item' | 'grate' | 'grate_open' | 'canal_exit' | 'brazier' | 'brazier_lit'
  | 'bell' | 'gate' | 'gate_open' | 'marker' | 'shelter' | 'gateway' | 'dossier' | 'pump' | 'nightmare_exit';

/** Desenha um objeto em 16 × 16 px de arte num canvas de 32 × 32 (fundo transparente, salvo grade/portão, que são passagens). */
export function drawPxObject(ctx: CanvasRenderingContext2D, name: string): void {
  const px: Px = (x, y, c) => { if (x < 0 || y < 0 || x > 15 || y > 15) return; ctx.fillStyle = c; ctx.fillRect(x * 2, y * 2, 2, 2); };
  switch (name) {
    case 'poster': return poster(px);
    case 'barrel': return barrel(px);
    case 'symptom_bed': return bed(px, true);
    case 'bed': return bed(px, false);
    case 'clue': return clue(px);
    case 'item': return item(px);
    case 'grate': return drawPxTile(ctx, 'grate_closed', 'pesadelo', 0);
    case 'grate_open': return drawPxTile(ctx, 'grate_open', 'pesadelo', 0);
    case 'gate': return drawPxTile(ctx, 'gate_closed', 'pesadelo', 0);
    case 'gate_open': return drawPxTile(ctx, 'gate_open', 'pesadelo', 0);
    case 'canal_exit': return canalExit(px);
    case 'brazier': return brazier(px, false);
    case 'brazier_lit': return brazier(px, true);
    case 'bell': return bell(px);
    case 'marker': return marker(px);
    case 'shelter': return ladder(px);
    case 'gateway': return gateway(px);
    case 'dossier': return dossier(px);
    case 'pump': return pump(px);
    case 'nightmare_exit': return nightmareExit(px);
    default: return item(px);
  }
}
