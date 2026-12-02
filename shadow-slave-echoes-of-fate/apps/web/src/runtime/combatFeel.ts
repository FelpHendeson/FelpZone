import type Phaser from 'phaser';
import { COMBAT, type PlayerView } from '@eof/engine';

/**
 * F5.2 — peso do combate, só na apresentação (a engine continua autoritativa; nada aqui muda tempos, dano ou colisão):
 *  - rastro do golpe do jogador no arco e alcance REAIS da arma, desenhado quando o golpe entra na janela ativa;
 *  - "punch" de câmera e faíscas no impacto (mais fortes no pesado);
 *  - criatura morta se desfaz em essência que flui até o personagem;
 *  - barra de vida sobre criaturas vistas e já feridas.
 * Com redução de movimento: sem zoom, sem partículas em voo (só o rastro, mais curto, e a barra de vida).
 */
interface Swipe { x: number; y: number; ang: number; range: number; half: number; t0: number; heavy: boolean }
interface Mote { x: number; y: number; t0: number; delay: number; ox: number; oy: number }

export class CombatFeel {
  private g: Phaser.GameObjects.Graphics;
  private swipes: Swipe[] = [];
  private motes: Mote[] = [];
  private lastAction = '';
  private punchUntil = 0;
  private punchStrength = 0;

  constructor(private scene: Phaser.Scene) {
    this.g = scene.add.graphics().setDepth(99960);
  }

  /** Detecta a entrada do golpe do jogador na janela ativa (transição de estado na view). */
  observe(v: PlayerView, reduced: boolean): void {
    const a = v.player.action;
    if (a === 'active' && this.lastAction !== 'active' && (v.player.attackKind === 'light' || v.player.attackKind === 'heavy')) {
      const heavy = v.player.attackKind === 'heavy';
      const spec = heavy ? COMBAT.heavy : COMBAT.light;
      this.swipes.push({ x: v.player.x, y: v.player.y, ang: Math.atan2(v.player.fy, v.player.fx), range: spec.range + 6, half: Math.acos(spec.cosHalf), t0: this.scene.time.now, heavy });
      if (reduced) this.swipes[this.swipes.length - 1]!.t0 -= 60;
    }
    this.lastAction = a;
  }

  /** Golpe que acertou: zoom curto (o mundo "trava" no impacto). */
  impact(heavy: boolean, reduced: boolean): void {
    if (reduced) return;
    this.punchUntil = this.scene.time.now + (heavy ? 140 : 90);
    this.punchStrength = heavy ? 0.035 : 0.018;
  }

  /** Criatura morta pelo jogador: essência sobe e corre até o personagem. */
  absorb(x: number, y: number, reduced: boolean): void {
    if (reduced) return;
    const now = this.scene.time.now;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      this.motes.push({ x, y, t0: now, delay: i * 30, ox: Math.cos(a) * (12 + (i % 3) * 6), oy: Math.sin(a) * (10 + (i % 4) * 4) - 10 });
    }
  }

  /** Zoom extra a somar ao zoom base da câmera neste quadro. */
  zoomBoost(): number {
    const now = this.scene.time.now;
    if (now >= this.punchUntil) return 0;
    return this.punchStrength * Math.sin(((this.punchUntil - now) / 140) * Math.PI);
  }

  draw(v: PlayerView, player: { x: number; y: number }): void {
    const g = this.g;
    g.clear();
    const now = this.scene.time.now;
    // F5.5: rastro do golpe em pixel art — meia-lua em quadrados de 2 unidades (1 px de arte), varrendo de um lado
    // ao outro do arco real; borda clara, miolo tingido, cauda que se desfaz em pontilhado
    this.swipes = this.swipes.filter((s) => now - s.t0 < (s.heavy ? 240 : 170));
    for (const s of this.swipes) {
      const k = (now - s.t0) / (s.heavy ? 240 : 170);
      const head = Math.min(1, k * 2.2); // a ponta varre o arco na primeira metade
      const tail = Math.max(0, k * 1.6 - 0.6); // a cauda alcança depois
      const thick = s.heavy ? 4 : 3;
      const edge = s.heavy ? 0xfff2d0 : 0xffffff; const core = s.heavy ? 0xe0b36a : 0xa9d8f0; const dim = s.heavy ? 0x9c6a3a : 0x5f86b0;
      const a0 = s.ang - s.half; const span = s.half * 2;
      const steps = Math.ceil((span * s.range) / 2);
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        if (u < tail || u > head) continue;
        const ang = a0 + span * u;
        const life = (u - tail) / Math.max(0.001, head - tail); // 0 = cauda, 1 = ponta
        for (let j = 0; j < thick; j++) {
          // afina nas pontas da meia-lua
          if (j > 0 && (u < 0.12 || u > 0.88) && j >= thick - 1) continue;
          const r = s.range - j * 2;
          const x = Math.round((s.x + Math.cos(ang) * r) / 2) * 2; const y = Math.round((s.y + Math.sin(ang) * r) / 2) * 2;
          if (life < 0.3 && ((x + y) / 2) % 2 === 0) continue; // cauda pontilhada
          const col = j === 0 ? edge : life < 0.35 ? dim : core;
          g.fillStyle(col, j === 0 ? 1 : 0.85).fillRect(x - 1, y - 1, 2, 2);
        }
      }
    }
    // essência absorvida: sobe, paira e corre até o personagem
    this.motes = this.motes.filter((m) => now - m.t0 - m.delay < 1100);
    for (const m of this.motes) {
      const t = (now - m.t0 - m.delay) / 1100;
      if (t < 0) continue;
      const rise = Math.min(1, t / 0.35);
      const fly = Math.max(0, (t - 0.35) / 0.65);
      const ex = m.x + m.ox * rise; const ey = m.y + m.oy * rise;
      const e = fly * fly;
      const x = ex + (player.x - ex) * e; const y = ey + (player.y - 8 - ey) * e;
      const qx = Math.round(x / 2) * 2; const qy = Math.round(y / 2) * 2;
      g.fillStyle(0xb9c8ec, 0.9 * (1 - fly * 0.6)).fillRect(qx - 2, qy - 2, 4, 4);
      g.fillStyle(0xffffff, 0.8 * (1 - fly)).fillRect(qx - 1, qy - 1, 2, 2);
    }
    // barra de vida das criaturas vistas e feridas (nunca de quem só foi ouvido)
    for (const e of v.entities) {
      if (e.kind !== 'creature' || e.perception !== 'seen' || e.action === 'dead' || e.speciesId === 'dummy' || e.hpRatio >= 0.999) continue;
      const w = 30; const x = e.x - w / 2; const y = e.y - e.radius - 14;
      g.fillStyle(0x101219, 0.8).fillRect(x - 1, y - 1, w + 2, 5);
      g.fillStyle(0xd47b72, 0.95).fillRect(x, y, w * Math.max(0, e.hpRatio), 3);
    }
  }
}
