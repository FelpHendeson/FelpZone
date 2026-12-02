// forja.mjs — monta o "bloco" de um sprite a partir de formas 3D simples e aplica luz, sombra projetada e contorno seletivo.
// O resultado é uma grade de letras (formato da skill) para ser RETOCADA À MÃO (olhos, mechas, brilhos).
//
// Uso como módulo:
//   import { Forja } from './forja.mjs';
//   const f = new Forja(32, 32, { luz: [-0.6, -0.7, 0.5] });
//   f.material('pele', ['k','n','s','S']);           // letras do escuro ao claro
//   f.elipsoide('pele', 15.5, 10, 6, 6);              // desenhadas em ordem: a última fica na frente
//   f.membro('azul', [10,17], [9,23], 1.4);
//   const rows = f.grade({ contorno: 'o', selout: true });

export class Forja {
  constructor(w, h, { luz = [-0.6, -0.7, 0.55], limiares } = {}) {
    this.w = w; this.h = h;
    const n = Math.hypot(...luz);
    this.luz = luz.map((v) => v / n);
    this.lim = limiares; // opcional: limiares por número de tons
    this.mat = new Map();
    this.px = Array.from({ length: h }, () => Array(w).fill(null)); // { m, n:[x,y,z], parte, extra }
    this.parte = 0;
  }
  /** mechas: { centro: [x,y], n: quantas mechas na volta toda } — linhas escuras radiais a partir do centro (cabelo, pelo). */
  material(nome, tons, { brilho = true, mechas } = {}) { this.mat.set(nome, { tons, brilho, mechas }); return this; }

  #pinta(x, y, m, n, extra = 0) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    this.px[y][x] = { m, n, parte: this.parte, extra };
  }

  /** Elipsoide (cabeça, tronco, mão). `corte(x,y)` opcional decide se o pixel entra. */
  elipsoide(m, cx, cy, rx, ry, { corte, extra = 0 } = {}) {
    this.parte++;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy;
      if (d > 1 || (corte && !corte(x, y))) continue;
      this.#pinta(x, y, m, [dx, dy, Math.sqrt(1 - d)], extra);
    }
    return this;
  }

  /** Cilindro entre dois pontos com raio (braço, perna, rabo de cachecol). */
  membro(m, [ax, ay], [bx, by], r, { extra = 0 } = {}) {
    this.parte++;
    const vx = bx - ax, vy = by - ay, L2 = vx * vx + vy * vy;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const px = x + 0.5, py = y + 0.5;
      const t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / L2));
      const qx = ax + vx * t, qy = ay + vy * t, dx = (px - qx) / r, dy = (py - qy) / r, d = dx * dx + dy * dy;
      if (d > 1) continue;
      this.#pinta(x, y, m, [dx, dy * 0.6, Math.sqrt(1 - Math.min(1, d))], extra);
    }
    return this;
  }

  /** Polígono plano com normal fixa (saia, faixa, capa). */
  poligono(m, pts, normal = [0, -0.2, 1], { extra = 0 } = {}) {
    this.parte++;
    const n = Math.hypot(...normal), nn = normal.map((v) => v / n);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const px = x + 0.5, py = y + 0.5;
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
      }
      if (inside) this.#pinta(x, y, m, nn, extra);
    }
    return this;
  }

  /** Força um pixel (retoque). */
  marca(x, y, letra) { (this.retoques ??= []).push([x, y, letra]); return this; }

  grade({ contorno = 'o', selout = true, sombraProjetada = true } = {}) {
    const { w, h, px, luz } = this;
    const tomDe = (p) => {
      const M = this.mat.get(p.m);
      const k = M.tons.length;
      // luz = direção PARA a fonte (ex.: [-0.6,-0.7,0.55] = cima-esquerda, um pouco à frente); z aponta para quem olha
      const i = p.n[0] * luz[0] + p.n[1] * luz[1] + p.n[2] * luz[2];
      // limiares quase binários: tom principal ocupa a maior parte do lado iluminado (anti-almofada)
      const lim = this.lim?.[k] ?? { 2: [0.1], 3: [-0.05, 0.62], 4: [-0.25, 0.12, 0.8], 5: [-0.35, -0.02, 0.45, 0.86] }[k] ?? [0];
      let t = 0;
      for (const l of lim) if (i > l) t++;
      if (!M.brilho && t === k - 1) t = k - 2; // material fosco: sem o tom mais claro
      t = Math.max(0, Math.min(k - 1, t + p.extra));
      return t;
    };
    const out = Array.from({ length: h }, () => Array(w).fill('.'));
    const tom = Array.from({ length: h }, () => Array(w).fill(-1));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const p = px[y][x];
      if (!p) continue;
      let t = tomDe(p);
      // sombra projetada: parte que está na frente logo acima (luz de cima) escurece um tom
      if (sombraProjetada) {
        const a = px[y - 1]?.[x];
        if (a && a.parte > p.parte && a.m !== p.m) { t = Math.max(0, t - 1); p.sombreado = true; }
      }
      const M = this.mat.get(p.m);
      if (M.mechas) {
        // fronteira entre mechas: o vizinho do lado da luz cai em outra mecha → este pixel escurece um tom
        const [cx, cy] = M.mechas.centro, n = M.mechas.n;
        const idx = (xx, yy) => Math.floor(((Math.atan2(yy + 0.5 - cy, xx + 0.5 - cx) / (2 * Math.PI)) + 1) * n) % n;
        const lx = x + (luz[0] < 0 ? -1 : 1);
        if (px[y][lx]?.m === p.m && idx(lx, y) !== idx(x, y) && t > 0) t -= 1;
        // brilho de faixa: anel de luz a ~40% do raio (o 'halo' do cabelo)
        const r = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
        if (M.mechas.halo && Math.abs(r - M.mechas.halo) < 0.7 && t === M.tons.length - 2 && (x + y) % 3) t += 1;
      }
      tom[y][x] = t;
      out[y][x] = this.mat.get(p.m).tons[t];
    }
    // linha interna: borda de uma parte que está ATRÁS de outra de material diferente vira o tom mais escuro dela
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const p = px[y][x];
      if (!p) continue;
      // só dos lados e embaixo: em cima a sombra projetada já resolve (senão escurece duas vezes)
      if (p.sombreado) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1]]) {
        const q = px[y + dy]?.[x + dx];
        if (q && q.m !== p.m && q.parte > p.parte && this.mat.get(p.m).tons.length > 2) { out[y][x] = this.mat.get(p.m).tons[0]; break; }
      }
    }
    // contorno externo com sel-out: do lado da luz, o contorno é o tom escuro do material vizinho; do lado da sombra, a cor do contorno
    const final = out.map((r) => [...r]);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (px[y][x]) continue;
      const viz = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [dx, dy, px[y + dy]?.[x + dx]]).filter(([, , q]) => q);
      if (!viz.length) continue;
      // lado da luz: o vizinho cheio está à direita/abaixo (o contorno fica em cima/esquerda do objeto)
      const towardLight = ([dx, dy]) => (dx > 0 && luz[0] < 0) || (dx < 0 && luz[0] > 0) || (dy > 0 && luz[1] < 0) || (dy < 0 && luz[1] > 0);
      // contorno do lado da luz: todos os vizinhos cheios estão do lado oposto à fonte
      const lit = selout && viz.every(towardLight);
      final[y][x] = lit ? this.mat.get(viz[0][2].m).tons[0] : contorno;
    }
    for (const [x, y, l] of this.retoques ?? []) if (final[y]) final[y][x] = l;
    return final.map((r) => r.join(''));
  }
}
