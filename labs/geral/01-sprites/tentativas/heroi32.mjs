// Herói 32×32 (tentativa 4): bloco em 3D simples pela forja da skill + retoques à mão.
// node labs/geral/01-sprites/tentativas/heroi32.mjs  → grava heroi32-v1.json ao lado
import { writeFileSync } from 'node:fs';
import { Forja } from '../../../../.claude/skills/pixel-art/scripts/forja.mjs';

const PAL = {
  o: '#1a1020',
  k: '#7d4e4d', n: '#ac715f', s: '#d89a6e', S: '#ebc190', // pele (rampa gerada: sombra → vermelho, luz → amarelo)
  h: '#4a1a24', H: '#8c4a2e', j: '#b97a4a', // cabelo; também couro do cinto e das botas
  b: '#3b3a7b', B: '#3e64b0', c: '#69acd1', // túnica
  R: '#8d1a44', r: '#c8383e', // cachecol
  m: '#787b86', M: '#dde4e7', // metal / brilho dos olhos
};

export function forjar(retocar = true) {
  const f = new Forja(32, 32);
  f.material('pele', ['k', 'n', 's', 'S'], { brilho: false })
    .material('cabelo', ['h', 'H', 'j'], { mechas: { centro: [16, 3], n: 22 } })
    .material('couro', ['h', 'H', 'j'], { brilho: false })
    .material('tunica', ['b', 'B', 'c'])
    .material('cachecol', ['R', 'r'])
    .material('metal', ['m', 'M']);

  // de trás para a frente
  f.elipsoide('cabelo', 15.6, 10.2, 7.4, 7, { corte: (x, y) => y < 17 }); // cabelo de trás
  f.membro('couro', [13.4, 26.5], [13.2, 30.2], 1.6); // perna esq. (bota)
  f.membro('couro', [18.4, 26.5], [18.6, 30.2], 1.6); // perna dir.
  f.membro('tunica', [15.8, 18.6], [15.8, 23.4], 4.4); // tronco: cilindro (luz em faixas verticais, como pano)
  f.poligono('tunica', [[11.2, 23.6], [20.6, 23.6], [21.6, 27], [10.2, 27]], [-0.15, 0.1, 1]); // saia
  f.poligono('couro', [[11.2, 23], [20.6, 23], [20.6, 24.4], [11.2, 24.4]], [0, -0.4, 1]); // cinto
  f.membro('tunica', [11, 18.4], [9.8, 23.2], 1.4); // braço esq. (lado da luz)
  f.membro('tunica', [20.6, 18.4], [21.8, 23.2], 1.4); // braço dir.
  f.elipsoide('pele', 9.6, 24.4, 1.5, 1.4); // mão esq.
  f.elipsoide('pele', 22, 24.4, 1.5, 1.4); // mão dir.
  f.elipsoide('pele', 15.8, 16.2, 2, 1.5); // pescoço
  f.elipsoide('cachecol', 15.8, 17.4, 4.6, 1.7); // cachecol
  f.membro('cachecol', [18.2, 18.2], [19, 21.6], 1.1); // ponta do cachecol
  f.elipsoide('pele', 15.8, 10.6, 6, 5.7); // rosto
  // franja: mechas em triângulo de 3–4 px com ponta de 1 px (dois comprimentos de degrau só)
  const franja = [9, 10, 9, 8, 9, 10, 11, 10, 9, 8, 9, 10, 9, 8, 9, 9]; // y-limite por coluna a partir de x=8
  f.elipsoide('cabelo', 15.6, 8, 7.2, 5.4, { corte: (x, y) => y < (franja[x - 8] ?? 7) });

  if (retocar) {
    // olhos 2×3: pálpebra escura, íris azul, brilho no canto da luz
    for (const ex of [12, 18]) {
      f.marca(ex, 11, 'o').marca(ex + 1, 11, 'o');
      f.marca(ex, 12, 'M').marca(ex + 1, 12, 'b');
      f.marca(ex, 13, 'b').marca(ex + 1, 13, 'b');
    }
    f.marca(15, 15, 'n').marca(16, 15, 'n'); // boca discreta
    f.marca(10, 13, 'S'); // bochecha na luz
  }
  return f.grade({ contorno: 'o', selout: true });
}

const rows = forjar();
const json = {
  name: 'heroi32-v1', outline: ['o'], palette: PAL,
  ramps: [['k', 'n', 's', 'S'], ['h', 'H', 'j'], ['b', 'B', 'c'], ['R', 'r'], ['m', 'M']],
  frames: [{ name: 'parado', ms: 450, rows }],
};
const out = new URL('./heroi32-v1.json', import.meta.url);
writeFileSync(out, JSON.stringify(json, null, 1));
console.log(rows.join('\n'));
