#!/usr/bin/env node
// px.mjs — revisão de sprites em grade de texto. Sem dependências (só node:fs e node:zlib).
//
//   node px.mjs check  <sprite.json>              relatório de problemas (sai com 1 se houver erro)
//   node px.mjs render <sprite.json> [saida.png]  folha de revisão (padrão: ao lado do JSON)
//
// Formato do sprite (ver SKILL.md): { name, palette: {letra: "#rrggbb"}, outline?: [letras],
//   ramps?: [[letras do escuro ao claro]], frames: [{ name, ms?, rows: [strings] }] }
// '.' e espaço são transparentes.

import { readFileSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

// ------------------------------------------------------------------ cor
const hex = (h) => {
  const s = h.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
};
const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
/** OKLCh: L 0..100, C 0..~37, h graus. Lightness perceptual, melhor que média RGB. */
function oklch(h) {
  const [r, g, b] = hex(h).map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { L: L * 100, C: Math.hypot(A, B) * 100, h: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 };
}
const hueDiff = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };

/** OKLCh → #rrggbb; reduz o croma até caber no sRGB. */
function fromOklch(L, C, h) {
  for (let c = C; c >= 0; c -= 0.25) {
    const a = (c / 100) * Math.cos((h * Math.PI) / 180), b = (c / 100) * Math.sin((h * Math.PI) / 180), l0 = L / 100;
    const l = (l0 + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (l0 - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (l0 - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
    if (rgb.every((v) => v >= -0.0005 && v <= 1.0005))
      return '#' + rgb.map((v) => { v = Math.min(1, Math.max(0, v)); v = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055; return Math.round(v * 255).toString(16).padStart(2, '0'); }).join('');
  }
  return '#000000';
}

/** Gira o matiz h em direção ao alvo t, no máximo `deg` graus, pelo caminho mais curto. */
const toward = (h, t, deg) => { let d = ((t - h + 540) % 360) - 180; d = Math.max(-deg, Math.min(deg, d)); return (h + d + 360) % 360; };

/**
 * Rampa a partir de uma cor base (o tom do meio). Regras da pesquisa (Slynyrd, tutoriais de GBA):
 * sombras giram para o roxo (~300°), luzes para o amarelo (~90°), até ~20° por degrau;
 * croma máximo no meio, menor nas pontas; degraus de luminosidade maiores no escuro.
 */
function ramp(base, n = 5, shift = 18) {
  const c = oklch(base), mid = Math.floor((n - 1) / 2), out = [];
  for (let i = 0; i < n; i++) {
    const k = i - mid; // negativo = sombra
    const L = Math.max(8, Math.min(97, c.L + (k < 0 ? k * 13 : k * (c.L > 75 ? 6 : 10))));
    const h = k < 0 ? toward(c.h, 300, -k * shift) : toward(c.h, 90, k * shift * 0.8);
    const C = c.C * (1 - Math.abs(k) * 0.16) * (k > 0 && L > 88 ? 0.6 : 1);
    out.push(fromOklch(L, C, h));
  }
  return out;
}

// ------------------------------------------------------------------ leitura
const CLEAR = new Set(['.', ' ']);
function load(path) {
  const s = JSON.parse(readFileSync(path, 'utf8'));
  if (!s.palette || !Array.isArray(s.frames) || !s.frames.length) throw new Error('sprite precisa de palette e frames');
  return s;
}
const at = (rows, x, y) => (y >= 0 && y < rows.length && x >= 0 && x < rows[y].length ? rows[y][x] : '.');
const solid = (ch) => !CLEAR.has(ch);

// ------------------------------------------------------------------ verificações
function check(s) {
  const out = { erro: [], aviso: [], info: [] };
  const pal = s.palette, outline = new Set(s.outline ?? []);
  const W = s.frames[0].rows[0]?.length ?? 0, H = s.frames[0].rows.length;
  const used = new Set();
  const rampIdx = new Map((s.ramps ?? []).flatMap((r, i) => r.map((k) => [k, i])));

  for (const f of s.frames) {
    const R = f.rows, tag = `[${f.name ?? '?'}]`;
    if (R.length !== H) out.erro.push(`${tag} altura ${R.length}, esperado ${H} (todos os quadros com o mesmo tamanho)`);
    R.forEach((r, y) => r.length !== W && out.erro.push(`${tag} linha ${y} com ${r.length} colunas, esperado ${W}`));
    let opaque = 0;
    const orphans = [], unknown = new Set();
    for (let y = 0; y < R.length; y++)
      for (let x = 0; x < R[y].length; x++) {
        const c = R[y][x];
        if (!solid(c)) continue;
        opaque++;
        used.add(c);
        if (!(c in pal)) unknown.add(c);
        // órfão: nenhum vizinho (8 direções) da mesma cor nem de outro tom da mesma rampa, e não é contorno.
        // (sombra de 1 px colada no tom base do mesmo material faz parte do cluster, não é ruído)
        let same = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const n = at(R, x + dx, y + dy);
          if ((dx || dy) && (n === c || (rampIdx.has(c) && rampIdx.get(c) === rampIdx.get(n)))) same++;
        }
        if (!same && !outline.has(c)) orphans.push(`${x},${y}`);
      }
    if (unknown.size) out.erro.push(`${tag} letras fora da paleta: ${[...unknown].join(' ')}`);
    if (orphans.length > Math.max(3, opaque * 0.04))
      out.aviso.push(`${tag} ${orphans.length} pixels órfãos (ruído): ${orphans.slice(0, 12).join(' ')}${orphans.length > 12 ? ' …' : ''}`);
    else if (orphans.length) out.info.push(`${tag} pixels isolados (ok se forem brilho/olho de propósito): ${orphans.join(' ')}`);

    // contorno grosso: bloco 2×2 inteiro de contorno
    const doubles = [];
    for (let y = 0; y < R.length - 1; y++)
      for (let x = 0; x < (R[y]?.length ?? 0) - 1; x++)
        if ([[0, 0], [1, 0], [0, 1], [1, 1]].every(([dx, dy]) => outline.has(at(R, x + dx, y + dy)))) doubles.push(`${x},${y}`);
    if (doubles.length) out.aviso.push(`${tag} contorno grosso (bloco 2×2 de contorno, "doubles") em: ${doubles.join(' ')}`);

    // cantos em L no contorno: pixel de contorno que pode sair sem abrir buraco (vizinhos ortogonais em L e o diagonal também é contorno)
    const corners = [];
    for (let y = 0; y < R.length; y++)
      for (let x = 0; x < R[y].length; x++) {
        if (!outline.has(R[y][x])) continue;
        for (const [ax, ay, bx, by] of [[1, 0, 0, 1], [-1, 0, 0, 1], [1, 0, 0, -1], [-1, 0, 0, -1]]) {
          if (outline.has(at(R, x + ax, y + ay)) && outline.has(at(R, x + bx, y + by)) && !solid(at(R, x - ax, y - ay)) && !solid(at(R, x - bx, y - by)) && solid(at(R, x + ax + bx, y + ay + by)) && !outline.has(at(R, x + ax + bx, y + ay + by)))
            corners.push(`${x},${y}`);
        }
      }
    if (corners.length) out.info.push(`${tag} cantos em L no contorno (dá para tirar o pixel do canto e deixar a diagonal): ${corners.join(' ')}`);

    // faixas (banding): corrida horizontal de ≥3 de uma cor com corrida de outra cor exatamente alinhada embaixo
    // Com rampas declaradas, só conta faixa entre tons da mesma rampa (sombreado); borda entre materiais é legítima.
    const rampOf = new Map((s.ramps ?? []).flatMap((r, i) => r.map((k) => [k, i])));
    const sameMaterial = (a, b) => !rampOf.size || (rampOf.has(a) && rampOf.get(a) === rampOf.get(b));
    const bands = [];
    const runs = (r) => { const o = []; let i = 0; while (i < r.length) { let j = i; while (j < r.length && r[j] === r[i]) j++; if (solid(r[i])) o.push([i, j, r[i]]); i = j; } return o; };
    for (let y = 0; y < R.length - 1; y++) {
      const below = runs(R[y + 1]);
      for (const [a, b, c] of runs(R[y])) if (b - a >= 3 && !outline.has(c)) for (const [a2, b2, c2] of below) if (a2 === a && b2 === b && c2 !== c && !outline.has(c2) && sameMaterial(c, c2)) bands.push(`y${y} x${a}-${b - 1}`);
    }
    if (bands.length) out.aviso.push(`${tag} faixas paralelas alinhadas (banding/pillow): ${bands.join(', ')} — desalinhe as pontas`);

    // vizinhos indistinguíveis em 1x
    const close = new Set();
    for (let y = 0; y < R.length; y++)
      for (let x = 0; x < R[y].length; x++) {
        const a = R[y][x], b = at(R, x + 1, y), c = at(R, x, y + 1);
        for (const n of [b, c]) if (solid(a) && solid(n) && a !== n && pal[a] && pal[n]) {
          const A = oklch(pal[a]), B = oklch(pal[n]);
          if (Math.abs(A.L - B.L) < 4 && hueDiff(A.h, B.h) < 25 && Math.abs(A.C - B.C) < 4) close.add([a, n].sort().join('/'));
        }
      }
    if (close.size) out.aviso.push(`${tag} cores vizinhas quase iguais em 1x: ${[...close].join(' ')}`);
  }

  // paleta
  const unused = Object.keys(pal).filter((k) => !used.has(k) && !CLEAR.has(k));
  if (unused.length) out.aviso.push(`paleta: letras sem uso: ${unused.join(' ')}`);
  const colors = new Set([...used].map((k) => pal[k]?.toLowerCase()).filter(Boolean));
  (colors.size > 15 ? out.aviso : out.info).push(`paleta: ${colors.size} cores visíveis (GBA: 15 por sprite + transparente)`);
  const keys = Object.keys(pal);
  for (let i = 0; i < keys.length; i++)
    for (let j = i + 1; j < keys.length; j++) {
      const A = oklch(pal[keys[i]]), B = oklch(pal[keys[j]]);
      if (Math.abs(A.L - B.L) < 2.5 && Math.abs(A.C - B.C) < 2.5 && hueDiff(A.h, B.h) < 12) out.aviso.push(`paleta: ${keys[i]} e ${keys[j]} são quase a mesma cor — junte`);
    }

  // contorno = cor mais escura do sprite (regra dos retratos de GBA)
  if (outline.size) {
    const oL = Math.max(...[...outline].filter((k) => pal[k]).map((k) => oklch(pal[k]).L));
    const darker = [...used].filter((k) => !outline.has(k) && pal[k] && oklch(pal[k]).L < oL);
    if (darker.length) out.aviso.push(`contorno: ${darker.join(' ')} mais escuro(s) que o contorno — o contorno deve ser a cor mais escura`);
  }

  // rampas
  for (const ramp of s.ramps ?? []) {
    const cs = ramp.map((k) => pal[k]).filter(Boolean).map(oklch);
    if (cs.length < 2) continue;
    const name = ramp.join('');
    for (let i = 1; i < cs.length; i++) {
      const dL = cs[i].L - cs[i - 1].L;
      if (dL <= 0) out.erro.push(`rampa ${name}: ${ramp[i]} não é mais clara que ${ramp[i - 1]}`);
      else if (dL < 6) out.aviso.push(`rampa ${name}: degrau ${ramp[i - 1]}→${ramp[i]} pequeno (ΔL ${dL.toFixed(1)}; use ≥ 8)`);
    }
    const chromatic = cs.filter((c) => c.C > 3);
    if (chromatic.length >= 2) {
      const shift = hueDiff(chromatic[0].h, chromatic[chromatic.length - 1].h);
      if (shift < 8) out.aviso.push(`rampa ${name}: quase sem desvio de matiz (${shift.toFixed(0)}°) — sombra para o frio, luz para o quente`);
      const mid = cs[Math.floor(cs.length / 2)], end = cs[cs.length - 1];
      if (end.C < mid.C * 0.35 && end.L > 85) out.info.push(`rampa ${name}: o tom mais claro ficou quase branco (saturação some); ok só para brilho especular`);
    }
    out.info.push(`rampa ${name}: L ${cs.map((c) => c.L.toFixed(0)).join('→')} · matiz ${cs.map((c) => c.h.toFixed(0)).join('→')}`);
  }

  // animação: quanto muda de um quadro para o outro
  if (s.frames.length > 1) {
    const diffs = s.frames.map((f, i) => {
      const g = s.frames[(i + 1) % s.frames.length].rows;
      let d = 0;
      f.rows.forEach((r, y) => [...r].forEach((c, x) => { if (c !== at(g, x, y)) d++; }));
      return d;
    });
    out.info.push(`animação: pixels trocados entre quadros ${diffs.join(' · ')} (0 = quadro repetido; muito alto = pulo)`);
    const total = s.frames.reduce((t, f) => t + (f.ms ?? 100), 0);
    out.info.push(`animação: ${s.frames.length} quadros, ${total} ms por ciclo`);
  }
  return out;
}

// ------------------------------------------------------------------ PNG
const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (buf) => { let c = 0xffffffff; for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(w, h, rgba) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

// Folha: uma linha por quadro. Colunas: 1× sobre escuro · 2× sobre escuro · 2× sobre claro · silhueta 2× · ampliado 8× com grade.
// Última linha: o ciclo inteiro lado a lado em 3× (para ver o movimento em sequência).
function render(s, path) {
  const W = s.frames[0].rows[0].length, H = s.frames[0].rows.length, P = 6;
  const DARK = [20, 18, 26], LIGHT = [214, 222, 206], MID = [96, 92, 108], PANEL = [36, 33, 44];
  const cols = [1, 2, 2, 2, 8], bgs = [DARK, DARK, LIGHT, LIGHT, MID];
  const cellW = cols.map((z) => W * z), rowH = H * 8;
  const width = P + cellW.reduce((a, b) => a + b + P, 0);
  const stripZ = 3, stripW = P + s.frames.length * (W * stripZ + P);
  const total = Math.max(width, stripW);
  const height = P + s.frames.length * (rowH + P) + H * stripZ + P;
  const img = Buffer.alloc(total * height * 4);
  const put = (x, y, [r, g, b]) => { if (x < 0 || y < 0 || x >= total || y >= height) return; const i = (y * total + x) * 4; img[i] = r; img[i + 1] = g; img[i + 2] = b; img[i + 3] = 255; };
  const rect = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c); };
  rect(0, 0, total, height, PANEL);
  const draw = (rows, ox, oy, z, bg, mode) => {
    rect(ox, oy, W * z, H * z, bg);
    rows.forEach((r, y) => [...r].forEach((c, x) => {
      if (!solid(c) || !s.palette[c]) return;
      rect(ox + x * z, oy + y * z, z, z, mode === 'sil' ? [12, 12, 16] : hex(s.palette[c]));
    }));
    if (z >= 6) for (let i = 1; i < W; i++) rect(ox + i * z, oy, 1, H * z, [255, 255, 255].map((v, k) => Math.min(255, bg[k] + 18)));
    if (z >= 6) for (let j = 1; j < H; j++) rect(ox, oy + j * z, W * z, 1, [255, 255, 255].map((v, k) => Math.min(255, bg[k] + 18)));
    if (z >= 6) rows.forEach((r, y) => [...r].forEach((c, x) => { if (solid(c) && s.palette[c]) rect(ox + x * z + 1, oy + y * z + 1, z - 1, z - 1, hex(s.palette[c])); }));
  };
  s.frames.forEach((f, i) => {
    let x = P; const y = P + i * (rowH + P);
    cols.forEach((z, k) => { draw(f.rows, x, y, z, bgs[k], k === 3 ? 'sil' : ''); x += cellW[k] + P; });
  });
  const sy = P + s.frames.length * (rowH + P);
  s.frames.forEach((f, i) => draw(f.rows, P + i * (W * stripZ + P), sy, stripZ, DARK, ''));
  writeFileSync(path, png(total, height, img));
  return path;
}

// ------------------------------------------------------------------ CLI
const [cmd, file, outPath] = process.argv.slice(2);
if (cmd === 'ramp') {
  // node px.mjs ramp <#base> [tons=5] [graus=18]
  const r = ramp(file, Number(outPath ?? 5), Number(process.argv[5] ?? 18));
  console.log(r.join(' '));
  console.log(r.map((x) => { const c = oklch(x); return `L${c.L.toFixed(0)} C${c.C.toFixed(0)} h${c.h.toFixed(0)}`; }).join(' · '));
  process.exit(0);
}
if (!cmd || !file) { console.log('uso: node px.mjs check|render <sprite.json> [saida.png] | ramp <#base> [tons] [graus]'); process.exit(2); }
const sprite = load(file);
if (cmd === 'check') {
  const r = check(sprite);
  for (const k of ['erro', 'aviso', 'info']) for (const m of r[k]) console.log(`${k.toUpperCase().padEnd(5)} ${m}`);
  if (!r.erro.length && !r.aviso.length) console.log('OK    nenhum erro ou aviso');
  process.exit(r.erro.length ? 1 : 0);
} else if (cmd === 'render') {
  console.log(render(sprite, outPath ?? file.replace(/\.json$/i, '') + '.png'));
  console.log('colunas: 1× escuro · 2× escuro · 2× claro · silhueta · 8× com grade em cinza médio; última linha: ciclo em 3×');
} else { console.log('comando desconhecido'); process.exit(2); }
