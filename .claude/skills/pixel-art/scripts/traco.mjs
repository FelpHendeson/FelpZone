// traco.mjs — desenho por formas planas numa grade de letras (sem luz automática).
// Você decide cada tom: preenche a forma com o tom base e depois pinta a luz e a sombra como formas próprias.
// No fim, `contornar()` põe o contorno em volta da silhueta (sel-out opcional no lado da luz).
//
//   import { Traco } from './traco.mjs';
//   const t = new Traco(26, 40);
//   t.poli('s', [[9,3],[15,1],[18,6],[14,11]]);   // polígono cheio (centro do pixel dentro)
//   t.lado('n', [[9,3],[15,1],[18,6],[14,11]], { de: 'direita', frac: 0.35 }); // sombra num lado da forma
//   t.linha('h', 9, 9, 8, 13); t.px(16, 8, 'e');
//   const rows = t.contornar('o', { selout: { de: 'cima-esquerda', tom: (l) => escuroDe[l] } });

export class Traco {
  constructor(w, h) { this.w = w; this.h = h; this.g = Array.from({ length: h }, () => Array(w).fill('.')); }

  px(x, y, l) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.g[y][x] = l; return this; }
  get(x, y) { return this.g[y]?.[x] ?? '.'; }

  /** Pixels cujo centro cai dentro do polígono. */
  dentro(pts) {
    const out = [];
    const ys = pts.map((p) => p[1]), xs = pts.map((p) => p[0]);
    for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(this.h - 1, Math.ceil(Math.max(...ys))); y++)
      for (let x = Math.max(0, Math.floor(Math.min(...xs))); x <= Math.min(this.w - 1, Math.ceil(Math.max(...xs))); x++) {
        const px = x + 0.5, py = y + 0.5;
        let ins = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [xi, yi] = pts[i], [xj, yj] = pts[j];
          if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) ins = !ins;
        }
        if (ins) out.push([x, y]);
      }
    return out;
  }

  poli(l, pts, { so } = {}) { for (const [x, y] of this.dentro(pts)) if (!so || so.includes(this.get(x, y))) this.px(x, y, l); return this; }

  /** Pinta a faixa de um lado da forma (fração da largura/altura): luz à esquerda/em cima, sombra à direita/embaixo. */
  lado(l, pts, { de = 'direita', frac = 0.33, so } = {}) {
    const cel = this.dentro(pts);
    // por linha (esquerda/direita) ou por coluna (cima/baixo), para acompanhar a forma
    const porLinha = de === 'direita' || de === 'esquerda';
    const grupos = new Map();
    for (const [x, y] of cel) { const k = porLinha ? y : x; (grupos.get(k) ?? grupos.set(k, []).get(k)).push(porLinha ? x : y); }
    for (const [k, vs] of grupos) {
      const a = Math.min(...vs), b = Math.max(...vs), n = Math.max(1, Math.round((b - a + 1) * frac));
      for (const v of vs) {
        const hit = de === 'direita' || de === 'baixo' ? v > b - n : v < a + n;
        const [x, y] = porLinha ? [v, k] : [k, v];
        if (hit && (!so || so.includes(this.get(x, y)))) this.px(x, y, l);
      }
    }
    return this;
  }

  /** Sombra projetada por uma forma que está NA FRENTE: os pixels logo ao lado (dx,dy) dela, que não são dela, escurecem via mapa. */
  sombra(pts, mapa, dx = 1, dy = 0) {
    const dentro = new Set(this.dentro(pts).map(([x, y]) => x + ',' + y));
    for (const k of dentro) {
      const [x, y] = k.split(',').map(Number), nx = x + dx, ny = y + dy;
      if (dentro.has(nx + ',' + ny)) continue;
      const c = this.get(nx, ny);
      if (c !== '.' && mapa[c]) this.px(nx, ny, mapa[c]);
    }
    return this;
  }

  /** Linha de Bresenham (mechas, costuras, cabos). */
  linha(l, x0, y0, x1, y1) {
    let dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx + dy;
    for (;;) { this.px(x0, y0, l); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
    return this;
  }

  /** Grade de texto colada numa posição ('.' não pinta). */
  carimbo(x0, y0, rows) { rows.forEach((r, y) => [...r].forEach((c, x) => c !== '.' && this.px(x0 + x, y0 + y, c))); return this; }

  /** Contorno externo. selout.tom(letraVizinha) devolve a letra do contorno no lado da luz. */
  contornar(o = 'o', { selout } = {}) {
    const g = this.g.map((r) => [...r]);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (this.g[y][x] !== '.') continue;
      const viz = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [dx, dy, this.get(x + dx, y + dy)]).filter(([, , c]) => c !== '.');
      if (!viz.length) continue;
      const luz = selout && viz.every(([dx, dy]) => dx > 0 || dy > 0); // cheio só à direita/abaixo → este pixel está no lado de cima-esquerda
      g[y][x] = luz ? selout.tom(viz[0][2]) ?? o : o;
    }
    this.g = g;
    return this.g.map((r) => r.join(''));
  }
  rows() { return this.g.map((r) => r.join('')); }
}
