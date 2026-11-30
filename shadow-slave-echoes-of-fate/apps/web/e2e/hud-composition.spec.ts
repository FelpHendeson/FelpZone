import { expect, test, type Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { createGame, dispatch, emptyInput, makeEnvelope, step, TILE, type GameState } from '../../../packages/engine/src/index';
import { finishNightmare } from '../../../packages/engine/src/evaluation';
import { readState } from './ui-bot';
import { despertoSave } from './f5-fixtures';

/**
 * F4.5 — composição do HUD de toque no pior caso: habilidade desbloqueada + recarga, dois itens rápidos, interação
 * disponível, ameaça percebida e mensagem na tela ao mesmo tempo. Verifica controles × controles, controles × barras,
 * minimapa e itens, e textos/avisos × áreas de toque, além de alvos ≥ 48 px e permanência na viewport.
 * As capturas do celular do proprietário (paisagem ≈ 800×380 CSS, retrato ≈ 394×876) estão entre as dimensões.
 */
const OUT = process.env['EOF_EVIDENCE'] ?? './test-results/f4-5-hud';
mkdirSync(OUT, { recursive: true });

/** Adormecido na clínica, ao lado de um cartaz, com itens e uma criatura hostil à vista (fixture de layout). */
function worstCaseSave(awakened = false): string {
  let s: GameState = createGame({ seed: 'F45-HUD' });
  let n = 0;
  const cmd = (type: 'beginNightmare' | 'closeModal') => dispatch(s, { id: `h-${++n}`, type } as never);
  dispatch(s, { id: 'h-c', type: 'createCharacter', payload: {
    name: 'Felipa Ferreira', appearance: { body: 1, hair: 1, skin: 1, hairColor: 2 }, origin: 'manutencao', aptitude: 'vigor',
    experiences: ['exp_arquivo', 'exp_irmaos', 'exp_promessa'], mode: 'padrao',
  } });
  cmd('beginNightmare'); cmd('closeModal');
  const creature = JSON.parse(JSON.stringify(s.entities['creature'])) as GameState['entities'][string];
  finishNightmare(s, 'evacuate_cistern');
  s.evaluation!.aspectId = 'asp_vazio'; // Engolir o Som: utilizável em qualquer ponto
  cmd('closeModal');
  if (awakened) s = (JSON.parse(despertoSave('asp_vazio')) as { state: GameState }).state;
  s.inventory.push({ id: 'h-cantil', itemId: 'cantil', qty: 2 }, { id: 'h-band', itemId: 'bandagem', qty: 3 });
  const p = s.entities['player']!;
  p.pos = { x: 5 * TILE + 16, y: 6 * TILE + 20 }; // ao lado do cartaz de triagem
  p.facing = { x: 0, y: -1 };
  creature.mapId = 'clinica'; creature.pos = { x: 9 * TILE, y: 11 * TILE }; creature.ai = { mode: 'wander', timer: 9999 };
  s.entities['creature'] = creature;
  for (let i = 0; i < 6; i++) step(s, emptyInput(s.tick + 1));
  return JSON.stringify(makeEnvelope(s, 'e2e', 'F4.5 HUD'));
}

async function load(page: Page, json: string, opts: { scale?: number; leftHanded?: boolean } = {}) {
  await page.addInitScript(({ scale, leftHanded }) => {
    localStorage.setItem('eof.settings.v1', JSON.stringify({ touchControls: 'on', hints: false, hudScale: scale, leftHanded }));
  }, { scale: opts.scale ?? 1, leftHanded: opts.leftHanded ?? false });
  await page.goto('/?debug=1');
  page.once('dialog', (d) => d.accept());
  await page.locator('input[type="file"]').setInputFiles({ name: 'hud.json', mimeType: 'application/json', buffer: Buffer.from(json) });
  await page.waitForFunction(() => !!(window as unknown as { __eof?: unknown }).__eof);
  await expect.poll(async () => (await readState(page)).phase).toBe(JSON.parse(json).state.phase);
}

type Box = { n: string; k: 'ctl' | 'info' | 'text'; x: number; y: number; r: number; b: number };
async function boxes(page: Page): Promise<Box[]> {
  return page.evaluate(() => {
    const out: Box[] = [];
    const add = (sel: string, k: Box['k']) => document.querySelectorAll<HTMLElement>(sel).forEach((e) => {
      const st = getComputedStyle(e);
      if (e.offsetParent === null && st.position !== 'fixed') return;
      if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) === 0) return;
      const r = e.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return;
      out.push({ n: (e.getAttribute('aria-label') || e.className || e.tagName).toString().slice(0, 40), k, x: r.left, y: r.top, r: r.right, b: r.bottom });
    });
    add('.touch .stick, .touch .tbtn, .quickbar button, .hud-top-buttons button, .test-field-badge, .touch .aim-cancel', 'ctl');
    add('.hud-status, .hud-map', 'info');
    add('.hud-warning, .hint, .area-banner, .objectives-panel, .coach, .prompt, .whisper', 'text');
    return out;
  });
}

function problems(list: Box[], vw: number, vh: number) {
  const out: string[] = [];
  const hub = new Set(['Atacar', 'Pesado', 'Esquiva', 'Bloquear', 'Habilidade', 'Desperto']);
  for (const a of list) {
    if (a.x < -1 || a.y < -1 || a.r > vw + 1 || a.b > vh + 1) out.push(`fora da tela: ${a.n}`);
    if (a.k === 'ctl' && !a.n.includes('aim-cancel') && (a.r - a.x < 47.5 || a.b - a.y < 47.5)) out.push(`alvo < 48px: ${a.n} ${Math.round(a.r - a.x)}×${Math.round(a.b - a.y)}`);
  }
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = list[i]!; const b = list[j]!;
    if (a.k === 'info' && b.k === 'info') continue;
    // o círculo de cancelar só aparece durante a mira e fica ao lado dos botões do arco por desenho
    if ((a.n.includes('aim-cancel') && hub.has(b.n)) || (b.n.includes('aim-cancel') && hub.has(a.n))) continue;
    const ix = Math.min(a.r, b.r) - Math.max(a.x, b.x); const iy = Math.min(a.b, b.b) - Math.max(a.y, b.y);
    if (ix > 2 && iy > 2) out.push(`${a.n} × ${b.n}`);
  }
  return out;
}

const SIZES = [
  { width: 360, height: 640 }, { width: 390, height: 844 }, { width: 394, height: 876 }, { width: 412, height: 915 },
  { width: 640, height: 360 }, { width: 800, height: 380 }, { width: 844, height: 390 }, { width: 915, height: 412 },
];

test('pior caso do HUD de toque em retrato e paisagem, escalas e canhoto', async ({ page }, info) => {
  test.skip(!info.project.name.startsWith('mobile'), 'layout de toque');
  test.setTimeout(240_000);
  const save = worstCaseSave();
  const combos = info.project.name === 'mobile-retrato-390'
    ? [{ scale: 1, leftHanded: false }, { scale: 0.8, leftHanded: false }, { scale: 1.4, leftHanded: true }]
    : [{ scale: 1, leftHanded: true }, { scale: 1.4, leftHanded: false }];
  for (const c of combos) {
    await load(page, save, c);
    // habilidade em recarga + mensagem na tela
    await page.getByRole('button', { name: 'Habilidade' }).click();
    await expect(page.locator('.skill-btn')).toHaveClass(/cooling/);
    for (const vp of SIZES) {
      await page.setViewportSize(vp);
      await page.waitForTimeout(250);
      await expect(page.locator('.threat')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Interagir' })).toBeVisible();
      await expect(page.locator('.quickbar button')).toHaveCount(2);
      const found = problems(await boxes(page), vp.width, vp.height);
      if (found.length) await page.screenshot({ path: `${OUT}/falha-${info.project.name}-${vp.width}x${vp.height}-s${c.scale}${c.leftHanded ? '-canhoto' : ''}.png` });
      expect(found, `${vp.width}×${vp.height} escala ${c.scale}${c.leftHanded ? ' canhoto' : ''}`).toEqual([]);
      if (c.scale === 1) await page.screenshot({ path: `${OUT}/${vp.width}x${vp.height}${c.leftHanded ? '-canhoto' : ''}.png` });
    }
    // gaveta de objetivos aberta não cobre controles
    await page.getByRole('button', { name: 'Objetivos' }).click();
    for (const vp of [SIZES[0]!, SIZES[5]!, SIZES[4]!]) {
      await page.setViewportSize(vp);
      await page.waitForTimeout(200);
      expect(problems(await boxes(page), vp.width, vp.height), `objetivos ${vp.width}×${vp.height}`).toEqual([]);
    }
    await page.getByRole('button', { name: 'Objetivos' }).click();
  }
});

test('HUD do Desperto: duas habilidades, essência, interação e consumíveis sem sobreposição', async ({ page }, info) => {
  test.skip(!info.project.name.startsWith('mobile'), 'layout de toque');
  test.setTimeout(180_000);
  const save = worstCaseSave(true);
  for (const c of [{ scale: 1, leftHanded: false }, { scale: 1.4, leftHanded: true }]) {
    await load(page, save, c);
    for (const vp of SIZES) {
      await page.setViewportSize(vp); await page.waitForTimeout(250);
      await expect(page.getByRole('button', { name: 'Desperto', exact: true })).toBeVisible();
      await expect(page.getByRole('meter', { name: 'Essência', exact: true })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Interagir', exact: true })).toBeVisible();
      expect(problems(await boxes(page), vp.width, vp.height), `Desperto ${vp.width}×${vp.height} escala ${c.scale}`).toEqual([]);
      if (c.scale === 1) await page.screenshot({ path: `${OUT}/f5-${info.project.name}-${vp.width}x${vp.height}.png` });
    }
  }
});
