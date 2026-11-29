import type { Appearance } from '@eof/engine';
import { ellipse, hatch, makeCanvas, type Ctx } from './canvas';
import { HAIR, PAL, SKIN, mix, rgb, shade } from './palette';

export type IconId = 'vida' | 'stamina' | 'essencia' | 'agua' | 'fadiga' | 'ferimento' | 'memoria' | 'feitico';
export const ICON_IDS: readonly IconId[] = ['vida', 'stamina', 'essencia', 'agua', 'fadiga', 'ferimento', 'memoria', 'feitico'];

const cache = new Map<string, string>();

/** Contorno escuro + preenchimento: legível em qualquer fundo. */
function ink(c: Ctx, fill: string, lw = 3): void {
  c.lineJoin = 'round';
  c.strokeStyle = PAL.abismo; c.lineWidth = lw; c.stroke();
  c.fillStyle = fill; c.fill();
}

function drawIcon(c: Ctx, id: IconId): void {
  // espaço lógico 32x32
  switch (id) {
    case 'vida': {
      c.beginPath();
      c.moveTo(16, 27);
      c.bezierCurveTo(4, 19, 3, 12, 6, 8.5);
      c.bezierCurveTo(9, 5, 14, 6, 16, 10.5);
      c.bezierCurveTo(18, 6, 23, 5, 26, 8.5);
      c.bezierCurveTo(29, 12, 28, 19, 16, 27);
      c.closePath();
      ink(c, PAL.perigo);
      c.fillStyle = rgb(255, 255, 255, 0.3); ellipse(c, 10.5, 11.5, 2.5, 1.6, -0.6); c.fill();
      break;
    }
    case 'stamina': {
      c.beginPath();
      c.moveTo(19, 3); c.lineTo(8, 18); c.lineTo(15, 18); c.lineTo(12, 29); c.lineTo(24, 13); c.lineTo(17, 13); c.closePath();
      ink(c, PAL.ouro);
      break;
    }
    case 'essencia': {
      c.beginPath();
      c.moveTo(16, 3); c.lineTo(25, 16); c.lineTo(16, 29); c.lineTo(7, 16); c.closePath();
      ink(c, PAL.essencia);
      c.beginPath(); c.moveTo(16, 9); c.lineTo(20.5, 16); c.lineTo(16, 23); c.lineTo(11.5, 16); c.closePath();
      c.fillStyle = mix(PAL.essencia, PAL.marfim, 0.55); c.fill();
      break;
    }
    case 'agua': {
      c.beginPath();
      c.moveTo(16, 3);
      c.bezierCurveTo(20, 10, 25, 14, 25, 20);
      c.bezierCurveTo(25, 25.5, 21, 29, 16, 29);
      c.bezierCurveTo(11, 29, 7, 25.5, 7, 20);
      c.bezierCurveTo(7, 14, 12, 10, 16, 3);
      c.closePath();
      ink(c, mix(PAL.essencia, '#5C7FA8', 0.5));
      c.strokeStyle = rgb(231, 223, 208, 0.75); c.lineWidth = 2;
      c.beginPath(); c.arc(16, 20, 5.5, Math.PI * 0.6, Math.PI * 1.05); c.stroke();
      break;
    }
    case 'fadiga': {
      c.beginPath();
      c.arc(15, 16, 12, Math.PI * 0.32, Math.PI * 1.68);
      c.arc(20, 13, 9.5, Math.PI * 1.45, Math.PI * 0.6, true);
      c.closePath();
      ink(c, mix(PAL.marfim, PAL.cinzas, 0.35));
      c.fillStyle = PAL.marfim;
      c.font = 'bold 8px sans-serif';
      c.fillRect(22, 21, 6, 1.6); c.fillRect(22, 26, 6, 1.6);
      c.beginPath(); c.moveTo(28, 22.6); c.lineTo(22, 26); c.lineWidth = 1.6; c.strokeStyle = PAL.marfim; c.stroke();
      break;
    }
    case 'ferimento': {
      c.save(); c.translate(16, 16); c.rotate(-Math.PI / 4);
      c.beginPath(); c.rect(-13, -5.5, 26, 11);
      ink(c, PAL.marfim);
      c.fillStyle = mix(PAL.marfim, PAL.ouro, 0.4); c.fillRect(-4, -5.5, 8, 11);
      c.fillStyle = PAL.perigo; ellipse(c, 0, 0, 3, 3.6); c.fill();
      c.fillStyle = PAL.abismo;
      for (const x of [-10, -7, 7, 10]) { c.fillRect(x, -2.5, 1.2, 1.2); c.fillRect(x, 1.5, 1.2, 1.2); }
      c.restore();
      break;
    }
    case 'memoria': {
      c.beginPath(); c.arc(16, 16, 12.5, 0, Math.PI * 2);
      ink(c, PAL.obsidiana);
      c.strokeStyle = PAL.ouro; c.lineWidth = 2;
      c.beginPath(); c.arc(16, 16, 10.5, 0, Math.PI * 2); c.stroke();
      // fragmento selado
      c.beginPath(); c.moveTo(16, 7); c.lineTo(21, 15); c.lineTo(17.5, 25); c.lineTo(12, 17); c.closePath();
      c.fillStyle = PAL.ouro; c.fill();
      c.strokeStyle = PAL.abismo; c.lineWidth = 1; c.stroke();
      c.beginPath(); c.moveTo(16, 7); c.lineTo(17.5, 25); c.stroke();
      break;
    }
    case 'feitico': {
      // sigilo: estrela de oito pontas com anel
      c.beginPath();
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2 - Math.PI / 2;
        const r = k % 2 === 0 ? 14 : 6;
        const x = 16 + Math.cos(a) * r, y = 16 + Math.sin(a) * r;
        if (k === 0) c.moveTo(x, y); else c.lineTo(x, y);
      }
      c.closePath();
      ink(c, PAL.essencia);
      c.strokeStyle = PAL.ouro; c.lineWidth = 1.6;
      c.beginPath(); c.arc(16, 16, 4.2, 0, Math.PI * 2); c.stroke();
      c.fillStyle = PAL.marfim; c.fillRect(15, 15, 2, 2);
      break;
    }
  }
}

export function iconDataUrl(id: IconId, size: number): string {
  if (typeof document === 'undefined') return '';
  const s = Math.max(8, Math.round(size));
  const key = `${id}:${s}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const { canvas, ctx } = makeCanvas(s, s);
  ctx.scale(s / 32, s / 32);
  drawIcon(ctx, id);
  const url = canvas.toDataURL('image/png');
  cache.set(key, url);
  return url;
}

// ------------------------------------------------------------------ portrait

const idx = (n: number, len: number): number => Math.max(0, Math.min(len - 1, Math.floor(Number.isFinite(n) ? n : 0)));

export function portraitDataUrl(appearance: Appearance, size: number): string {
  if (typeof document === 'undefined') return '';
  const s = Math.max(16, Math.round(size));
  const bi = idx(appearance.body, 3), hs = idx(appearance.hair, 3), si = idx(appearance.skin, 3), hc = idx(appearance.hairColor, 4);
  const key = `portrait:${bi}${hs}${si}${hc}:${s}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const { canvas, ctx: c } = makeCanvas(s, s);
  c.scale(s / 64, s / 64);
  const skin = SKIN[si] ?? SKIN[0];
  const hair = HAIR[hc] ?? HAIR[0];

  // fundo: vinheta obsidiana
  const bg = c.createRadialGradient(32, 26, 4, 32, 32, 44);
  bg.addColorStop(0, '#2A2D38'); bg.addColorStop(1, PAL.abismo);
  c.fillStyle = bg; c.fillRect(0, 0, 64, 64);

  const shoulderW = [19, 23, 28][bi] ?? 23;
  const neckW = [4.5, 5.5, 7][bi] ?? 5.5;
  const faceW = [10, 11, 12][bi] ?? 11;

  // cabelo longo atrás dos ombros
  if (hs === 1) {
    c.fillStyle = shade(hair, 0.85);
    c.beginPath();
    c.moveTo(32 - faceW - 2, 22); c.quadraticCurveTo(32 - faceW - 5, 44, 32 - faceW + 1, 52);
    c.lineTo(32 + faceW - 1, 52); c.quadraticCurveTo(32 + faceW + 5, 44, 32 + faceW + 2, 22);
    c.closePath(); c.fill();
  }
  // ombros / roupa
  c.beginPath();
  c.moveTo(32 - shoulderW, 64); c.quadraticCurveTo(32 - shoulderW, 46, 32 - neckW - 2, 44);
  c.lineTo(32 + neckW + 2, 44); c.quadraticCurveTo(32 + shoulderW, 46, 32 + shoulderW, 64); c.closePath();
  c.fillStyle = '#4C4853'; c.fill();
  c.strokeStyle = PAL.abismo; c.lineWidth = 1.2; c.stroke();
  hatch(c, 32 - shoulderW, 44, shoulderW * 2, 20, 2.5, PAL.abismo, 0.3);
  // capa/gola
  c.strokeStyle = PAL.ouro; c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(32 - neckW - 3, 46); c.lineTo(32, 54); c.lineTo(32 + neckW + 3, 46); c.stroke();
  // pescoço
  c.fillStyle = shade(skin, 0.8); c.fillRect(32 - neckW, 36, neckW * 2, 10);
  // rosto
  ellipse(c, 32, 28, faceW, faceW * 1.22);
  c.fillStyle = skin; c.fill();
  c.strokeStyle = PAL.abismo; c.lineWidth = 1.2; c.stroke();
  // sombra lateral de gravura
  ellipse(c, 32, 28, faceW, faceW * 1.22);
  hatch(c, 32 + faceW * 0.25, 14, faceW, 30, 2, PAL.abismo, 0.22);
  // traços
  c.fillStyle = PAL.abismo;
  c.fillRect(32 - faceW * 0.5 - 1.5, 27, 3.5, 1.4); c.fillRect(32 + faceW * 0.5 - 2, 27, 3.5, 1.4);
  c.fillStyle = shade(skin, 0.7);
  c.fillRect(31.4, 29, 1.2, 4.5);
  c.fillStyle = shade(skin, 0.55);
  c.fillRect(29, 36, 6, 1.1);
  c.strokeStyle = rgb(16, 18, 25, 0.5); c.lineWidth = 0.9;
  c.beginPath(); c.moveTo(32 - faceW * 0.5 - 2.5, 24.5); c.lineTo(32 - faceW * 0.5 + 2.5, 24); c.moveTo(32 + faceW * 0.5 - 2.5, 24); c.lineTo(32 + faceW * 0.5 + 2.5, 24.5); c.stroke();
  // cabelo (topo)
  c.fillStyle = hair;
  c.beginPath();
  c.moveTo(32 - faceW - 1, 27);
  c.quadraticCurveTo(32 - faceW - 2, 13, 32, 13 - (hs === 2 ? 0 : 1));
  c.quadraticCurveTo(32 + faceW + 2, 13, 32 + faceW + 1, 27);
  if (hs === 0) { c.lineTo(32 + faceW - 1, 21); c.quadraticCurveTo(32, 17, 32 - faceW + 1, 21); }
  else if (hs === 1) { c.lineTo(32 + faceW - 2, 20); c.quadraticCurveTo(34, 16, 30, 19); c.quadraticCurveTo(26, 18, 32 - faceW + 1, 24); }
  else { c.lineTo(32 + faceW - 1, 20); c.quadraticCurveTo(32, 18, 32 - faceW + 1, 20); }
  c.closePath(); c.fill();
  c.strokeStyle = PAL.abismo; c.lineWidth = 1; c.stroke();
  if (hs === 1) {
    c.fillStyle = hair;
    c.fillRect(32 - faceW - 2, 24, 3.5, 22); c.fillRect(32 + faceW - 1.5, 24, 3.5, 22);
  } else if (hs === 2) {
    // coque/rabo visível acima
    c.fillStyle = hair; ellipse(c, 32 + faceW * 0.6, 12, 4, 3.5); c.fill(); c.stroke();
    c.fillStyle = PAL.ouro; c.fillRect(32 + faceW * 0.6 - 4, 14, 2, 2);
  }
  // mechas
  c.strokeStyle = shade(hair, hc === 2 ? 0.7 : 1.5); c.globalAlpha = 0.5; c.lineWidth = 0.7;
  c.beginPath();
  for (let k = -3; k <= 3; k++) { c.moveTo(32 + k * 2.6, 14); c.quadraticCurveTo(32 + k * 3.4, 17, 32 + k * 4, 21); }
  c.stroke(); c.globalAlpha = 1;
  // moldura
  c.strokeStyle = PAL.ouro; c.lineWidth = 1.5; c.strokeRect(1.5, 1.5, 61, 61);
  c.strokeStyle = PAL.abismo; c.lineWidth = 1; c.strokeRect(3.5, 3.5, 57, 57);

  const url = canvas.toDataURL('image/png');
  cache.set(key, url);
  return url;
}
