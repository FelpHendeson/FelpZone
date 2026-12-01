import Phaser from 'phaser';
import type { MapDef } from '@eof/content';
import { pinToScreen } from './sceneFx';

/**
 * F5.2 — atmosfera procedural (só apresentação, seed fixa por área):
 *  - chão: manchas grandes e suaves por plano (ferrugem/cinza no Pesadelo, musgo/lodo na Bacia, encardido na clínica)
 *    e sombra de contato ao pé das paredes, para tirar a cara de grade e dar profundidade;
 *  - ar: cinza caindo (Pesadelo), fiapos de névoa (Bacia), poeira lenta (clínica), em espaço de tela com paralaxe.
 * Perfil low: menos partículas. Movimento reduzido: partículas paradas.
 */
const TILE = 32;
type Realm = 'desperto' | 'pesadelo' | 'sonhos';

const BLOTS: Record<Realm, number[]> = {
  pesadelo: [0x5a2a22, 0x1a1418, 0x3c3a30, 0x6b5a48],
  sonhos: [0x3e5a3a, 0x24302a, 0x55604a, 0x1c2a2e],
  desperto: [0x3a3226, 0x1a1e26, 0x4a4434],
};

function hash(x: number, y: number, s: number): number {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2246822519)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const SOLID = new Set(['#', 'o', '~']);

/** Camada de chão (manchas + oclusão das paredes), adicionada ao container do mapa logo acima dos tiles. */
export function buildGround(scene: Phaser.Scene, def: MapDef, realm: Realm, seed: number): Phaser.GameObjects.Container {
  const c = scene.add.container(0, 0);
  const w = def.tiles[0]!.length; const h = def.tiles.length;
  const colors = BLOTS[realm];
  const n = Math.round((w * h) / 10);
  for (let i = 0; i < n; i++) {
    const x = hash(i, 1, seed) * w * TILE; const y = hash(i, 2, seed) * h * TILE;
    const tx = Math.floor(x / TILE); const ty = Math.floor(y / TILE);
    if (SOLID.has(def.tiles[ty]?.[tx] ?? '#')) continue;
    const size = 70 + hash(i, 3, seed) * 150;
    const img = scene.add.image(x, y, 'fx_blot').setTint(colors[Math.floor(hash(i, 4, seed) * colors.length)]!)
      .setAlpha(0.14 + hash(i, 5, seed) * 0.16).setDisplaySize(size, size * (0.6 + hash(i, 6, seed) * 0.5)).setRotation(hash(i, 7, seed) * Math.PI);
    c.add(img);
  }
  // sombra de contato: piso logo abaixo/ao lado de parede escurece (a parede "tem altura")
  const g = scene.add.graphics();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const ch = def.tiles[y]![x]!;
    if (SOLID.has(ch)) continue;
    if (def.tiles[y - 1]?.[x] === '#') for (let k = 0; k < 4; k++) g.fillStyle(0x05060a, 0.22 - k * 0.05).fillRect(x * TILE, y * TILE + k * 3, TILE, 3);
    if (def.tiles[y]?.[x - 1] === '#') g.fillStyle(0x05060a, 0.14).fillRect(x * TILE, y * TILE, 4, TILE);
    if (def.tiles[y]?.[x + 1] === '#') g.fillStyle(0x05060a, 0.1).fillRect(x * TILE + TILE - 3, y * TILE, 3, TILE);
  }
  // F5.2: borda do abrigo elevado — aresta clara em cima, sombra de queda ao sul e a leste
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (def.tiles[y]![x] !== 'H') continue;
    const H = (dx: number, dy: number) => def.tiles[y + dy]?.[x + dx] === 'H';
    if (!H(0, -1)) g.fillStyle(0xffffff, 0.16).fillRect(x * TILE, y * TILE, TILE, 2);
    if (!H(-1, 0)) g.fillStyle(0xffffff, 0.1).fillRect(x * TILE, y * TILE, 2, TILE);
    if (!H(0, 1)) { g.fillStyle(0x05060a, 0.45).fillRect(x * TILE, y * TILE + TILE - 6, TILE, 6); g.fillStyle(0x05060a, 0.3).fillRect(x * TILE, y * TILE + TILE, TILE, 8); }
    if (!H(1, 0)) { g.fillStyle(0x05060a, 0.35).fillRect(x * TILE + TILE - 4, y * TILE, 4, TILE); g.fillStyle(0x05060a, 0.22).fillRect(x * TILE + TILE, y * TILE + 4, 6, TILE); }
  }
  // F5.2: face frontal das paredes que dão para o piso ao sul (vista 3/4): a parede ganha altura aparente
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (def.tiles[y]![x] !== '#' || SOLID.has(def.tiles[y + 1]?.[x] ?? '#')) continue;
    const fy = y * TILE + TILE - 13;
    g.fillStyle(0x07080c, 0.5).fillRect(x * TILE, fy, TILE, 13);
    g.fillStyle(0x000000, 0.22).fillRect(x * TILE, fy + 8, TILE, 5);
    g.fillStyle(0xffffff, 0.1).fillRect(x * TILE, fy, TILE, 1);
    for (let k = 0; k < 4; k++) g.fillStyle(0x000000, 0.28).fillRect(x * TILE + ((k * 8 + (y % 2) * 4) % TILE), fy + 1, 1, 6);
    g.fillStyle(0x000000, 0.2).fillRect(x * TILE, fy + 6, TILE, 1);
  }
  c.add(g);
  return c;
}

interface Mote { x: number; y: number; z: number; s: number; ph: number }

export class Ambient {
  private g: Phaser.GameObjects.Graphics;
  private wisps: Phaser.GameObjects.Image[] = [];
  private motes: Mote[] = [];
  private realm: Realm | '' = '';

  constructor(private scene: Phaser.Scene, private quality: 'low' | 'high') {
    this.g = scene.add.graphics().setScrollFactor(0).setDepth(90010);
  }

  private setup(realm: Realm, seed: number): void {
    this.realm = realm;
    for (const w of this.wisps) w.destroy();
    this.wisps = [];
    const n = this.quality === 'high' ? 46 : 18;
    this.motes = Array.from({ length: n }, (_, i) => ({ x: hash(i, 9, seed), y: hash(i, 10, seed), z: 0.4 + hash(i, 11, seed) * 0.9, s: hash(i, 12, seed), ph: hash(i, 13, seed) * 6.28 }));
    if (realm === 'sonhos') {
      const k = this.quality === 'high' ? 7 : 3;
      for (let i = 0; i < k; i++) {
        const img = this.scene.add.image(0, 0, 'fx_wisp').setScrollFactor(0).setDepth(90005).setAlpha(0.28 + hash(i, 14, seed) * 0.2).setTint(0xc9d2d2);
        this.wisps.push(img);
      }
    }
  }

  update(realm: Realm, seed: number, timeMs: number, reduced: boolean): void {
    if (realm !== this.realm) this.setup(realm, seed);
    const cam = this.scene.cameras.main;
    const W = this.scene.scale.width; const H = this.scene.scale.height;
    const t = reduced ? 0 : timeMs / 1000;
    const g = this.g;
    pinToScreen(g, cam);
    g.clear();
    // paralaxe leve: as partículas acompanham a rolagem da câmera mais devagar que o chão
    const px = cam.scrollX * 0.35; const py = cam.scrollY * 0.35;
    for (const m of this.motes) {
      let x: number; let y: number; let color: number; let a: number; let r: number;
      if (realm === 'pesadelo') {
        // cinza caindo, com brasas raras
        x = (m.x * W + Math.sin(t * 0.6 + m.ph) * 14 - px * m.z) % W;
        y = (m.y * H + t * 14 * m.z - py * m.z) % H;
        const ember = m.s > 0.88;
        color = ember ? 0xd88a52 : 0xa8a2a0; a = ember ? 0.7 : 0.28 * m.z; r = ember ? 1.4 : 1 + m.z * 0.6;
      } else if (realm === 'sonhos') {
        // gotículas de névoa à deriva
        x = (m.x * W + t * 8 * m.z - px * m.z) % W;
        y = (m.y * H + Math.sin(t * 0.4 + m.ph) * 10 - py * m.z) % H;
        color = 0xdde6e6; a = 0.18 * m.z; r = 1.2 + m.z;
      } else {
        // poeira em suspensão na luz da clínica
        x = (m.x * W + Math.sin(t * 0.3 + m.ph) * 20 - px * m.z) % W;
        y = (m.y * H + Math.cos(t * 0.25 + m.ph) * 12 - py * m.z) % H;
        color = 0xe8d9b0; a = 0.16 * m.z; r = 0.8 + m.z * 0.5;
      }
      g.fillStyle(color, a).fillCircle(x < 0 ? x + W : x, y < 0 ? y + H : y, r);
    }
    this.wisps.forEach((w, i) => {
      const sx = ((hash(i, 15, seed) * W + t * (10 + i * 3) - cam.scrollX * 0.5) % (W + 400)) - 200;
      const sy = hash(i, 16, seed) * H + Math.sin(t * 0.2 + i) * 18;
      w.setPosition(sx < -200 ? sx + W + 400 : sx, sy).setDisplaySize(W * 0.7, H * 0.32);
    });
  }

  destroy(): void { this.g.destroy(); for (const w of this.wisps) w.destroy(); }
}
