import Phaser from 'phaser';
import { COMBAT, LIGHT_RADIUS, type PlayerView, type ViewEntity } from '@eof/engine';
import { PALN } from '@eof/visual';

/**
 * Efeitos de apresentação F4.1 (arte procedural original). Nada aqui altera regras:
 * só lê a PlayerView. Sinais essenciais (mira, alcance, saídas, telegraph) aparecem também em "low".
 */

/** Saco de treino da clínica: poste + saco de lona, balança ao ser atingido. */
export class DummyRig {
  readonly container: Phaser.GameObjects.Container;
  private sack: Phaser.GameObjects.Graphics;
  private lastHp = 1;
  private swing = 0;
  constructor(scene: Phaser.Scene) {
    const shadow = scene.add.ellipse(0, 6, 30, 12, 0x000000, 0.35);
    const post = scene.add.graphics();
    post.fillStyle(0x3a3128, 1).fillRect(-3, -30, 6, 34);
    post.fillStyle(0x56493a, 1).fillRect(-12, -32, 24, 4);
    this.sack = scene.add.graphics();
    this.sack.fillStyle(0x8a7a5c, 1).fillRoundedRect(-11, -26, 22, 30, 7);
    this.sack.lineStyle(2, 0x5a4c38, 1).strokeRoundedRect(-11, -26, 22, 30, 7);
    this.sack.lineStyle(1, 0x6c5d45, 1).lineBetween(-11, -12, 11, -12).lineBetween(-11, -2, 11, -2);
    const label = scene.add.text(0, -44, 'treino', { fontFamily: 'Georgia, serif', fontSize: '9px', color: '#B7A078' }).setOrigin(0.5).setAlpha(0.8);
    this.container = scene.add.container(0, 0, [shadow, post, this.sack, label]);
  }
  update(v: ViewEntity, dt: number, _t: number, reducedMotion: boolean): void {
    this.container.setPosition(v.x, v.y).setDepth(v.y);
    if (v.hpRatio < this.lastHp - 0.001 || v.hpRatio > this.lastHp + 0.5) this.swing = reducedMotion ? 0 : 1;
    this.lastHp = v.hpRatio;
    this.swing = Math.max(0, this.swing - dt / 400);
    this.sack.setAngle(Math.sin(this.swing * 12) * 14 * this.swing);
    this.sack.setAlpha(this.swing > 0.6 ? 0.75 : 1);
  }
  destroy(): void { this.container.destroy(); }
}

/** Marcadores de saída: soleira iluminada + nome do destino (ou "bloqueada"). */
export function buildExitMarkers(scene: Phaser.Scene, v: PlayerView): Phaser.GameObjects.Container {
  const c = scene.add.container(0, 0).setDepth(-5000);
  for (const ex of v.exits) {
    const g = scene.add.graphics();
    const color = ex.blocked ? PALN.perigo : PALN.ouro;
    g.fillStyle(color, ex.blocked ? 0.18 : 0.14).fillRect(ex.x, ex.y, ex.w, ex.h);
    g.lineStyle(2, color, 0.7).strokeRect(ex.x + 1, ex.y + 1, ex.w - 2, ex.h - 2);
    // chevrons apontando para fora do mapa
    const cx = ex.x + ex.w / 2; const cy = ex.y + ex.h / 2;
    const horizontal = ex.h > ex.w;
    const dir = horizontal ? (ex.x <= 0 ? -1 : 1) : (ex.y <= 0 ? -1 : 1);
    g.lineStyle(2, color, 0.9);
    for (let i = 0; i < 2; i++) {
      const o = (i * 7 - 3) * dir;
      if (horizontal) g.lineBetween(cx + o - 4 * dir, cy - 6, cx + o, cy).lineBetween(cx + o, cy, cx + o - 4 * dir, cy + 6);
      else g.lineBetween(cx - 6, cy + o - 4 * dir, cx, cy + o).lineBetween(cx, cy + o, cx + 6, cy + o - 4 * dir);
    }
    const label = scene.add.text(cx, horizontal ? cy - ex.h / 2 - 10 : cy + (dir < 0 ? 22 : -22), ex.blocked ? `${ex.toName} — bloqueada` : `→ ${ex.toName}`, {
      fontFamily: 'Georgia, serif', fontSize: '10px', color: ex.blocked ? '#D47B72' : '#E7DFD0', stroke: '#101219', strokeThickness: 3,
    }).setOrigin(0.5);
    c.add([g, label]);
  }
  return c;
}

/**
 * Leitura de combate do jogador: retícula de mira sempre visível e arco de alcance
 * real (mesmos raio/ângulo da engine) durante a preparação/golpe.
 */
export function drawCombatOverlay(g: Phaser.GameObjects.Graphics, p: ViewEntity, preview?: { x: number; y: number; heavy: boolean; cancelled: boolean; mouse?: boolean }): void {
  g.clear();
  if (p.action === 'dead') return;
  // F5.4: com o mouse, o golpe já travado (janela ativa/recuperação/esquiva) não mostra a mira livre — evitava dois arcos discordantes
  const locked = p.action === 'active' || p.action === 'recovery' || p.action === 'dodge' || p.action === 'stagger';
  if (preview?.mouse && !locked) {
    // mouse: só a borda do alcance real, discreta (o círculo completo cobria o personagem e o aviso do inimigo)
    const angle = Math.atan2(preview.y, preview.x);
    const spec = preview.heavy ? COMBAT.heavy : COMBAT.light;
    const half = Math.acos(spec.cosHalf);
    g.lineStyle(1.5, 0xb8f1ed, 0.45);
    g.beginPath(); g.arc(p.x, p.y, spec.range, angle - half, angle + half, false); g.strokePath();
    g.fillStyle(0xb8f1ed, 0.8).fillCircle(p.x + preview.x * spec.range, p.y + preview.y * spec.range, 2);
  } else if (preview && !preview.mouse && !preview.cancelled) {
    const angle = Math.atan2(preview.y, preview.x);
    const spec = preview.heavy ? COMBAT.heavy : COMBAT.light;
    const half = Math.acos(spec.cosHalf);
    // Full real reach while aiming, before committing a heavy attack; no fake ranged area.
    g.lineStyle(1, 0x88d9e0, 0.3).strokeCircle(p.x, p.y, spec.range);
    g.fillStyle(0x88d9e0, 0.14).slice(p.x, p.y, spec.range, angle - half, angle + half, false).fillPath();
    g.lineStyle(1.5, 0xb8f1ed, 0.9);
    g.beginPath(); g.arc(p.x, p.y, spec.range, angle - half, angle + half, false); g.strokePath();
    g.lineBetween(p.x, p.y, p.x + Math.cos(angle - half) * spec.range, p.y + Math.sin(angle - half) * spec.range);
    g.lineBetween(p.x, p.y, p.x + Math.cos(angle + half) * spec.range, p.y + Math.sin(angle + half) * spec.range);
    g.fillStyle(0xb8f1ed, 1).fillCircle(p.x + preview.x * spec.range, p.y + preview.y * spec.range, 2.5);
  }
  const ang = Math.atan2(p.fy, p.fx);
  // retícula: tique curto na direção da mira
  if (!preview) {
    g.lineStyle(2, PALN.marfim, 0.55);
    g.lineBetween(p.x + p.fx * 20, p.y + p.fy * 20, p.x + p.fx * 30, p.y + p.fy * 30);
    g.fillStyle(PALN.marfim, 0.7).fillCircle(p.x + p.fx * 34, p.y + p.fy * 34, 1.8);
  }
  if (p.action !== 'windup' && p.action !== 'active') return;
  const heavy = p.attackKind === 'heavy';
  const spec = heavy ? COMBAT.heavy : COMBAT.light;
  const half = Math.acos(spec.cosHalf);
  if (p.action === 'windup') {
    // antecipação: contorno do alcance que vai crescendo
    g.lineStyle(heavy ? 2 : 1.5, PALN.ouro, 0.25 + p.actionProgress * 0.5);
    g.beginPath();
    g.arc(p.x, p.y, spec.range * (0.6 + 0.4 * p.actionProgress), ang - half, ang + half, false);
    g.strokePath();
  } else {
    // janela ativa: setor preenchido = área real de contato
    g.fillStyle(heavy ? PALN.ouro : PALN.marfim, heavy ? 0.28 : 0.22);
    g.slice(p.x, p.y, spec.range, ang - half, ang + half, false);
    g.fillPath();
  }
}

/** Fonte de 3 × 5 px de arte para números de dano (F5.6): uma linha por fileira, 1 = aceso. */
const DIGITS: Record<string, string[]> = {
  '0': ['111', '101', '101', '101', '111'], '1': ['010', '110', '010', '010', '111'], '2': ['111', '001', '111', '100', '111'],
  '3': ['111', '001', '011', '001', '111'], '4': ['101', '101', '111', '001', '001'], '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'], '7': ['111', '001', '010', '010', '010'], '8': ['111', '101', '111', '101', '111'],
  '9': ['111', '101', '111', '001', '111'],
};

/**
 * Número de dano em pixel art (F5.6): textura nítida gerada uma vez por valor e cor, com contorno escuro de 1 px
 * e fileira de baixo sombreada; 1 px de arte = 2 unidades de mundo, como personagens e tiles.
 */
export function pixelNumber(scene: Phaser.Scene, x: number, y: number, text: string, color: string, shade: string): Phaser.GameObjects.Image {
  const chars = [...text].filter((c) => DIGITS[c]);
  const key = `dmg_${chars.join('')}_${color}`;
  if (!scene.textures.exists(key)) {
    const w = chars.length * 4 + 1; const h = 7;
    const tex = scene.textures.createCanvas(key, w, h)!;
    const ctx = tex.getContext();
    const on = (cx: number, cy: number) => { const ch = chars[Math.floor(cx / 4)]; const col = cx % 4; return !!ch && col < 3 && cy >= 0 && cy < 5 && DIGITS[ch]![cy]![col] === '1'; };
    for (let py = 0; py < h; py++) for (let pxx = 0; pxx < w; pxx++) {
      const gx = pxx - 1; const gy = py - 1;
      if (on(gx, gy)) { ctx.fillStyle = gy === 4 ? shade : color; ctx.fillRect(pxx, py, 1, 1); continue; }
      let edge = false;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) if (gx + dx >= 0 && on(gx + dx, gy + dy)) edge = true;
      if (edge) { ctx.fillStyle = '#101219'; ctx.fillRect(pxx, py, 1, 1); }
    }
    tex.refresh();
    tex.setFilter(1);
  }
  return scene.add.image(Math.round(x / 2) * 2, Math.round(y / 2) * 2, key).setScale(2).setOrigin(0.5).setDepth(99999);
}

/**
 * Faísca de impacto em pixel art (F5.5): estrela de quatro pontas que pisca e lascas quadradas que voam
 * em oito direções. Com redução de movimento, só a estrela (sem lascas em voo).
 */
export function spark(scene: Phaser.Scene, x: number, y: number, color: number, reducedMotion: boolean): void {
  const g = scene.add.graphics().setDepth(99990);
  const cx = Math.round(x / 2) * 2; const cy = Math.round(y / 2) * 2;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]] as const;
  const dur = reducedMotion ? 140 : 260;
  const t0 = scene.time.now;
  const draw = () => {
    const k = Math.min(1, (scene.time.now - t0) / dur);
    g.clear();
    // estrela: cresce e some (2 px de arte de espessura)
    const arm = Math.round((4 + 6 * Math.min(1, k * 3)) / 2) * 2;
    const a = k < 0.5 ? 1 : 1 - (k - 0.5) * 2;
    g.fillStyle(0xffffff, a).fillRect(cx - 1, cy - arm, 2, arm * 2).fillRect(cx - arm, cy - 1, arm * 2, 2);
    g.fillStyle(color, a).fillRect(cx - 3, cy - 3, 6, 6);
    g.fillStyle(0xffffff, a).fillRect(cx - 1, cy - 1, 2, 2);
    if (!reducedMotion) {
      dirs.forEach(([dx, dy], i) => {
        const d = 6 + k * (i < 4 ? 18 : 13);
        const px = Math.round((cx + dx * d) / 2) * 2; const py = Math.round((cy + dy * d + k * k * 6) / 2) * 2;
        g.fillStyle(i % 2 ? color : 0xffffff, 1 - k).fillRect(px - 1, py - 1, 2, 2);
      });
    }
    if (k >= 1) { scene.events.off('update', draw); g.destroy(); }
  };
  scene.events.on('update', draw);
  draw();
}

/**
 * Iluminação localizada (perfil high): escuridão em RenderTexture fixa na câmera,
 * com aberturas na lanterna do personagem e nos braseiros acesos. Crise intensifica a escuridão.
 */
export class Lighting {
  private rt: Phaser.GameObjects.RenderTexture | null = null;
  private brush: Phaser.GameObjects.Image | null = null;
  constructor(private scene: Phaser.Scene) {}
  ensure(): boolean {
    const { width, height } = this.scene.scale;
    if (width < 1 || height < 1) return false;
    if (this.rt && this.rt.width === width && this.rt.height === height) return true;
    this.rt?.destroy();
    this.rt = this.scene.add.renderTexture(0, 0, width, height).setOrigin(0, 0).setScrollFactor(0).setDepth(90000);
    // F5.2: pincel macio sem contorno (a aura tinha um círculo tracejado que aparecia como anéis no chão)
    this.brush ??= this.scene.make.image({ key: 'fx_blot', add: false });
    return true;
  }
  /** reach (F5): raio da abertura em volta do personagem — neblina/escuridão do Reino dos Sonhos limitam a visão. */
  /** banks (F5.2): bancos de névoa ancorados no mundo, deslizando devagar (Bacia) — densidade irregular em vez de véu uniforme. */
  draw(v: PlayerView, darkness: number, tint: number, player: { x: number; y: number } = v.player, reach = 150, banks?: { timeMs: number; color: number }): void {
    if (!this.ensure()) return;
    const rt = this.rt!; const brush = this.brush!;
    const cam = this.scene.cameras.main;
    pinToScreen(rt, cam);
    rt.clear();
    rt.fill(tint, darkness);
    // mundo → tela com a rolagem já atualizada neste quadro (zoom em torno do centro da câmera)
    const c = cam as unknown as { clampX?: (x: number) => number; clampY?: (y: number) => number };
    const scrollX = c.clampX ? c.clampX(cam.scrollX) : cam.scrollX;
    const scrollY = c.clampY ? c.clampY(cam.scrollY) : cam.scrollY;
    const hole = (wx: number, wy: number, radius: number) => {
      const sx = (wx - scrollX - cam.width / 2) * cam.zoom + cam.width / 2;
      const sy = (wy - scrollY - cam.height / 2) * cam.zoom + cam.height / 2;
      brush.setDisplaySize(radius * 2 * cam.zoom, radius * 2 * cam.zoom);
      rt.erase(brush, sx, sy);
    };
    hole(player.x, player.y, reach);
    hole(player.x, player.y, reach * 0.6);
    for (const o of v.objects) if (o.kind === 'brazier' && o.lit) { hole(o.x, o.y, LIGHT_RADIUS * 1.5); hole(o.x, o.y, LIGHT_RADIUS); }
    if (banks) {
      const S = 230; const drift = banks.timeMs / 1000 * 9;
      const x0 = Math.floor((scrollX - S) / S); const y0 = Math.floor((scrollY - S) / S);
      const x1 = Math.ceil((scrollX + cam.width / cam.zoom + S) / S); const y1 = Math.ceil((scrollY + cam.height / cam.zoom + S) / S);
      brush.setTint(banks.color);
      for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) {
        const hsh = Math.abs(Math.sin(gx * 12.9898 + gy * 78.233) * 43758.5453) % 1;
        if (hsh < 0.45) continue;
        const wx = gx * S + ((drift * (0.6 + hsh)) % S); const wy = gy * S + hsh * S * 0.6;
        const sx = (wx - scrollX - cam.width / 2) * cam.zoom + cam.width / 2;
        const sy = (wy - scrollY - cam.height / 2) * cam.zoom + cam.height / 2;
        brush.setDisplaySize(S * 1.6 * cam.zoom, S * 0.9 * cam.zoom).setAlpha(0.25 + hsh * 0.3);
        rt.draw(brush, sx, sy);
      }
      brush.clearTint().setAlpha(1);
    }
  }
  destroy(): void { this.rt?.destroy(); this.rt = null; }
}

/**
 * F4.5 — camadas fixas na tela (vinheta, iluminação) têm scrollFactor 0, mas o Phaser ainda aplica o ZOOM da câmera
 * em torno do centro. Com zoom ≠ 1 elas escalavam: a vinheta virava faixa escura dentro da tela (zoom < 1) e as
 * aberturas de luz saíam de cima do personagem. Compensa escala e posição para mapear 1:1 em pixels de tela.
 */
export function pinToScreen(obj: Phaser.GameObjects.Components.Transform | null | undefined, cam: Phaser.Cameras.Scene2D.Camera): void {
  if (!obj) return;
  const z = cam.zoom || 1;
  obj.setScale(1 / z);
  obj.setPosition((cam.width / 2) * (1 - 1 / z), (cam.height / 2) * (1 - 1 / z));
}
