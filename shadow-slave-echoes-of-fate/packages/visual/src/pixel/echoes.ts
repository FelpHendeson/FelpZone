/**
 * F5.3 — personagens em pixel art 3/4 (frente, costas, lado), no estilo do Lab 05 do labs/Basilis (mesmo autor):
 * corpo em camadas, tons-índice pintados por rampas e animação por estados. Aqui só a ponte com o Echoes:
 * aparência da criação → receita, armas do jogo (cano, haste), folha final para o Phaser e o rig que escolhe o quadro
 * a partir do estado autoritativo da engine. Tudo gerado por código (sem spritesheets externas).
 */
import type Phaser from 'phaser';
import type { ViewEntity } from '@eof/engine';
import { MOLDE_ACTIONS, MOLDE_FORMAT, type MoldeAction } from './molde';
import { comporFolha } from './compor';
import { drawCharacter, type WeaponImages } from './compor';
import { MANEQUIM_DEFAULTS } from './manequim';
import { paletteForRamps } from './molde';
import { rampasDaReceita, RECEITA_PADRAO, type Receita } from './receita';
import { frameRect } from './animation';
import { paintIndexed } from './pintura';
import { IndexedImage } from './raster';
import { ORIENTATIONS, orientationVector } from './pontos';

export interface EchoesAppearance { body: number; hair: number; skin: number; hairColor: number }

/** Roupa por personagem: rampas de tecido e couro (paleta-mestra do Lab 05). */
export const OUTFITS: Record<string, { principal: string; secundario: string; couro: string }> = {
  player: { principal: 'cinza-mescla', secundario: 'marrom-terra', couro: 'couro-escuro' },
  dalva: { principal: 'branco-encardido', secundario: 'azul-gasto', couro: 'couro-claro' },
  oren: { principal: 'roxo', secundario: 'preto-gasto', couro: 'couro-escuro' },
  iara: { principal: 'azul-gasto', secundario: 'jeans', couro: 'lona-clara' },
  neral: { principal: 'verde-oliva', secundario: 'marrom-terra', couro: 'couro-escuro' },
  tovin: { principal: 'mostarda', secundario: 'jeans', couro: 'lona-clara' },
  sela: { principal: 'preto-gasto', secundario: 'cinza-mescla', couro: 'couro-claro' },
  ilse: { principal: 'vermelho-desbotado', secundario: 'jeans', couro: 'couro-claro' },
  brann: { principal: 'verde-oliva', secundario: 'preto-gasto', couro: 'couro-escuro' },
};

const BODY = ['corpo-b', 'corpo-a', 'corpo-a'];
const HAIR = ['cabelo-curto', 'cabelo-comprido', 'cabelo-rabo'];
const SKIN = ['pele-2', 'pele-5', 'pele-7'];
const HAIRC = ['preto-azulado', 'castanho-2', 'grisalho', 'ruivo'];

export function receitaFor(a: EchoesAppearance, outfit: keyof typeof OUTFITS | string = 'player'): Receita {
  const o = OUTFITS[outfit] ?? OUTFITS['player']!;
  return {
    ...RECEITA_PADRAO,
    corpo: BODY[a.body] ?? 'corpo-a',
    pele: SKIN[a.skin] ?? 'pele-4',
    cabelo: { estilo: HAIR[a.hair] ?? 'cabelo-curto', cor: HAIRC[a.hairColor] ?? 'castanho-2' },
    barba: outfit === 'brann' || outfit === 'neral' ? 'barba-curta' : null,
    rampas: { 'tecido-principal': o.principal, 'tecido-secundario': o.secundario, couro: o.couro },
  };
}

// ---------------------------------------------------------------- armas do Echoes

const RADIUS = 15;
/** Cano de ferro (Pesadelo) e haste de Veyr (Bacia): metal com ferrugem; contorno nunca preto. */
const WEAPON_PAL: Record<'cano' | 'haste', (string | null)[]> = {
  cano: [null, '#2f2c38', '#6b6a78', '#a4a4b0', '#d6d6de', '#7a3b30', '#a8543c'],
  haste: [null, '#262f33', '#4d5d5f', '#7f9294', '#b8c8c6', '#5a4630', '#8a6c44'],
};

function weaponOrientation(kind: 'cano' | 'haste', orientation: number): IndexedImage {
  const size = RADIUS * 2;
  const image = new IndexedImage(size, size);
  const shape = new IndexedImage(size, size);
  const { x: c, y: s } = orientationVector(orientation);
  const put = (along: number, across: number, color: number) => {
    const x = Math.floor(RADIUS + c * along - s * across); const y = Math.floor(RADIUS + s * along + c * across);
    shape.set(x, y, 1); image.set(x, y, color);
  };
  const length = kind === 'cano' ? 11 : 13;
  put(-2, 0, 5);
  for (let along = -1; along <= length; along += 0.5) {
    const rust = kind === 'cano' && (Math.floor(along) === 6 || Math.floor(along) === 7);
    put(along, 0, rust ? 6 : along >= length - 0.5 ? 4 : along < 2 ? 2 : 3);
    if (kind === 'cano' && along >= 2) put(along, 0.5, 2); // cano é grosso: dois pixels
  }
  if (kind === 'haste') { put(length, -1, 3); put(length, 1, 3); put(length + 1, 0, 4); } // ponta forjada
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    if (shape.get(x, y) !== 0) continue;
    if (shape.get(x + 1, y) || shape.get(x - 1, y) || shape.get(x, y + 1) || shape.get(x, y - 1)) image.set(x, y, 1);
  }
  return image;
}

const weaponCache = new Map<string, WeaponImages>();
export function weaponImages(kind: 'cano' | 'haste'): WeaponImages {
  let w = weaponCache.get(kind);
  if (!w) {
    w = { orientations: Array.from({ length: ORIENTATIONS }, (_, o) => paintIndexed(weaponOrientation(kind, o), WEAPON_PAL[kind])), gripX: RADIUS, gripY: RADIUS };
    weaponCache.set(kind, w);
  }
  return w;
}

// ---------------------------------------------------------------- folha final (4 direções, arma composta)

/** Espaço extra em volta do quadro de 32 × 32 para a arma estendida. */
export const PAD = 14;
export const CELL = MOLDE_FORMAT.frameWidth + PAD * 2;
export type Facing = 'down' | 'up' | 'side' | 'left';
const FACINGS: Facing[] = ['down', 'up', 'side', 'left'];

function canvas(w: number, h: number): { c: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d')!; ctx.imageSmoothingEnabled = false;
  return { c, ctx };
}

/** Linhas da folha final: cada ação direcional em 4 direções; morrer numa só. */
function rows(): { clip: string; facing: Facing | 'none'; frames: number }[] {
  const out: { clip: string; facing: Facing | 'none'; frames: number }[] = [];
  for (const a of MOLDE_ACTIONS) {
    if (!a.directional) { out.push({ clip: a.action, facing: 'none', frames: a.frames }); continue; }
    for (const f of FACINGS) out.push({ clip: `${a.action}-${f === 'left' ? 'side' : f}`, facing: f, frames: a.frames });
  }
  return out;
}

export const frameName = (action: MoldeAction, facing: Facing, index: number): string =>
  action === 'death' ? `death:${index}` : `${action}:${facing}:${index}`;

/** Monta (uma vez por chave) a textura do personagem: corpo pintado + arma no ponto da mão, quadro a quadro. */
export function ensurePixelCharacter(scene: Phaser.Scene, key: string, receita: Receita, weapon: 'cano' | 'haste' | null): string {
  if (scene.textures.exists(key)) return key;
  const sheet = comporFolha(receita, { manequim: MANEQUIM_DEFAULTS, desligadas: new Set() });
  const painted = paintIndexed(sheet, paletteForRamps(rampasDaReceita(receita)));
  const frames: Record<string, CanvasImageSource[]> = {};
  for (const [name, clip] of Object.entries(MOLDE_FORMAT.clips)) {
    frames[name] = Array.from({ length: clip.frames }, (_, i) => {
      const r = frameRect(MOLDE_FORMAT, clip, i);
      const { c, ctx } = canvas(r.width, r.height);
      ctx.drawImage(painted, r.x, r.y, r.width, r.height, 0, 0, r.width, r.height);
      return c;
    });
  }
  const list = rows();
  const maxFrames = Math.max(...list.map((r) => r.frames));
  const { c, ctx } = canvas(maxFrames * CELL, list.length * CELL);
  const w = weapon ? weaponImages(weapon) : null;
  list.forEach((row, ri) => {
    for (let i = 0; i < row.frames; i++) drawCharacter(ctx, frames, row.clip, i, row.facing === 'left', i * CELL + PAD, ri * CELL + PAD, { weapon: w, shadow: true });
  });
  const tex = scene.textures.addCanvas(key, c)!;
  list.forEach((row, ri) => {
    const action = (row.facing === 'none' ? row.clip : row.clip.replace(/-(down|up|side)$/, '')) as MoldeAction;
    for (let i = 0; i < row.frames; i++) tex.add(frameName(action, row.facing === 'none' ? 'down' : row.facing, i), 0, i * CELL, ri * CELL, CELL, CELL);
  });
  tex.setFilter(1); // NEAREST: pixels nítidos
  return key;
}

// ---------------------------------------------------------------- rig

/** Escala mundo/pixel de arte: tiles de 32 unidades = 16 pixels de arte. */
export const PIXEL_SCALE = 2;
const INFO = Object.fromEntries(MOLDE_ACTIONS.map((a) => [a.action, a])) as Record<MoldeAction, (typeof MOLDE_ACTIONS)[number]>;

export class PixelHumanRig {
  readonly container: Phaser.GameObjects.Container;
  private readonly sprite: Phaser.GameObjects.Image;
  private readonly ring: Phaser.GameObjects.Image | null;
  private readonly key: string;
  private facing: Facing = 'down';
  private action: MoldeAction = 'idle';
  private t = 0;
  private slashB = false;
  private lastAction = '';
  private prevHp = -1;
  private flash = 0;

  constructor(scene: Phaser.Scene, opts: { id: string; appearance: EchoesAppearance; outfit: string; weapon: 'cano' | 'haste' | null; player: boolean }) {
    const receita = receitaFor(opts.appearance, opts.outfit);
    const a = opts.appearance;
    this.key = ensurePixelCharacter(scene, `px_${opts.outfit}_${a.body}${a.hair}${a.skin}${a.hairColor}_${opts.weapon ?? 'none'}`, receita, opts.weapon);
    this.container = scene.add.container(0, 0);
    this.ring = opts.player ? scene.add.image(0, 2, 'rig_ring_player').setScale(0.42, 0.36).setAlpha(0.55) : null;
    this.sprite = scene.add.image(0, 0, this.key, frameName('idle', 'down', 0))
      .setOrigin((PAD + MOLDE_FORMAT.anchorX) / CELL, (PAD + MOLDE_FORMAT.anchorY) / CELL).setScale(PIXEL_SCALE);
    this.container.add(this.ring ? [this.ring, this.sprite] : [this.sprite]);
  }

  update(v: ViewEntity, dtMs: number, _timeMs: number, reducedMotion: boolean): void {
    this.container.setPosition(v.x, v.y);
    this.container.setDepth(v.y);
    if (v.action !== 'dead' && (v.fx !== 0 || v.fy !== 0)) {
      this.facing = Math.abs(v.fy) > Math.abs(v.fx) ? (v.fy > 0 ? 'down' : 'up') : v.fx < 0 ? 'left' : 'side';
    }
    // estado da engine → animação (prioridade do Lab 04: morrer > dano > esquiva > golpe > andar > parado)
    const attacking = v.action === 'windup' || v.action === 'active' || v.action === 'recovery';
    if (v.action === 'windup' && this.lastAction !== 'windup') this.slashB = !this.slashB;
    let next: MoldeAction = 'idle';
    let index = 0;
    const p = Math.max(0, Math.min(0.999, v.actionProgress));
    if (v.action === 'dead') next = 'death';
    else if (v.action === 'stagger') next = 'hurt';
    else if (v.action === 'dodge') { next = 'dash'; index = Math.floor(p * INFO.dash.frames); }
    else if (attacking) {
      next = this.slashB ? 'slash-b' : 'slash-a';
      index = v.action === 'windup' ? 0 : v.action === 'active' ? (p < 0.5 ? 1 : 2) : 3;
    } else if (v.action === 'move' || v.action === 'sprint') next = 'walk';
    if (next !== this.action) { this.action = next; this.t = 0; }
    this.t += dtMs / 1000;
    const info = INFO[next];
    if (next === 'idle' || next === 'walk' || next === 'hurt' || next === 'death') {
      const fps = info.fps * (v.action === 'sprint' ? 1.5 : 1);
      const n = Math.floor((reducedMotion && next === 'idle' ? 0 : this.t) * fps);
      index = info.loop ? n % info.frames : Math.min(info.frames - 1, n);
    }
    this.sprite.setFrame(frameName(next, this.facing, index));
    this.lastAction = v.action;
    // piscar branco ao levar dano (sobre qualquer quadro)
    if (this.prevHp >= 0 && v.hpRatio < this.prevHp - 1e-4) this.flash = reducedMotion ? 60 : 110;
    this.prevHp = v.hpRatio;
    this.flash = Math.max(0, this.flash - dtMs);
    if (this.flash > 0) this.sprite.setTintFill(0xffffff); else if (v.action === 'dead') this.sprite.setTint(0x8a8890); else this.sprite.clearTint();
    if (this.ring) this.ring.setVisible(v.action !== 'dead');
  }

  destroy(): void { this.container.destroy(); }
}
