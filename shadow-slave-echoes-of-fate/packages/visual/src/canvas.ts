import type Phaser from 'phaser';
import { hexToRgb, rnd } from './palette';

export type Ctx = CanvasRenderingContext2D;

export function makeCanvas(w: number, h: number): { canvas: HTMLCanvasElement; ctx: Ctx } {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(w));
  canvas.height = Math.max(1, Math.round(h));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('visual: Canvas 2D indisponível');
  return { canvas, ctx };
}

/** Cria a textura uma única vez (idempotente). */
export function ensureTexture(scene: Phaser.Scene, key: string, w: number, h: number, draw: (ctx: Ctx, w: number, h: number) => void): string {
  if (scene.textures.exists(key)) return key;
  const { canvas, ctx } = makeCanvas(w, h);
  draw(ctx, w, h);
  // create() + frame base evita o getImageData completo que addCanvas (CanvasTexture) faz
  const tex = scene.textures.create(key, canvas, canvas.width, canvas.height);
  tex?.add('__BASE', 0, 0, 0, canvas.width, canvas.height);
  return key;
}

/**
 * Preenche um retângulo com cor base + ruído determinístico (fino + grão grosso)
 * e escurecimento nas bordas. amp=0 -> liso.
 */
export function noiseRect(ctx: Ctx, x0: number, y0: number, w: number, h: number, base: string, amp: number, seed: number, edge = 0, edgeK = 0.35): void {
  const img = ctx.createImageData(w, h); // sem readback da GPU: todos os pixels são escritos
  const d = img.data;
  const [br, bg, bb] = hexToRgb(base);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let n = 0;
      if (amp > 0) {
        const fine = rnd(x, y, seed) - 0.5;
        const coarse = rnd(x >> 2, y >> 2, seed + 17) - 0.5;
        n = (fine * 0.55 + coarse * 0.45) * amp;
      }
      let k = 1;
      if (edge > 0) {
        const e = Math.min(x, y, w - 1 - x, h - 1 - y);
        if (e < edge) k = 1 - edgeK * (1 - e / edge);
      }
      const i = (y * w + x) * 4;
      d[i] = (br + n) * k;
      d[i + 1] = (bg + n) * k;
      d[i + 2] = (bb + n) * k;
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, x0, y0);
}

export function ellipse(ctx: Ctx, cx: number, cy: number, rx: number, ry: number, rot = 0): void {
  ctx.beginPath();
  ctx.ellipse(cx, cy, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
}

export function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

/** Capsula horizontal de (x0,cy) a (x1,cy). */
export function capsule(ctx: Ctx, x0: number, x1: number, cy: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x0, cy - r);
  ctx.lineTo(x1, cy - r);
  ctx.arc(x1, cy, r, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(x0, cy + r);
  ctx.arc(x0, cy, r, Math.PI / 2, (Math.PI * 3) / 2);
  ctx.closePath();
}

/** Hachuras de gravura dentro do path atual (deve chamar após definir o path). */
export function hatch(ctx: Ctx, x: number, y: number, w: number, h: number, step: number, color: string, alpha: number, angle = 1): void {
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = -h; i < w + h; i += step) {
    ctx.moveTo(x + i, y);
    ctx.lineTo(x + i - h * angle, y + h);
  }
  ctx.stroke();
  ctx.restore();
}
