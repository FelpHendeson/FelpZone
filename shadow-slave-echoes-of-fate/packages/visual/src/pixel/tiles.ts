/**
 * F5.3 — tiles em pixel art 3/4 (16 × 16 px de arte, exibidos a 32 unidades de mundo, sem suavização).
 * Regras da direção de arte do Basilis (mesmo autor): contorno colorido (nunca preto), luz do alto à esquerda,
 * rampas de 4 tons (contorno, sombra, base, luz), pouco pontilhado. Paredes têm duas leituras: topo (visto de cima) e
 * face frontal (tijolos/pedra) quando o chão continua ao sul — é isso que dá altura ao cenário.
 */
export type PxRealm = 'desperto' | 'pesadelo' | 'sonhos';
type Ramp = readonly [string, string, string, string];
type Px = (x: number, y: number, c: string) => void;

interface Theme { floor: Ramp; wall: Ramp; cap: Ramp; water: Ramp; wood: Ramp; metal: Ramp; accent: Ramp; moss: Ramp }

export const PX_THEMES: Record<PxRealm, Theme> = {
  desperto: {
    floor: ['#232a38', '#3f4859', '#535e72', '#6c788d'], wall: ['#1a1f2b', '#2c3342', '#3d4556', '#566074'], cap: ['#252b38', '#4b5466', '#626c80', '#7f8aa0'],
    water: ['#101a24', '#1b2e3d', '#284457', '#3e6378'], wood: ['#2c2018', '#4e3a2b', '#6b513b', '#8a6b4d'], metal: ['#272b33', '#4f5663', '#717a88', '#a3acba'],
    accent: ['#4a3215', '#7d5a26', '#b5853f', '#e0b36a'], moss: ['#1f2a22', '#34463a', '#4b6150', '#667d6b'],
  },
  pesadelo: {
    floor: ['#1c1820', '#332d3a', '#463f4e', '#5d5568'], wall: ['#15121a', '#262130', '#363042', '#4e475b'], cap: ['#1e1a24', '#423b4c', '#575062', '#716a7d'],
    water: ['#0c1216', '#15232b', '#1f3540', '#335260'], wood: ['#241912', '#422f23', '#5c4331', '#7a5c44'], metal: ['#211e25', '#46424e', '#625d6b', '#8c8796'],
    accent: ['#3a1612', '#5e2620', '#7a3b30', '#a85a48'], moss: ['#1b221c', '#2d3a2f', '#3f5042', '#56685a'],
  },
  sonhos: {
    floor: ['#18201d', '#2b3732', '#3a4a43', '#506157'], wall: ['#1a2120', '#2c3735', '#3f4c49', '#5a6965'], cap: ['#202826', '#47534f', '#5e6b66', '#7b8a84'],
    water: ['#0d171c', '#152a33', '#1f3d4a', '#33596a'], wood: ['#261d15', '#46362a', '#5f4a39', '#7d6450'], metal: ['#222826', '#4a5451', '#6c7774', '#98a29e'],
    accent: ['#3b2f1a', '#6a5430', '#9c8456', '#c9ad78'], moss: ['#18231a', '#2c3f2e', '#425b42', '#5e7a58'],
  },
};

const hash = (x: number, y: number, s: number): number => {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2246822519)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const rect = (px: Px, x: number, y: number, w: number, h: number, c: string) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, c); };

// ---------------------------------------------------------------- chão

function floor(px: Px, realm: PxRealm, v: number): void {
  const t = PX_THEMES[realm];
  if (realm === 'desperto') {
    // ladrilhos de clínica 8 × 8: luz no alto/esquerda, sombra embaixo/direita, rejunte no tom de contorno
    rect(px, 0, 0, 16, 16, t.floor[2]);
    for (const [ox, oy] of [[0, 0], [8, 0], [0, 8], [8, 8]] as const) {
      rect(px, ox, oy, 8, 1, t.floor[3]); rect(px, ox, oy, 1, 8, t.floor[3]);
      rect(px, ox, oy + 7, 8, 1, t.floor[1]); rect(px, ox + 7, oy, 1, 8, t.floor[1]);
      if (v === 3 && ox === 8 && oy === 0) rect(px, ox + 1, oy + 1, 6, 6, t.floor[1]);
    }
    if (v === 2) { px(4, 11, t.accent[1]); px(5, 11, t.accent[1]); px(5, 12, t.accent[1]); }
    return;
  }
  if (realm === 'pesadelo') {
    // lajes de pedra irregulares, duas por tile, com quina clara e junta escura
    rect(px, 0, 0, 16, 16, t.floor[2]);
    const cut = 6 + (v % 3) * 2;
    rect(px, 0, cut, 16, 1, t.floor[0]);
    const xa = 4 + ((v * 5) % 9); const xb = 2 + ((v * 7 + 3) % 11);
    rect(px, xa, 0, 1, cut, t.floor[0]); rect(px, xb, cut + 1, 1, 15 - cut, t.floor[0]);
    rect(px, 0, cut + 1, 16, 1, t.floor[3]); rect(px, 0, 0, 16, 1, t.floor[3]);
    rect(px, xa + 1, 0, 1, cut, t.floor[3]); rect(px, xb + 1, cut + 1, 1, 15 - cut, t.floor[3]);
    for (let k = 0; k < 6; k++) px(Math.floor(hash(k, v, 3) * 16), Math.floor(hash(k, v, 4) * 16), hash(k, v, 5) > 0.5 ? t.floor[1] : t.floor[3]);
    if (v === 1) { const y = 3 + cut; px(9, y, t.floor[0]); px(10, y + 1, t.floor[0]); px(11, y + 1, t.floor[0]); px(12, y + 2, t.floor[0]); }
    if (v === 2) { px(12, 12, t.accent[1]); px(13, 12, t.accent[2]); px(13, 13, t.accent[1]); }
    return;
  }
  // Bacia: lodo e terra; tufos de musgo e pedriscos (sem juntas)
  rect(px, 0, 0, 16, 16, t.floor[2]);
  for (let k = 0; k < 20; k++) px(Math.floor(hash(k, v, 7) * 16), Math.floor(hash(k, v, 8) * 16), t.floor[1]);
  for (let k = 0; k < 8; k++) px(Math.floor(hash(k, v, 9) * 16), Math.floor(hash(k, v, 10) * 16), t.floor[3]);
  for (let k = 0; k < 3; k++) {
    const x = Math.floor(hash(k, v, 11) * 14); const y = Math.floor(hash(k, v, 12) * 14);
    px(x, y, t.moss[2]); px(x + 1, y, t.moss[3]); px(x, y + 1, t.moss[1]);
  }
  if (v === 2) { px(10, 9, t.wall[1]); px(11, 9, t.wall[2]); px(11, 8, t.wall[3]); px(12, 9, t.wall[1]); }
}

function wet(px: Px, realm: PxRealm, v: number): void {
  floor(px, realm, v);
  const t = PX_THEMES[realm];
  // umidade: manchas escuras do próprio chão; poça com reflexo só em uma variação (sem padrão repetido)
  for (let k = 0; k < 14; k++) { const x = Math.floor(hash(k, v, 61) * 15); const y = Math.floor(hash(k, v, 62) * 15); px(x, y, t.floor[1]); px(x + 1, y, t.floor[1]); }
  if (v !== 3) return; // variação rara (≈ 10% dos tiles úmidos)
  const cx = 4 + ((v * 3) % 7); const cy = 5 + ((v * 5) % 6);
  rect(px, cx, cy, 6, 3, t.water[2]); rect(px, cx + 1, cy - 1, 4, 1, t.water[2]); rect(px, cx + 1, cy + 3, 4, 1, t.water[1]);
  px(cx + 1, cy, t.water[3]); px(cx + 2, cy, t.water[3]);
}

/** frame (F5.7): 0/1 — a ondulação desliza 1 px entre os quadros (água animada por troca de textura). */
function water(px: Px, realm: PxRealm, v: number, frame = 0): void {
  const t = PX_THEMES[realm];
  rect(px, 0, 0, 16, 16, t.water[1]);
  for (let k = 0; k < 10; k++) px(Math.floor(hash(k, v, 21) * 16), Math.floor(hash(k, v, 22) * 16), t.water[0]);
  for (let r = 0; r < 3; r++) {
    const y = 3 + r * 5 + (v % 2); const x = ((r * 6 + v * 3) % 12) + (r % 2 ? -frame : frame);
    rect(px, x, y, 3, 1, t.water[3]); rect(px, x + 3, y + 1, 2, 1, t.water[2]);
    if (r === v % 3) px(x + 1, y, '#8fb4c4'); // brilho: a água reflete a pouca luz (contraste com o chão no escuro)
  }
}

/** Bits da máscara de margem da água: terra firme ao norte, leste, sul e oeste. */
export const BANK_N = 1; export const BANK_E = 2; export const BANK_S = 4; export const BANK_W = 8;

/**
 * F5.7: água com margens de pedra em todos os lados que tocam terra (autotile por máscara de 4 vizinhos).
 * Norte: coroamento + sombra caindo na água (desnível 3/4). Leste/oeste: meio-fio lateral com sombra para dentro.
 * Sul: lábio fino e claro (a borda de baixo é vista de cima). Cantos resultam da sobreposição.
 */
function waterBank(px: Px, realm: PxRealm, v: number, mask: number, frame: number): void {
  const t = PX_THEMES[realm];
  water(px, realm, v, frame);
  if (mask & BANK_W) { rect(px, 0, 0, 2, 16, t.cap[2]); rect(px, 0, 0, 1, 16, t.cap[3]); rect(px, 2, 0, 1, 16, t.cap[0]); rect(px, 3, 0, 1, 16, t.water[0]); }
  if (mask & BANK_E) { rect(px, 14, 0, 2, 16, t.cap[1]); rect(px, 13, 0, 1, 16, t.cap[0]); rect(px, 12, 0, 1, 16, t.water[0]); }
  if (mask & BANK_S) { rect(px, 0, 14, 16, 1, t.cap[0]); rect(px, 0, 15, 16, 1, t.cap[2]); }
  if (mask & BANK_N) {
    rect(px, 0, 0, 16, 2, t.cap[2]); rect(px, 0, 0, 16, 1, t.cap[3]);
    for (let x = (v * 3) % 5; x < 16; x += 5) px(x, 1, t.cap[1]);
    rect(px, 0, 2, 16, 1, t.cap[0]);
    rect(px, (mask & BANK_W) ? 4 : 0, 3, 16, 2, t.water[0]);
    for (let x = (v * 5) % 4; x < 16; x += 4) px(x, 5, t.water[0]);
  }
}

/** Tile de água por variação, máscara de margens e quadro de animação (32 × 32, 1 px de arte = 2 × 2). */
export function drawPxWater(ctx: CanvasRenderingContext2D, realm: PxRealm, v: number, mask: number, frame: number): void {
  const px: Px = (x, y, c) => { if (x < 0 || y < 0 || x > 15 || y > 15) return; ctx.fillStyle = c; ctx.fillRect(x * 2, y * 2, 2, 2); };
  waterBank(px, realm, v, mask, frame);
}

function reeds(px: Px, realm: PxRealm, v: number): void {
  wet(px, realm, v);
  const t = PX_THEMES[realm];
  for (let k = 0; k < 6; k++) {
    const x = 1 + Math.floor(hash(k, v, 31) * 14); const h = 5 + Math.floor(hash(k, v, 32) * 6); const y = 15;
    for (let j = 0; j < h; j++) px(x + (j > h - 3 ? 1 : 0), y - j, j > h - 2 ? t.accent[3] : j > h / 2 ? t.moss[3] : t.moss[2]);
    px(x - 1, y, t.moss[0]);
  }
}

// ---------------------------------------------------------------- paredes (3/4)

/** Topo da parede, visto de cima: pedras do coroamento. */
function wallTop(px: Px, realm: PxRealm, v: number): void {
  const t = PX_THEMES[realm];
  rect(px, 0, 0, 16, 16, t.cap[1]);
  for (let row = 0; row < 4; row++) {
    const off = row % 2 ? 4 : 0;
    for (let col = -1; col < 3; col++) {
      const x = col * 8 + off; const y = row * 4;
      rect(px, x + 1, y + 1, 6, 2, hash(col, row, v) > 0.7 ? t.cap[3] : t.cap[2]);
      rect(px, x + 1, y + 1, 6, 1, t.cap[3]);
    }
  }
}

/** Parede com o chão continuando ao sul: coroamento em cima, face frontal de tijolos, base escura. */
function wallFace(px: Px, realm: PxRealm, v: number): void {
  const t = PX_THEMES[realm];
  rect(px, 0, 0, 16, 5, t.cap[2]); rect(px, 0, 0, 16, 1, t.cap[3]); rect(px, 0, 4, 16, 1, t.cap[0]);
  rect(px, 0, 5, 16, 11, t.wall[2]);
  for (let row = 0; row < 3; row++) {
    const y = 6 + row * 3; const off = (row + v) % 2 ? 4 : 0;
    rect(px, 0, y + 2, 16, 1, t.wall[1]);
    for (let x = off; x < 16; x += 8) rect(px, x, y, 1, 2, t.wall[1]);
    for (let x = off + 1; x < 16; x += 8) rect(px, x, y, 6, 1, t.wall[3]);
  }
  rect(px, 0, 15, 16, 1, t.wall[0]);
  if (realm === 'pesadelo' && v === 1) { px(5, 10, t.accent[2]); px(5, 11, t.accent[1]); px(5, 12, t.accent[1]); }
  if (realm === 'sonhos' && v % 2 === 0) { rect(px, 2, 13, 3, 2, t.moss[2]); px(3, 12, t.moss[3]); rect(px, 11, 14, 2, 1, t.moss[1]); }
  if (realm === 'desperto' && v === 2) rect(px, 0, 7, 16, 1, t.accent[1]);
}

// ---------------------------------------------------------------- móveis e estruturas

function onFloor(px: Px, realm: PxRealm, fn: () => void): void { floor(px, realm, 0); fn(); }

function shadowBlob(px: Px, x: number, y: number, w: number): void { rect(px, x + 1, y, w - 2, 1, 'rgba(5,6,10,0.45)'); rect(px, x, y + 1, w, 1, 'rgba(5,6,10,0.3)'); }

function pillar(px: Px, realm: PxRealm): void {
  const t = PX_THEMES[realm];
  onFloor(px, realm, () => {
    shadowBlob(px, 3, 13, 11);
    rect(px, 4, 3, 8, 11, t.wall[2]); rect(px, 4, 3, 2, 11, t.wall[3]); rect(px, 10, 3, 2, 11, t.wall[1]);
    rect(px, 3, 1, 10, 3, t.cap[2]); rect(px, 3, 1, 10, 1, t.cap[3]);
    rect(px, 3, 0, 10, 1, t.cap[0]); rect(px, 2, 1, 1, 3, t.cap[0]); rect(px, 13, 1, 1, 3, t.cap[0]);
    rect(px, 3, 13, 10, 1, t.wall[0]); rect(px, 3, 4, 1, 10, t.wall[0]); rect(px, 12, 4, 1, 10, t.wall[0]);
  });
}

function crate(px: Px, realm: PxRealm): void {
  const t = PX_THEMES[realm];
  onFloor(px, realm, () => {
    shadowBlob(px, 2, 14, 13);
    rect(px, 2, 2, 12, 5, t.wood[3]); rect(px, 2, 7, 12, 7, t.wood[2]);
    rect(px, 2, 7, 12, 1, t.wood[0]); for (const x of [5, 9]) rect(px, x, 8, 1, 6, t.wood[1]);
    rect(px, 3, 3, 10, 1, t.wood[2]); px(3, 9, t.metal[3]); px(12, 9, t.metal[3]);
    rect(px, 1, 2, 1, 12, t.wood[0]); rect(px, 14, 2, 1, 12, t.wood[0]); rect(px, 2, 1, 12, 1, t.wood[0]); rect(px, 2, 14, 12, 1, t.wood[0]);
  });
}

function table(px: Px, realm: PxRealm): void {
  const t = PX_THEMES[realm];
  onFloor(px, realm, () => {
    shadowBlob(px, 1, 13, 14);
    rect(px, 1, 3, 14, 6, t.wood[3]); rect(px, 1, 9, 14, 2, t.wood[1]);
    rect(px, 2, 11, 2, 3, t.wood[1]); rect(px, 12, 11, 2, 3, t.wood[1]);
    rect(px, 1, 2, 14, 1, t.wood[0]); rect(px, 0, 3, 1, 8, t.wood[0]); rect(px, 15, 3, 1, 8, t.wood[0]);
    rect(px, 5, 4, 4, 3, '#d8cfbd'); px(10, 5, t.accent[3]);
  });
}

function bed(px: Px, realm: PxRealm): void {
  const t = PX_THEMES[realm];
  onFloor(px, realm, () => {
    shadowBlob(px, 1, 14, 14);
    rect(px, 2, 1, 12, 14, realm === 'desperto' ? t.metal[2] : t.wood[2]);
    rect(px, 3, 2, 10, 3, '#e7dfd0'); rect(px, 3, 2, 10, 1, '#fff6e6');
    rect(px, 3, 5, 10, 9, realm === 'desperto' ? '#5a6f8e' : '#5a4e5e'); rect(px, 3, 5, 10, 1, realm === 'desperto' ? '#7d93b3' : '#7a6c7e');
    for (let y = 7; y < 14; y += 3) rect(px, 3, y, 10, 1, realm === 'desperto' ? '#4a5d79' : '#4a3f4f');
    rect(px, 1, 1, 1, 14, t.wall[0]); rect(px, 14, 1, 1, 14, t.wall[0]); rect(px, 2, 0, 12, 1, t.wall[0]); rect(px, 2, 15, 12, 1, t.wall[0]);
  });
}

function shelter(px: Px, realm: PxRealm): void {
  // plataforma de pedra clara acima do lodo (a borda vem da camada de chão por área)
  const t = PX_THEMES[realm];
  rect(px, 0, 0, 16, 16, t.cap[2]);
  for (let k = 0; k < 7; k++) px(Math.floor(hash(k, 1, 41) * 16), Math.floor(hash(k, 2, 41) * 16), t.cap[3]);
  for (let k = 0; k < 5; k++) px(Math.floor(hash(k, 3, 41) * 16), Math.floor(hash(k, 4, 41) * 16), t.cap[1]);
}

function planks(px: Px, realm: PxRealm, v: number): void {
  const t = PX_THEMES[realm];
  water(px, realm, v);
  for (let k = 0; k < 4; k++) {
    const y = k * 4;
    rect(px, 0, y, 16, 3, k % 2 ? t.cap[2] : t.cap[3]); rect(px, 0, y + 3, 16, 1, t.cap[0]);
    px((k * 5 + v * 3) % 16, y + 1, t.cap[1]);
  }
}

function gap(px: Px, realm: PxRealm, plank: boolean): void {
  const t = PX_THEMES[realm];
  water(px, realm, 2);
  rect(px, 0, 0, 3, 16, t.cap[1]); rect(px, 13, 0, 3, 16, t.cap[1]); px(3, 4, t.cap[1]); px(3, 10, t.cap[1]); px(12, 7, t.cap[1]); px(12, 12, t.cap[1]);
  if (plank) { rect(px, 0, 4, 16, 7, t.wood[2]); rect(px, 0, 4, 16, 1, t.wood[3]); rect(px, 0, 10, 16, 1, t.wood[0]); rect(px, 0, 7, 16, 1, t.wood[1]); px(2, 5, t.metal[3]); px(13, 9, t.metal[3]); }
}

function bars(px: Px, realm: PxRealm, open: boolean): void {
  const t = PX_THEMES[realm];
  water(px, realm, 0);
  if (open) { rect(px, 0, 0, 16, 2, t.metal[1]); for (let x = 1; x < 16; x += 4) rect(px, x, 0, 1, 3, t.metal[2]); return; }
  for (let x = 1; x < 16; x += 3) { rect(px, x, 0, 2, 16, t.metal[2]); rect(px, x, 0, 1, 16, t.metal[3]); }
  rect(px, 0, 5, 16, 1, t.metal[1]); rect(px, 0, 11, 16, 1, t.metal[1]);
  px(4, 8, t.accent[2]); px(10, 3, t.accent[2]);
}

function gate(px: Px, realm: PxRealm, open: boolean, citadel = false): void {
  const t = PX_THEMES[realm];
  if (open) { floor(px, realm, 1); rect(px, 0, 0, 16, 2, t.wall[1]); return; }
  rect(px, 0, 0, 16, 16, t.wood[2]);
  for (let x = 0; x < 16; x += 4) { rect(px, x, 0, 1, 16, t.wood[0]); rect(px, x + 1, 0, 1, 16, t.wood[3]); }
  const band = citadel ? t.accent : t.metal;
  rect(px, 0, 3, 16, 2, band[2]); rect(px, 0, 11, 16, 2, band[2]); rect(px, 0, 3, 16, 1, band[3]); rect(px, 0, 11, 16, 1, band[3]);
  for (const x of [2, 7, 12]) { px(x, 4, band[0]); px(x, 12, band[0]); }
}

function rubble(px: Px, realm: PxRealm): void {
  const t = PX_THEMES[realm];
  floor(px, realm, 1);
  for (let k = 0; k < 7; k++) {
    const x = Math.floor(hash(k, 1, 51) * 12); const y = Math.floor(hash(k, 2, 51) * 12); const s = 2 + Math.floor(hash(k, 3, 51) * 3);
    rect(px, x, y, s, s, t.wall[2]); rect(px, x, y, s, 1, t.wall[3]); rect(px, x, y + s, s, 1, t.wall[0]);
  }
}

// ---------------------------------------------------------------- registro

export type PxTileName =
  | 'floor' | 'wet' | 'water' | 'reeds' | 'wall' | 'wallface' | 'pillar' | 'crate' | 'table' | 'bed' | 'shelter' | 'planks'
  | 'gap' | 'gap_plank' | 'grate_closed' | 'grate_open' | 'gate_closed' | 'gate_open' | 'cgate_closed' | 'cgate_open' | 'rubble';

/** Desenha um tile de 16 × 16 px de arte num canvas de 32 × 32 (cada pixel de arte = 2 × 2). */
export function drawPxTile(ctx: CanvasRenderingContext2D, name: PxTileName, realm: PxRealm, v: number): void {
  const px: Px = (x, y, c) => { if (x < 0 || y < 0 || x > 15 || y > 15) return; ctx.fillStyle = c; ctx.fillRect(x * 2, y * 2, 2, 2); };
  switch (name) {
    case 'floor': return floor(px, realm, v);
    case 'wet': return wet(px, realm, v);
    case 'water': return water(px, realm, v);
    case 'reeds': return reeds(px, realm, v);
    case 'wall': return wallTop(px, realm, v);
    case 'wallface': return wallFace(px, realm, v);
    case 'pillar': return pillar(px, realm);
    case 'crate': return crate(px, realm);
    case 'table': return table(px, realm);
    case 'bed': return bed(px, realm);
    case 'shelter': return shelter(px, realm);
    case 'planks': return planks(px, realm, v);
    case 'gap': return gap(px, realm, false);
    case 'gap_plank': return gap(px, realm, true);
    case 'grate_closed': return bars(px, realm, false);
    case 'grate_open': return bars(px, realm, true);
    case 'gate_closed': return gate(px, realm, false);
    case 'gate_open': return gate(px, realm, true);
    case 'cgate_closed': return gate(px, realm, false, true);
    case 'cgate_open': return gate(px, realm, true, true);
    case 'rubble': return rubble(px, realm);
  }
}
