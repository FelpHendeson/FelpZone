// Gera ícones PWA originais (sino rachado estilizado) sem dependências: PNG RGBA + zlib.
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const out = fileURLToPath(new URL('../apps/web/public/icons/', import.meta.url));
mkdirSync(out, { recursive: true });

const crcTable = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(size, pixel) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const [r, g, b, a] = pixel(x / size, y / size);
      const i = y * (size * 4 + 1) + 1 + x * 4;
      raw[i] = r; raw[i + 1] = g; raw[i + 2] = b; raw[i + 3] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const ABISMO = hex('#101219'), OURO = hex('#B7A078'), MARFIM = hex('#E7DFD0'), ESSENCIA = hex('#8A9FC8'), OBS = hex('#1A1D26');

/** Silhueta de sino com rachadura; coordenadas normalizadas centradas. */
function emblem(u, v, scale) {
  const x = (u - 0.5) / scale, y = (v - 0.5) / scale;
  const r = Math.hypot(x, y);
  if (r > 0.44 && r < 0.47) return OURO; // anel
  // sino: cúpula + saia
  const top = -0.26, bottom = 0.2;
  if (y > top && y < bottom) {
    const t = (y - top) / (bottom - top);
    const half = 0.08 + 0.18 * Math.pow(t, 1.6);
    if (Math.abs(x) < half) {
      const crack = Math.abs(x - (0.02 + 0.06 * Math.sin(t * 9))) < 0.012 && t > 0.15;
      if (crack) return ABISMO;
      return t > 0.85 ? OURO : MARFIM;
    }
  }
  if (Math.hypot(x, y - 0.25) < 0.045) return ESSENCIA; // badalo
  if (Math.abs(x) < 0.02 && y > -0.34 && y <= top) return OURO; // alça
  return null;
}

function make(size, scale, rounded) {
  return png(size, (u, v) => {
    const c = emblem(u, v, scale);
    if (rounded) {
      const dx = Math.max(0, Math.abs(u - 0.5) - 0.38), dy = Math.max(0, Math.abs(v - 0.5) - 0.38);
      if (Math.hypot(dx, dy) > 0.12) return [0, 0, 0, 0];
    }
    const bg = Math.hypot(u - 0.5, v - 0.42) < 0.5 ? OBS : ABISMO;
    return [...(c ?? bg), 255];
  });
}

writeFileSync(out + 'icon-192.png', make(192, 1, true));
writeFileSync(out + 'icon-512.png', make(512, 1, true));
writeFileSync(out + 'icon-maskable-512.png', make(512, 0.72, false));
writeFileSync(out + 'apple-touch-icon.png', make(180, 0.9, false));
writeFileSync(out + 'icon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="20" fill="#101219"/><circle cx="50" cy="50" r="45" fill="none" stroke="#B7A078" stroke-width="3"/><path d="M42 24h16l2 4c8 10 10 24 14 40H26c4-16 6-30 14-40z" fill="#E7DFD0"/><path d="M52 32l-4 10 5 8-4 10 3 8" fill="none" stroke="#101219" stroke-width="2.5"/><rect x="24" y="66" width="52" height="5" fill="#B7A078"/><circle cx="50" cy="76" r="4.5" fill="#8A9FC8"/><rect x="48.5" y="16" width="3" height="8" fill="#B7A078"/></svg>`);
console.log('ícones gerados em', out);
