import type Phaser from 'phaser';
import type { Appearance, ViewEntity } from '@eof/engine';
import { capsule, ellipse, ensureTexture, hatch, roundRect, type Ctx } from './canvas';
import { HAIR, PAL, SKIN, rgb, shade } from './palette';
import { ensureRigBase, type Quality } from './textures';
import { INV, RES, TintCtl, clamp01, easeInOut, easeOut, lerp, lerpAngle, numToHex, part, sc } from './rigutil';

const idx = (n: number, len: number): number => Math.max(0, Math.min(len - 1, Math.floor(Number.isFinite(n) ? n : 0)));

/** Medidas (unidades de mundo) por tipo de corpo: slim / medium / broad. */
export const BODY = [
  { w: 20, d: 11, head: 4.8, armR: 2.5, armL: 11, legR: 2.6, legL: 9 },
  { w: 24, d: 13, head: 5.1, armR: 3.0, armL: 11.5, legR: 2.9, legL: 9.5 },
  { w: 29, d: 15, head: 5.5, armR: 3.7, armL: 12, legR: 3.4, legL: 10 },
] as const;
export type BodySpec = (typeof BODY)[number];

/** Largura total do rig (com braços) — base dos pivôs normalizados. */
export const rigWidth = (b: BodySpec): number => b.w + 10;

const PANTS = '#2A2A31';

// ------------------------------------------------------------------ part textures (2x)

function withRes(draw: (c: Ctx) => void): (c: Ctx) => void {
  return (c) => { c.scale(RES, RES); draw(c); };
}

function torsoKey(scene: Phaser.Scene, bi: number, cloth: string, q: Quality): string {
  const b = BODY[bi] ?? BODY[1];
  const W = b.w + 4, H = b.d + 6;
  // textura: x = frente (profundidade H), y = largura W
  return ensureTexture(scene, `rig_torso_${bi}_${cloth}_${q}`, H * RES, W * RES, withRes((c) => {
    c.save();
    c.translate(H / 2, W / 2);
    // contorno
    c.fillStyle = PAL.abismo;
    roundRect(c, -b.d / 2 - 1, -b.w / 2 - 1, b.d + 2, b.w + 2, b.d / 2 + 1); c.fill();
    c.fillStyle = cloth;
    roundRect(c, -b.d / 2, -b.w / 2, b.d, b.w, b.d / 2); c.fill();
    // costas mais escuras (luz vem da frente/topo)
    c.fillStyle = rgb(0, 0, 0, 0.22);
    roundRect(c, -b.d / 2, -b.w / 2, b.d * 0.45, b.w, b.d / 2); c.fill();
    if (q === 'high') {
      roundRect(c, -b.d / 2, -b.w / 2, b.d, b.w, b.d / 2);
      hatch(c, -b.d / 2, -b.w / 2, b.d, b.w, 2.5, PAL.abismo, 0.18);
    }
    // gola / cinto de couro (Ouro)
    c.strokeStyle = PAL.ouro; c.lineWidth = 1.2;
    c.beginPath(); c.arc(1, 0, b.head * 0.95, -1.2, 1.2); c.stroke();
    c.fillStyle = shade(PAL.ouro, 0.6);
    c.fillRect(-1, -b.w / 2 + 2, 2, b.w - 4);
    c.restore();
  }));
}

function cloakKey(scene: Phaser.Scene, bi: number, color: string): string {
  const b = BODY[bi] ?? BODY[1];
  const L = 13, W = b.w + 6;
  return ensureTexture(scene, `rig_cloak_${bi}_${color}`, (L + 2) * RES, (W + 2) * RES, withRes((c) => {
    const cy = (W + 2) / 2;
    c.fillStyle = PAL.abismo;
    c.beginPath();
    c.moveTo(L + 1, cy - b.w / 2 + 1);
    c.quadraticCurveTo(L * 0.4, cy - W / 2 - 1, 0.5, cy - W / 2 + 2);
    c.lineTo(1.5, cy + W / 2 - 2);
    c.quadraticCurveTo(L * 0.4, cy + W / 2 + 1, L + 1, cy + b.w / 2 - 1);
    c.closePath(); c.fill();
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(L, cy - b.w / 2 + 2);
    c.quadraticCurveTo(L * 0.4, cy - W / 2, 1.5, cy - W / 2 + 3);
    c.lineTo(2.5, cy + W / 2 - 3);
    c.quadraticCurveTo(L * 0.4, cy + W / 2, L, cy + b.w / 2 - 2);
    c.closePath(); c.fill();
    // dobras
    c.strokeStyle = rgb(0, 0, 0, 0.35); c.lineWidth = 0.8;
    c.beginPath();
    for (let k = -2; k <= 2; k++) { c.moveTo(L - 1, cy + k * (b.w / 6)); c.lineTo(2.5, cy + k * (W / 5.2)); }
    c.stroke();
    // barra desgastada
    c.fillStyle = PAL.abismo;
    for (let y = cy - W / 2 + 4; y < cy + W / 2 - 3; y += 3) c.fillRect(1.5, y, 1.5, 1.2);
  }));
}

function armKey(scene: Phaser.Scene, bi: number, cloth: string, skin: string): string {
  const b = BODY[bi] ?? BODY[1];
  const r = b.armR, L = b.armL;
  return ensureTexture(scene, `rig_arm_${bi}_${cloth}_${skin}`, (L + r * 2 + 2) * RES, (r * 2 + 3) * RES, withRes((c) => {
    const cy = r + 1.5, x0 = r + 1, x1 = x0 + L - r;
    capsule(c, x0, x1, cy, r + 0.8); c.fillStyle = PAL.abismo; c.fill();
    capsule(c, x0, x1 - 1, cy, r); c.fillStyle = cloth; c.fill();
    c.fillStyle = rgb(255, 255, 255, 0.1); c.fillRect(x0, cy - r + 0.6, L * 0.6, 0.8);
    // punho e mão
    c.fillStyle = shade(cloth, 0.7); c.fillRect(x1 - 3, cy - r, 1.5, r * 2);
    c.fillStyle = skin; ellipse(c, x1, cy, r * 0.95, r * 0.95); c.fill();
    c.strokeStyle = PAL.abismo; c.lineWidth = 0.8; c.stroke();
  }));
}

function legKey(scene: Phaser.Scene, bi: number): string {
  const b = BODY[bi] ?? BODY[1];
  const r = b.legR, L = b.legL;
  return ensureTexture(scene, `rig_leg_${bi}`, (L + r * 2 + 2) * RES, (r * 2 + 3) * RES, withRes((c) => {
    const cy = r + 1.5, x0 = r + 1, x1 = x0 + L - r;
    capsule(c, x0, x1, cy, r + 0.7); c.fillStyle = PAL.abismo; c.fill();
    capsule(c, x0, x1, cy, r); c.fillStyle = PANTS; c.fill();
    // bota
    c.fillStyle = '#3B302A'; ellipse(c, x1, cy, r * 1.15, r * 0.95); c.fill();
    c.fillStyle = rgb(255, 255, 255, 0.12); c.fillRect(x1 - 1, cy - r * 0.6, 2, 0.8);
  }));
}

function headKey(scene: Phaser.Scene, bi: number, si: number): string {
  const b = BODY[bi] ?? BODY[1];
  const skin = SKIN[si] ?? SKIN[0];
  const r = b.head, S = r * 2 + 6;
  return ensureTexture(scene, `rig_head_${bi}_${si}`, S * RES, S * RES, withRes((c) => {
    const m = S / 2;
    ellipse(c, m, m, r + 0.9, r + 0.9); c.fillStyle = PAL.abismo; c.fill();
    // orelhas
    c.fillStyle = shade(skin, 0.85);
    ellipse(c, m - 0.5, m - r, 1.4, 1.8); c.fill();
    ellipse(c, m - 0.5, m + r, 1.4, 1.8); c.fill();
    ellipse(c, m, m, r, r); c.fillStyle = skin; c.fill();
    // nariz (frente = +x)
    c.fillStyle = shade(skin, 0.8); ellipse(c, m + r - 0.5, m, 1.4, 1.1); c.fill();
    c.fillStyle = rgb(255, 255, 255, 0.12); ellipse(c, m + 1.5, m - 1.5, r * 0.45, r * 0.35); c.fill();
  }));
}

/** Cabelo visto de cima: 0 curto, 1 longo (cortina sobre os ombros), 2 preso (rabo + nó). */
function hairKey(scene: Phaser.Scene, bi: number, style: number, ci: number): string {
  const b = BODY[bi] ?? BODY[1];
  const col = HAIR[ci] ?? HAIR[0];
  const r = b.head;
  const back = hairBack(r, style);
  const halfW = style === 1 ? r + 4.5 : r + 2.5;
  const W = back + r + 3, H = halfW * 2 + 2;
  const ox = back; // centro da cabeça
  return ensureTexture(scene, `rig_hair_${bi}_${style}_${ci}`, W * RES, H * RES, withRes((c) => {
    const cy = H / 2;
    const fill = (outline: boolean) => {
      c.fillStyle = outline ? PAL.abismo : col;
      const g = outline ? 0.9 : 0;
      if (style === 1) {
        // cortina longa caindo para trás
        c.beginPath();
        c.moveTo(ox + r * 0.35, cy - r - g);
        c.quadraticCurveTo(ox - r * 0.6, cy - r - 4 - g, ox - r - 7 - g, cy - r + 1);
        c.quadraticCurveTo(ox - r - 9 - g, cy, ox - r - 7 - g, cy + r - 1);
        c.quadraticCurveTo(ox - r * 0.6, cy + r + 4 + g, ox + r * 0.35, cy + r + g);
        c.quadraticCurveTo(ox + r + 0.6 + g, cy, ox + r * 0.35, cy - r - g);
        c.closePath(); c.fill();
      } else {
        c.beginPath();
        c.arc(ox, cy, r + 0.6 + g, 0.95, Math.PI * 2 - 0.95);
        c.closePath(); c.fill();
        // franja (frente)
        c.beginPath(); c.ellipse(ox + r * 0.3, cy, r * 0.42 + g, r * 0.7 + g, 0, 0, Math.PI * 2); c.fill();
        if (style === 2) {
          // rabo de cavalo e nó
          c.fillRect(ox - r - 7 - g, cy - 1.2 - g, 8 + g * 2, 2.4 + g * 2);
          ellipse(c, ox - r - 0.5, cy, 2.6 + g, 2.6 + g); c.fill();
          ellipse(c, ox - r - 7.5, cy, 2.2 + g, 2.7 + g); c.fill();
        } else {
          // pontas curtas desalinhadas
          for (let k = -2; k <= 2; k++) {
            c.beginPath(); c.ellipse(ox - r - 0.5, cy + k * r * 0.35, 1.6 + g, 1.2 + g, 0, 0, Math.PI * 2); c.fill();
          }
        }
      }
    };
    fill(true);
    fill(false);
    // mechas (gravura)
    c.strokeStyle = shade(col, ci === 2 ? 0.7 : 1.45); c.globalAlpha = 0.28; c.lineWidth = 0.6;
    c.beginPath();
    for (let k = -3; k <= 3; k++) {
      c.moveTo(ox + r * 0.6, cy + k * 1.4);
      c.lineTo(ox - (style === 0 ? r : style === 1 ? r + 6 : r), cy + k * (style === 1 ? 2 : 1.3));
    }
    c.stroke();
    c.globalAlpha = 1;
    if (style === 2) { c.fillStyle = PAL.ouro; c.fillRect(ox - r - 3, cy - 1.8, 1.2, 3.6); }
  }));
}

/** Origem (normalizada) do centro da cabeça na textura de cabelo. */
function hairOrigin(bi: number, style: number): [number, number] {
  const b = BODY[bi] ?? BODY[1];
  const r = b.head;
  const back = hairBack(r, style);
  const W = back + r + 3;
  return [back / W, 0.5];
}

// ------------------------------------------------------------------ rig

export class HumanRig {
  readonly container: Phaser.GameObjects.Container;
  private readonly body: Phaser.GameObjects.Container;
  private readonly shadow: Phaser.GameObjects.Image;
  private readonly ring: Phaser.GameObjects.Image;
  private readonly aura: Phaser.GameObjects.Image;
  private readonly torso: Phaser.GameObjects.Image;
  private readonly cloak: Phaser.GameObjects.Image;
  private readonly head: Phaser.GameObjects.Image;
  private readonly hair: Phaser.GameObjects.Image;
  private readonly armL: Phaser.GameObjects.Image;
  private readonly armR: Phaser.GameObjects.Image;
  private readonly armRC: Phaser.GameObjects.Container;
  private readonly legL: Phaser.GameObjects.Image;
  private readonly legR: Phaser.GameObjects.Image;
  private readonly weapon: Phaser.GameObjects.Image | null;
  private readonly tint: TintCtl;
  private readonly spec: BodySpec;
  private readonly shoulder: number;
  private readonly hip: number;
  private readonly quality: Quality;
  private readonly hairStyle: number;
  private angle = Math.PI / 2;
  private phase = 0;
  private initialized = false;

  constructor(scene: Phaser.Scene, appearance: Appearance, opts: { kind: 'player' | 'npc'; weapon: boolean; quality: Quality; tint?: number }) {
    ensureRigBase(scene);
    this.quality = opts.quality;
    const bi = idx(appearance.body, 3);
    const hs = idx(appearance.hair, 3);
    const si = idx(appearance.skin, 3);
    const hc = idx(appearance.hairColor, 4);
    this.hairStyle = hs;
    this.spec = BODY[bi] ?? BODY[1];
    const RW = rigWidth(this.spec);
    this.shoulder = 0.28 * RW;
    this.hip = 0.15 * RW;
    const cloth = opts.tint !== undefined ? numToHex(opts.tint) : opts.kind === 'player' ? '#4C4853' : '#55695D';
    const cloakCol = opts.kind === 'player' ? '#2B2C35' : shade(cloth, 0.6);
    const skin = SKIN[si] ?? SKIN[0];

    this.container = scene.add.container(0, 0);
    this.shadow = part(scene, 'rig_shadow', 0.5, 0.5);
    this.shadow.setPosition(3, 4);
    this.ring = part(scene, opts.kind === 'player' ? 'rig_ring_player' : 'rig_ring_npc', 0.5, 0.5);
    this.ring.setPosition(0, 2);
    this.aura = part(scene, 'fx_aura', 0.5, 0.5);
    this.aura.setVisible(false);
    this.body = scene.add.container(0, 0);

    const legK = legKey(scene, bi);
    const legOx = (this.spec.legR + 1) / (this.spec.legL + this.spec.legR * 2 + 2);
    this.legL = part(scene, legK, legOx, 0.5);
    this.legR = part(scene, legK, legOx, 0.5);
    this.cloak = part(scene, cloakKey(scene, bi, cloakCol), 1, 0.5);
    this.cloak.setPosition(-this.spec.d * 0.2, 0);
    this.torso = part(scene, torsoKey(scene, bi, cloth, opts.quality), 0.5, 0.5);
    const armK = armKey(scene, bi, cloth, skin);
    const armOx = (this.spec.armR + 1) / (this.spec.armL + this.spec.armR * 2 + 2);
    this.armL = part(scene, armK, armOx, 0.5);
    this.armL.setPosition(0, -this.shoulder);
    this.armR = part(scene, armK, armOx, 0.5);
    this.armRC = scene.add.container(0, this.shoulder);
    this.armRC.add(this.armR);
    this.weapon = opts.weapon ? part(scene, 'rig_pipe', 6 / 52, 0.5) : null;
    if (this.weapon) this.armRC.add(this.weapon);
    this.head = part(scene, headKey(scene, bi, si), 0.5, 0.5);
    const [hox, hoy] = hairOrigin(bi, hs);
    this.hair = part(scene, hairKey(scene, bi, hs, hc), hox, hoy);
    // cabelo longo cobre os ombros: fica acima do tronco e abaixo da cabeça? Desenhado sobre a cabeça (vista de cima).
    this.body.add([this.legL, this.legR, this.cloak, this.torso, this.armL, this.armRC, this.head, this.hair]);
    this.container.add([this.shadow, this.ring, this.aura, this.body]);

    const imgs = [this.legL, this.legR, this.cloak, this.torso, this.armL, this.armR, this.head, this.hair];
    if (this.weapon) imgs.push(this.weapon);
    this.tint = new TintCtl(imgs);
  }

  update(v: ViewEntity, dtMs: number, timeMs: number, reducedMotion: boolean): void {
    const dt = Math.max(0, Math.min(100, dtMs));
    const moved = this.initialized ? Math.hypot(v.x - this.container.x, v.y - this.container.y) : 0;
    this.container.setPosition(v.x, v.y);
    this.container.setDepth(v.y);

    // orientação
    if (v.fx !== 0 || v.fy !== 0) {
      const target = Math.atan2(v.fy, v.fx);
      if (!this.initialized) this.angle = target;
      else if (v.action !== 'dead') this.angle = lerpAngle(this.angle, target, 1 - Math.exp(-dt * 0.022));
    }
    this.initialized = true;
    this.body.setRotation(this.angle);

    const s = this.spec;
    const p = clamp01(v.actionProgress);
    const heavy = v.attackKind === 'heavy';
    const highQ = this.quality === 'high';

    // valores padrão (pose neutra)
    let legLx = -3, legRx = -3, legLr = 0, legRr = 0;
    // braços pendentes vistos de cima: escala X curta; escala negativa = mão atrás do ombro
    let armLr = -0.15, armRr = 0.3, armLs = 0.4, armRs = 0.55;
    let weapR = -0.35, weapS = 0.8;
    let bodyX = 0, bodyY = 0, bodySX = 1, bodySY = 1, torsoR = 0, headX = 0;
    let cloakS = 0.85, hairR = 0, alpha = 1, auraOn = false;
    let breath = Math.sin(timeMs * 0.003) * (reducedMotion ? 0.008 : 0.022);

    const walk = (speed: number, stride: number, swing: number) => {
      this.phase += dt * speed;
      const sn = Math.sin(this.phase);
      legLx = -3 + sn * stride;
      legRx = -3 - sn * stride;
      armLr = -0.15;
      armRr = 0.3;
      armLs = 0.3 - sn * swing;
      armRs = 0.5 + sn * swing * 0.6;
      cloakS = 1 + Math.abs(Math.cos(this.phase)) * (speed > 0.013 ? 0.35 : 0.15);
      hairR = Math.sin(this.phase * 2) * 0.08;
      bodyY = Math.sin(this.phase * 2) * 0.4;
      torsoR = sn * 0.06;
      breath = 0;
    };

    // pose de ataque do braço direito: ângulo do ombro
    const backA = heavy ? 2.3 : 1.7;
    const endA = heavy ? -1.6 : -1.0;

    switch (v.action) {
      case 'move': walk(0.011, 5, 0.55); break;
      case 'sprint': walk(0.017, 8, 0.85); bodyX = 1.5; break;
      case 'windup': {
        const e = easeOut(p);
        armRr = lerp(0.3, backA, e); armRs = lerp(0.6, 1, e);
        weapR = lerp(-0.35, heavy ? 0.5 : 0.2, e); weapS = 1;
        torsoR = (heavy ? 0.32 : 0.2) * e;
        armLr = lerp(-0.3, -0.7, e); armLs = 0.8;
        legRx = -5; legLx = 0;
        bodyX = -1.2 * e;
        break;
      }
      case 'active': {
        const e = easeOut(p);
        armRr = lerp(backA, endA, e); armRs = 1;
        weapR = lerp(heavy ? 0.5 : 0.2, -0.25, e); weapS = 1;
        torsoR = lerp(heavy ? 0.32 : 0.2, heavy ? -0.35 : -0.22, e);
        armLr = -0.7; armLs = 0.8;
        legLx = 3; legRx = -6;
        bodyX = lerp(-1.2, heavy ? 3.5 : 2.5, e);
        break;
      }
      case 'recovery': {
        const e = easeInOut(p);
        armRr = lerp(endA, 0.3, e); armRs = lerp(1, 0.6, e);
        weapR = lerp(-0.25, -0.35, e); weapS = lerp(1, 0.8, e);
        torsoR = lerp(heavy ? -0.35 : -0.22, 0, e);
        armLr = lerp(-0.7, -0.3, e);
        bodyX = lerp(heavy ? 3.5 : 2.5, 0, e);
        legLx = lerp(3, -3, e); legRx = lerp(-6, -3, e);
        break;
      }
      case 'dodge': {
        const roll = Math.sin(p * Math.PI);
        bodySX = 1 + 0.18 * roll; bodySY = 1 - 0.25 * roll;
        armLs = 0.35; armRs = 0.35; armLr = -0.9; armRr = 0.9;
        legLx = -1; legRx = -1;
        weapS = 0.6; weapR = -1.2;
        cloakS = 1.3;
        alpha = 0.78;
        breath = 0;
        break;
      }
      case 'block':
        armRr = 0.15; armRs = 0.95;
        weapR = -Math.PI / 2 - 0.15; weapS = 1;
        armLr = -0.45; armLs = 0.95;
        legLx = 0; legRx = -5;
        bodyX = -0.5;
        break;
      case 'stagger': {
        const k = 1 - p;
        bodyX = -4 * k;
        if (!reducedMotion) { bodyY = Math.sin(timeMs * 0.09) * 1.4 * k; torsoR = Math.sin(timeMs * 0.07) * 0.14 * k; }
        armLr = -1.0; armRr = 1.0; armLs = 0.8; armRs = 0.8;
        weapR = 0.6;
        headX = -1.2 * k;
        break;
      }
      case 'interact': {
        const o = reducedMotion ? 0 : Math.sin(timeMs * 0.012) * 0.06;
        armLr = -0.14 + o; armRr = 0.14 - o; armLs = 1; armRs = 1;
        weapR = 0.9; weapS = 0.7;
        bodyX = 0.8;
        break;
      }
      case 'cast':
        armLr = -0.55; armRr = 0.55; armLs = 0.95; armRs = 0.95;
        weapR = 0.8; weapS = 0.7;
        auraOn = true;
        break;
      case 'dead':
        armLr = -1.5; armRr = 1.3; armLs = 1; armRs = 1;
        legLr = -0.35; legRr = 0.3; legLx = -5; legRx = -4;
        weapR = 1.2; weapS = 1;
        headX = 2.5; torsoR = 0.15; hairR = 0.3;
        bodySX = 1.05; bodySY = 1.08;
        alpha = 0.85;
        breath = 0;
        cloakS = 1.4;
        break;
      default:
        break;
    }

    // Passos acompanham o deslocamento real durante o golpe, sem substituir a pose do braço.
    // Teleportes e movimento reduzido não disparam uma passada acelerada.
    if (!reducedMotion && moved > 0.03 && moved < 12 && (v.action === 'windup' || v.action === 'active' || v.action === 'recovery')) {
      this.phase += moved * 0.2;
      const stride = Math.sin(this.phase) * (heavy ? 2 : 3.5);
      legLx += stride; legRx -= stride;
    }
    const dead = v.action === 'dead';
    this.body.setPosition(
      Math.cos(this.angle) * bodyX - Math.sin(this.angle) * bodyY,
      Math.sin(this.angle) * bodyX + Math.cos(this.angle) * bodyY,
    );
    this.body.setScale(bodySX, bodySY);
    this.body.setAlpha(alpha);

    this.legL.setPosition(legLx, -this.hip).setRotation(legLr);
    this.legR.setPosition(legRx, this.hip).setRotation(legRr);
    sc(this.torso, 1 + breath * 0.5, 1 + breath);
    this.torso.setRotation(torsoR);
    sc(this.cloak, cloakS, 1);
    this.cloak.setRotation(torsoR * 0.6);
    // ombros acompanham a torção do tronco
    const sh = this.shoulder;
    this.armL.setPosition(-Math.sin(torsoR) * -sh, -Math.cos(torsoR) * sh).setRotation(armLr);
    sc(this.armL, armLs, 1);
    this.armRC.setPosition(-Math.sin(torsoR) * sh, Math.cos(torsoR) * sh).setRotation(armRr);
    sc(this.armR, armRs, 1);
    if (this.weapon) {
      const handX = (s.armL - s.armR * 0.2) * armRs;
      this.weapon.setPosition(handX, 0).setRotation(weapR);
      sc(this.weapon, weapS, 1);
    }
    this.head.setPosition(headX + 0.5, 0).setRotation(torsoR * 0.5);
    this.hair.setPosition(headX + 0.5, 0).setRotation(torsoR * 0.5 + (this.hairStyle === 0 ? 0 : hairR));

    // sombra / anel / aura
    this.shadow.setScale(INV * (dead ? 0.9 : 0.75 + s.w / 120), INV * 0.9);
    this.ring.setVisible(!dead);
    this.aura.setVisible(auraOn);
    if (auraOn) {
      const pulse = highQ && !reducedMotion ? 0.92 + 0.1 * Math.sin(timeMs * 0.008) : 1;
      this.aura.setScale(INV * pulse).setAlpha(highQ ? 0.65 + 0.3 * Math.sin(timeMs * 0.006) : 0.8);
      if (highQ && !reducedMotion) this.aura.setRotation(timeMs * 0.0015);
    }

    this.tint.update(v.hpRatio, dead, dt, reducedMotion, 0x7d7b80);
  }

  destroy(): void {
    this.container.destroy();
  }
}

function hairBack(r: number, style: number): number {
  return style === 0 ? r + 3.5 : style === 1 ? r + 10.5 : r + 11;
}
