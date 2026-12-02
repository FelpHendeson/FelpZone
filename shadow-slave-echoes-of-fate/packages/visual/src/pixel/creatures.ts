/**
 * F5.3 — criaturas em pixel art 3/4 (geradas por código). Uma folha por espécie: direções baixo, cima e lado
 * (a esquerda é espelhada), estados parado, andar, antecipação, golpe, recuperação, dano e morte.
 * O aviso do ataque (linha da investida / arco da varredura) continua desenhado por cima, no chão, sem depender
 * só do pixel: é obrigatório em low e high.
 */
import type Phaser from 'phaser';
import type { ViewEntity } from '@eof/engine';
import { PIXEL_SCALE } from './echoes';

type Px = (x: number, y: number, c: string) => void;
type Dir = 'down' | 'up' | 'side';
export type CreatureState = 'idle' | 'walk' | 'windup' | 'active' | 'recovery' | 'hurt' | 'death';
const STATES: CreatureState[] = ['idle', 'walk', 'windup', 'active', 'recovery', 'hurt', 'death'];
/** F5.4: aviso de ataque acima do arco de mira (99980) e abaixo da retícula (99990). */
const TELE_DEPTH = 99985;
const FRAMES: Record<CreatureState, number> = { idle: 2, walk: 4, windup: 2, active: 1, recovery: 1, hurt: 1, death: 1 };
const DIRS: Dir[] = ['down', 'up', 'side'];

const SALT = ['#3a2f3c', '#6b6070', '#a8a0aa', '#e7dfd0'] as const; // contorno, sombra, base, luz (crosta de sal)
const FLESH = ['#3a1e26', '#6e3540', '#9c5058', '#c97a72'] as const;
const BRONZE = ['#2e2620', '#5b4a3a', '#8c7660', '#c9b08a'] as const;
const HIDE = ['#1c2420', '#2f3d36', '#45564c', '#61766a'] as const;
const GLOW = '#f0d6a0';

const rect = (px: Px, x: number, y: number, w: number, h: number, c: string) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, c); };

/** Rastejante (e Cria): corpo baixo de placas, 6 patas, mandíbulas. Quadro de 32 × 24 px de arte. */
function drawCrawler(px: Px, dir: Dir, st: CreatureState, f: number): void {
  const crouch = st === 'windup' ? 1 : 0;
  const stretch = st === 'active' ? 3 : 0;
  const shake = st === 'windup' && f === 1 ? 1 : 0;
  const dead = st === 'death';
  const cx = 16 + shake; const cy = 13 + crouch;
  // sombra
  rect(px, cx - 9, 20, 18, 1, 'rgba(5,6,10,0.45)'); rect(px, cx - 7, 21, 14, 1, 'rgba(5,6,10,0.3)');
  const legPhase = st === 'walk' ? f % 2 : 0;
  // F5.5: pata articulada (joelho alto, pé claro) — antes eram traços curtos e o corpo lia como caixote
  const leg = (x: number, y: number, dx: number) => {
    px(x, y, SALT[1]); px(x + dx, y - 1, SALT[2]); px(x + dx * 2, y - 2, SALT[3]); px(x + dx * 3, y - 1, SALT[2]);
    px(x + dx * 4, y, SALT[1]); px(x + dx * 4, y + 1, SALT[0]);
    px(x + dx, y, SALT[0]); px(x + dx * 2, y - 1, SALT[0]); px(x + dx * 3, y, SALT[0]); // contorno de baixo
  };
  const eye = dead ? SALT[0] : '#ff9a7a';
  const open = st === 'windup' || st === 'active' ? 1 : 0;
  if (dir === 'side') {
    // de lado: dorso corcunda de placas, carne entre elas, cabeça à direita
    const L = 17 + stretch; const x0 = cx - 10; const bottom = cy + 2;
    for (let k = 0; k < 3; k++) { const lx = x0 + 3 + k * 5; const up = (k + legPhase) % 2 ? -1 : 0; leg(lx, bottom + 1 + up, -1); leg(lx + 2, bottom + 1 - up, 1); }
    for (let i = 0; i < L; i++) {
      const hh = Math.round(3 + 3 * Math.sin((Math.PI * (i + 0.5)) / L));
      const top = bottom - hh; const x = x0 + i;
      rect(px, x, top, 1, hh + 1, (i % 4 === 3) ? FLESH[1] : SALT[2]);
      px(x, top, i % 4 === 3 ? FLESH[2] : SALT[3]);
      if (i % 4 !== 3) px(x, bottom, SALT[1]);
      px(x, top - 1, SALT[0]); px(x, bottom + 1, SALT[0]);
    }
    px(x0 - 1, bottom - 1, SALT[0]); px(x0 - 1, bottom, SALT[0]);
    const hx = x0 + L;
    rect(px, hx, cy - 2, 4, 4, FLESH[2]); rect(px, hx, cy - 2, 4, 1, FLESH[3]); rect(px, hx, cy + 2, 4, 1, FLESH[0]); px(hx + 2, cy - 1, eye);
    px(hx + 4, cy - 2 - open, FLESH[0]); px(hx + 5, cy - 2 - open, FLESH[1]); px(hx + 4, cy + 1 + open, FLESH[0]); px(hx + 5, cy + 1 + open, FLESH[1]);
    rect(px, hx + 4, cy - 1, 1, 2, FLESH[0]);
    return;
  }
  // de frente/costas: carapaça oval de placas com carne entre as placas e espinha clara no meio
  // carapaça larga e baixa (lê como bicho rente ao chão, não como bola): três placas com juntas escuras
  const top = cy - 4 - (dir === 'down' ? stretch : 0); const h = 9 + stretch;
  for (let k = 0; k < 3; k++) {
    const ly = top + 2 + k * 3; const up = (k + legPhase) % 2 ? -1 : 0;
    leg(cx - 8, ly + up, -1); leg(cx + 7, ly - up, 1);
  }
  for (let r = 0; r < h; r++) {
    const t = (r + 0.5 - h / 2) / (h / 2);
    const hw = Math.max(4, Math.round(8.5 * Math.sqrt(Math.max(0, 1 - t * t * t * t))));
    const y = top + r; const seam = (r === 2 || r === 5) && r < h - 1;
    rect(px, cx - hw, y, hw * 2, 1, seam ? SALT[1] : SALT[2]);
    if (!seam) { px(cx - hw, y, SALT[3]); px(cx - hw + 1, y, SALT[3]); px(cx + hw - 1, y, SALT[1]); }
    if (r === 0 || r === 3 || r === 6) rect(px, cx - hw + 2, y, hw * 2 - 4, 1, SALT[3]); // borda iluminada de cada placa
    px(cx, y, seam ? FLESH[1] : r % 3 === 1 ? SALT[3] : SALT[2]); // espinha
    px(cx - hw - 1, y, SALT[0]); px(cx + hw, y, SALT[0]);
  }
  rect(px, cx - 5, top - 1, 10, 1, SALT[0]); rect(px, cx - 5, top + h, 10, 1, SALT[0]);
  if (dir === 'down') {
    // cabeça baixa e larga, olhos vermelhos e mandíbulas curvas (abrem na antecipação)
    const hy = top + h;
    rect(px, cx - 3, hy, 6, 3, FLESH[2]); rect(px, cx - 3, hy, 6, 1, FLESH[3]); rect(px, cx - 3, hy + 3, 6, 1, FLESH[0]);
    px(cx - 2, hy + 1, eye); px(cx + 1, hy + 1, eye);
    for (const s of [-1, 1]) {
      const bx = s < 0 ? cx - 4 - open : cx + 3 + open;
      px(bx, hy + 2, FLESH[1]); px(bx, hy + 3, FLESH[2]); px(bx + s * -1, hy + 4, FLESH[3]); px(bx, hy + 4, FLESH[0]); px(bx + s, hy + 2, FLESH[0]);
    }
  } else {
    // de costas: ferrão de sal na cauda
    px(cx - 1, top + h + 1, SALT[3]); px(cx, top + h + 1, SALT[2]); px(cx, top + h + 2, SALT[0]);
  }
}

/** Sineiro: tronco estreito, cabeça de sino em bronze, dois braços longos com garras. Quadro de 32 × 32 px de arte. */
function drawBell(px: Px, dir: Dir, st: CreatureState, f: number): void {
  const cx = 16; const base = 28;
  rect(px, cx - 7, base, 14, 1, 'rgba(5,6,10,0.45)'); rect(px, cx - 5, base + 1, 10, 1, 'rgba(5,6,10,0.3)');
  const dead = st === 'death';
  if (dead) {
    rect(px, cx - 9, base - 5, 18, 4, HIDE[2]); rect(px, cx - 9, base - 5, 18, 1, HIDE[3]); rect(px, cx - 10, base - 4, 1, 3, HIDE[0]);
    rect(px, cx + 6, base - 7, 6, 6, BRONZE[2]); rect(px, cx + 6, base - 7, 6, 1, BRONZE[3]);
    return;
  }
  const bob = st === 'walk' ? (f % 2) : st === 'idle' ? f : 0;
  const step = st === 'walk' ? (f % 2 ? 1 : -1) : 0;
  // F5.5: corpo de manto curvado (silhueta larga em trapézio, barra esfarrapada) — antes era um tronco fino de 6 px
  px(cx - 4 + step, base - 1, HIDE[0]); px(cx - 3 + step, base - 1, HIDE[1]); px(cx + 2 - step, base - 1, HIDE[1]); px(cx + 3 - step, base - 1, HIDE[0]);
  const ty = base - 17 + bob;
  const robeH = 15 - bob;
  for (let r = 0; r < robeH; r++) {
    const hw = 4 + Math.floor((r * 4) / robeH); // ombros 8 px → barra 14 px
    const y = ty + r; const last = r === robeH - 1;
    rect(px, cx - hw, y, hw * 2, 1, HIDE[2]);
    px(cx - hw, y, HIDE[3]); px(cx - hw + 1, y, HIDE[3]); px(cx + hw - 1, y, HIDE[1]); px(cx + hw - 2, y, HIDE[1]);
    if (r > 3 && r % 3 === 0) px(cx - 1 + (r % 2), y, HIDE[1]); // dobras
    px(cx - hw - 1, y, HIDE[0]); px(cx + hw, y, HIDE[0]);
    if (last) for (let x = cx - hw; x < cx + hw; x++) if ((x + f) % 3 === 0) px(x, y + 1, HIDE[1]); // farrapos
  }
  rect(px, cx - 4, ty - 1, 8, 1, HIDE[0]);
  // braços longos (2 px), garras de três dedos; parados pendem até o joelho, erguidos na antecipação, varridos no golpe
  const claw = SALT[3];
  const limb = (x: number, y: number) => { px(x, y, HIDE[1]); px(x + 1, y, HIDE[2]); };
  const hand = (x: number, y: number, side: number) => { px(x, y, claw); px(x + side, y + 1, claw); px(x - side, y + 1, claw); px(x, y + 1, SALT[1]); px(x, y + 2, claw); };
  const arm = (side: -1 | 1) => {
    const sx = side < 0 ? cx - 6 : cx + 5;
    if (st === 'windup') { for (let k = 0; k < 8; k++) limb(sx + side * Math.floor(k / 2), ty + 1 - k); hand(sx + side * 4, ty - 9, side); }
    else if (st === 'active') { for (let k = 0; k < 9; k++) limb(sx + side * (k > 4 ? 8 - k : k), ty + 3 + k); hand(sx, ty + 12, side); }
    else { for (let k = 0; k < 11; k++) limb(sx + side * (k > 7 ? 1 : 0), ty + 1 + k); hand(sx + side, ty + 12, side); }
  };
  if (dir === 'up') { arm(-1); arm(1); }
  // cabeça de sino maior (cúpula), brilho na antecipação
  const hy = ty - 9;
  const glow = st === 'windup';
  rect(px, cx - 6, hy + 2, 12, 6, BRONZE[2]); rect(px, cx - 4, hy, 8, 2, BRONZE[2]); rect(px, cx - 7, hy + 7, 14, 2, BRONZE[1]);
  rect(px, cx - 4, hy, 3, 2, BRONZE[3]); rect(px, cx - 6, hy + 2, 2, 5, BRONZE[3]); rect(px, cx + 4, hy + 2, 2, 5, BRONZE[1]);
  rect(px, cx - 4, hy - 1, 8, 1, BRONZE[0]); px(cx - 5, hy, BRONZE[0]); px(cx + 4, hy, BRONZE[0]); px(cx - 5, hy + 1, BRONZE[0]); px(cx + 4, hy + 1, BRONZE[0]);
  rect(px, cx - 7, hy + 2, 1, 5, BRONZE[0]); rect(px, cx + 6, hy + 2, 1, 5, BRONZE[0]); rect(px, cx - 8, hy + 7, 1, 2, BRONZE[0]); rect(px, cx + 7, hy + 7, 1, 2, BRONZE[0]);
  rect(px, cx - 7, hy + 9, 14, 1, BRONZE[0]);
  px(cx - 1, hy - 2, BRONZE[0]); px(cx, hy - 2, BRONZE[0]); // argola
  // rachadura e badalo
  px(cx + 1, hy + 1, BRONZE[0]); px(cx + 2, hy + 2, BRONZE[0]); px(cx + 1, hy + 3, BRONZE[0]); px(cx + 2, hy + 4, BRONZE[0]);
  if (dir !== 'up') { px(cx, hy + 8, glow ? GLOW : SALT[3]); px(cx - 1, hy + 8, glow ? GLOW : BRONZE[0]); if (glow) px(cx + 1, hy + 8, GLOW); }
  if (glow && f === 1) { px(cx - 8, hy + 1, GLOW); px(cx + 8, hy + 1, GLOW); px(cx - 9, hy + 4, GLOW); px(cx + 9, hy + 4, GLOW); }
  if (dir !== 'up') { arm(-1); arm(1); }
  if (st === 'hurt') { px(cx - 2, hy + 4, '#ffffff'); px(cx + 2, hy + 4, '#ffffff'); }
}

/** Saco de treino da clínica (sem estados de combate). */
function drawDummy(px: Px, _dir: Dir, st: CreatureState): void {
  const sway = st === 'hurt' ? 1 : 0;
  rect(px, 9, 28, 14, 1, 'rgba(5,6,10,0.45)');
  rect(px, 15, 2, 2, 6, '#4f4a52');
  rect(px, 11 + sway, 8, 10, 18, '#8a6b4d'); rect(px, 11 + sway, 8, 3, 18, '#a88760'); rect(px, 19 + sway, 8, 2, 18, '#6b513b');
  rect(px, 11 + sway, 12, 10, 1, '#5c4331'); rect(px, 11 + sway, 21, 10, 1, '#5c4331');
  rect(px, 10 + sway, 8, 1, 18, '#3e2c20'); rect(px, 21 + sway, 8, 1, 18, '#3e2c20'); rect(px, 11 + sway, 26, 10, 1, '#3e2c20'); rect(px, 11 + sway, 7, 10, 1, '#3e2c20');
}

const SPECIES: Record<string, { w: number; h: number; ax: number; ay: number; draw: (px: Px, d: Dir, s: CreatureState, f: number) => void; scale: number }> = {
  cre_salt: { w: 32, h: 24, ax: 16, ay: 20, draw: drawCrawler, scale: 1 },
  cre_saltling: { w: 32, h: 24, ax: 16, ay: 20, draw: drawCrawler, scale: 0.68 },
  cre_bell: { w: 32, h: 32, ax: 16, ay: 28, draw: drawBell, scale: 1 },
  dummy: { w: 32, h: 32, ax: 16, ay: 28, draw: (px, d, s) => drawDummy(px, d, s), scale: 1 },
};

const fname = (st: CreatureState, dir: Dir, flip: boolean, f: number) => `${st}:${dir}${flip ? 'L' : ''}:${f}`;

/** Monta a folha da espécie (uma vez por cena) com as direções e a esquerda espelhada. */
export function ensureCreatureSheet(scene: Phaser.Scene, species: string): string {
  const key = `pxc_${species}`;
  if (scene.textures.exists(key)) return key;
  const sp = SPECIES[species] ?? SPECIES['cre_salt']!;
  const cols = Math.max(...STATES.map((s) => FRAMES[s]));
  const rows: { st: CreatureState; dir: Dir; flip: boolean }[] = [];
  for (const st of STATES) for (const dir of DIRS) { rows.push({ st, dir, flip: false }); if (dir === 'side') rows.push({ st, dir, flip: true }); }
  const c = document.createElement('canvas'); c.width = cols * sp.w; c.height = rows.length * sp.h;
  const ctx = c.getContext('2d')!;
  rows.forEach((r, ri) => {
    for (let f = 0; f < FRAMES[r.st]; f++) {
      const ox = f * sp.w; const oy = ri * sp.h;
      const px: Px = (x, y, col) => {
        if (x < 0 || y < 0 || x >= sp.w || y >= sp.h) return;
        ctx.fillStyle = col; ctx.fillRect(ox + (r.flip ? sp.w - 1 - x : x), oy + y, 1, 1);
      };
      sp.draw(px, r.dir, r.st, f);
    }
  });
  const tex = scene.textures.addCanvas(key, c)!;
  rows.forEach((r, ri) => { for (let f = 0; f < FRAMES[r.st]; f++) tex.add(fname(r.st, r.dir, r.flip, f), 0, f * sp.w, ri * sp.h, sp.w, sp.h); });
  tex.setFilter(1);
  return key;
}

export class PixelCreatureRig {
  readonly container: Phaser.GameObjects.Container;
  private readonly sprite: Phaser.GameObjects.Image;
  private readonly tele: Phaser.GameObjects.Image | null;
  private readonly teleShadow: Phaser.GameObjects.Image | null;
  private readonly species: string;
  private dir: Dir = 'down';
  private flip = false;
  private t = 0;
  private last = '';
  private prevHp = -1;
  private flash = 0;

  constructor(scene: Phaser.Scene, species: string) {
    this.species = species;
    const key = ensureCreatureSheet(scene, species);
    const sp = SPECIES[species] ?? SPECIES['cre_salt']!;
    this.container = scene.add.container(0, 0);
    // aviso no chão: linha da investida (Rastejante/Cria) ou arco (Sineiro) — mesmas texturas do F4.5/F5.
    // F5.4: fora do container, numa camada acima de personagens e do arco de mira do jogador, com sombra escura para contraste.
    const tex = species === 'cre_bell' ? 'fx_sweep' : 'fx_telegraph';
    const ox = species === 'cre_bell' ? 0.5 : 0;
    this.teleShadow = species === 'dummy' ? null : scene.add.image(0, 0, tex).setOrigin(ox, 0.5).setTintFill(0x07080c).setDepth(TELE_DEPTH - 1).setVisible(false);
    this.tele = species === 'dummy' ? null : scene.add.image(0, 0, tex).setOrigin(ox, 0.5).setDepth(TELE_DEPTH).setVisible(false);
    this.sprite = scene.add.image(0, 0, key, fname('idle', 'down', false, 0)).setOrigin(sp.ax / sp.w, sp.ay / sp.h).setScale(PIXEL_SCALE * sp.scale);
    this.container.add([this.sprite]);
  }

  update(v: ViewEntity, dtMs: number, timeMs: number, reducedMotion: boolean): void {
    this.container.setPosition(v.x, v.y);
    this.container.setDepth(v.y);
    if (v.action !== 'dead' && (v.fx !== 0 || v.fy !== 0)) {
      if (Math.abs(v.fy) > Math.abs(v.fx)) { this.dir = v.fy > 0 ? 'down' : 'up'; this.flip = false; } else { this.dir = 'side'; this.flip = v.fx < 0; }
    }
    const st: CreatureState = v.action === 'dead' ? 'death' : v.action === 'stagger' ? 'hurt' : v.action === 'windup' ? 'windup' : v.action === 'active' ? 'active'
      : v.action === 'recovery' ? 'recovery' : v.action === 'move' || v.action === 'sprint' ? 'walk' : 'idle';
    if (st !== this.last) { this.t = 0; this.last = st; }
    this.t += dtMs / 1000;
    const fps = st === 'walk' ? 8 : st === 'windup' ? (reducedMotion ? 0 : 14) : 2;
    const n = FRAMES[st];
    const f = n > 1 ? Math.floor(this.t * fps) % n : 0;
    this.sprite.setFrame(fname(st, this.dir, this.flip && this.dir === 'side', f));
    // aviso de ataque: cresce durante a antecipação (obrigatório em low e high)
    if (this.tele && this.teleShadow) {
      const on = v.action === 'windup';
      this.tele.setVisible(on);
      this.teleShadow.setVisible(on);
      if (on) {
        const ang = Math.atan2(v.fy, v.fx); const p = Math.max(0, Math.min(1, v.actionProgress));
        this.tele.setRotation(ang).setAlpha(0.7 + 0.3 * p);
        let sx: number; let sy: number; let px = v.x; let py = v.y;
        if (this.species === 'cre_bell') { sx = sy = 0.3 + 0.2 * p; } else {
          sx = (0.25 + 0.3 * p) * (this.species === 'cre_saltling' ? 0.7 : 1); sy = 0.5 + 0.5 * p;
          px += Math.cos(ang) * 10; py += Math.sin(ang) * 10;
        }
        this.tele.setScale(sx, sy).setPosition(px, py);
        // sombra: mesma forma, um pouco maior, por baixo — o aviso lê sobre chão claro ou escuro
        this.teleShadow.setRotation(ang).setScale(sx * 1.06, sy * 1.18).setPosition(px, py).setAlpha(0.55);
        if (!reducedMotion && timeMs % 200 < 100) this.tele.setAlpha(1);
      }
    }
    if (this.prevHp >= 0 && v.hpRatio < this.prevHp - 1e-4) this.flash = reducedMotion ? 60 : 110;
    this.prevHp = v.hpRatio;
    this.flash = Math.max(0, this.flash - dtMs);
    if (this.flash > 0) this.sprite.setTintFill(0xffffff); else if (v.action === 'dead') this.sprite.setTint(0x8a8890); else this.sprite.clearTint();
  }

  /** Fora de vista o aviso some junto (a camada dele não acompanha o fade do corpo). */
  hideTelegraph(): void { this.tele?.setVisible(false); this.teleShadow?.setVisible(false); }

  destroy(): void { this.container.destroy(); this.tele?.destroy(); this.teleShadow?.destroy(); }
}
