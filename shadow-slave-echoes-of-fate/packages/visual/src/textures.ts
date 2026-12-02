import type Phaser from 'phaser';
import { capsule, ellipse, ensureTexture, type Ctx } from './canvas';
import { PAL, hash2, rgb, shade } from './palette';
import { BANK_E, BANK_N, BANK_S, BANK_W, drawPxTile, drawPxWater, type PxTileName } from './pixel/tiles';
import { drawPxObject } from './pixel/objects';

/** Tiles que, ao sul de uma parede, escondem a face frontal (parede contínua, pilar, água funda). */
const SOLID_BELOW = new Set(['#', '~']);

export type Quality = 'low' | 'high';
export type Realm = 'desperto' | 'pesadelo' | 'sonhos';

export const TILE = 32;
export const REALMS: readonly Realm[] = ['desperto', 'pesadelo', 'sonhos'];

// ------------------------------------------------------------------ keys

const pickVariant = (x: number, y: number): number => {
  const r = hash2(x, y, 911) % 10;
  return r < 5 ? 0 : r < 7 ? 1 : r < 9 ? 2 : 3;
};

const tk = (realm: Realm, name: string, v = 0): string => `tile_${realm}_${name}_${v}`;
/** Tiles que contam como água para as margens (ponte de tábuas e vão também estão sobre a água). */
const WATERY = new Set(['~', '=', 'X']);
/** Chave do tile de água (F5.7): plano, máscara de margens, variação e quadro. */
export const waterKey = (realm: Realm, mask: number, v: number, frame: number): string => `tile_${realm}_water${mask}_${v}_${frame}`;

/** below (F5.3): tile ao sul — parede com chão abaixo mostra a face frontal (vista 3/4). */
export function tileKey(ch: string, realm: Realm, x: number, y: number, state?: { open?: boolean; collapsed?: boolean; below?: string; above?: string; left?: string; right?: string; frame?: number }): string {
  const v = pickVariant(x, y);
  switch (ch) {
    case '#': return tk(realm, state?.below !== undefined && !SOLID_BELOW.has(state.below) ? 'wallface' : 'wall', hash2(x, y, 77) & 3);
    case ',': return tk(realm, 'wet', v);
    // F5.7: água com margens (máscara dos 4 vizinhos) e dois quadros de ondulação (frame)
    case '~': {
      const land = (c?: string) => c !== undefined && !WATERY.has(c);
      const mask = (land(state?.above) ? BANK_N : 0) | (land(state?.right) ? BANK_E : 0) | (land(state?.below) ? BANK_S : 0) | (land(state?.left) ? BANK_W : 0);
      return waterKey(realm, mask, hash2(x, y, 5) & 3, state?.frame ?? 0);
    }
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
    for (const n of ['floor', 'wet', 'wall', 'wallface']) for (let v = 0; v < 4; v++) out.push(tk(r, n, v));
    for (let mask = 0; mask < 16; mask++) for (let v = 0; v < 4; v++) for (let fr = 0; fr < 2; fr++) out.push(waterKey(r, mask, v, fr));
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













// ------------------------------------------------------------------ objects

// ------------------------------------------------------------------ F5: Bacia dos Sinos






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

export function registerTextures(scene: Phaser.Scene, _quality: Quality): void {
  if (typeof document === 'undefined') return;
  // F5.3: tiles em pixel art 3/4 (pixel/tiles.ts), 16 × 16 px de arte em 32 × 32 unidades, filtro nítido
  const px = (realm: Realm, name: PxTileName, v = 0) => {
    const key = tk(realm, name, v);
    ensureTexture(scene, key, TILE, TILE, (c) => { c.imageSmoothingEnabled = false; drawPxTile(c, name, realm, v); });
    scene.textures.get(key).setFilter(1);
  };
  for (const realm of REALMS) {
    for (let v = 0; v < 4; v++) for (const n of ['floor', 'wet', 'wall', 'wallface', 'reeds'] as const) px(realm, n, v);
    for (let v = 0; v < 2; v++) px(realm, 'planks', v);
    // F5.7: água — 16 máscaras de margem × 4 variações × 2 quadros
    for (let mask = 0; mask < 16; mask++) for (let v = 0; v < 4; v++) for (let fr = 0; fr < 2; fr++) {
      const key = waterKey(realm, mask, v, fr);
      ensureTexture(scene, key, TILE, TILE, (c) => { c.imageSmoothingEnabled = false; drawPxWater(c, realm, v, mask, fr); });
      scene.textures.get(key).setFilter(1);
    }
    for (const n of ['bed', 'crate', 'table', 'pillar', 'grate_closed', 'grate_open', 'gate_closed', 'gate_open', 'rubble', 'shelter', 'gap', 'gap_plank', 'cgate_closed', 'cgate_open'] as const) px(realm, n);
  }
  // F5.5: objetos em pixel art 3/4 (pixel/objects.ts), em pé e com o mesmo filtro nítido dos tiles
  for (const k of [...OBJECT_KINDS, 'brazier_lit', 'grate_open', 'gate_open']) {
    ensureTexture(scene, `obj_${k}`, TILE, TILE, (c) => { c.imageSmoothingEnabled = false; drawPxObject(c, k); });
    scene.textures.get(`obj_${k}`).setFilter(1);
  }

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
