import type Phaser from 'phaser';

/** Texturas de rig são desenhadas a 2x e exibidas em escala 0.5 (nitidez com zoom). */
export const RES = 2;
export const INV = 1 / RES;

export const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const easeOut = (t: number): number => 1 - (1 - t) * (1 - t);
export const easeInOut = (t: number): number => (t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2);

export function lerpAngle(a: number, b: number, t: number): number {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}

/** Imagem com escala base 1/RES; setScale deve passar por sc(). */
export function part(scene: Phaser.Scene, key: string, ox: number, oy: number): Phaser.GameObjects.Image {
  const im = scene.add.image(0, 0, key);
  im.setOrigin(ox, oy);
  im.setScale(INV);
  return im;
}

export function sc(im: Phaser.GameObjects.Image, sx: number, sy = sx): void {
  im.setScale(sx * INV, sy * INV);
}

export function numToHex(n: number): string {
  return '#' + (n & 0xffffff).toString(16).padStart(6, '0');
}

/** Controle de flash de dano + tint de morte para um conjunto de imagens. */
export class TintCtl {
  private prevHp = -1;
  private flashMs = 0;
  private state = '';
  constructor(private readonly images: Phaser.GameObjects.Image[]) {}

  update(hpRatio: number, dead: boolean, dtMs: number, reducedMotion: boolean, deadTint: number): void {
    if (this.prevHp >= 0 && hpRatio < this.prevHp - 1e-4) this.flashMs = 140;
    this.prevHp = hpRatio;
    this.flashMs = Math.max(0, this.flashMs - dtMs);
    let next: string;
    if (this.flashMs > 0) next = reducedMotion ? 'soft' : 'flash';
    else next = dead ? 'dead' : 'none';
    if (next === this.state) return;
    this.state = next;
    for (const im of this.images) {
      if (next === 'flash') im.setTintFill(0xffffff);
      else if (next === 'soft') im.setTint(0xd47b72);
      else if (next === 'dead') im.setTint(deadTint);
      else im.clearTint();
    }
  }
}
