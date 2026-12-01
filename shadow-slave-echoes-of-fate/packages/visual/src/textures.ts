import type Phaser from 'phaser';
import { capsule, ellipse, ensureTexture, hatch, noiseRect, roundRect, type Ctx } from './canvas';
import { PAL, hash2, mix, rgb, rnd, seqRng, shade } from './palette';

export type Quality = 'low' | 'high';
export type Realm = 'desperto' | 'pesadelo' | 'sonhos';

export const TILE = 32;
export const REALMS: readonly Realm[] = ['desperto', 'pesadelo', 'sonhos'];

interface Theme {
  floor: string;
  grout: string;
  wall: string;
  wallTop: string;
  water: string;
  accent: string; // âmbar (desperto) / vermelho oxidado (pesadelo)
  wood: string;
  metal: string;
}

const THEMES: Record<Realm, Theme> = {
  desperto: { floor: '#3B4351', grout: '#232933', wall: '#262D39', wallTop: '#5E6B7E', water: '#182634', accent: '#B5853F', wood: '#5C4B3A', metal: '#6F7C8F' },
  pesadelo: { floor: '#3A3641', grout: '#1F1C24', wall: '#25212B', wallTop: '#58515F', water: '#161C20', accent: '#7A3B30', wood: '#4A3A31', metal: '#4F4A52' },
  // F5 — Bacia dos Sinos: lodo musgoso, pedra de Veyr esverdeada, água parada; bronze dos sinos como acento
  sonhos: { floor: '#3A4440', grout: '#222A27', wall: '#2A322F', wallTop: '#5E6B63', water: '#17262A', accent: '#9C8456', wood: '#594A3A', metal: '#7C7466' },
};

// ------------------------------------------------------------------ keys

const pickVariant = (x: number, y: number): number => {
  const r = hash2(x, y, 911) % 10;
  return r < 5 ? 0 : r < 7 ? 1 : r < 9 ? 2 : 3;
};

const tk = (realm: Realm, name: string, v = 0): string => `tile_${realm}_${name}_${v}`;

export function tileKey(ch: string, realm: Realm, x: number, y: number, state?: { open?: boolean; collapsed?: boolean }): string {
  const v = pickVariant(x, y);
  switch (ch) {
    case '#': return tk(realm, 'wall', hash2(x, y, 77) & 3);
    case ',': return tk(realm, 'wet', v);
    case '~': return tk(realm, 'water', hash2(x, y, 5) & 3);
    case 'b': return tk(realm, 'bed');
    case 'c': return tk(realm, 'crate');
    case 't': return tk(realm, 'table');
    case 'o': return tk(realm, 'pillar');
    case 'G': return tk(realm, state?.open ? 'grate_open' : 'grate_closed');
    case 'P': return tk(realm, state?.open ? 'gate_open' : 'gate_closed');
    case 'R': return state?.collapsed ? tk(realm, 'rubble') : tk(realm, 'floor', v);
    // F5
    case 'r': return tk(realm, 'reeds', v);
    case 'H': return tk(realm, 'shelter');
    case '=': return tk(realm, 'planks', v & 1);
    case 'X': return tk(realm, state?.open ? 'gap_plank' : 'gap');
    case 'D': return tk(realm, state?.open ? 'cgate_open' : 'cgate_closed');
    default: return tk(realm, 'floor', v);
  }
}

export const OBJECT_KINDS = ['poster', 'barrel', 'symptom_bed', 'clue', 'bed', 'item', 'grate', 'canal_exit', 'brazier', 'bell', 'gate', 'marker', 'shelter', 'gateway', 'dossier', 'pump', 'nightmare_exit'] as const;

export function objectKey(kind: string, opts?: { lit?: boolean; open?: boolean }): string {
  switch (kind) {
    case 'brazier': return opts?.lit ? 'obj_brazier_lit' : 'obj_brazier';
    case 'grate': return opts?.open ? 'obj_grate_open' : 'obj_grate';
    case 'gate': return opts?.open ? 'obj_gate_open' : 'obj_gate';
    default:
      return (OBJECT_KINDS as readonly string[]).includes(kind) ? `obj_${kind}` : 'obj_item';
  }
}

/** Lista de todas as chaves de textura de mapa/objeto/fx (para o manifesto). */
export function allTileKeys(): string[] {
  const out: string[] = [];
  for (const r of REALMS) {
    for (const n of ['floor', 'wet', 'wall', 'water']) for (let v = 0; v < 4; v++) out.push(tk(r, n, v));
    for (const n of ['bed', 'crate', 'table', 'pillar', 'grate_open', 'grate_closed', 'gate_open', 'gate_closed', 'rubble', 'shelter', 'gap', 'gap_plank', 'cgate_open', 'cgate_closed']) out.push(tk(r, n));
    for (let v = 0; v < 4; v++) out.push(tk(r, 'reeds', v));
    for (let v = 0; v < 2; v++) out.push(tk(r, 'planks', v));
  }
  return out;
}

export function allObjectKeys(): string[] {
  return [...OBJECT_KINDS.map((k) => `obj_${k}`), 'obj_brazier_lit', 'obj_grate_open', 'obj_gate_open'];
}

// ------------------------------------------------------------------ tiles

function drawFloor(ctx: Ctx, realm: Realm, v: number, q: Quality): void {
  const th = THEMES[realm];
  const seed = (realm === 'desperto' ? 100 : 200) + v;
  noiseRect(ctx, 0, 0, TILE, TILE, th.floor, q === 'high' ? 16 : 0, seed, 2, 0.18);
  ctx.lineWidth = 1;
  if (realm === 'sonhos') {
    // F5.2: Bacia — lodo e terra batida, sem juntas: manchas úmidas, pedriscos e musgo
    const r = seqRng(seed * 13 + 5);
    for (let k = 0; k < 3; k++) {
      const g = ctx.createRadialGradient(r() * TILE, r() * TILE, 1, 16, 16, 18 + r() * 10);
      g.addColorStop(0, rgb(20, 28, 24, 0.28)); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, TILE, TILE);
    }
    for (let k = 0; k < (q === 'high' ? 9 : 4); k++) {
      ctx.fillStyle = r() > 0.5 ? shade(th.wallTop, 0.75 + r() * 0.3) : mix(PAL.ruinas, th.floor, 0.3);
      ellipse(ctx, r() * TILE, r() * TILE, 0.8 + r() * 1.4, 0.6 + r()); ctx.fill();
    }
    return;
  }
  if (realm === 'desperto') {
    // ladrilhos de clínica 16x16 com rejunte e chanfro
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) {
        const x = i * 16, y = j * 16;
        if (v === 3 && i === 1 && j === 0) {
          ctx.fillStyle = shade(th.floor, 0.72);
          ctx.fillRect(x + 1, y + 1, 15, 15);
        }
        ctx.fillStyle = rgb(255, 255, 255, 0.06);
        ctx.fillRect(x + 1, y + 1, 14, 1);
        ctx.fillRect(x + 1, y + 1, 1, 14);
      }
    }
    ctx.fillStyle = th.grout;
    ctx.fillRect(0, 15, TILE, 1);
    ctx.fillRect(15, 0, 1, TILE);
    ctx.fillRect(0, 31, TILE, 1);
    ctx.fillRect(31, 0, 1, TILE);
  } else {
    // lajes irregulares escalonadas
    const r = seqRng(seed * 31);
    const yMid = 12 + v * 2;
    ctx.strokeStyle = th.grout;
    ctx.beginPath();
    ctx.moveTo(0, yMid + 0.5); ctx.lineTo(TILE, yMid + 0.5 + (r() - 0.5) * 2);
    const xa = 8 + Math.floor(r() * 14), xb = 4 + Math.floor(r() * 22);
    ctx.moveTo(xa + 0.5, 0); ctx.lineTo(xa + 0.5, yMid);
    ctx.moveTo(xb + 0.5, yMid); ctx.lineTo(xb + 0.5, TILE);
    // F5.2: sem borda em todo tile (formava uma grade); as lajes se juntam só onde a variação pede
    if (v === 0) { ctx.moveTo(0, 31.5); ctx.lineTo(TILE * 0.6, 31.5); }
    if (v === 2) { ctx.moveTo(31.5, 0); ctx.lineTo(31.5, TILE * 0.7); }
    ctx.stroke();
    ctx.strokeStyle = rgb(255, 255, 255, 0.07);
    ctx.beginPath();
    ctx.moveTo(0, yMid + 1.5); ctx.lineTo(TILE, yMid + 1.5);
    ctx.stroke();
  }
  if (q === 'high') {
    if (v === 1) {
      // rachadura
      const r = seqRng(seed * 7);
      ctx.strokeStyle = rgb(10, 10, 14, 0.7);
      ctx.beginPath();
      let x = 4 + r() * 10, y = 4 + r() * 6;
      ctx.moveTo(x, y);
      for (let k = 0; k < 5; k++) { x += 3 + r() * 3; y += (r() - 0.3) * 6; ctx.lineTo(x, y); }
      ctx.stroke();
    } else if (v === 2) {
      // mancha (âmbar/ferrugem)
      const g = ctx.createRadialGradient(20, 20, 1, 20, 20, 11);
      g.addColorStop(0, mix(th.accent, th.floor, 0.35));
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, TILE, TILE);
      ctx.globalAlpha = 1;
    } else if (v === 3 && realm === 'pesadelo') {
      ctx.fillStyle = mix(PAL.ruinas, th.floor, 0.4);
      for (let k = 0; k < 14; k++) ctx.fillRect(2 + Math.floor(rnd(k, 1, seed) * 26), 26 + Math.floor(rnd(k, 2, seed) * 5), 1, 1);
    }
  }
}

function drawWet(ctx: Ctx, realm: Realm, v: number, q: Quality): void {
  drawFloor(ctx, realm, v, q);
  const th = THEMES[realm];
  const r = seqRng(500 + v * 13 + (realm === 'desperto' ? 0 : 50));
  ctx.fillStyle = shade(th.water, 1.05);
  ctx.globalAlpha = 0.5;
  for (let k = 0; k < 3; k++) {
    ellipse(ctx, 6 + r() * 20, 6 + r() * 20, 5 + r() * 7, 3 + r() * 4, r() * 3);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // reflexo (sinal do piso molhado: não só cor, também traço claro)
  ctx.strokeStyle = rgb(138, 159, 200, q === 'high' ? 0.45 : 0.35);
  ctx.beginPath();
  ctx.moveTo(6 + v * 2, 10); ctx.lineTo(13 + v * 2, 8);
  ctx.moveTo(15, 22 - v); ctx.lineTo(24, 20 - v);
  ctx.stroke();
}

function drawWall(ctx: Ctx, realm: Realm, v: number, q: Quality): void {
  const th = THEMES[realm];
  const seed = (realm === 'desperto' ? 300 : 400) + v;
  noiseRect(ctx, 0, 0, TILE, TILE, th.wall, q === 'high' ? 18 : 0, seed, 4, 0.45);
  // blocos
  ctx.strokeStyle = shade(th.wall, 0.55);
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let row = 0; row < 4; row++) {
    const y = 8 + row * 8;
    ctx.moveTo(0, y + 0.5); ctx.lineTo(TILE, y + 0.5);
    const off = (row + v) % 2 === 0 ? 8 : 0;
    for (let x = off; x < TILE; x += 16) { ctx.moveTo(x + 0.5, y - 8); ctx.lineTo(x + 0.5, y); }
  }
  ctx.stroke();
  // face superior (altura) — banda clara no topo
  const g = ctx.createLinearGradient(0, 0, 0, 8);
  g.addColorStop(0, th.wallTop);
  g.addColorStop(1, shade(th.wallTop, 0.75));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, TILE, 7);
  ctx.fillStyle = shade(th.wallTop, 1.25);
  ctx.fillRect(0, 0, TILE, 1);
  ctx.fillStyle = rgb(10, 10, 14, 0.6);
  ctx.fillRect(0, 7, TILE, 1);
  // base escura (pé da parede)
  ctx.fillStyle = rgb(8, 8, 12, 0.55);
  ctx.fillRect(0, 28, TILE, 4);
  if (realm === 'desperto') {
    ctx.fillStyle = th.accent;
    ctx.globalAlpha = 0.7;
    ctx.fillRect(0, 18, TILE, 2);
    ctx.globalAlpha = 1;
  } else if (q === 'high' && v >= 2) {
    // escorrido de ferrugem
    ctx.fillStyle = th.accent;
    ctx.globalAlpha = 0.5;
    const x = 6 + v * 5;
    ctx.fillRect(x, 8, 2, 14 + v * 2);
    ctx.fillRect(x + 1, 22, 1, 6);
    ctx.globalAlpha = 1;
  }
  if (q === 'high') {
    ctx.fillStyle = rgb(231, 223, 208, 0.05);
    for (let k = 0; k < 10; k++) ctx.fillRect(Math.floor(rnd(k, 3, seed) * 31), 9 + Math.floor(rnd(k, 4, seed) * 18), 1, 1);
  }
}

function drawWater(ctx: Ctx, realm: Realm, v: number, q: Quality): void {
  const th = THEMES[realm];
  noiseRect(ctx, 0, 0, TILE, TILE, th.water, q === 'high' ? 8 : 0, 600 + v, 0);
  const r = seqRng(700 + v * 3);
  ctx.strokeStyle = rgb(138, 159, 200, 0.28);
  ctx.lineWidth = 1;
  for (let k = 0; k < 3; k++) {
    const cx = r() * TILE, cy = r() * TILE;
    ctx.beginPath();
    ctx.arc(cx, cy, 4 + r() * 6, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  }
  // profundidade: centro mais escuro
  const g = ctx.createRadialGradient(16, 16, 2, 16, 16, 22);
  g.addColorStop(0, rgb(0, 0, 0, 0.25));
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, TILE, TILE);
}

function propShadow(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  ctx.fillStyle = rgb(5, 6, 10, 0.45);
  roundRect(ctx, x + 2, y + 3, w, h, r);
  ctx.fill();
}

function drawBedShape(ctx: Ctx, realm: Realm, q: Quality, symptom: boolean): void {
  const th = THEMES[realm];
  propShadow(ctx, 5, 2, 22, 28, 2);
  ctx.fillStyle = realm === 'desperto' ? th.metal : th.wood;
  roundRect(ctx, 5, 2, 22, 28, 2); ctx.fill();
  ctx.strokeStyle = PAL.abismo; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = mix(PAL.marfim, PAL.cinzas, realm === 'desperto' ? 0.25 : 0.45);
  ctx.fillRect(7, 4, 18, 24);
  // travesseiro
  ctx.fillStyle = shade(PAL.marfim, 0.92);
  roundRect(ctx, 9, 5, 14, 6, 2); ctx.fill();
  // lençol dobrado
  ctx.fillStyle = mix(PAL.essencia, PAL.cinzas, realm === 'desperto' ? 0.35 : 0.7);
  ctx.fillRect(7, 15, 18, 13);
  ctx.fillStyle = rgb(255, 255, 255, 0.12);
  ctx.fillRect(7, 15, 18, 1);
  if (q === 'high') {
    ctx.beginPath(); ctx.rect(7, 15, 18, 13);
    hatch(ctx, 7, 15, 18, 13, 3, PAL.abismo, 0.18);
  }
  if (symptom) {
    // volume do paciente + cristais de sal
    ctx.fillStyle = shade(PAL.marfim, 0.7);
    ellipse(ctx, 16, 19, 6, 8); ctx.fill();
    ctx.fillStyle = PAL.marfim;
    for (let k = 0; k < 7; k++) {
      const x = 11 + Math.floor(rnd(k, 1, 99) * 10), y = 13 + Math.floor(rnd(k, 2, 99) * 12);
      ctx.fillRect(x, y, 2, 1); ctx.fillRect(x + 0.5, y - 1, 1, 3);
    }
    ctx.fillStyle = PAL.perigo; ctx.globalAlpha = 0.6;
    ellipse(ctx, 19, 22, 2, 1.5); ctx.fill(); ctx.globalAlpha = 1;
  }
}

function drawCrate(ctx: Ctx, realm: Realm): void {
  const th = THEMES[realm];
  propShadow(ctx, 4, 4, 24, 24, 1);
  ctx.fillStyle = shade(th.wood, 1.15);
  ctx.fillRect(4, 4, 24, 24);
  ctx.strokeStyle = shade(th.wood, 0.55); ctx.lineWidth = 1;
  ctx.beginPath();
  for (let y = 10; y < 28; y += 6) { ctx.moveTo(4, y + 0.5); ctx.lineTo(28, y + 0.5); }
  ctx.moveTo(5, 5); ctx.lineTo(27, 27); ctx.stroke();
  ctx.strokeStyle = PAL.abismo; ctx.strokeRect(4.5, 4.5, 23, 23);
  ctx.fillStyle = rgb(255, 230, 190, 0.12); ctx.fillRect(5, 5, 22, 1);
  ctx.fillStyle = PAL.ouro; ctx.globalAlpha = 0.7;
  for (const [x, y] of [[6, 6], [25, 6], [6, 25], [25, 25]] as const) ctx.fillRect(x, y, 1, 1);
  ctx.globalAlpha = 1;
}

function drawTable(ctx: Ctx, realm: Realm): void {
  const th = THEMES[realm];
  propShadow(ctx, 2, 6, 28, 20, 2);
  ctx.fillStyle = th.wood;
  roundRect(ctx, 2, 6, 28, 20, 2); ctx.fill();
  ctx.strokeStyle = shade(th.wood, 0.65); ctx.lineWidth = 1;
  ctx.beginPath();
  for (let y = 10; y < 26; y += 4) { ctx.moveTo(3, y + 0.5); ctx.lineTo(29, y + 0.5 + (y % 8 === 0 ? 0.5 : 0)); }
  ctx.stroke();
  ctx.strokeStyle = PAL.abismo; roundRect(ctx, 2.5, 6.5, 27, 19, 2); ctx.stroke();
  // papel e frasco
  ctx.fillStyle = shade(PAL.marfim, 0.85);
  ctx.save(); ctx.translate(11, 15); ctx.rotate(-0.2); ctx.fillRect(-4, -5, 8, 10); ctx.restore();
  ctx.fillStyle = realm === 'desperto' ? th.accent : PAL.essencia;
  ellipse(ctx, 22, 13, 2.5, 2.5); ctx.fill();
}

function drawPillar(ctx: Ctx, realm: Realm, q: Quality): void {
  const th = THEMES[realm];
  ctx.fillStyle = rgb(5, 6, 10, 0.5);
  ellipse(ctx, 18, 19, 12, 11); ctx.fill();
  const g = ctx.createRadialGradient(13, 12, 2, 16, 16, 13);
  g.addColorStop(0, shade(th.wallTop, 1.15));
  g.addColorStop(1, shade(th.wall, 0.9));
  ctx.fillStyle = g;
  ellipse(ctx, 16, 16, 12, 12); ctx.fill();
  ctx.strokeStyle = PAL.abismo; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.strokeStyle = rgb(255, 255, 255, 0.12);
  ellipse(ctx, 16, 16, 8, 8); ctx.stroke();
  if (q === 'high') {
    ellipse(ctx, 16, 16, 12, 12);
    hatch(ctx, 4, 4, 24, 24, 3, PAL.abismo, 0.15, -1);
  }
}

function drawBars(ctx: Ctx, realm: Realm, open: boolean): void {
  const th = THEMES[realm];
  ctx.fillStyle = PAL.abismo;
  ctx.fillRect(0, 0, TILE, 3); ctx.fillRect(0, 29, TILE, 3);
  if (open) {
    // grade recolhida na borda superior
    ctx.fillStyle = th.metal;
    ctx.fillRect(1, 1, 30, 3);
    ctx.fillStyle = rgb(255, 255, 255, 0.2); ctx.fillRect(1, 1, 30, 1);
    // chevrons de passagem
    ctx.strokeStyle = rgb(231, 223, 208, 0.35); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(11, 14); ctx.lineTo(16, 19); ctx.lineTo(21, 14); ctx.stroke();
    return;
  }
  ctx.lineWidth = 3;
  ctx.strokeStyle = PAL.abismo;
  ctx.beginPath();
  for (let x = 4; x < TILE; x += 6) { ctx.moveTo(x + 1, 0); ctx.lineTo(x + 1, TILE); }
  ctx.moveTo(0, 11); ctx.lineTo(TILE, 11); ctx.moveTo(0, 22); ctx.lineTo(TILE, 22);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.strokeStyle = th.metal;
  ctx.beginPath();
  for (let x = 4; x < TILE; x += 6) { ctx.moveTo(x, 0); ctx.lineTo(x, TILE); }
  ctx.moveTo(0, 10); ctx.lineTo(TILE, 10); ctx.moveTo(0, 21); ctx.lineTo(TILE, 21);
  ctx.stroke();
  ctx.fillStyle = PAL.perigo; ctx.globalAlpha = realm === 'pesadelo' ? 0.35 : 0.15;
  ctx.fillRect(9, 9, 3, 3); ctx.fillRect(21, 20, 3, 3);
  ctx.globalAlpha = 1;
}

function drawGate(ctx: Ctx, realm: Realm, q: Quality, open: boolean): void {
  const th = THEMES[realm];
  if (open) {
    drawFloor(ctx, realm, 0, q);
    // postes laterais e portão recolhido
    ctx.fillStyle = th.wall; ctx.fillRect(0, 0, 5, TILE); ctx.fillRect(27, 0, 5, TILE);
    ctx.fillStyle = th.wallTop; ctx.fillRect(0, 0, 5, 3); ctx.fillRect(27, 0, 5, 3);
    ctx.fillStyle = th.wood; ctx.fillRect(5, 0, 22, 4);
    ctx.fillStyle = PAL.abismo; ctx.fillRect(5, 4, 22, 1);
    return;
  }
  ctx.fillStyle = shade(th.wood, 0.9);
  ctx.fillRect(0, 0, TILE, TILE);
  ctx.strokeStyle = shade(th.wood, 0.5); ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 5; x < TILE; x += 5) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, TILE); }
  ctx.stroke();
  // faixas de ferro e rebites
  ctx.fillStyle = th.metal;
  ctx.fillRect(0, 6, TILE, 4); ctx.fillRect(0, 22, TILE, 4);
  ctx.fillStyle = PAL.abismo; ctx.fillRect(0, 10, TILE, 1); ctx.fillRect(0, 26, TILE, 1);
  ctx.fillStyle = PAL.ouro;
  for (let x = 3; x < TILE; x += 7) { ctx.fillRect(x, 7, 2, 2); ctx.fillRect(x, 23, 2, 2); }
  ctx.fillStyle = shade(th.wallTop, 1.1); ctx.fillRect(0, 0, TILE, 2);
  if (q === 'high') {
    ctx.beginPath(); ctx.rect(0, 0, TILE, TILE);
    hatch(ctx, 0, 0, TILE, TILE, 4, PAL.abismo, 0.15);
  }
}

function drawRubble(ctx: Ctx, realm: Realm, q: Quality): void {
  drawFloor(ctx, realm, 1, q);
  const th = THEMES[realm];
  const r = seqRng(realm === 'desperto' ? 901 : 902);
  const stones: [number, number, number][] = [];
  for (let k = 0; k < 9; k++) stones.push([4 + r() * 24, 4 + r() * 24, 3 + r() * 5]);
  stones.sort((a, b) => a[1] - b[1]);
  for (const [x, y, s] of stones) {
    ctx.fillStyle = rgb(5, 6, 10, 0.5);
    ellipse(ctx, x + 1.5, y + 2, s, s * 0.8); ctx.fill();
  }
  for (const [x, y, s] of stones) {
    ctx.fillStyle = mix(th.wallTop, th.wall, 0.3 + r() * 0.4);
    ctx.beginPath();
    for (let a = 0; a < 6; a++) {
      const ang = (a / 6) * Math.PI * 2, rr = s * (0.7 + r() * 0.4);
      const px = x + Math.cos(ang) * rr, py = y + Math.sin(ang) * rr * 0.85;
      if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = PAL.abismo; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = rgb(255, 255, 255, 0.12); ctx.fillRect(x - s * 0.4, y - s * 0.5, s * 0.6, 1);
  }
}

// ------------------------------------------------------------------ objects

function drawObject(ctx: Ctx, kind: string, q: Quality): void {
  const realm: Realm = 'pesadelo';
  const th = THEMES[realm];
  switch (kind) {
    case 'poster': {
      ctx.save(); ctx.translate(16, 16); ctx.rotate(-0.08);
      ctx.fillStyle = rgb(5, 6, 10, 0.4); ctx.fillRect(-9, -11, 20, 25);
      ctx.fillStyle = mix(PAL.marfim, PAL.ouro, 0.25); ctx.fillRect(-10, -12, 20, 24);
      ctx.strokeStyle = shade(PAL.ouro, 0.6); ctx.lineWidth = 1; ctx.strokeRect(-9.5, -11.5, 19, 23);
      ctx.fillStyle = PAL.abismo;
      ctx.fillRect(-7, -9, 14, 3);
      for (let i = 0; i < 4; i++) ctx.fillRect(-7, -3 + i * 3, 8 + ((i * 5) % 6), 1);
      ctx.fillStyle = PAL.perigo; ellipse(ctx, 4, 7, 3, 3); ctx.fill();
      ctx.fillStyle = PAL.ouro; ctx.fillRect(-1, -13, 2, 2);
      ctx.restore();
      break;
    }
    case 'pump': {
      ctx.fillStyle = th.metal; ctx.fillRect(13, 0, 6, 32);
      ctx.fillStyle = PAL.abismo; ellipse(ctx, 16, 16, 12, 12); ctx.fill();
      ctx.strokeStyle = PAL.ouro; ctx.lineWidth = 3;
      ellipse(ctx, 16, 16, 9, 9); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(7, 16); ctx.lineTo(25, 16); ctx.moveTo(16, 7); ctx.lineTo(16, 25); ctx.stroke();
      break;
    }
    case 'nightmare_exit': {
      ctx.fillStyle = th.wallTop; roundRect(ctx, 6, 3, 20, 28, 3); ctx.fill();
      ctx.strokeStyle = PAL.marfim; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(10, 17); ctx.lineTo(23, 17); ctx.lineTo(18, 12); ctx.moveTo(23, 17); ctx.lineTo(18, 22); ctx.stroke();
      break;
    }
    case 'barrel': {
      ctx.fillStyle = rgb(5, 6, 10, 0.45); ellipse(ctx, 18, 19, 12, 11); ctx.fill();
      ctx.fillStyle = th.wood; ellipse(ctx, 16, 16, 12, 12); ctx.fill();
      ctx.strokeStyle = shade(th.wood, 0.55); ctx.lineWidth = 1;
      ctx.beginPath();
      for (let a = 0; a < 8; a++) { const ang = (a / 8) * Math.PI * 2; ctx.moveTo(16, 16); ctx.lineTo(16 + Math.cos(ang) * 11, 16 + Math.sin(ang) * 11); }
      ctx.stroke();
      ctx.strokeStyle = th.metal; ctx.lineWidth = 2;
      ellipse(ctx, 16, 16, 11, 11); ctx.stroke();
      ellipse(ctx, 16, 16, 6, 6); ctx.stroke();
      ctx.strokeStyle = PAL.abismo; ctx.lineWidth = 1; ellipse(ctx, 16, 16, 12.5, 12.5); ctx.stroke();
      ctx.fillStyle = rgb(138, 159, 200, 0.4); ellipse(ctx, 16, 16, 4, 4); ctx.fill();
      break;
    }
    case 'symptom_bed':
      drawBedShape(ctx, 'desperto', q, true);
      break;
    case 'bed':
      drawBedShape(ctx, realm, q, false);
      break;
    case 'clue': {
      ctx.strokeStyle = PAL.ouro; ctx.globalAlpha = 0.55; ctx.lineWidth = 1;
      ellipse(ctx, 16, 16, 12, 12); ctx.stroke(); ctx.globalAlpha = 1;
      ctx.save(); ctx.translate(16, 16); ctx.rotate(0.35);
      ctx.fillStyle = rgb(5, 6, 10, 0.4); ctx.fillRect(-5, -4, 12, 10);
      ctx.fillStyle = shade(PAL.marfim, 0.85); ctx.fillRect(-6, -5, 12, 10);
      ctx.fillStyle = PAL.abismo; ctx.fillRect(-4, -2, 8, 1); ctx.fillRect(-4, 1, 6, 1);
      ctx.restore();
      // brilho em cruz (sinal por forma)
      ctx.fillStyle = PAL.marfim;
      ctx.fillRect(24, 5, 1, 7); ctx.fillRect(21, 8, 7, 1);
      break;
    }
    case 'item': {
      ctx.fillStyle = rgb(5, 6, 10, 0.4); ellipse(ctx, 17, 19, 8, 6); ctx.fill();
      ctx.fillStyle = mix(th.wood, PAL.ouro, 0.3);
      ctx.beginPath(); ctx.moveTo(9, 20); ctx.quadraticCurveTo(16, 6, 23, 20); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = PAL.abismo; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = PAL.ouro; ctx.fillRect(13, 12, 6, 2);
      ctx.fillStyle = PAL.marfim; ctx.fillRect(22, 7, 1, 5); ctx.fillRect(20, 9, 5, 1);
      break;
    }
    case 'grate':
    case 'grate_open': {
      noiseRect(ctx, 0, 0, TILE, TILE, th.water, 0, 1);
      drawBars(ctx, realm, kind === 'grate_open');
      break;
    }
    case 'canal_exit': {
      ctx.fillStyle = PAL.abismo; ellipse(ctx, 16, 18, 14, 11); ctx.fill();
      ctx.fillStyle = th.water; ellipse(ctx, 16, 20, 11, 7); ctx.fill();
      ctx.strokeStyle = th.wallTop; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(16, 18, 14, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      ctx.strokeStyle = PAL.marfim; ctx.globalAlpha = 0.7; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(11, 17); ctx.lineTo(16, 22); ctx.lineTo(21, 17); ctx.stroke();
      ctx.globalAlpha = 1;
      break;
    }
    case 'brazier':
    case 'brazier_lit': {
      const lit = kind === 'brazier_lit';
      if (lit && q === 'high') {
        const g = ctx.createRadialGradient(16, 16, 2, 16, 16, 16);
        g.addColorStop(0, rgb(212, 140, 80, 0.45)); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, TILE, TILE);
      }
      ctx.fillStyle = rgb(5, 6, 10, 0.45); ellipse(ctx, 18, 19, 10, 9); ctx.fill();
      ctx.fillStyle = th.metal; ellipse(ctx, 16, 16, 10, 10); ctx.fill();
      ctx.strokeStyle = PAL.abismo; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = PAL.abismo; ellipse(ctx, 16, 16, 7, 7); ctx.fill();
      for (let k = 0; k < 8; k++) {
        const ang = rnd(k, 1, 33) * Math.PI * 2, d = rnd(k, 2, 33) * 5;
        ctx.fillStyle = lit ? (k % 2 ? '#E8A35A' : PAL.perigo) : PAL.cinzas;
        ellipse(ctx, 16 + Math.cos(ang) * d, 16 + Math.sin(ang) * d, 1.6, 1.4); ctx.fill();
      }
      for (const a of [0, 2.1, 4.2]) { ctx.fillStyle = PAL.abismo; ctx.fillRect(16 + Math.cos(a) * 10 - 1, 16 + Math.sin(a) * 10 - 1, 3, 3); }
      break;
    }
    case 'bell': {
      ctx.fillStyle = rgb(5, 6, 10, 0.45); ellipse(ctx, 18, 19, 11, 10); ctx.fill();
      const g = ctx.createRadialGradient(13, 13, 1, 16, 16, 12);
      g.addColorStop(0, shade(PAL.ouro, 1.3)); g.addColorStop(1, shade(PAL.ouro, 0.55));
      ctx.fillStyle = g; ellipse(ctx, 16, 16, 11, 11); ctx.fill();
      ctx.strokeStyle = PAL.abismo; ctx.lineWidth = 1; ctx.stroke();
      ctx.strokeStyle = shade(PAL.ouro, 0.5); ellipse(ctx, 16, 16, 7, 7); ctx.stroke();
      ellipse(ctx, 16, 16, 3, 3); ctx.stroke();
      ctx.fillStyle = PAL.ruinas; ctx.globalAlpha = 0.5; ellipse(ctx, 20, 20, 3, 2); ctx.fill(); ctx.globalAlpha = 1;
      break;
    }
    case 'marker': {
      // marco acústico de Veyr: pedra oca em forma de sino, sobre base quadrada, com dois sulcos (dois toques)
      const S = THEMES.sonhos;
      ctx.fillStyle = rgb(5, 6, 10, 0.45); ellipse(ctx, 18, 20, 12, 9); ctx.fill();
      ctx.fillStyle = shade(S.wall, 1.2); ctx.fillRect(6, 8, 20, 18);
      ctx.strokeStyle = PAL.abismo; ctx.lineWidth = 1; ctx.strokeRect(6.5, 8.5, 19, 17);
      const g = ctx.createRadialGradient(13, 12, 1, 16, 16, 10);
      g.addColorStop(0, shade(S.accent, 1.35)); g.addColorStop(1, shade(S.accent, 0.6));
      ctx.fillStyle = g; ellipse(ctx, 16, 16, 9, 9); ctx.fill();
      ctx.strokeStyle = PAL.abismo; ctx.stroke();
      ctx.strokeStyle = shade(S.accent, 0.45); ellipse(ctx, 16, 16, 5.5, 5.5); ctx.stroke();
      ctx.fillStyle = PAL.marfim; ctx.fillRect(12, 4, 2, 4); ctx.fillRect(18, 4, 2, 4);
      break;
    }
    case 'shelter': {
      // escada encostada na plataforma (forma: degraus)
      ctx.strokeStyle = shade(THEMES.sonhos.wood, 1.25); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(10, 4); ctx.lineTo(10, 28); ctx.moveTo(22, 4); ctx.lineTo(22, 28); ctx.stroke();
      ctx.lineWidth = 1.5;
      for (let y = 7; y < 28; y += 5) { ctx.beginPath(); ctx.moveTo(10, y); ctx.lineTo(22, y); ctx.stroke(); }
      ctx.fillStyle = PAL.marfim; ctx.fillRect(25, 4, 1, 6); ctx.fillRect(22, 7, 7, 1);
      break;
    }
    case 'gateway': {
      // âncora: anel de pedra com luz parada no centro (forma de anel, não de rasgo)
      const g = ctx.createRadialGradient(16, 16, 1, 16, 16, 14);
      g.addColorStop(0, rgb(232, 236, 246, 0.95)); g.addColorStop(0.55, rgb(138, 159, 200, 0.6)); g.addColorStop(1, rgb(138, 159, 200, 0));
      ctx.fillStyle = g; ctx.fillRect(0, 0, TILE, TILE);
      ctx.strokeStyle = PAL.abismo; ctx.lineWidth = 5; ellipse(ctx, 16, 16, 12, 12); ctx.stroke();
      ctx.strokeStyle = THEMES.sonhos.wallTop; ctx.lineWidth = 3.5; ellipse(ctx, 16, 16, 12, 12); ctx.stroke();
      for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; ctx.fillStyle = PAL.marfim; ctx.fillRect(16 + Math.cos(a) * 12 - 1, 16 + Math.sin(a) * 12 - 1, 2, 2); }
      break;
    }
    case 'dossier': {
      // arquivo de aço com gavetas e etiquetas
      ctx.fillStyle = rgb(5, 6, 10, 0.4); ctx.fillRect(9, 7, 18, 23);
      ctx.fillStyle = THEMES.desperto.metal; ctx.fillRect(7, 4, 18, 24);
      ctx.strokeStyle = PAL.abismo; ctx.lineWidth = 1; ctx.strokeRect(7.5, 4.5, 17, 23);
      for (let k = 0; k < 3; k++) {
        ctx.strokeRect(9.5, 6.5 + k * 7, 13, 6);
        ctx.fillStyle = PAL.marfim; ctx.fillRect(13, 8 + k * 7, 6, 2);
      }
      break;
    }
    case 'gate':
    case 'gate_open':
      if (kind === 'gate_open') {
        ctx.fillStyle = th.wall; ctx.fillRect(0, 0, 5, TILE); ctx.fillRect(27, 0, 5, TILE);
        ctx.fillStyle = th.wallTop; ctx.fillRect(0, 0, 5, 3); ctx.fillRect(27, 0, 5, 3);
        ctx.fillStyle = th.wood; ctx.fillRect(5, 0, 22, 4);
      } else {
        drawGate(ctx, realm, q, false);
      }
      break;
    default:
      break;
  }
}

// ------------------------------------------------------------------ F5: Bacia dos Sinos

function drawReeds(ctx: Ctx, realm: Realm, v: number, q: Quality): void {
  drawWet(ctx, realm, v, q);
  const r = seqRng(700 + v * 17);
  const th = THEMES[realm];
  for (let k = 0; k < (q === 'high' ? 11 : 6); k++) {
    const x = 3 + r() * 26; const y = 6 + r() * 24; const h = 7 + r() * 9; const lean = (r() - 0.5) * 5;
    ctx.strokeStyle = mix(PAL.ruinas, th.accent, r() * 0.35); ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + lean * 0.4, y - h * 0.6, x + lean, y - h); ctx.stroke();
    ctx.fillStyle = shade(th.accent, 0.8); ellipse(ctx, x + lean, y - h, 1, 2.2); ctx.fill();
  }
}

function drawShelter(ctx: Ctx, realm: Realm, q: Quality): void {
  // plataforma de pedra elevada: bloco claro com borda e sombra projetada (lê-se "acima do lodo")
  const th = THEMES[realm];
  // F5.2: pedra clara sem grade; a borda da plataforma é desenhada pela área (atmosphere.buildGround)
  // noiseRect só aceita hex: usa a cor da paleta e clareia por cima (antes shade() devolvia rgb() e a pedra saía preta)
  noiseRect(ctx, 0, 0, TILE, TILE, th.wallTop, q === 'high' ? 9 : 3, 811, 0, 0);
  ctx.fillStyle = 'rgba(235, 240, 232, 0.1)'; ctx.fillRect(0, 0, TILE, TILE);
  const r = seqRng(812);
  for (let k = 0; k < (q === 'high' ? 5 : 2); k++) { ctx.fillStyle = rgb(30, 36, 32, 0.18); ellipse(ctx, r() * TILE, r() * TILE, 2 + r() * 3, 1 + r() * 2); ctx.fill(); }
}

function drawPlanks(ctx: Ctx, realm: Realm, v: number): void {
  const th = THEMES[realm];
  ctx.fillStyle = th.water; ctx.fillRect(0, 0, TILE, TILE);
  for (let k = 0; k < 4; k++) {
    ctx.fillStyle = shade(th.wallTop, 0.85 + ((k + v) % 3) * 0.08);
    ctx.fillRect(0, k * 8, TILE, 7);
    ctx.fillStyle = rgb(5, 6, 10, 0.45); ctx.fillRect(0, k * 8 + 7, TILE, 1);
  }
  ctx.fillStyle = rgb(5, 6, 10, 0.3); ctx.fillRect(((v * 13) % 24) + 2, 3, 3, 2);
}

function drawGap(ctx: Ctx, realm: Realm, q: Quality, plank: boolean): void {
  // vão: água funda correndo entre bordas quebradas; com a prancha, tábuas atravessam
  drawWater(ctx, realm, 2, q);
  const th = THEMES[realm];
  ctx.fillStyle = shade(th.wallTop, 0.7);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(7, 0); ctx.lineTo(4, 10); ctx.lineTo(8, 20); ctx.lineTo(3, 32); ctx.lineTo(0, 32); ctx.fill();
  ctx.beginPath(); ctx.moveTo(32, 0); ctx.lineTo(26, 0); ctx.lineTo(29, 12); ctx.lineTo(25, 22); ctx.lineTo(29, 32); ctx.lineTo(32, 32); ctx.fill();
  ctx.strokeStyle = PAL.perigo; ctx.globalAlpha = plank ? 0 : 0.5; ctx.setLineDash([3, 3]); ctx.lineWidth = 1;
  ctx.strokeRect(1.5, 1.5, 29, 29); ctx.setLineDash([]); ctx.globalAlpha = 1;
  if (plank) {
    ctx.fillStyle = rgb(5, 6, 10, 0.4); ctx.fillRect(0, 9, TILE, 15);
    ctx.fillStyle = th.wood; ctx.fillRect(0, 8, TILE, 14);
    ctx.strokeStyle = shade(th.wood, 0.55); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, 15); ctx.lineTo(TILE, 15); ctx.stroke();
    ctx.fillStyle = PAL.abismo; ctx.fillRect(4, 10, 2, 2); ctx.fillRect(26, 18, 2, 2);
  }
}

function drawCitadelGate(ctx: Ctx, realm: Realm, open: boolean): void {
  const th = THEMES[realm];
  if (open) {
    noiseRect(ctx, 0, 0, TILE, TILE, th.floor, 6, 912);
    ctx.fillStyle = shade(th.accent, 0.8); ctx.fillRect(0, 0, TILE, 3); ctx.fillRect(0, 29, TILE, 3);
    return;
  }
  ctx.fillStyle = th.wood; ctx.fillRect(0, 0, TILE, TILE);
  ctx.strokeStyle = shade(th.wood, 0.5); ctx.lineWidth = 1;
  for (let x = 4; x < TILE; x += 6) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, TILE); ctx.stroke(); }
  ctx.fillStyle = th.accent; ctx.fillRect(0, 6, TILE, 4); ctx.fillRect(0, 22, TILE, 4);
  ctx.fillStyle = PAL.abismo; for (const x of [5, 16, 27]) { ctx.fillRect(x, 7, 2, 2); ctx.fillRect(x, 23, 2, 2); }
}

// ------------------------------------------------------------------ fx / rig base

export const TELEGRAPH_LEN = 128;

function drawTelegraph(ctx: Ctx, w: number, h: number): void {
  const cy = h / 2;
  // cone translúcido
  const g = ctx.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, rgb(212, 123, 114, 0.55));
  g.addColorStop(1, rgb(212, 123, 114, 0.15));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(0, cy - 4); ctx.lineTo(w, cy - h / 2 + 1); ctx.lineTo(w, cy + h / 2 - 1); ctx.lineTo(0, cy + 4); ctx.closePath(); ctx.fill();
  // bordas e linha central (forma, não só cor)
  ctx.strokeStyle = PAL.perigo; ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = shade(PAL.perigo, 1.3); ctx.lineWidth = 3;
  ctx.setLineDash([8, 5]);
  ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(w - 6, cy); ctx.stroke();
  ctx.setLineDash([]);
  // chevrons
  ctx.strokeStyle = PAL.marfim; ctx.lineWidth = 2;
  for (const x of [w * 0.45, w * 0.7, w - 6]) {
    ctx.beginPath(); ctx.moveTo(x - 6, cy - 6); ctx.lineTo(x, cy); ctx.lineTo(x - 6, cy + 6); ctx.stroke();
  }
}

export function registerTextures(scene: Phaser.Scene, quality: Quality): void {
  if (typeof document === 'undefined') return;
  const q = quality;
  for (const realm of REALMS) {
    for (let v = 0; v < 4; v++) {
      ensureTexture(scene, tk(realm, 'floor', v), TILE, TILE, (c) => drawFloor(c, realm, v, q));
      ensureTexture(scene, tk(realm, 'wet', v), TILE, TILE, (c) => drawWet(c, realm, v, q));
      ensureTexture(scene, tk(realm, 'wall', v), TILE, TILE, (c) => drawWall(c, realm, v, q));
      ensureTexture(scene, tk(realm, 'water', v), TILE, TILE, (c) => drawWater(c, realm, v, q));
    }
    const onFloor = (fn: (c: Ctx) => void) => (c: Ctx) => { drawFloor(c, realm, 0, q); fn(c); };
    ensureTexture(scene, tk(realm, 'bed'), TILE, TILE, onFloor((c) => drawBedShape(c, realm, q, false)));
    ensureTexture(scene, tk(realm, 'crate'), TILE, TILE, onFloor((c) => drawCrate(c, realm)));
    ensureTexture(scene, tk(realm, 'table'), TILE, TILE, onFloor((c) => drawTable(c, realm)));
    ensureTexture(scene, tk(realm, 'pillar'), TILE, TILE, onFloor((c) => drawPillar(c, realm, q)));
    ensureTexture(scene, tk(realm, 'grate_closed'), TILE, TILE, (c) => { drawWater(c, realm, 0, q); drawBars(c, realm, false); });
    ensureTexture(scene, tk(realm, 'grate_open'), TILE, TILE, (c) => { drawWater(c, realm, 1, q); drawBars(c, realm, true); });
    ensureTexture(scene, tk(realm, 'gate_closed'), TILE, TILE, (c) => drawGate(c, realm, q, false));
    ensureTexture(scene, tk(realm, 'gate_open'), TILE, TILE, (c) => drawGate(c, realm, q, true));
    ensureTexture(scene, tk(realm, 'rubble'), TILE, TILE, (c) => drawRubble(c, realm, q));
    // F5 — juncos, abrigo elevado, tabuleiro da ponte, vão e portão da Cidadela
    for (let v = 0; v < 4; v++) ensureTexture(scene, tk(realm, 'reeds', v), TILE, TILE, (c) => drawReeds(c, realm, v, q));
    ensureTexture(scene, tk(realm, 'shelter'), TILE, TILE, (c) => drawShelter(c, realm, q));
    for (let v = 0; v < 2; v++) ensureTexture(scene, tk(realm, 'planks', v), TILE, TILE, (c) => drawPlanks(c, realm, v));
    ensureTexture(scene, tk(realm, 'gap'), TILE, TILE, (c) => drawGap(c, realm, q, false));
    ensureTexture(scene, tk(realm, 'gap_plank'), TILE, TILE, (c) => drawGap(c, realm, q, true));
    ensureTexture(scene, tk(realm, 'cgate_closed'), TILE, TILE, (c) => drawCitadelGate(c, realm, false));
    ensureTexture(scene, tk(realm, 'cgate_open'), TILE, TILE, (c) => drawCitadelGate(c, realm, true));
  }
  for (const k of OBJECT_KINDS) ensureTexture(scene, `obj_${k}`, TILE, TILE, (c) => drawObject(c, k, q));
  ensureTexture(scene, 'obj_brazier_lit', TILE, TILE, (c) => drawObject(c, 'brazier_lit', q));
  ensureTexture(scene, 'obj_grate_open', TILE, TILE, (c) => drawObject(c, 'grate_open', q));
  ensureTexture(scene, 'obj_gate_open', TILE, TILE, (c) => drawObject(c, 'gate_open', q));

  ensureTexture(scene, 'fx_flame', 16, 22, (c) => {
    const g = c.createRadialGradient(8, 15, 1, 8, 13, 9);
    g.addColorStop(0, '#F6E2B0'); g.addColorStop(0.45, '#E8A35A'); g.addColorStop(1, rgb(212, 123, 114, 0));
    c.fillStyle = g;
    c.beginPath(); c.moveTo(8, 1); c.quadraticCurveTo(15, 12, 13, 17); c.quadraticCurveTo(8, 23, 3, 17); c.quadraticCurveTo(1, 12, 8, 1); c.fill();
  });
  ensureTexture(scene, 'fx_telegraph', TELEGRAPH_LEN, 44, drawTelegraph);
  // F5.2: mancha macia (variação de chão em escala de área) e fiapo de névoa
  ensureTexture(scene, 'fx_blot', 128, 128, (c) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 63); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.55, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  ensureTexture(scene, 'fx_wisp', 256, 96, (c) => { const g = c.createRadialGradient(128, 126, 6, 128, 126, 120); g.addColorStop(0, 'rgba(235,240,240,0.55)'); g.addColorStop(1, 'rgba(235,240,240,0)'); c.save(); c.scale(1, 0.38); c.fillStyle = g; c.fillRect(0, 0, 256, 253); c.restore(); });
  ensureRigBase(scene);
}

/** Texturas base compartilhadas dos rigs (sombra, anéis, aura). Resolução 2x. */
export function ensureRigBase(scene: Phaser.Scene): void {
  if (typeof document === 'undefined') return;
  ensureTexture(scene, 'rig_shadow', 64, 40, (c) => {
    const g = c.createRadialGradient(32, 20, 2, 32, 20, 30);
    g.addColorStop(0, rgb(5, 6, 10, 0.55)); g.addColorStop(1, rgb(5, 6, 10, 0));
    c.fillStyle = g; c.save(); c.scale(1, 0.62); c.beginPath(); c.arc(32, 32, 30, 0, Math.PI * 2); c.fill(); c.restore();
  });
  const ring = (key: string, color: string, alpha: number, dashed: boolean) =>
    ensureTexture(scene, key, 72, 48, (c) => {
      c.strokeStyle = color; c.globalAlpha = alpha; c.lineWidth = 3;
      if (dashed) c.setLineDash([6, 6]);
      ellipse(c, 36, 24, 32, 20); c.stroke();
      if (!dashed) {
        c.globalAlpha = alpha * 0.6; c.lineWidth = 1.5;
        ellipse(c, 36, 24, 27, 16.5); c.stroke();
        c.globalAlpha = alpha; c.fillStyle = color;
        // marcador de frente/posse (losango)
        c.beginPath(); c.moveTo(36, 1); c.lineTo(40, 5); c.lineTo(36, 9); c.lineTo(32, 5); c.closePath(); c.fill();
      }
    });
  ring('rig_ring_player', PAL.ouro, 0.85, false);
  ring('rig_ring_npc', PAL.marfim, 0.35, true);
  ensureTexture(scene, 'fx_aura', 96, 96, (c) => {
    const g = c.createRadialGradient(48, 48, 14, 48, 48, 46);
    g.addColorStop(0, rgb(138, 159, 200, 0)); g.addColorStop(0.7, rgb(138, 159, 200, 0.35)); g.addColorStop(1, rgb(138, 159, 200, 0));
    c.fillStyle = g; c.fillRect(0, 0, 96, 96);
    c.strokeStyle = PAL.essencia; c.lineWidth = 2; c.setLineDash([10, 6]);
    c.beginPath(); c.arc(48, 48, 36, 0, Math.PI * 2); c.stroke();
  });
  ensureTexture(scene, 'rig_pipe', 52, 10, (c) => {
    capsule(c, 6, 46, 5, 3.4);
    c.fillStyle = PAL.abismo; c.fill();
    capsule(c, 6, 46, 5, 2.4);
    const g = c.createLinearGradient(0, 2, 0, 8);
    g.addColorStop(0, '#9AA0A6'); g.addColorStop(0.5, '#5C5F66'); g.addColorStop(1, '#34353B');
    c.fillStyle = g; c.fill();
    c.fillStyle = '#7A3B30'; c.fillRect(30, 3, 4, 4); c.fillRect(38, 4, 2, 3);
    c.fillStyle = '#2A2A30'; c.fillRect(4, 1, 8, 8); // empunhadura enrolada
    c.fillStyle = PAL.ouro; c.fillRect(6, 1, 1, 8); c.fillRect(9, 1, 1, 8);
  });
}
