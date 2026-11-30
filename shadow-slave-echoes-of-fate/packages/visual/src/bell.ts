import type Phaser from 'phaser';
import type { ViewEntity } from '@eof/engine';
import { ellipse, ensureTexture, type Ctx } from './canvas';
import { PAL, rgb, shade } from './palette';
import { ensureRigBase, type Quality } from './textures';
import { INV, RES, TintCtl, clamp01, easeOut, lerp, lerpAngle, part, sc } from './rigutil';

/**
 * F5 — Sineiro da Névoa [O]: tronco estreito, cabeça em forma de sino (vista de cima, cúpula com anéis e uma rachadura),
 * dois braços longos de três articulações. Antecipação legível em low e high: braços abertos para trás, cabeça brilhando
 * e vibrando, e o ARCO real do golpe (120°, alcance do perfil) desenhado no chão em #D47B72. Golpe = varredura.
 */
const BRONZE = '#7C7466';
const HIDE = '#3E4440';
const PALE = '#C9C2B2';
/** alcance visual do arco = alcance do perfil (56u) + raio do alvo médio */
const SWEEP_R = 68;

function withRes(draw: (c: Ctx) => void): (c: Ctx) => void {
  return (c) => { c.scale(RES, RES); draw(c); };
}

function bodyKey(scene: Phaser.Scene): string {
  return ensureTexture(scene, 'bl_body', 30 * RES, 22 * RES, withRes((c) => {
    ellipse(c, 15, 11, 13, 9); c.fillStyle = PAL.abismo; c.fill();
    ellipse(c, 15, 11, 12, 8); c.fillStyle = HIDE; c.fill();
    c.strokeStyle = rgb(20, 24, 22, 0.8); c.lineWidth = 0.8;
    for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(6, 11 + k * 2.6); c.quadraticCurveTo(15, 11 + k * 3.4, 24, 11 + k * 2.6); c.stroke(); }
  }));
}

function headKey(scene: Phaser.Scene): string {
  return ensureTexture(scene, 'bl_head', 24 * RES, 24 * RES, withRes((c) => {
    ellipse(c, 12, 12, 11, 11); c.fillStyle = PAL.abismo; c.fill();
    const g = c.createRadialGradient(10, 9, 1, 12, 12, 11);
    g.addColorStop(0, shade(BRONZE, 1.35)); g.addColorStop(0.6, BRONZE); g.addColorStop(1, shade(BRONZE, 0.55));
    ellipse(c, 12, 12, 10, 10); c.fillStyle = g; c.fill();
    c.strokeStyle = rgb(30, 28, 26, 0.75); c.lineWidth = 0.9;
    for (const r of [7.5, 4.5]) { ellipse(c, 12, 12, r, r); c.stroke(); }
    // rachadura e badalo (ponto claro) — o "sino" que chama a matilha
    c.strokeStyle = PALE; c.lineWidth = 0.8;
    c.beginPath(); c.moveTo(12, 2.5); c.lineTo(13.5, 6); c.lineTo(11.5, 8.5); c.lineTo(13, 11); c.stroke();
    ellipse(c, 12, 12, 1.8, 1.8); c.fillStyle = PALE; c.fill();
  }));
}

function glowKey(scene: Phaser.Scene): string {
  return ensureTexture(scene, 'bl_glow', 48 * RES, 48 * RES, withRes((c) => {
    const g = c.createRadialGradient(24, 24, 2, 24, 24, 23);
    g.addColorStop(0, rgb(240, 214, 160, 0.9)); g.addColorStop(0.5, rgb(212, 123, 114, 0.45)); g.addColorStop(1, rgb(212, 123, 114, 0));
    c.fillStyle = g; c.fillRect(0, 0, 48, 48);
  }));
}

function armKey(scene: Phaser.Scene): string {
  return ensureTexture(scene, 'bl_arm', 34 * RES, 10 * RES, withRes((c) => {
    c.strokeStyle = PAL.abismo; c.lineWidth = 4.2; c.lineCap = 'round';
    c.beginPath(); c.moveTo(2, 5); c.lineTo(14, 4); c.lineTo(26, 5.5); c.stroke();
    c.strokeStyle = HIDE; c.lineWidth = 2.8;
    c.beginPath(); c.moveTo(2, 5); c.lineTo(14, 4); c.lineTo(26, 5.5); c.stroke();
    // garra em três dedos
    c.strokeStyle = PALE; c.lineWidth = 1.2;
    for (const dy of [-2.6, 0, 2.6]) { c.beginPath(); c.moveTo(25, 5.5); c.lineTo(32, 5.5 + dy * 1.2); c.stroke(); }
  }));
}

/** Setor do golpe no chão (120°), origem no centro do corpo. */
function sweepKey(scene: Phaser.Scene): string {
  const S = SWEEP_R * 2 + 4;
  return ensureTexture(scene, 'fx_sweep', S * RES, S * RES, withRes((c) => {
    const cx = S / 2; const cy = S / 2; const a = Math.PI / 3;
    const g = c.createRadialGradient(cx, cy, 10, cx, cy, SWEEP_R);
    g.addColorStop(0, rgb(212, 123, 114, 0.05)); g.addColorStop(0.75, rgb(212, 123, 114, 0.28)); g.addColorStop(1, rgb(212, 123, 114, 0.45));
    c.fillStyle = g;
    c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, SWEEP_R, -a, a); c.closePath(); c.fill();
    c.strokeStyle = PAL.perigo; c.lineWidth = 2; c.setLineDash([5, 4]);
    c.beginPath(); c.arc(cx, cy, SWEEP_R - 1, -a, a); c.stroke();
    c.setLineDash([]); c.lineWidth = 1.4;
    for (const s of [-a, a]) { c.beginPath(); c.moveTo(cx + Math.cos(s) * 14, cy + Math.sin(s) * 14); c.lineTo(cx + Math.cos(s) * SWEEP_R, cy + Math.sin(s) * SWEEP_R); c.stroke(); }
  }));
}

export class BellRig {
  readonly container: Phaser.GameObjects.Container;
  private readonly body: Phaser.GameObjects.Container;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly sweep: Phaser.GameObjects.Image;
  private readonly trunk: Phaser.GameObjects.Image;
  private readonly head: Phaser.GameObjects.Image;
  private readonly glow: Phaser.GameObjects.Image;
  private readonly armL: Phaser.GameObjects.Image;
  private readonly armR: Phaser.GameObjects.Image;
  private readonly tint: TintCtl;
  private readonly quality: Quality;
  private angle = 0;
  private phase = 0;
  private initialized = false;

  constructor(scene: Phaser.Scene, opts: { quality: Quality }) {
    this.quality = opts.quality;
    ensureRigBase(scene);
    this.container = scene.add.container(0, 0);
    this.shadow = part(scene, 'rig_shadow', 0.5, 0.5);
    this.shadow.setPosition(2, 4);
    this.body = scene.add.container(0, 0);
    this.sweep = part(scene, sweepKey(scene), 0.5, 0.5);
    this.sweep.setVisible(false);
    this.trunk = part(scene, bodyKey(scene), 0.5, 0.5);
    this.armL = part(scene, armKey(scene), 2 / 34, 0.5);
    this.armR = part(scene, armKey(scene), 2 / 34, 0.5);
    this.armR.setFlipY(true);
    this.head = part(scene, headKey(scene), 0.5, 0.5);
    this.glow = part(scene, glowKey(scene), 0.5, 0.5);
    this.glow.setVisible(false);
    this.body.add([this.sweep, this.armL, this.armR, this.trunk, this.glow, this.head]);
    this.container.add([this.shadow, this.body]);
    this.tint = new TintCtl([this.trunk, this.head, this.armL, this.armR]);
  }

  update(v: ViewEntity, dtMs: number, timeMs: number, reducedMotion: boolean): void {
    const dt = Math.max(0, Math.min(100, dtMs));
    this.container.setPosition(v.x, v.y);
    this.container.setDepth(v.y);
    if (v.fx !== 0 || v.fy !== 0) {
      const target = Math.atan2(v.fy, v.fx);
      const rate = v.action === 'windup' || v.action === 'active' ? 0.05 : 0.012;
      if (!this.initialized) this.angle = target;
      else if (v.action !== 'dead') this.angle = lerpAngle(this.angle, target, 1 - Math.exp(-dt * rate));
    }
    this.initialized = true;
    this.body.setRotation(this.angle);
    const p = clamp01(v.actionProgress);
    // braços: ângulo em relação à frente (0 = apontando para frente); 1.2 rad = aberto para o lado/trás
    let open = 0.55; let headX = 7; let bob = 0; let glow = 0;
    let gait = 0;
    switch (v.action) {
      case 'move': gait = 0.012; break;
      case 'sprint': gait = 0.018; break;
      case 'windup': { const e = easeOut(p); open = lerp(0.55, 1.75, e); headX = lerp(7, 4, e); glow = 0.35 + 0.65 * e; break; }
      case 'active': open = lerp(1.75, -0.15, easeOut(p)); headX = 9; glow = 1 - p; break;
      case 'recovery': open = lerp(-0.15, 0.55, p); headX = 8; break;
      case 'stagger': open = 0.9; headX = 6; break;
      case 'dead': open = 1.4; headX = 5; break;
      default: gait = 0.003; break;
    }
    this.phase += dt * gait;
    const sway = reducedMotion ? 0 : Math.sin(this.phase * 6) * (gait > 0.005 ? 0.28 : 0.06);
    if (!reducedMotion && (v.action === 'move' || v.action === 'sprint')) bob = Math.sin(this.phase * 12) * 0.8;
    const shake = v.action === 'windup' && !reducedMotion ? Math.sin(timeMs * 0.09) * 0.9 * p : v.action === 'stagger' && !reducedMotion ? Math.sin(timeMs * 0.1) * 2 * (1 - p) : 0;
    this.trunk.setPosition(-2, 0);
    this.head.setPosition(headX + shake, bob);
    this.glow.setPosition(headX + shake, bob);
    this.armL.setPosition(1, -5).setRotation(-(open + sway));
    this.armR.setPosition(1, 5).setRotation(open - sway);
    const reach = v.action === 'active' ? 1.15 : 1;
    sc(this.armL, reach, 1); sc(this.armR, reach, 1);
    // antecipação: brilho da cabeça + arco do golpe no chão (obrigatório em low e high)
    this.glow.setVisible(glow > 0);
    if (glow > 0) this.glow.setAlpha(this.quality === 'high' && !reducedMotion ? glow * (0.75 + 0.25 * Math.sin(timeMs * 0.03)) : glow);
    const tele = v.action === 'windup';
    this.sweep.setVisible(tele);
    if (tele) {
      this.sweep.setPosition(0, 0);
      sc(this.sweep, 0.6 + 0.4 * easeOut(p));
      this.sweep.setAlpha(0.55 + 0.45 * p);
    }
    this.shadow.setScale(INV * 0.8, INV * 0.72);
    this.body.setAlpha(v.action === 'dead' ? 0.8 : 1);
    this.tint.update(v.hpRatio, v.action === 'dead', dt, reducedMotion, 0x7a7c78);
  }

  destroy(): void {
    this.container.destroy();
  }
}
