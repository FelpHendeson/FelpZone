// Protagonista original do Echoes of Fate — evolução em 4 fases (26×40, 3/4 virado para a direita, luz de cima-esquerda).
// Visual próprio: pele morena, cabelo curto cinza-cinzento com trancinha na nuca, olhos âmbar, essência azul-esverdeada.
// node labs/geral/01-sprites/tentativas/protagonista.mjs → grava protagonista-v1.json
import { writeFileSync } from 'node:fs';
import { Traco } from '../../../../.claude/skills/pixel-art/scripts/traco.mjs';

export const PAL = {
  o: '#110c14',
  k: '#3e2424', n: '#63392e', s: '#8e5a40', S: '#b47e58', // pele
  h: '#34303c', H: '#66626e', j: '#a19dab', // cabelo cinza
  e: '#e8a83c', // olho âmbar
  g: '#4c574e', G: '#7a8776', w: '#b9bfa9', // camisola da clínica / atadura
  u: '#3f2c1f', U: '#6e5032', y: '#9c7a48', // túnica rasgada
  r: '#5a3328', R: '#9b5a3a', // cano enferrujado
  l: '#2c1f1c', L: '#5c3d2c', // couro
  z: '#5e4222', Z: '#a07636', x: '#dcb862', // bronze
  t: '#2a8a80', T: '#6ee8d0', // essência
  p: '#1c2236', P: '#323d5e', // gibão azul-escuro (fase 3)
  c: '#142a2e', C: '#24484a', v: '#3c6e6a', // casaco
  m: '#4a5260', B: '#d6cdb6', // aço / osso
};
const ESCURO = { s: 'n', S: 'n', n: 'k', k: 'k', H: 'h', j: 'h', h: 'h', G: 'g', w: 'g', g: 'g', U: 'u', y: 'u', u: 'u', L: 'l', l: 'l', Z: 'z', x: 'z', z: 'z', C: 'c', v: 'c', c: 'c', B: 'H', R: 'r', r: 'r', m: 'm', T: 't', t: 't', e: 'o', P: 'p', p: 'p' };

// ------------------------------------------------------------ formas do corpo
const F = {
  bracoLonge: [[16, 13.4], [17.8, 13.6], [18.6, 18], [18.4, 22.4], [17, 22.4], [16.6, 18]],
  maoLonge: [[16.8, 22.2], [18.6, 22.2], [18.6, 24.2], [17, 24.2]],
  pernaLonge: [[14, 22], [16.6, 22], [16.4, 33.2], [14.4, 33.2]],
  peLonge: [[14.2, 33], [16.4, 33], [18.8, 35], [18.8, 36.4], [14.2, 36.4]],
  tronco: [[10, 13], [16.4, 13], [16.8, 16.4], [16.4, 22.4], [10.6, 22.4], [10, 17]],
  pernaPerto: [[10.4, 22], [13.4, 22], [12.8, 33.4], [10.6, 33.4]],
  pePerto: [[10.4, 33.2], [12.8, 33.2], [15.2, 35.4], [15.2, 36.8], [10.2, 36.8]],
  bracoPerto: [[8.6, 13.4], [11, 13.6], [10.6, 18], [10.8, 22], [8.8, 22], [8.2, 18]],
  maoPerto: [[8.6, 21.8], [10.9, 21.8], [10.7, 24.2], [8.8, 24.2]],
  cabeca: [[9, 4], [11, 2], [15, 1.6], [17.6, 3.4], [18.4, 6.4], [19.6, 8.2], [18.6, 8.8], [18.6, 9.8], [17.4, 11.4], [14.6, 12], [12, 11], [10.2, 9.6], [9, 7.6]],
  pescoco: [[12, 10.5], [15.2, 10.5], [15.2, 13.4], [12, 13.4]],
  cabelo: [[8.6, 8.4], [8.4, 4.6], [10, 2], [13, 0.9], [16.2, 1.2], [18.4, 2.8], [19.2, 4.4], [18, 4.8], [18.2, 5.8], [16.8, 5], [15.6, 6.2], [14.8, 5.2], [13.6, 6.6], [12.8, 5.4], [11.8, 8.2], [10.8, 9.6], [9.4, 10]],
};

/** Pele com luz quase binária: tom base, faixa de luz à esquerda, sombra à direita. */
function pele(t, pts, { sombra = 0.35, luz = 0.25, longe = false } = {}) {
  t.poli(longe ? 'n' : 's', pts);
  if (!longe) t.lado('S', pts, { de: 'esquerda', frac: luz }).lado('n', pts, { de: 'direita', frac: sombra });
  else t.lado('k', pts, { de: 'direita', frac: sombra });
}

function corpo(t, { pes = true } = {}) {
  pele(t, F.bracoLonge, { longe: true }); pele(t, F.maoLonge, { longe: true });
  pele(t, F.pernaLonge, { longe: true }); if (pes) pele(t, F.peLonge, { longe: true });
  pele(t, F.tronco);
  pele(t, F.pernaPerto, { luz: 0.3 }); if (pes) pele(t, F.pePerto, { luz: 0.2 });
  t.sombra(F.pernaPerto, ESCURO);
}

function cabeca(t) {
  pele(t, F.pescoco, { sombra: 0.45, luz: 0 });
  t.poli('k', [[12, 11.2], [15.2, 11.6], [15.2, 12.4], [12, 12]]); // sombra do queixo no pescoço
  t.poli('s', F.cabeca).lado('n', F.cabeca, { de: 'baixo', frac: 0.16 }).lado('S', F.cabeca, { de: 'esquerda', frac: 0.3 });
  // cabelo: base, luz no alto à esquerda, sombra na nuca e na borda de trás
  t.poli('H', F.cabelo);
  t.poli('j', [[9, 5], [10.2, 2.4], [13, 1.4], [14.8, 1.6], [12.6, 3.2], [11, 4.6], [9.6, 6.6]]);
  t.poli('j', [[15.4, 2], [17.4, 2.6], [16.2, 3.4]]);
  t.poli('h', [[8.6, 8.4], [9.4, 10], [10.8, 9.6], [11.6, 8.4], [10, 7.6], [8.8, 6.6]]);
  t.linha('h', 13, 3, 14, 5).linha('h', 16, 3, 17, 4).linha('h', 11, 5, 11, 6); // divisões entre mechas
  t.px(18, 4, 'j'); // ponta de mecha da frente na luz
  // trancinha na nuca
  t.carimbo(8, 10, ['h.', 'Hh', '.H', 'hH', 'j.']);
  // orelha, olho, sobrancelha, nariz, boca
  t.px(11, 7, 'n').px(11, 8, 'k').px(12, 8, 'n');
  t.px(15, 6, 'h').px(16, 6, 'h');
  t.px(15, 7, 'o').px(16, 7, 'o').px(15, 8, 'e').px(16, 8, 'o').px(18, 7, 'h').px(18, 8, 'o');
  t.px(18, 9, 'n').px(17, 10, 'n');
}

// ------------------------------------------------------------ fases
function fase1() { // paciente da clínica: camisola sem manga, descalço
  const t = new Traco(26, 40);
  corpo(t);
  const cam = [[9.2, 13], [16.8, 13], [17.6, 17], [18.2, 26.6], [8.8, 26.6], [8.8, 17]];
  t.poli('G', cam).lado('w', cam, { de: 'esquerda', frac: 0.2 }).lado('g', cam, { de: 'direita', frac: 0.3 });
  t.linha('g', 12, 18, 11, 26).linha('g', 15, 17, 15, 26); // dobras verticais
  t.poli('g', [[8.8, 25.6], [18.2, 25.6], [18.2, 26.6], [8.8, 26.6]]); // barra
  t.px(13, 13, 'n').px(14, 13, 'n').px(13, 14, 'n'); // decote
  pele(t, F.bracoPerto, { luz: 0.35 }); t.sombra(F.bracoPerto, ESCURO); pele(t, F.maoPerto);
  t.px(17, 14, 'w').px(17, 15, 'g'); // laço da camisola nas costas
  cabeca(t);
  return t.contornar('o', { selout: { tom: (l) => ESCURO[l] } });
}

function fase2() { // Adormecido no Pesadelo: túnica rasgada, ataduras, cano enferrujado
  const t = new Traco(26, 40);
  corpo(t, { pes: true });
  // cano atrás do braço: diagonal grossa
  t.linha('r', 5, 33, 13, 15).linha('R', 4, 33, 12, 15).px(12, 14, 'R').px(13, 14, 'r');
  const tun = [[9, 13], [17, 13], [17.8, 17], [18.4, 25.4], [16.6, 27.2], [15.4, 25.6], [13.8, 27.6], [12.2, 25.8], [10.4, 27.4], [8.8, 25], [8.8, 17]];
  t.poli('U', tun).lado('y', tun, { de: 'esquerda', frac: 0.22 }).lado('u', tun, { de: 'direita', frac: 0.3 });
  t.linha('u', 13, 18, 12, 25).linha('u', 15, 16, 16, 24); // rasgos/dobras
  t.poli('w', [[9, 21.6], [17.6, 21.6], [17.6, 22.6], [9, 22.6]]).lado('g', [[9, 21.6], [17.6, 21.6], [17.6, 22.6], [9, 22.6]], { de: 'direita', frac: 0.3 }); // corda na cintura
  // ataduras nas canelas
  for (const y of [29, 31]) { t.linha('w', 10, y, 12, y); t.linha('G', 14, y + 1, 16, y + 1); }
  pele(t, F.bracoPerto, { luz: 0.35 }); t.sombra(F.bracoPerto, ESCURO);
  for (const y of [18, 20]) t.linha('w', 8, y, 10, y); // atadura no antebraço
  t.linha('g', 9, 19, 10, 19);
  pele(t, F.maoPerto);
  t.px(9, 22, 'R').px(10, 23, 'r'); // mão fechada no cano
  cabeca(t);
  t.px(12, 9, 'k').px(13, 10, 'n'); // sujeira no rosto
  return t.contornar('o', { selout: { tom: (l) => ESCURO[l] } });
}

function fase3() { // Desperto: gibão de couro, ombreira e braçadeira de bronze, marca de essência, espada curta
  const t = new Traco(26, 40);
  corpo(t);
  // calça e botas de couro
  for (const p of [F.pernaLonge, F.pernaPerto]) t.poli('l', p);
  t.lado('L', F.pernaPerto, { de: 'esquerda', frac: 0.4 });
  t.poli('L', [[10.2, 30], [13, 30], [15.2, 35.4], [15.2, 36.8], [10.2, 36.8]]).lado('l', [[10.2, 30], [13, 30], [15.2, 35.4], [15.2, 36.8], [10.2, 36.8]], { de: 'baixo', frac: 0.3 });
  t.poli('l', [[14.2, 30], [16.4, 30], [18.8, 35], [18.8, 36.4], [14.2, 36.4]]);
  const gib = [[9.6, 13], [16.8, 13], [17.2, 17], [17, 24.6], [9.8, 24.6], [9.4, 17]];
  t.poli('P', gib).lado('p', gib, { de: 'direita', frac: 0.35 });
  t.linha('p', 13, 14, 13, 24); // costura da frente
  t.poli('z', [[9.2, 21.8], [17.6, 21.8], [17.6, 23], [9.2, 23]]).px(12, 22, 'x').px(13, 22, 'Z'); // cinto com fivela
  // espada curta na mão de perto, apontando para baixo-frente
  t.linha('m', 11, 25, 15, 34).linha('B', 10, 25, 14, 34).px(15, 35, 'B');
  t.poli('P', F.bracoPerto).lado('p', F.bracoPerto, { de: 'direita', frac: 0.35 }); t.sombra(F.bracoPerto, ESCURO);
  const brac = [[8.2, 18], [10.8, 18], [10.9, 21.8], [8.6, 21.8]];
  t.poli('Z', brac).lado('x', brac, { de: 'esquerda', frac: 0.3 }).lado('z', brac, { de: 'direita', frac: 0.3 });
  t.px(9, 19, 'T').px(9, 20, 't'); // marca de essência aparecendo na braçadeira
  pele(t, F.maoPerto);
  t.px(10, 24, 'z').px(11, 24, 'Z'); // guarda da espada
  const omb = [[7.8, 13.2], [11.6, 12.6], [12, 15.6], [8.4, 16.4]];
  t.poli('Z', omb).lado('x', omb, { de: 'cima', frac: 0.35 }).lado('z', omb, { de: 'baixo', frac: 0.3 });
  cabeca(t);
  return t.contornar('o', { selout: { tom: (l) => ESCURO[l] } });
}

function fase4() { // fase avançada: casaco longo azul-petróleo com acabamento de osso, glaive, linhas de essência
  const t = new Traco(26, 40);
  // glaive atrás do corpo, diagonal
  t.linha('m', 3, 39, 21, 3);
  t.poli('B', [[19.6, 5.2], [22.6, 0.4], [24.4, 1], [22.4, 4.6], [21, 6.4]]).lado('H', [[19.6, 5.2], [22.6, 0.4], [24.4, 1], [22.4, 4.6], [21, 6.4]], { de: 'direita', frac: 0.35 });
  t.px(20, 6, 'T').px(21, 5, 'T'); // essência no encaixe da lâmina
  corpo(t);
  for (const p of [F.pernaLonge, F.pernaPerto]) t.poli('c', p);
  t.poli('m', [[10.2, 31], [13, 31], [15.2, 35.4], [15.2, 36.8], [10.2, 36.8]]).poli('c', [[14.2, 31], [16.4, 31], [18.8, 35], [18.8, 36.4], [14.2, 36.4]]);
  t.lado('B', [[10.2, 31], [13, 31], [15.2, 35.4], [15.2, 36.8], [10.2, 36.8]], { de: 'cima', frac: 0.2 });
  const cas = [[8.6, 12.6], [17.4, 12.6], [18.2, 17], [19.6, 31], [16.4, 30.2], [14, 31.4], [11.6, 30.4], [8.4, 31], [8.4, 17]];
  t.poli('C', cas).lado('v', cas, { de: 'esquerda', frac: 0.22 }).lado('c', cas, { de: 'direita', frac: 0.34 });
  t.linha('c', 13, 15, 12, 30).linha('c', 16, 18, 17, 30); // abas do casaco
  t.linha('B', 9, 30, 11, 30).linha('B', 12, 30, 13, 31); t.linha('H', 15, 30, 18, 30); // barra de osso
  t.poli('m', [[9.2, 20.6], [17.8, 20.6], [17.8, 21.8], [9.2, 21.8]]).px(12, 21, 'B'); // cinto
  t.linha('T', 14, 14, 14, 19); // linha de essência no peito
  // gola alta
  const gola = [[11.4, 10.6], [16.4, 11], [16.6, 13.6], [11, 13.6]];
  t.poli('C', gola).lado('v', gola, { de: 'esquerda', frac: 0.3 }).lado('c', gola, { de: 'direita', frac: 0.3 });
  const braco = F.bracoPerto;
  t.poli('C', braco).lado('v', braco, { de: 'esquerda', frac: 0.35 }).lado('c', braco, { de: 'direita', frac: 0.3 });
  t.sombra(braco, ESCURO);
  t.linha('T', 9, 16, 9, 21); // essência ao longo da manga
  pele(t, F.maoPerto);
  t.px(9, 22, 'm').px(10, 23, 'm'); // mão no cabo
  const omb = [[7.4, 12.8], [12, 12], [12.4, 15.2], [7.8, 16.4]];
  t.poli('B', omb).lado('H', omb, { de: 'baixo', frac: 0.4 }).lado('H', omb, { de: 'direita', frac: 0.25 });
  t.px(9, 13, 'T');
  cabeca(t);
  // tira a parte do pescoço que a gola cobre
  t.poli('C', [[12, 11.8], [16.4, 12], [16.4, 13.4], [12, 13.4]]).lado('c', [[12, 11.8], [16.4, 12], [16.4, 13.4], [12, 13.4]], { de: 'direita', frac: 0.35 });
  return t.contornar('o', { selout: { tom: (l) => ESCURO[l] } });
}

const frames = [
  { name: 'clinica', ms: 900, rows: fase1() },
  { name: 'adormecido', ms: 900, rows: fase2() },
  { name: 'desperto', ms: 900, rows: fase3() },
  { name: 'avancado', ms: 900, rows: fase4() },
];
const out = new URL('./protagonista-v1.json', import.meta.url);
writeFileSync(out, JSON.stringify({ name: 'protagonista-v1', outline: ['o'], palette: PAL, frames }, null, 1));
console.log('ok', out.pathname);
