// Sprites de teste em 16×16 px de arte: grades desenhadas à mão (uma letra por pixel, paleta por letra)
// e desenhos gerados por regra. Tudo original; nada carregado de fora.

export const ART = 16;

/** Pinta um pixel de arte; cor vazia ou ausente não pinta (transparente). */
export type Px = (x: number, y: number, color: string | undefined) => void;
export type Draw = (px: Px) => void;
export type Palette = Record<string, string>;

export interface Sprite {
  label: string;
  draw: Draw;
  /** Tamanho em pixels de arte; padrão 16×16. */
  w?: number;
  h?: number;
}

export interface Group {
  title: string;
  note: string;
  sprites: Sprite[];
}

/** Ruído determinístico em [0, 1): o mesmo (x, y, semente) dá sempre o mesmo valor. */
export function hash(x: number, y: number, seed: number): number {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, -2048144777)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Desenha uma grade de texto: cada caractere é um pixel; '.' ou letra fora da paleta fica transparente. */
export const grid = (rows: readonly string[], pal: Palette): Draw => (px) =>
  rows.forEach((line, y) => [...line].forEach((ch, x) => px(x, y, pal[ch])));

// ---------------------------------------------------------------- ícones à mão
export const SWORD = ['................', '.............oo.', '............owo.', '...........owSo.', '..........owSo..', '.........owSo...', '........owSo....', '.......owSo.....', '..oo..owSo......', '..ogoowSo.......', '...oGgSo........', '....ogGo........', '...ohoogo.......', '..oho..oo.......', '.opo............', '..o.............'];
export const POTION = ['................', '......oooo......', '......occo......', '......oCCo......', '.....oggggo.....', '......ogho......', '......oggo......', '.....ogggho.....', '....oggggggo....', '...ogrrrrrrgo...', '...orhrrrrrro...', '...orrrrrrrro...', '...orrrrrrRro...', '...oRrrrrRRRo...', '....oRRRRRRo....', '.....oooooo.....'];
export const SHARD = ['................', '.......o........', '......olo...+...', '......olco.+++..', '.....olcco...+..', '.....olccCo.....', '....olcccCo.....', '....olwccCCo....', '....olccccCo....', '....olcccCCo....', '.....olccCo.....', '.....olcCCo.....', '......olCo......', '......oCo.......', '.......o........', '................'];
// Rolo de atadura visto de lado: cilindro com a ponta solta desenrolando.
export const BANDAGE = ['................', '................', '................', '.....oooooo.....', '....obbbbbBo....', '...obooooobBo...', '...obobbBobBo...', '...obobooobBo...', '...obobbBobBoooo', '...obooooobBbbbo', '....obbbbbBBrbBo', '.....oooooooobBo', '............oo..', '................', '................', '................'];
export const KEY = ['................', '................', '..oooo..........', '.oyllyo.........', 'oyo..oyo........', 'oyo..oYo........', 'oyYooYYo........', '.oYYYYYooooooo..', '..ooooYyyyyyyyo.', '......oYYYYYYYYo', '.......ooYoYoYo.', '.........oo.oo..', '................', '................', '................', '................'];

export const potionPal = (liquid: string, dark: string): Palette => ({ o: '#2a1d2e', c: '#a8744f', C: '#6b4a32', g: '#cfe8f0', h: '#ffffff', r: liquid, R: dark });
const SHARD_PAL: Palette = { o: '#1d2236', l: '#dfe8ff', c: '#8a9fc8', C: '#4a5a86', w: '#ffffff', '+': '#b9c8ec' };

// ---------------------------------------------------------------- criatura "Eco"
export const ECO = ['................', '......oooo......', '....oommmmoo....', '...ommllllmmo...', '..omlllllllmmo..', '..omlEellEelmo..', '..ommllllllmmo..', '..odmmmmmmmmdo..', '..oddmmmmmmddo..', '..odddmmmmdddo..', '..oddddddddddo..', '...oddddddddo...', '...odo.odo.odo..', '...oo...o...oo..', '................', '................'];
const ECO_PAL: Palette = { o: '#0d0b14', d: '#2a2240', m: '#4a3d6b', l: '#7b6aa8', e: '#ff9a7a', E: '#ffd6c4' };
// Quadro 2: o corpo desce um pixel e as pernas abrem (respiração).
const ECO_2 = ['................', ...ECO.slice(0, 11), '...oddddddddo...', '..odo..odo..odo.', '..oo....o....oo.', '................'];
const ECO_ATK = ECO.map((l, y) => (y === 5 ? '..omlEEllEElmo..' : l)).map((l) => l.replace(/l/g, 'L'));
const WHITE_PAL: Palette = Object.fromEntries(Object.keys(ECO_PAL).map((k) => [k, k === 'o' ? '#0d0b14' : '#ffffff']));

const ecoDeath: Draw = (px) => {
  const tones = ['#2a2240', '#4a3d6b', '#7b6aa8'];
  for (let k = 0; k < 26; k++) px(Math.floor(hash(k, 1, 9) * 12) + 2, 8 + Math.floor(hash(k, 2, 9) * 7), tones[k % 3]);
  px(7, 6, '#b9c8ec');
  px(8, 5, '#dfe8ff');
  px(9, 4, '#b9c8ec');
};

// ---------------------------------------------------------------- tiles por regra
const grass: Draw = (px) => {
  const g = ['#2c3d26', '#3d5433', '#516b43', '#6f8a57'];
  for (let y = 0; y < ART; y++) for (let x = 0; x < ART; x++) px(x, y, g[hash(x, y, 3) > 0.78 ? 2 : 1]);
  for (let k = 0; k < 6; k++) {
    const x = Math.floor(hash(k, 4, 5) * 14) + 1, y = Math.floor(hash(k, 5, 5) * 13) + 2;
    px(x, y, g[3]);
    px(x - 1, y + 1, g[2]);
    px(x + 1, y + 1, g[2]);
    px(x, y + 1, g[0]);
  }
};

const cobble: Draw = (px) => {
  const c = ['#25222b', '#4a4553', '#5f5969', '#7c7586'];
  for (let y = 0; y < ART; y++) for (let x = 0; x < ART; x++) px(x, y, c[0]);
  for (let row = 0; row < 4; row++)
    for (let col = -1; col < 3; col++) {
      const ox = col * 8 + (row % 2 ? 4 : 0), oy = row * 4;
      for (let y = oy; y < oy + 3; y++)
        for (let x = ox; x < ox + 7; x++)
          if (x >= 0 && x < ART) px(x, y, y === oy || x === ox ? c[3] : x === ox + 6 || y === oy + 2 ? c[1] : c[2]);
    }
};

export const water = (frame: number): Draw => (px) => {
  const w = ['#0c1216', '#15232b', '#1f3540', '#335260'];
  for (let y = 0; y < ART; y++) for (let x = 0; x < ART; x++) px(x, y, hash(x, y, 7) > 0.92 ? w[0] : w[1]);
  for (let r = 0; r < 3; r++) {
    const y = 3 + r * 5, x = ((r * 6) % 12) + (r % 2 ? -frame : frame);
    for (let i = 0; i < 3; i++) px(x + i, y, w[3]);
    px(x + 3, y + 1, w[2]);
    px(x + 4, y + 1, w[2]);
  }
  px(5 + frame, 8, '#8fb4c4');
};

const bankNW: Draw = (px) => {
  water(0)(px);
  const s = ['#1e1a24', '#423b4c', '#575062', '#716a7d'];
  for (let x = 0; x < ART; x++) { px(x, 0, s[3]); px(x, 1, s[2]); px(x, 2, s[0]); px(x, 3, '#0c1216'); }
  for (let y = 0; y < ART; y++) { px(0, y, s[3]); px(1, y, s[2]); px(2, y, s[0]); }
};

// ---------------------------------------------------------------- efeito de corte
export const slash = (frame: number): Draw => (px) => {
  const head = Math.min(1, (frame + 1) / 2.2), tail = Math.max(0, (frame + 1) / 2.5 - 0.6);
  for (let i = 0; i <= 40; i++) {
    const u = i / 40;
    if (u < tail || u > head) continue;
    const a = -2.4 + u * 2.6;
    const life = (u - tail) / Math.max(0.01, head - tail);
    for (let j = 0; j < 3; j++) {
      const r = 7 - j, x = Math.round(8 + Math.cos(a) * r), y = Math.round(9 + Math.sin(a) * r);
      if (life < 0.3 && (x + y) % 2) continue; // cauda pontilhada
      px(x, y, j === 0 ? '#ffffff' : life < 0.35 ? '#5f86b0' : '#a9d8f0');
    }
  }
};

const impact: Draw = (px) => {
  for (let i = -4; i <= 4; i++) {
    const c = Math.abs(i) > 2 ? '#e0b36a' : '#ffffff';
    px(8 + i, 8, c);
    px(8, 8 + i, c);
  }
  for (const [x, y] of [[4, 4], [12, 4], [4, 12], [12, 12], [3, 8], [13, 8]] as const) px(x, y, '#e0b36a');
};

// ---------------------------------------------------------------- tentativas (formato JSON da skill pixel-art)
import heroiV1 from './tentativas/heroi-v1.json' with { type: 'json' };
import heroiV2 from './tentativas/heroi-v2.json' with { type: 'json' };
import heroiV3 from './tentativas/heroi-v3.json' with { type: 'json' };
import heroi32 from './tentativas/heroi32-v1.json' with { type: 'json' };
import protagonista from './tentativas/protagonista-v1.json' with { type: 'json' };

interface SpriteJson { name: string; palette: Palette; frames: { name: string; ms?: number; rows: string[] }[] }
/** Converte um quadro do JSON da skill em Sprite com o tamanho real da grade. */
export const fromJson = (s: SpriteJson, frame = 0, label = s.name): Sprite => {
  const rows = s.frames[frame]!.rows;
  return { label, draw: grid(rows, s.palette), w: rows[0]!.length, h: rows.length };
};
const heroFrames = (s: SpriteJson) => s.frames.map((_, i) => fromJson(s, i).draw);

// ---------------------------------------------------------------- folha
export const GROUPS: Group[] = [
  {
    title: 'Protagonista original: evolução (26×40)',
    note: 'Clínica → Adormecido no Pesadelo → Desperto → fase avançada. Desenho por formas planas, luz quase binária de cima-esquerda, contorno seletivo; ≤ 15 cores por fase.',
    sprites: protagonista.frames.map((_, i) => fromJson(protagonista, i, ['clínica', 'adormecido', 'desperto', 'avançado'][i])),
  },
  {
    title: 'Tentativa: herói 32×32 (forja 3D + retoque)',
    note: 'Volume calculado com luz de cima-esquerda, sombra projetada de 1 px, mechas no cabelo e contorno seletivo; olhos e boca à mão.',
    sprites: [fromJson(heroi32, 0, '32×32 v1')],
  },
  {
    title: 'Tentativa: herói 16×24 (skill pixel-art)',
    note: 'v1 → v3 por tentativa e erro: braços separados, topete, pernas com uma linha só de contorno.',
    sprites: [fromJson(heroiV1, 0, 'v1'), fromJson(heroiV2, 0, 'v2'), fromJson(heroiV3, 0, 'v3')],
  },
  {
    title: 'Ícones',
    note: 'Desenhados pixel a pixel em grade de texto.',
    sprites: [
      { label: 'espada', draw: grid(SWORD, { o: '#241c2a', w: '#f4f6fb', S: '#8a96a3', g: '#e0b36a', G: '#7d5a26', h: '#5c3b28', p: '#e0b36a' }) },
      { label: 'poção', draw: grid(POTION, potionPal('#c0392b', '#7b1f24')) },
      { label: 'estilhaço de alma', draw: grid(SHARD, SHARD_PAL) },
      { label: 'atadura', draw: grid(BANDAGE, { o: '#3a2f22', b: '#e8dcc4', B: '#b9ae97', r: '#a8483e' }) },
      { label: 'chave', draw: grid(KEY, { o: '#3b2a14', y: '#e0b36a', Y: '#b5853f', l: '#fff1c4' }) },
    ],
  },
  {
    title: 'Troca de paleta',
    note: 'A mesma grade com outras cores.',
    sprites: [
      { label: 'vida', draw: grid(POTION, potionPal('#c0392b', '#7b1f24')) },
      { label: 'essência', draw: grid(POTION, potionPal('#5b7fd6', '#2e3f78')) },
      { label: 'antídoto', draw: grid(POTION, potionPal('#5fae5a', '#2d5e2f')) },
      { label: 'fôlego', draw: grid(POTION, potionPal('#e0b36a', '#8a6326')) },
      { label: 'estilhaço corrompido', draw: grid(SHARD, { o: '#22101a', l: '#ffd6c4', c: '#c25a5a', C: '#6e2433', w: '#ffffff', '+': '#ff9a7a' }) },
    ],
  },
  {
    title: 'Criatura "Eco"',
    note: 'Quadros de animação a partir de uma grade base.',
    sprites: [
      { label: 'parado 1', draw: grid(ECO, ECO_PAL) },
      { label: 'parado 2', draw: grid(ECO_2, ECO_PAL) },
      { label: 'antecipação', draw: grid(ECO_ATK, { ...ECO_PAL, L: '#b59ae8', E: '#ffffff', e: '#ffb39a' }) },
      { label: 'dano', draw: grid(ECO, WHITE_PAL) },
      { label: 'morte', draw: ecoDeath },
    ],
  },
  {
    title: 'Tiles',
    note: 'Gerados por regra com ruído determinístico.',
    sprites: [
      { label: 'grama', draw: grass },
      { label: 'calçamento', draw: cobble },
      { label: 'água q1', draw: water(0) },
      { label: 'água q2', draw: water(1) },
      { label: 'margem N+O', draw: bankNW },
    ],
  },
  {
    title: 'Efeito de corte',
    note: 'Arco calculado; cabeça e cauda avançam por quadro.',
    sprites: [0, 1, 2, 3].map((f) => ({ label: `quadro ${f + 1}`, draw: slash(f) })).concat([{ label: 'impacto', draw: impact }]),
  },
];

/** Animações mostradas em movimento: sequência de desenhos e duração de cada quadro. */
export const ANIMATIONS: { label: string; frames: Draw[]; ms: number; w?: number; h?: number }[] = [
  { label: 'evolução', frames: heroFrames(protagonista), ms: 1100, w: 26, h: 40 },
  { label: 'herói v3 parado', frames: heroFrames(heroiV3), ms: 450, w: 16, h: 24 },
  { label: 'Eco parado', frames: [grid(ECO, ECO_PAL), grid(ECO_2, ECO_PAL)], ms: 420 },
  { label: 'água', frames: [water(0), water(1)], ms: 520 },
  { label: 'corte', frames: [slash(0), slash(1), slash(2), slash(3), () => {}], ms: 70 },
];
