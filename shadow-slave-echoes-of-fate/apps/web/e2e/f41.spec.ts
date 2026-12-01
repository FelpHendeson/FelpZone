import { expect, test, type Page } from './fixtures';
import { createCharacter, enterNightmare, interact, passAppraisal, readState, talk, closeModal, leaveVigilia } from './ui-bot';

const OUT = process.env['EOF_EVIDENCE'] ?? './test-results/f41-regression';

async function touchOn(page: Page) {
  await page.getByRole('button', { name: 'Configurações' }).click();
  await page.locator('label', { hasText: 'Controles de toque' }).locator('select').selectOption('on');
  await page.getByRole('button', { name: 'Voltar' }).click();
}

const center = async (page: Page, sel: string) => {
  const b = (await page.locator(sel).first().boundingBox())!;
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
};

/** Alvos de toque visíveis >= 48 CSS px nos dois eixos. */
async function touchTargetsOk(page: Page) {
  const small = await page.evaluate(() => Array.from(document.querySelectorAll<HTMLElement>('.touch button, .touch .stick, .hud button, .quickbar button'))
    .filter((e) => e.offsetParent !== null)
    .map((e) => { const r = e.getBoundingClientRect(); return { t: e.textContent?.trim() || e.getAttribute('aria-label') || e.className, w: Math.round(r.width), h: Math.round(r.height) }; })
    .filter((x) => x.w < 47.5 || x.h < 47.5));
  expect(small).toEqual([]);
}

/** Pares de controles de toque não se sobrepõem. */
async function noTouchOverlap(page: Page) {
  const overlaps = await page.evaluate(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('.touch .stick, .touch button')).filter((e) => e.offsetParent !== null);
    const rs = els.map((e) => ({ n: e.textContent?.trim() || e.className, r: e.getBoundingClientRect() }));
    const out: string[] = [];
    for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
      const a = rs[i]!.r; const b = rs[j]!.r;
      const ix = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const iy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (ix > 2 && iy > 2) out.push(`${rs[i]!.n} × ${rs[j]!.n}`);
    }
    return out;
  });
  expect(overlaps).toEqual([]);
}

test('multitouch simultâneo: mover + ataque analógico com dois dedos (eventos de toque via CDP)', async ({ page }, info) => {
  test.skip(!info.project.name.startsWith('mobile'), 'requer viewport com toque');
  await page.goto('/?debug=1');
  await touchOn(page);
  await createCharacter(page, 'Toque');
  await page.getByRole('button', { name: 'Levantar-se' }).click();
  await page.getByRole('button', { name: 'Pular' }).click().catch(() => undefined);
  await touchTargetsOk(page);
  await noTouchOverlap(page);
  const cdp = await page.context().newCDPSession(page);
  const move = await center(page, '.stick-move');
  const atk = await center(page, '.basic-attack');
  const s0 = await readState(page);
  const p0 = s0.entities['player']!;
  const st0 = p0.stamina;
  const pts = (m: number, a: number) => [
    { x: move.x + m, y: move.y, id: 1, radiusX: 8, radiusY: 8, force: 1 },
    { x: atk.x, y: atk.y - a, id: 2, radiusX: 8, radiusY: 8, force: 1 },
  ];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pts(0, 0)[0]!] });
  for (let i = 1; i <= 6; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [pts(i * 9, 0)[0]!] }); await page.waitForTimeout(30); }
  await page.waitForTimeout(300);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pts(54, 0) });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pts(54, 38) });
  await page.waitForTimeout(1000);
  const mid = await readState(page);
  const p1 = mid.entities['player']!;
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(200);
  expect(p1.pos.x).toBeGreaterThan(p0.pos.x + 20); // moveu para a direita
  expect(p1.facing.y).toBeLessThan(-0.5); // mira para cima, independente do movimento
  expect(p1.stamina < st0 || mid.eventLog.some((e) => e.type === 'miss' || e.type === 'hit')).toBe(true); // atacou
  // soltar todos os dedos não deixa input preso
  const held = await page.evaluate(() => { const t = (window as unknown as { __eof: { runtime: { input: { touch: { moveX: number; aiming: boolean; held: Set<string> } } } } }).__eof.runtime.input.touch; return { mx: t.moveX, aiming: t.aiming, held: t.held.size }; });
  expect(held).toEqual({ mx: 0, aiming: false, held: 0 });
  await page.screenshot({ path: `${OUT}/depois-${info.project.name}-multitouch.png` });
});

test('resolução 1 pela UI: evacuação (teclado), avaliação e ficha', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-1280', 'rota longa executada no desktop');
  test.setTimeout(420_000);
  await page.goto('/?debug=1');
  await createCharacter(page, 'Evacua', { seed: 'F41-EVAC' });
  await enterNightmare(page);
  expect(await interact(page, 'livro')).toBe(true); await closeModal(page);
  expect(await interact(page, 'caixote_ferramentas')).toBe(true);
  expect(await interact(page, 'sino')).toBe(true);
  expect(await interact(page, 'pegadas')).toBe(true); await closeModal(page);
  await page.screenshot({ path: `${OUT}/depois-desktop-1280-cisterna.png` });
  await talk(page, 'sela', /pegadas junto à grade/);
  expect(await interact(page, 'grade')).toBe(true);
  await talk(page, 'iara', /canal velho/);
  expect((await readState(page)).flags['evacuating']).toBe(true);
  expect(await interact(page, 'grade')).toBe(true);
  await closeModal(page);
  await page.screenshot({ path: `${OUT}/depois-desktop-1280-estrada.png` });
  await leaveVigilia(page);
  await expect(page.getByText('Evacuação pelo canal antigo')).toBeVisible({ timeout: 10_000 });
  await expect(page.getByText(/A prova terminou/)).toBeVisible();
  await page.getByRole('button', { name: 'Pular para o resultado' }).click();
  await expect(page.getByText(/Rank do Aspecto/).first()).toBeVisible();
  await page.screenshot({ path: `${OUT}/depois-desktop-1280-avaliacao.png` });
  const ev = (await readState(page)).evaluation!;
  expect(ev.resolution).toBe('evacuate_cistern');
  await page.getByRole('button', { name: 'Acordar na clínica' }).click();
  expect((await readState(page)).phase).toBe('awakened');
  await page.getByRole('button', { name: 'Ficha do Feitiço e inventário' }).click();
  await expect(page.getByText('Rank do Aspecto')).toBeVisible();
  await page.screenshot({ path: `${OUT}/depois-desktop-1280-ficha-adormecido.png` });
});

test('resolução 2 pela UI: negociação na paisagem com toque ligado; habilidade e troca de orientação', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile-paisagem-844', 'rota longa executada em paisagem');
  test.setTimeout(420_000);
  await page.goto('/?debug=1');
  await touchOn(page);
  await createCharacter(page, 'Negocia', { seed: 'F41-NEGO' });
  await enterNightmare(page);
  expect(await interact(page, 'trava')).toBe(true); await closeModal(page);
  expect(await interact(page, 'registro')).toBe(true); await closeModal(page);
  await talk(page, 'tovin', /ferramenta de aprendiz/);
  expect((await readState(page)).inventory.some((i) => i.itemId === 'chave_portao')).toBe(true);
  await talk(page, 'neral', /ordem de selar/);
  expect((await readState(page)).flags['neral_yielded']).toBe(true);
  expect(await interact(page, 'sino')).toBe(true);
  expect(await interact(page, 'portao_selado')).toBe(true);
  expect(await interact(page, 'portao_selado')).toBe(true);
  await closeModal(page);
  await page.screenshot({ path: `${OUT}/depois-mobile-paisagem-844-estrada.png` });
  await leaveVigilia(page);
  await expect(page.getByText('O portão aberto pela verdade')).toBeVisible({ timeout: 10_000 });
  await page.screenshot({ path: `${OUT}/depois-mobile-paisagem-844-avaliacao.png` });
  await passAppraisal(page);
  await page.waitForTimeout(400);
  // Adormecido: botão de habilidade aparece; alvos e sobreposição continuam válidos
  await expect(page.getByRole('button', { name: 'Habilidade' })).toBeVisible();
  await touchTargetsOk(page);
  await noTouchOverlap(page);
  await page.screenshot({ path: `${OUT}/depois-mobile-paisagem-844-adormecido-habilidade.png` });
  // troca de orientação sem perda de estado
  const before = await readState(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(600);
  const after = await readState(page);
  expect(after.trajectoryId).toBe(before.trajectoryId);
  expect(after.phase).toBe('awakened');
  expect(after.tick).toBeGreaterThanOrEqual(before.tick);
  await touchTargetsOk(page);
  await noTouchOverlap(page);
  await page.screenshot({ path: `${OUT}/depois-mobile-retrato-apos-rotacao.png` });
});
