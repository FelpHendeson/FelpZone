import './style.css';
import { ANIMATIONS, ART, GROUPS, type Draw } from './sprites.ts';

const folha = document.querySelector<HTMLDivElement>('#folha')!;
const animacoes = document.querySelector<HTMLElement>('#animacoes')!;
const zoom = document.querySelector<HTMLInputElement>('#zoom')!;
const grade = document.querySelector<HTMLInputElement>('#grade')!;

/** Desenha num canvas na escala pedida; com a grade ligada, marca a divisão dos pixels de arte. */
function paint(canvas: HTMLCanvasElement, draw: Draw, scale: number): void {
  canvas.width = canvas.height = ART * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  draw((x, y, color) => {
    if (!color) return;
    ctx.fillStyle = color;
    ctx.fillRect(x * scale, y * scale, scale, scale);
  });
  if (!grade.checked || scale < 4) return;
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  for (let i = 1; i < ART; i++) {
    ctx.fillRect(i * scale, 0, 1, canvas.height);
    ctx.fillRect(0, i * scale, canvas.width, 1);
  }
}

function figure(label: string): { fig: HTMLElement; canvas: HTMLCanvasElement } {
  const fig = document.createElement('figure');
  const canvas = document.createElement('canvas');
  const cap = document.createElement('figcaption');
  cap.textContent = label;
  fig.append(canvas, cap);
  return { fig, canvas };
}

const estaticos: { canvas: HTMLCanvasElement; draw: Draw }[] = [];
for (const group of GROUPS) {
  const h = document.createElement('h2');
  h.textContent = group.title;
  const nota = document.createElement('p');
  nota.className = 'nota';
  nota.textContent = group.note;
  const linha = document.createElement('div');
  linha.className = 'linha';
  for (const sprite of group.sprites) {
    const { fig, canvas } = figure(sprite.label);
    estaticos.push({ canvas, draw: sprite.draw });
    linha.append(fig);
  }
  folha.append(h, nota, linha);
}

const animados = ANIMATIONS.map((anim) => {
  const { fig, canvas } = figure(`${anim.label} (animado)`);
  animacoes.append(fig);
  return { ...anim, canvas, shown: -1 };
});

function redraw(): void {
  const scale = Number(zoom.value);
  for (const s of estaticos) paint(s.canvas, s.draw, scale);
  for (const a of animados) a.shown = -1;
}

const parado = matchMedia('(prefers-reduced-motion: reduce)');
function tick(now: number): void {
  const scale = Number(zoom.value);
  for (const a of animados) {
    const frame = parado.matches ? 0 : Math.floor(now / a.ms) % a.frames.length;
    if (frame === a.shown) continue;
    a.shown = frame;
    paint(a.canvas, a.frames[frame]!, scale);
  }
  requestAnimationFrame(tick);
}

zoom.addEventListener('input', redraw);
grade.addEventListener('change', redraw);
redraw();
requestAnimationFrame(tick);
