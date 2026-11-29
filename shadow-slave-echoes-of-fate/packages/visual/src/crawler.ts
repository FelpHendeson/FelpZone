import type Phaser from 'phaser';
import type { ViewEntity } from '@eof/engine';
import { ellipse, ensureTexture, hatch, type Ctx } from './canvas';
import { PAL, rgb, rnd, shade } from './palette';
import { TELEGRAPH_LEN, ensureRigBase, registerTextures, type Quality } from './textures';
import { INV, RES, TintCtl, clamp01, easeOut, lerp, lerpAngle, part, sc } from './rigutil';

/** Alcance visual máximo do telegraph (u), medido a partir da cabeça. */
const TELEGRAPH_MAX = 70;

const SHELL = '#5B5560';
const CRUST = '#CFC8BC';
const UNDER = '#2C2731';

function withRes(draw: (c: Ctx) => void): (c: Ctx) => void {
  return (c) => { c.scale(RES, RES); draw(c); };
}

/** Segmento com placas de sal (vista de cima). rx = meio-comprimento, ry = meia-largura. */
function segmentKey(scene: Phaser.Scene, name: string, rx: number, ry: number, seed: number, q: Quality): string {
  const W = rx * 2 + 4, H = ry * 2 + 4;
  return ensureTexture(scene, `cr_seg_${name}_${q}`, W * RES, H * RES, withRes((c) => {
    const cx = W / 2, cy = H / 2;
    ellipse(c, cx, cy, rx + 1, ry + 1); c.fillStyle = PAL.abismo; c.fill();
    ellipse(c, cx, cy, rx, ry); c.fillStyle = SHELL; c.fill();
    // placas: crosta de sal em arcos
    c.save();
    ellipse(c, cx, cy, rx, ry); c.clip();
    for (let k = 0; k < 3; k++) {
      const px = cx - rx + (k + 0.5) * ((rx * 2) / 3);
      c.fillStyle = shade(CRUST, 0.85 + rnd(k, 0, seed) * 0.2);
      ellipse(c, px, cy, rx / 3.2, ry * 0.82); c.fill();
      c.strokeStyle = UNDER; c.lineWidth = 0.9; c.stroke();
    }
    // sulco dorsal
    c.strokeStyle = rgb(60, 40, 60, 0.7); c.lineWidth = 0.8;
    c.beginPath(); c.moveTo(cx - rx, cy); c.lineTo(cx + rx, cy); c.stroke();
    if (q === 'high') {
      for (let k = 0; k < 18; k++) {
        c.fillStyle = rnd(k, 3, seed) > 0.5 ? PAL.marfim : '#7A3B30';
        c.globalAlpha = 0.55;
        c.fillRect(cx - rx + rnd(k, 1, seed) * rx * 2, cy - ry + rnd(k, 2, seed) * ry * 2, 0.9, 0.9);
      }
      c.globalAlpha = 1;
      ellipse(c, cx, cy, rx, ry);
      hatch(c, cx - rx, cy, rx * 2, ry, 1.8, PAL.abismo, 0.25);
    }
    c.restore();
  }));
}

function headKey(scene: Phaser.Scene): string {
  const W = 14, H = 14;
  return ensureTexture(scene, 'cr_head', W * RES, H * RES, withRes((c) => {
    const cx = 6, cy = H / 2;
    c.fillStyle = PAL.abismo;
    c.beginPath(); c.moveTo(cx - 5.5, cy - 6); c.quadraticCurveTo(cx + 9, cy - 6, cx + 8, cy); c.quadraticCurveTo(cx + 9, cy + 6, cx - 5.5, cy + 6); c.closePath(); c.fill();
    c.fillStyle = shade(SHELL, 0.85);
    c.beginPath(); c.moveTo(cx - 4.5, cy - 5); c.quadraticCurveTo(cx + 7.5, cy - 5, cx + 7, cy); c.quadraticCurveTo(cx + 7.5, cy + 5, cx - 4.5, cy + 5); c.closePath(); c.fill();
    c.fillStyle = CRUST; ellipse(c, cx - 1, cy, 3, 4); c.fill();
    // olhos (pontos claros, sem cor-sinal)
    c.fillStyle = PAL.marfim;
    c.fillRect(cx + 3.5, cy - 3, 1.4, 1.4); c.fillRect(cx + 3.5, cy + 1.6, 1.4, 1.4);
    c.fillRect(cx + 5, cy - 1.6, 1, 1); c.fillRect(cx + 5, cy + 0.6, 1, 1);
  }));
}

/** Mandíbula esquerda (espelhada em y para a direita). Origem na articulação. */
function mandibleKey(scene: Phaser.Scene): string {
  return ensureTexture(scene, 'cr_mandible', 14 * RES, 8 * RES, withRes((c) => {
    c.fillStyle = PAL.abismo;
    c.beginPath(); c.moveTo(1, 5); c.quadraticCurveTo(8, 0, 13.5, 4.5); c.quadraticCurveTo(8, 3, 2, 7.5); c.closePath(); c.fill();
    c.fillStyle = CRUST;
    c.beginPath(); c.moveTo(1.8, 5.2); c.quadraticCurveTo(8, 1.4, 12.5, 4.4); c.quadraticCurveTo(8, 3.6, 2.2, 6.6); c.closePath(); c.fill();
  }));
}

/** Pata articulada (fêmur + tíbia com joelho dobrado para frente), apontando +x. */
function legKey(scene: Phaser.Scene): string {
  return ensureTexture(scene, 'cr_leg', 20 * RES, 10 * RES, withRes((c) => {
    const pts: [number, number][] = [[1, 5], [9, 2], [19, 6.5]];
    c.lineCap = 'round'; c.lineJoin = 'round';
    const stroke = (col: string, w: number) => {
      c.strokeStyle = col; c.lineWidth = w;
      c.beginPath();
      pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.stroke();
    };
    stroke(PAL.abismo, 3.6);
    stroke(shade(SHELL, 1.1), 2);
    c.fillStyle = CRUST; ellipse(c, 9, 2.2, 1.4, 1.2); c.fill();
  }));
}

/**
 * Rastejante de Sal: corpo baixo de 4 segmentos, 6 patas com marcha em tripé,
 * mandíbulas e telegraph de investida (cone + linha tracejada + chevrons em #D47B72).
 */
export class CrawlerRig {
  readonly container: Phaser.GameObjects.Container;
  private readonly body: Phaser.GameObjects.Container;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly telegraph: Phaser.GameObjects.Image;
  private readonly segs: Phaser.GameObjects.Image[];
  private readonly segX: number[];
  private readonly head: Phaser.GameObjects.Image;
  private readonly mandL: Phaser.GameObjects.Image;
  private readonly mandR: Phaser.GameObjects.Image;
  private readonly legs: { im: Phaser.GameObjects.Image; side: 1 | -1; base: number; x: number; ph: number }[];
  private readonly tint: TintCtl;
  private readonly quality: Quality;
  private angle = 0;
  private phase = 0;
  private initialized = false;

  constructor(scene: Phaser.Scene, opts: { quality: Quality }) {
    this.quality = opts.quality;
    registerTextures(scene, opts.quality);
    ensureRigBase(scene);
    const q = opts.quality;
    this.container = scene.add.container(0, 0);
    this.shadow = part(scene, 'rig_shadow', 0.5, 0.5);
    this.shadow.setPosition(3, 4);
    sc(this.shadow, 0.85, 0.8);
    this.body = scene.add.container(0, 0);

    // telegraph (dentro do corpo rotacionado, começa na cabeça)
    this.telegraph = part(scene, 'fx_telegraph', 0, 0.5);
    this.telegraph.setVisible(false);

    // patas: 3 por lado. Tripé: L1,R2,L3 em fase; R1,L2,R3 em antifase.
    this.legs = [];
    const legK = legKey(scene);
    const xs = [7, 0, -7];
    xs.forEach((x, i) => {
      for (const side of [-1, 1] as const) {
        const im = part(scene, legK, 1 / 20, 0.5);
        const tripod = (i % 2 === 0) === (side === -1) ? 0 : Math.PI;
        // ângulo base: patas dianteiras para frente, traseiras para trás
        const base = side * (Math.PI / 2 - (i - 1) * -0.55);
        im.setFlipY(side === 1);
        this.legs.push({ im, side, base, x, ph: tripod });
      }
    });

    // segmentos: abdome traseiro -> tórax (≈40u total com cabeça)
    const segDefs: [string, number, number, number][] = [
      ['tail', 5, 5, -15],
      ['abd', 7, 8, -8],
      ['mid', 6.5, 9, 0],
      ['tho', 5.5, 8, 7],
    ];
    this.segs = segDefs.map(([n, rx, ry], k) => part(scene, segmentKey(scene, n, rx, ry, 40 + k, q), 0.5, 0.5));
    this.segX = segDefs.map((d) => d[3]);
    this.head = part(scene, headKey(scene), 6 / 14, 0.5);
    const mk = mandibleKey(scene);
    this.mandL = part(scene, mk, 1 / 14, 5 / 8);
    this.mandR = part(scene, mk, 1 / 14, 5 / 8);
    this.mandR.setFlipY(true);
    this.mandR.setOrigin(1 / 14, 3 / 8);

    this.body.add([this.telegraph, ...this.legs.map((l) => l.im), ...this.segs, this.mandL, this.mandR, this.head]);
    this.container.add([this.shadow, this.body]);
    this.tint = new TintCtl([...this.legs.map((l) => l.im), ...this.segs, this.head, this.mandL, this.mandR]);
  }

  update(v: ViewEntity, dtMs: number, timeMs: number, reducedMotion: boolean): void {
    const dt = Math.max(0, Math.min(100, dtMs));
    this.container.setPosition(v.x, v.y);
    this.container.setDepth(v.y);
    if (v.fx !== 0 || v.fy !== 0) {
      const target = Math.atan2(v.fy, v.fx);
      // durante windup a mira é sinal: gira rápido para não mentir sobre a direção
      const rate = v.action === 'windup' || v.action === 'active' ? 0.05 : 0.012;
      if (!this.initialized) this.angle = target;
      else if (v.action !== 'dead') this.angle = lerpAngle(this.angle, target, 1 - Math.exp(-dt * rate));
    }
    this.initialized = true;
    this.body.setRotation(this.angle);

    const p = clamp01(v.actionProgress);
    const highQ = this.quality === 'high';
    let stretch = 1, squash = 1, mandOpen = 0.15, legAmp = 0, legSpread = 0, legCurl = 1, offX = 0, offY = 0;
    let gaitSpeed = 0;
    let wave = 0;

    switch (v.action) {
      case 'move': gaitSpeed = 0.018; legAmp = 0.32; wave = 0.6; break;
      case 'sprint': gaitSpeed = 0.028; legAmp = 0.4; wave = 0.9; break;
      case 'idle': legAmp = 0.04; gaitSpeed = 0.002; break;
      case 'windup': {
        const e = easeOut(p);
        mandOpen = lerp(0.15, 0.95, e);
        squash = 1 - 0.1 * e; stretch = 1 - 0.08 * e; // agacha antes da investida
        legSpread = 0.25 * e;
        offX = -2 * e;
        if (!reducedMotion) offY = Math.sin(timeMs * 0.06) * 0.6 * e; // vibração
        break;
      }
      case 'active':
        stretch = 1.22; squash = 0.9; mandOpen = lerp(0.95, -0.05, easeOut(p)); legSpread = -0.45; offX = 3;
        break;
      case 'recovery':
        stretch = lerp(1.05, 1, p); squash = 0.95; mandOpen = 0.35; legSpread = 0.45 * (1 - p); legCurl = 0.9;
        offX = lerp(1, 0, p);
        break;
      case 'stagger':
        if (!reducedMotion) { offX = Math.sin(timeMs * 0.08) * 2.2 * (1 - p); offY = Math.cos(timeMs * 0.11) * 1.6 * (1 - p); }
        else offX = -2 * (1 - p);
        mandOpen = 0.6; legSpread = 0.3;
        break;
      case 'dead':
        legCurl = 0.45; legSpread = 0.6; mandOpen = 0.7; squash = 0.92;
        break;
      default:
        legAmp = 0.06; gaitSpeed = 0.003;
        break;
    }

    this.phase += dt * gaitSpeed;
    const ca = Math.cos(this.angle), sa = Math.sin(this.angle);
    this.body.setPosition(ca * offX - sa * offY, sa * offX + ca * offY);

    // segmentos com ondulação lateral leve
    this.segs.forEach((s, k) => {
      const x = (this.segX[k] ?? 0) * stretch;
      const y = wave * Math.sin(this.phase * 1.0 - k * 0.9);
      s.setPosition(x, y);
      sc(s, 1, squash);
    });
    const headX = 14 * stretch;
    this.head.setPosition(headX, 0);
    sc(this.head, 1, squash);
    const mo = Math.max(-0.1, mandOpen);
    this.mandL.setPosition(headX + 5, -2.4 * squash).setRotation(-0.15 - mo * 0.85);
    this.mandR.setPosition(headX + 5, 2.4 * squash).setRotation(0.15 + mo * 0.85);

    for (const l of this.legs) {
      const swing = Math.sin(this.phase + l.ph) * legAmp;
      // legSpread > 0: patas abertas/apoiadas à frente; < 0: varridas para trás (investida)
      const rot = l.base - l.side * legSpread * 0.4 + swing;
      l.im.setPosition(l.x * stretch, l.side * 4 * squash).setRotation(rot);
      // erguer a pata na fase de avanço = encurtar (vista de cima)
      const lift = legAmp > 0.1 ? 0.88 + 0.12 * Math.cos(this.phase + l.ph) : 1;
      sc(l.im, legCurl * lift, 1);
    }

    // telegraph: obrigatório em low e high
    const tele = v.action === 'windup';
    this.telegraph.setVisible(tele);
    if (tele) {
      const len = 10 + (TELEGRAPH_MAX - 10) * easeOut(p);
      this.telegraph.setPosition(headX + 4, 0);
      this.telegraph.setScale(len / TELEGRAPH_LEN, 0.5 + 0.5 * p);
      const a = highQ && !reducedMotion ? 0.75 + 0.25 * Math.sin(timeMs * 0.025) : 0.95;
      this.telegraph.setAlpha(a);
    }

    this.shadow.setScale(INV * 0.85 * stretch, INV * 0.8);
    this.body.setAlpha(v.action === 'dead' ? 0.85 : 1);
    this.tint.update(v.hpRatio, v.action === 'dead', dt, reducedMotion, 0x8a8890);
  }

  destroy(): void {
    this.container.destroy();
  }
}
