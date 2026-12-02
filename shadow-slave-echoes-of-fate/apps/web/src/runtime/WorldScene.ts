import Phaser from 'phaser';
import { mapById } from '@eof/content';
import { TILE, LIGHT_RADIUS, LIVE_PHASES, type PlayerView, type ViewEntity } from '@eof/engine';
import { BellRig, PixelCreatureRig, PixelHumanRig, objectKey, registerTextures, tileKey, PALN, type Realm } from '@eof/visual';
import type { GameRuntime } from './GameRuntime';
import { Lighting, buildExitMarkers, drawCombatOverlay, pinToScreen, pixelNumber, spark } from './sceneFx';
import { CombatFeel } from './combatFeel';
import { Ambient, buildGround } from './atmosphere';

const seedOf = (id: string) => { let h = 7; for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 100003; return h; };

type Rig = PixelHumanRig | PixelCreatureRig;

/**
 * Apresentação pura: lê snapshots (PlayerView) e interpola; nunca aplica dano ou colisão (COM-06).
 */
export class WorldScene extends Phaser.Scene {
  private rt!: GameRuntime;
  private mapLayer: Phaser.GameObjects.Container | null = null;
  private mapKey = '';
  private rigs = new Map<string, Rig>();
  private objs = new Map<string, Phaser.GameObjects.Image>();
  private glows = new Map<string, Phaser.GameObjects.Image>();
  private vignette: Phaser.GameObjects.Graphics | null = null;
  private floaters: { text: Phaser.GameObjects.Text | Phaser.GameObjects.Image; life: number }[] = [];
  private seen = new Set<string>();
  private quality: 'low' | 'high' = 'high';
  private camTarget = new Phaser.Math.Vector2();
  private mapSize = { w: 0, h: 0 };

  /** Limites da câmera: mapas menores que a viewport ficam centralizados (sem faixa vazia num lado). */
  private applyBounds(): void {
    const cam = this.cameras.main;
    if (!this.mapSize.w) return;
    const vw = cam.width / cam.zoom; const vh = cam.height / cam.zoom;
    const bw = Math.max(this.mapSize.w + TILE * 4, vw); const bh = Math.max(this.mapSize.h + TILE * 4, vh);
    cam.setBounds(this.mapSize.w / 2 - bw / 2, this.mapSize.h / 2 - bh / 2, bw, bh);
  }
  private shakeUntil = 0;
  private exitLayer: Phaser.GameObjects.Container | null = null;
  private combatFx: Phaser.GameObjects.Graphics | null = null;
  private cursorFx: Phaser.GameObjects.Graphics | null = null;
  private lighting: Lighting | null = null;
  private markFx: Phaser.GameObjects.Graphics | null = null;
  private heardFx: Phaser.GameObjects.Graphics | null = null;
  private fade = new Map<string, number>();
  private senseFx: Phaser.GameObjects.Graphics | null = null;
  private abilityLabels = new Map<string, Phaser.GameObjects.Text>();
  /** F5: ondas dos marcos, chamados da matilha e marcas de voz roubada (sinais visuais, nunca só áudio) */
  private f5Fx: Phaser.GameObjects.Graphics | null = null;
  /** F5.2: rastro do golpe, impacto, essência absorvida, barras de vida */
  private feel: CombatFeel | null = null;
  private baseZoom = 1;
  /** F5.7: tiles de água para trocar o quadro da ondulação (chave do quadro 0). */
  private waterTiles: { img: Phaser.GameObjects.Image; key0: string }[] = [];
  private waterFrame = 0;
  /** F5.7: posição contínua da câmera; a rolagem aplicada é arredondada ao pixel de tela. */
  private camPos: { x: number; y: number } | null = null;
  private ambient: Ambient | null = null;
  private rigWeapon = new Map<string, 'cano' | 'haste' | null>();
  private waves: { x: number; y: number; dx: number; dy: number; t0: number; mapId: string }[] = [];
  private calls: { x: number; y: number; t0: number; mapId: string }[] = [];

  constructor() { super('world'); }

  init(data: { runtime: GameRuntime }): void { this.rt = data.runtime; }

  create(): void {
    this.quality = this.rt.settings.quality;
    registerTextures(this, this.quality);
    this.cameras.main.setBackgroundColor(PALN.abismo ?? 0x101219);
    this.vignette = this.add.graphics().setScrollFactor(0).setDepth(100000);
    this.combatFx = this.add.graphics().setDepth(99980);
    this.feel = new CombatFeel(this);
    this.ambient = new Ambient(this, this.quality);
    this.cursorFx = this.add.graphics().setDepth(99990);
    this.markFx = this.add.graphics().setDepth(-4900);
    this.senseFx = this.add.graphics().setDepth(99970);
    if (this.quality === 'high') this.lighting = new Lighting(this);
    this.scale.on('resize', () => this.layoutCamera());
    this.layoutCamera();
    this.game.canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.rt.pause('contextlost'); });
    this.game.canvas.addEventListener('webglcontextrestored', () => { this.mapKey = ''; });
  }

  /** Zoom adaptável: não altera alcance (lógica é em unidades de mundo). */
  private layoutCamera(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    // Portrait is a cropped playing field, not a miniature of the entire desktop map.
    const raw = w < h ? Phaser.Math.Clamp(w / 260, 1.1, 2.2) : Phaser.Math.Clamp(Math.min(w / 560, h / 360), 0.85, 3);
    // F5.7: escala inteira — 1 px de arte = 2 unidades, então zoom em múltiplos de 0,5 dá um número inteiro de
    // pixels de tela por pixel de arte (sem pixels de larguras diferentes). Abaixo de 1 não há múltiplo útil.
    const zoom = raw >= 1 ? Math.floor(raw * 2) / 2 : raw;
    this.baseZoom = zoom;
    this.cameras.main.setZoom(zoom);
    this.applyBounds();
    this.drawVignette();
    pinToScreen(this.vignette, this.cameras.main);
  }

  private drawVignette(): void {
    const g = this.vignette;
    if (!g) return;
    g.clear();
    const w = this.scale.width; const h = this.scale.height;
    const steps = this.quality === 'high' ? 10 : 4;
    for (let i = 0; i < steps; i++) {
      const t = i / steps;
      g.lineStyle(Math.max(w, h) * 0.06, 0x101219, 0.05 + t * 0.04);
      g.strokeEllipse(w / 2, h / 2, w * (1.25 - t * 0.04) + i * 30, h * (1.25 - t * 0.04) + i * 30);
    }
  }

  private realmOf(mapId: string): Realm { const r = mapById[mapId]?.realm; return r === 'desperto' ? 'desperto' : r === 'sonhos' ? 'sonhos' : 'pesadelo'; }

  private buildMap(v: PlayerView): void {
    const def = mapById[v.mapId];
    if (!def) return;
    const openKey = v.objects.filter((o) => o.open).map((o) => o.id).join(',');
    const key = `${v.mapId}|${openKey}|${v.collapsed}`;
    if (key === this.mapKey) return;
    const changedMap = !this.mapKey.startsWith(`${v.mapId}|`);
    this.mapKey = key;
    this.mapLayer?.destroy();
    const realm = this.realmOf(v.mapId);
    const c = this.add.container(0, 0).setDepth(-10000);
    this.waterTiles = [];
    const grateOpen = v.objects.some((o) => o.kind === 'grate' && o.open);
    const gateOpen = v.objects.some((o) => o.kind === 'gate' && o.open);
    const gapOpen = v.objects.some((o) => o.kind === 'gap' && o.open);
    const citadelOpen = v.objects.some((o) => o.kind === 'citadel_gate' && o.open);
    def.tiles.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const ch = row[x]!;
        const open = ch === 'G' ? grateOpen : ch === 'P' ? gateOpen : ch === 'X' ? gapOpen : ch === 'D' ? citadelOpen : false;
        const k = tileKey(ch, realm, x, y, { open, collapsed: v.collapsed, below: def.tiles[y + 1]?.[x], above: def.tiles[y - 1]?.[x], left: row[x - 1], right: row[x + 1] });
        const img = this.add.image(x * TILE, y * TILE, k).setOrigin(0, 0);
        if (ch === '~') { this.waterTiles.push({ img, key0: k }); if (this.waterFrame) img.setTexture(k.slice(0, -1) + '1'); }
        c.add(img);
      }
    });
    // F5.2: variação de chão por área e sombra de contato das paredes (tira a cara de grade)
    c.add(buildGround(this, def, realm, seedOf(v.mapId)));
    // F4.5: borda externa legível — além das paredes há "fora do mapa", não um defeito de render.
    // Sombra projetada pelas muralhas + faixa de pedra bruta, desenhadas sob o mapa.
    const mw = (def.tiles[0]?.length ?? 0) * TILE; const mh = def.tiles.length * TILE;
    const edge = this.add.graphics();
    edge.fillStyle(0x07080b, 1).fillRect(-TILE * 8, -TILE * 8, mw + TILE * 16, mh + TILE * 16);
    for (let i = 0; i < 6; i++) edge.lineStyle(10, 0x1b1e27, 0.5 - i * 0.07).strokeRect(-6 - i * 10, -6 - i * 10, mw + 12 + i * 20, mh + 12 + i * 20);
    c.addAt(edge, 0);
    this.mapLayer = c;
    if (v.mapId === 'campo_testes') {
      const passage = this.add.graphics();
      passage.lineStyle(2, 0x88d9e0, 0.7).strokeRect(12 * TILE, 6 * TILE, TILE, 2 * TILE);
      c.add(passage);
      for (const [x, y, text] of [[12.5, 5.3, 'PASSAGEM'], [5.5, 9.7, 'SACO DE TREINO'], [16.5, 4.7, 'CRIATURA DE TESTE'], [5.5, 1.3, 'REGISTROS OCULTOS']] as const) {
        c.add(this.add.text(x * TILE, y * TILE, text, { fontFamily: 'Georgia, serif', fontSize: '9px', color: '#b7c7ce', stroke: '#101219', strokeThickness: 3 }).setOrigin(0.5));
      }
    }
    this.exitLayer?.destroy();
    this.exitLayer = buildExitMarkers(this, v);
    const w = def.tiles[0]!.length * TILE;
    const h = def.tiles.length * TILE;
    this.mapSize = { w, h };
    this.applyBounds();
    if (changedMap) {
      for (const r of this.rigs.values()) r.destroy();
      this.rigs.clear();
      for (const o of this.objs.values()) o.destroy();
      this.objs.clear();
      for (const g of this.glows.values()) g.destroy();
      this.glows.clear();
      this.fade.clear();
      if (!this.rt.settings.reducedMotion) this.cameras.main.fadeIn(250, 16, 18, 25);
      this.cameras.main.centerOn(v.player.x, v.player.y);
    }
  }

  private syncObjects(v: PlayerView): void {
    const live = new Set<string>();
    for (const o of v.objects) {
      if (o.kind === 'grate' || o.kind === 'gate' || o.kind === 'gap' || o.kind === 'citadel_gate') continue; // desenhados como tiles
      live.add(o.id);
      const k = objectKey(o.kind, { lit: o.lit, open: o.open });
      let img = this.objs.get(o.id);
      if (!img) { img = this.add.image(o.x, o.y, k); this.objs.set(o.id, img); }
      if (img.texture.key !== k) img.setTexture(k);
      img.setDepth(o.y - 8);
      const prompt = v.interactPrompt?.objectId === o.id;
      img.setTint(prompt ? 0xfff2c4 : 0xffffff);
      if (o.kind === 'gateway') {
        // F5: luz parada da âncora (pulsa devagar só sem redução de movimento)
        let g = this.glows.get(o.id);
        if (!g) {
          g = this.add.image(o.x, o.y, 'fx_aura').setBlendMode(Phaser.BlendModes.ADD).setTint(0xb9c8ec).setDepth(o.y - 9);
          g.setDisplaySize(140, 140).setAlpha(0.45);
          this.glows.set(o.id, g);
        }
        if (!this.rt.settings.reducedMotion) g.setAlpha(0.38 + Math.sin(this.time.now / 900) * 0.08);
      }
      if (o.kind === 'brazier') {
        let g = this.glows.get(o.id);
        if (o.lit && !g) {
          g = this.add.image(o.x, o.y, 'fx_aura').setBlendMode(Phaser.BlendModes.ADD).setTint(0xffb060).setDepth(o.y - 9);
          g.setDisplaySize(LIGHT_RADIUS * 2, LIGHT_RADIUS * 2).setAlpha(0.35);
          this.glows.set(o.id, g);
          if (this.quality === 'high') {
            const flame = this.add.image(o.x, o.y - 6, 'fx_flame').setDepth(o.y + 1).setBlendMode(Phaser.BlendModes.ADD);
            this.tweens.add({ targets: flame, scaleY: { from: 0.85, to: 1.15 }, alpha: { from: 0.75, to: 1 }, duration: 260, yoyo: true, repeat: -1 });
            this.glows.set(`${o.id}_flame`, flame);
          }
        }
        if (g && this.quality === 'high' && !this.rt.settings.reducedMotion) g.setAlpha(0.3 + Math.sin(this.time.now / 180) * 0.04);
      }
    }
    for (const [id, img] of this.objs) if (!live.has(id)) { img.destroy(); this.objs.delete(id); }
  }

  private interp(e: ViewEntity, alpha: number): ViewEntity {
    const p = this.rt.prevPositions.get(e.id);
    if (!p || Math.hypot(p.x - e.x, p.y - e.y) > 48) return e;
    return { ...e, x: p.x + (e.x - p.x) * alpha, y: p.y + (e.y - p.y) * alpha };
  }

  private syncActors(v: PlayerView, dt: number): void {
    const alpha = this.rt.loop.alpha;
    const all: ViewEntity[] = [v.player, ...v.entities.filter((e) => e.perception !== 'heard')];
    const live = new Set<string>();
    this.drawHeard(v);
    for (const raw of all) {
      if (raw.kind === 'player' && !LIVE_PHASES.includes(v.phase) && v.phase !== 'ended') continue;
      live.add(raw.id);
      const e = this.interp(raw, alpha);
      // F5.3: humanos em pixel art 3/4; a arma da mão vem do inventário (cano no Pesadelo, haste na Bacia)
      const weapon: 'cano' | 'haste' | null = e.kind === 'player'
        ? (v.inventory.some((i) => i.itemId === 'haste') ? 'haste' : v.inventory.some((i) => i.itemId === 'cano') ? 'cano' : null)
        : e.id === 'neral' ? 'cano' : e.id === 'brann' ? 'haste' : null;
      let rig = this.rigs.get(e.id);
      if (rig && e.kind !== 'creature' && this.rigWeapon.get(e.id) !== weapon) { rig.destroy(); this.rigs.delete(e.id); rig = undefined; }
      if (!rig) {
        this.rigWeapon.set(e.id, weapon);
        // F5.3: criaturas e o saco de treino também em pixel art (BellRig garante a textura do arco do Sineiro)
        if (e.speciesId === 'cre_bell' && !this.textures.exists('fx_sweep')) new BellRig(this, { quality: this.quality }).destroy();
        rig = e.kind === 'creature'
          ? new PixelCreatureRig(this, e.speciesId ?? 'cre_salt')
          : new PixelHumanRig(this, { id: e.id, appearance: e.appearance ?? { body: 1, hair: 0, skin: 1, hairColor: 0 }, outfit: e.kind === 'player' ? 'player' : e.id, weapon, player: e.kind === 'player' });
        this.rigs.set(e.id, rig);
      }
      rig.update(e, dt, this.time.now, this.rt.settings.reducedMotion);
      // F4.5: quem entra no campo de visão aparece gradualmente (antes "piscava")
      const f = Math.min(1, (this.fade.get(e.id) ?? (e.kind === 'player' ? 1 : 0)) + dt / 260);
      this.fade.set(e.id, f);
      rig.container.setAlpha(f);
    }
    // quem sai da visão some aos poucos NA ÚLTIMA POSIÇÃO VISTA (nenhuma posição nova é revelada)
    for (const [id, rig] of this.rigs) {
      if (live.has(id)) continue;
      if (rig instanceof PixelCreatureRig) rig.hideTelegraph();
      const f = (this.fade.get(id) ?? 1) - dt / 320;
      if (f <= 0) { rig.destroy(); this.rigs.delete(id); this.fade.delete(id); continue; }
      this.fade.set(id, f);
      rig.container.setAlpha(f);
    }
  }

  /** Só ouvido: ondas no ponto aproximado do som, sem corpo nem nome (estáticas com redução de movimento). */
  private drawHeard(v: PlayerView): void {
    const g = this.heardFx ??= this.add.graphics().setDepth(99950);
    g.clear();
    const reduced = this.rt.settings.reducedMotion;
    for (const e of v.entities) {
      if (e.perception !== 'heard') continue;
      const color = e.kind === 'creature' ? 0xd47b72 : 0xa9b6c8;
      for (let i = 0; i < 2; i++) {
        const ph = reduced ? 0.5 + i * 0.3 : ((this.time.now / 700) + i * 0.5) % 1;
        g.lineStyle(2, color, 0.55 * (1 - ph)).strokeCircle(e.x, e.y, 10 + ph * 22);
      }
    }
  }

  private handleEvents(v: PlayerView): void {
    for (const ev of v.recentEvents) {
      if (this.seen.has(ev.id)) continue;
      this.seen.add(ev.id);
      if (ev.type === 'hit') {
        const target = ev.data?.['target'];
        const ent = target === 'player' ? v.player : v.entities.find((x) => x.id === target);
        if (!ent) continue;
        const dmg = Number(ev.data?.['damage'] ?? 0);
        // F5.6: número em pixel art (dano no jogador em vermelho; no alvo, marfim; pesado em ouro)
        const heavyHit = ev.data?.['kind'] === 'heavy' && target !== 'player';
        const t = pixelNumber(this, ent.x, ent.y - (ent.kind === 'creature' ? 30 : 56), dmg.toFixed(0), target === 'player' ? '#E0867A' : heavyHit ? '#F0DCAE' : '#F1EAD9', target === 'player' ? '#9C4A42' : heavyHit ? '#B5853F' : '#9A927F');
        this.floaters.push({ text: t, life: 700 });
        spark(this, ent.x, ent.y - 6, target === 'player' ? PALN.perigo : PALN.marfim, this.rt.settings.reducedMotion);
        if (target === 'player') { this.hurtFlash(); if (!this.rt.settings.reducedMotion) this.shakeUntil = this.time.now + 120; }
        else if (!this.rt.settings.reducedMotion) this.shakeUntil = this.time.now + (ev.data?.['kind'] === 'heavy' ? 110 : 60);
        if (ev.actorId === 'player' && target !== 'player') {
          this.feel?.impact(ev.data?.['kind'] === 'heavy', this.rt.settings.reducedMotion);
          if (ev.data?.['kind'] === 'heavy') spark(this, ent.x, ent.y - 6, 0xf0dcae, this.rt.settings.reducedMotion);
        }
      }
      if (ev.type === 'creatureSlain' && typeof ev.data?.['x'] === 'number') this.feel?.absorb(Number(ev.data['x']), Number(ev.data['y']), this.rt.settings.reducedMotion);
      if (ev.type === 'blocked') {
        const t = this.add.text(v.player.x, v.player.y - 30, 'bloqueado', { fontFamily: 'Georgia, serif', fontSize: '11px', color: '#B7A078', stroke: '#101219', strokeThickness: 3 }).setOrigin(0.5).setDepth(99999);
        this.floaters.push({ text: t, life: 600 });
      }
      if (ev.type === 'miss') {
        const tip = { x: v.player.x + v.player.fx * 44, y: v.player.y + v.player.fy * 44 };
        const t = this.add.text(tip.x, tip.y - 10, 'errou', { fontFamily: 'Georgia, serif', fontSize: '10px', color: '#8E877B', stroke: '#101219', strokeThickness: 3 }).setOrigin(0.5).setDepth(99999);
        this.floaters.push({ text: t, life: 500 });
      }
      if (ev.type === 'blocked') spark(this, v.player.x + v.player.fx * 14, v.player.y + v.player.fy * 14, PALN.ouro, this.rt.settings.reducedMotion);
      if (ev.type === 'abilityUsed' && ev.actorId === 'player') {
        const t = this.add.text(v.player.x, v.player.y - 34, String(ev.data?.['name'] ?? 'Habilidade'), { fontFamily: 'Georgia, serif', fontSize: '11px', color: '#C4D7FF', stroke: '#101219', strokeThickness: 3 }).setOrigin(0.5).setDepth(99999);
        this.floaters.push({ text: t, life: 900 });
        spark(this, v.player.x, v.player.y - 8, 0xa9c4f0, this.rt.settings.reducedMotion);
      }
      if (ev.type === 'markerRung' && typeof ev.data?.['x'] === 'number') {
        this.waves.push({ x: Number(ev.data['x']), y: Number(ev.data['y']), dx: Number(ev.data['dx'] ?? 0), dy: Number(ev.data['dy'] ?? 0), t0: this.time.now, mapId: v.mapId });
      }
      if (ev.type === 'packCall' && ev.data?.['map'] === v.mapId) {
        this.calls.push({ x: Number(ev.data['x']), y: Number(ev.data['y']), t0: this.time.now, mapId: v.mapId });
      }
      if (ev.type === 'lineSensed') {
        const t = this.add.text(v.player.x, v.player.y - 40, ev.data?.['who'] === 'criatura' ? 'a linha foi tocada' : 'alguém cruzou a linha', { fontFamily: 'Georgia, serif', fontSize: '11px', color: '#EDE7D8', stroke: '#101219', strokeThickness: 3 }).setOrigin(0.5).setDepth(99999);
        this.floaters.push({ text: t, life: 1100 });
      }
      if (ev.type === 'hitEvaded') {
        const t = this.add.text(v.player.x, v.player.y - 30, 'esquivou', { fontFamily: 'Georgia, serif', fontSize: '11px', color: '#8A9FC8', stroke: '#101219', strokeThickness: 3 }).setOrigin(0.5).setDepth(99999);
        this.floaters.push({ text: t, life: 600 });
      }
    }
    if (this.seen.size > 400) this.seen = new Set([...this.seen].slice(-150));
  }

  /**
   * F5 — sinais da Bacia, só leitura da PlayerView/eventos:
   *  - marco tocado: anéis concêntricos no marco + uma "onda" que corre ~6 tiles na direção do caminho (forma, não só som);
   *  - chamado da matilha: anéis vermelhos no ponto aproximado de onde veio o badalo;
   *  - voz roubada: círculo tracejado com barra sobre quem está calado.
   * Estáticos (última fase) com redução de movimento.
   */
  private drawF5Fx(v: PlayerView): void {
    const g = this.f5Fx ??= this.add.graphics().setDepth(99940);
    g.clear();
    const now = this.time.now; const reduced = this.rt.settings.reducedMotion;
    this.waves = this.waves.filter((w) => now - w.t0 < 4200 && w.mapId === v.mapId);
    for (const w of this.waves) {
      const k = reduced ? 0.6 : (now - w.t0) / 4200;
      for (let i = 0; i < 3; i++) g.lineStyle(2, 0xe9d9a8, 0.6 * (1 - k)).strokeCircle(w.x, w.y, 14 + i * 10 + k * 26);
      if (w.dx !== 0 || w.dy !== 0) {
        for (let i = 0; i < 5; i++) {
          const d = 40 + ((reduced ? i * 0.2 : (k * 1.6 + i * 0.2) % 1)) * 190;
          const px = w.x + w.dx * d; const py = w.y + w.dy * d;
          const nx = -w.dy; const ny = w.dx;
          g.lineStyle(3, 0xe9d9a8, 0.75 * (1 - k * 0.7));
          g.beginPath(); g.moveTo(px + nx * 10 - w.dx * 6, py + ny * 10 - w.dy * 6); g.lineTo(px, py); g.lineTo(px - nx * 10 - w.dx * 6, py - ny * 10 - w.dy * 6); g.strokePath();
        }
      }
    }
    this.calls = this.calls.filter((c) => now - c.t0 < 1600 && c.mapId === v.mapId);
    for (const c of this.calls) {
      const k = reduced ? 0.5 : (now - c.t0) / 1600;
      for (let i = 0; i < 2; i++) g.lineStyle(2, 0xd47b72, 0.7 * (1 - k)).strokeCircle(c.x, c.y, 16 + i * 14 + k * 40);
    }
    for (const e of v.entities) {
      if (!e.muted || e.perception !== 'seen') continue;
      g.lineStyle(1.5, 0x8a9fc8, 0.9).strokeCircle(e.x, e.y - 26, 7);
      g.lineBetween(e.x - 5, e.y - 21, e.x + 5, e.y - 31);
    }
  }

  /**
   * Efeitos de habilidade (F4.5), só leitura da PlayerView: Linha de Sal (grãos na soleira), Pegadas Frescas
   * (pegadas/garras por idade) e Engolir o Som (halo fosco); low e high
   * enquanto a percepção dura (estáticos com redução de movimento).
   */
  private drawAbilityFx(v: PlayerView): void {
    const mg = this.markFx; const sg = this.senseFx;
    if (!mg || !sg) return;
    mg.clear(); sg.clear();
    const live = new Set<string>();
    const reduced = this.rt.settings.reducedMotion;
    const pulse = reduced ? 1 : 0.75 + Math.sin(this.time.now / 260) * 0.25;
    // Linha de Sal: grãos claros riscados na soleira; some aos poucos conforme o sal se espalha
    for (const mk of v.abilityFx.marks) {
      const a = 0.35 + 0.65 * mk.ratio;
      mg.fillStyle(0xe8e4da, 0.08 * a).fillRect(mk.x, mk.y, mk.w, mk.h);
      const horiz = mk.w >= mk.h;
      const cx = mk.x + mk.w / 2; const cy = mk.y + mk.h / 2;
      for (let i = 0; i < 46; i++) {
        const t = ((i * 37) % 46) / 46; const j = (((i * 53) % 17) / 17 - 0.5) * 7;
        const gx = horiz ? mk.x + 3 + t * (mk.w - 6) : cx + j; const gy = horiz ? cy + j : mk.y + 3 + t * (mk.h - 6);
        mg.fillStyle(0xf2efe6, (0.55 + ((i * 11) % 5) / 10) * a * pulse).fillRect(gx, gy, 2, 2);
      }
      mg.lineStyle(1, 0xf2efe6, 0.55 * a);
      if (horiz) mg.lineBetween(mk.x + 2, cy, mk.x + mk.w - 2, cy); else mg.lineBetween(cx, mk.y + 2, cx, mk.y + mk.h - 2);
      const key = `mark:${mk.name}`; live.add(key);
      let label = this.abilityLabels.get(key);
      if (!label) { label = this.add.text(cx, mk.y - 10, 'Linha de Sal', { fontFamily: 'Georgia, serif', fontSize: '9px', color: '#EDE7D8', stroke: '#101219', strokeThickness: 3 }).setOrigin(0.5).setDepth(99960); this.abilityLabels.set(key, label); }
      label.setAlpha(0.9 * a);
    }
    // Pegadas Frescas: pares de pegadas (pessoas) ou riscos de garra (criaturas), mais apagados quanto mais antigos
    const ta = Math.min(1, v.abilityFx.tracksRatio * 2);
    for (const pt of v.abilityFx.tracks) {
      const fresh = Math.max(0.15, 1 - pt.age / 25) * ta;
      const dx = pt.dx || 0; const dy = pt.dy || 1; const nx = -dy; const ny = dx;
      if (pt.kind === 'pessoa') {
        sg.fillStyle(0xd8cfbd, 0.75 * fresh);
        sg.fillEllipse(pt.x + nx * 4, pt.y + ny * 4, 5, 7).fillEllipse(pt.x - nx * 4 + dx * 6, pt.y - ny * 4 + dy * 6, 5, 7);
      } else {
        sg.lineStyle(2, 0xd47b72, 0.8 * fresh);
        for (const o of [-5, 0, 5]) sg.lineBetween(pt.x + nx * o, pt.y + ny * o, pt.x + nx * o + dx * 7, pt.y + ny * o + dy * 7);
      }
    }
    // Engolir o Som: halo fosco ao redor do personagem enquanto o silêncio dura
    if (v.abilityFx.silentRatio > 0) {
      const p = this.interp(v.player, this.rt.loop.alpha);
      const r = 20 + 10 * v.abilityFx.silentRatio;
      sg.lineStyle(3, 0x1d2433, 0.75).strokeCircle(p.x, p.y, r);
      sg.lineStyle(1, 0x9fb0c8, 0.5 * (reduced ? 1 : pulse)).strokeCircle(p.x, p.y, r + 4);
    }
    for (const [k, t] of this.abilityLabels) if (!live.has(k)) { t.destroy(); this.abilityLabels.delete(k); }
  }

  /** Dano recebido: borda vermelha no DOM (estática com redução de movimento). */
  private hurtFlash(): void {
    const el = this.game.canvas.parentElement;
    if (!el) return;
    el.classList.remove('hurt'); void el.offsetWidth; el.classList.add('hurt');
    window.setTimeout(() => el.classList.remove('hurt'), 420);
  }

  override update(_time: number, delta: number): void {
    // agulha do mouse em coordenadas de mundo (mira independente)
    const ptr = this.input.activePointer;
    const cam = this.cameras.main;
    const isTouch = (ptr?.event as PointerEvent | undefined)?.pointerType === 'touch' || ptr?.wasTouch;
    const mouseActive = ptr && !isTouch && this.rt.input.pointerInWorld && this.rt.input.lastDevice === 'keyboard' && !this.rt.state.modal && !this.rt.pauseReason;
    const world = mouseActive ? cam.getWorldPoint(ptr.x, ptr.y) : null;
    this.rt.frame(Math.min(delta, 250), world ? { x: world.x, y: world.y } : null);
    const v = this.rt.view;
    if (v.phase === 'creation') return;
    this.buildMap(v);
    this.syncObjects(v);
    this.syncActors(v, delta);
    this.handleEvents(v);
    this.feel?.observe(v, this.rt.settings.reducedMotion);
    this.drawAbilityFx(v);
    this.drawF5Fx(v);
    if (this.combatFx) {
      const t = this.rt.input.touch;
      const dx = world ? world.x - v.player.x : 0; const dy = world ? world.y - v.player.y : 0;
      const d = Math.hypot(dx, dy) || 1;
      const preview = t.aimAction && t.aimAction !== 'skill1' && t.aimAction !== 'skill2'
        ? { x: t.aimX, y: t.aimY, heavy: t.aimAction === 'attackHeavy', cancelled: t.aimCancelled }
        : world ? { x: dx / d, y: dy / d, heavy: v.player.attackKind === 'heavy', cancelled: false, mouse: true } : undefined;
      drawCombatOverlay(this.combatFx, this.interp(v.player, this.rt.loop.alpha), preview);
    }
    this.cursorFx?.clear();
    this.game.canvas.style.cursor = world ? 'none' : '';
    if (world && this.cursorFx) {
      const g = this.cursorFx;
      const target = v.entities.find((e) => e.kind === 'creature' && e.action !== 'dead' && e.perception === 'seen' && Math.hypot(e.x - world.x, e.y - world.y) < e.radius + 8);
      const x = world.x; const y = world.y; const r = 6 / cam.zoom;
      g.fillStyle(0x101219, 0.65).fillCircle(x, y, 8 / cam.zoom);
      g.lineStyle(1.5 / cam.zoom, target ? 0xe08a76 : 0xe7dfd0, 1).strokeCircle(x, y, r);
      g.fillStyle(0x101219, 0.8).fillCircle(x, y, 2 / cam.zoom);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.lineBetween(x + dx! * r * 1.5, y + dy! * r * 1.5, x + dx! * r * 2.4, y + dy! * r * 2.4);
    }
    for (const f of this.floaters) { f.life -= delta; f.text.y -= delta * 0.03; f.text.setAlpha(Math.max(0, f.life / 700)); }
    this.floaters = this.floaters.filter((f) => { if (f.life <= 0) { f.text.destroy(); return false; } return true; });
    // câmera segue jogador com suavização; shake curto só sem redução de movimento
    const alpha = this.rt.loop.alpha;
    const p = this.interp(v.player, alpha);
    this.camTarget.set(p.x, p.y);
    const lerp = this.rt.settings.reducedMotion ? 1 : 0.18;
    // F5.7: segue em posição contínua e aplica a rolagem arredondada ao pixel de tela (rolagem subpixel sem tremer
    // a pixel art); limites do mapa continuam valendo porque o Phaser recorta scrollX/Y após a atribuição
    const cp = this.camPos ??= { x: cam.scrollX, y: cam.scrollY };
    if (Math.abs(cp.x - cam.scrollX) > TILE * 4 || Math.abs(cp.y - cam.scrollY) > TILE * 4) { cp.x = cam.scrollX; cp.y = cam.scrollY; }
    cp.x += (this.camTarget.x - cam.width / 2 - cp.x) * lerp;
    cp.y += (this.camTarget.y - cam.height / 2 - cp.y) * lerp;
    let sx = cp.x; let sy = cp.y;
    if (this.time.now < this.shakeUntil) { sx += (Math.random() - 0.5) * 3; sy += (Math.random() - 0.5) * 3; }
    const z = cam.zoom;
    cam.scrollX = Math.round(sx * z) / z; cam.scrollY = Math.round(sy * z) / z;
    // F5.7: água animada (dois quadros); parada com redução de movimento
    const wf = this.rt.settings.reducedMotion ? 0 : Math.floor(this.time.now / 520) % 2;
    if (wf !== this.waterFrame) { this.waterFrame = wf; for (const t of this.waterTiles) t.img.setTexture(wf ? t.key0.slice(0, -1) + '1' : t.key0); }
    // F5.2: impacto — zoom curto somado ao zoom base (sem alterar alcance: lógica em unidades de mundo)
    const boost = this.feel?.zoomBoost() ?? 0;
    if (Math.abs(cam.zoom - this.baseZoom * (1 + boost)) > 1e-4) cam.setZoom(this.baseZoom * (1 + boost));
    this.feel?.draw(v, p);
    this.ambient?.update(v.realm === 'sonhos' ? 'sonhos' : v.realm === 'pesadelo' ? 'pesadelo' : 'desperto', seedOf(v.mapId), this.time.now, this.rt.settings.reducedMotion);
    // F4.5: iluminação desenhada DEPOIS de mover a câmera (antes ficava um quadro atrasada em relação ao personagem)
    if (this.lighting) {
      const night = v.phase === 'nightmare';
      const m = v.scenarioMinute ?? 0;
      if (v.realm === 'sonhos') {
        // F5: neblina clara (Bacia) ou escuridão (aqueduto); a abertura acompanha o alcance de visão da área
        this.lighting.draw(v, v.dark ? 0.8 : 0.42, v.dark ? 0x06070b : 0x5d6770, this.interp(v.player, alpha), v.dark ? v.sight * 0.8 : v.sight * 0.7,
          v.dark ? undefined : { timeMs: this.rt.settings.reducedMotion ? 0 : this.time.now, color: 0x8f9a9e });
      } else {
        const dark = night ? Math.min(0.72, 0.5 + (m >= 18 ? 0.1 : 0) + (m >= 24 ? 0.08 : 0)) : v.phase === 'symptoms' ? 0.22 : 0.12;
        const tint = night ? (m >= 18 ? 0x1a0c10 : 0x0b0c14) : 0x10141e;
        this.lighting.draw(v, dark, tint, this.interp(v.player, alpha));
      }
    }
    pinToScreen(this.vignette, cam);
  }
}
