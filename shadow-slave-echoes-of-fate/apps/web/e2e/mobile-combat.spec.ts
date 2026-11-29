import { expect, test, type Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { createCharacter, readState } from './ui-bot';

// Regressão: capturas vão para test-results (as evidências históricas de docs/evidencias/f4-2 ficam preservadas).
const OUT = './test-results/f4-2-regression';
mkdirSync(OUT, { recursive: true });
async function setup(page: Page) {
  await page.goto('/?debug=1');
  await page.getByRole('button', { name: 'Configurações' }).click();
  await page.locator('label', { hasText: 'Controles de toque' }).locator('select').selectOption('on');
  await page.getByLabel('Mostrar treino e dicas').uncheck();
  await page.getByRole('button', { name: 'Voltar' }).click();
  await createCharacter(page, 'HUD mobile');
  await page.getByRole('button', { name: 'Levantar-se' }).click();
}
async function point(page: Page, selector: string, id: number) {
  const b = (await page.locator(selector).boundingBox())!;
  return { x: b.x + b.width / 2, y: b.y + b.height / 2, id, radiusX: 8, radiusY: 8, force: 1 };
}
const input = (page: Page) => page.evaluate(() => {
  const t = (window as unknown as { __eof: { runtime: { input: { touch: { moveX: number; aiming: boolean; held: Set<string>; aimAction: string | null } } } } }).__eof.runtime.input.touch;
  return { moveX: t.moveX, aiming: t.aiming, held: t.held.size, action: t.aimAction };
});

test('ataque analógico: dois dedos, repetição, setor e liberação', async ({ page }, info) => {
  test.skip(!info.project.name.startsWith('mobile'), 'gestos mobile');
  await setup(page);
  const cdp = await page.context().newCDPSession(page);
  const m = await point(page, '.stick-move', 1); const a = await point(page, '.basic-attack', 2);
  const before = await readState(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [m] });
  const moved = { ...m, x: m.x + 40 };
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [moved] });
  await page.waitForTimeout(400);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [moved, a] });
  const aim = { ...a, y: a.y - 38 };
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [moved, aim] });
  await page.waitForTimeout(1300);
  const during = await readState(page);
  expect(during.entities['player']!.pos.x).toBeGreaterThan(before.entities['player']!.pos.x + 15);
  expect(during.entities['player']!.facing.y).toBeLessThan(-0.9);
  expect(during.entities['player']!.stamina).toBeLessThan(before.entities['player']!.stamina - 20);
  await expect(page.locator('.basic-attack')).toHaveClass(/engaged/);
  await page.screenshot({ path: `${OUT}/${info.project.name}-mira-ativa.png` });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect.poll(() => input(page)).toEqual({ moveX: 0, aiming: false, held: 0, action: null });
  await expect(page.locator('.basic-attack')).not.toHaveClass(/engaged/);
  const after = (await readState(page)).nextId;
  await page.waitForTimeout(900);
  const later = await readState(page);
  // An already-started hit may finish, but no new attack/miss may be started after release.
  const newMisses = later.eventLog.filter((e) => e.type === 'miss' && e.actorId === 'player' && Number(e.id.split('-').at(-1)) > after);
  expect(newMisses.length).toBeLessThanOrEqual(1);
});

test('pesado: mirar sem gastar, cancelar sem atacar, soltar confirma direção', async ({ page }, info) => {
  test.skip(!info.project.name.startsWith('mobile'), 'gestos mobile');
  await setup(page);
  const cdp = await page.context().newCDPSession(page);
  const a = await point(page, '.heavy-attack', 4);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [a] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ ...a, x: a.x - 38 }] });
  await page.waitForTimeout(200);
  expect((await readState(page)).entities['player']!.stamina).toBe(100);
  const cancel = await point(page, '.aim-cancel', 4);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [cancel] });
  await expect(page.locator('.combat-hub')).toHaveClass(/cancelling/);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(100);
  expect((await readState(page)).entities['player']!.stamina).toBe(100);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [a] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ ...a, x: a.x - 40 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect.poll(async () => (await readState(page)).entities['player']!.stamina).toBeLessThan(100);
  expect((await readState(page)).entities['player']!.facing.x).toBeLessThan(-0.9);
  // Native button activation must not leak Space to the game's dodge binding.
  await page.waitForTimeout(1200);
  const dodges = (await readState(page)).stats.dodges;
  await page.getByRole('button', { name: 'Bloquear' }).focus();
  await page.keyboard.down('Space');
  await expect.poll(async () => (await readState(page)).entities['player']!.action).toBe('block');
  await page.keyboard.up('Space');
  await page.getByRole('button', { name: 'Atacar', exact: true }).press('Space');
  await page.waitForTimeout(100);
  expect((await readState(page)).stats.dodges).toBe(dodges);
});

test('cancelamento do navegador, pausa e rotação limpam gestos', async ({ page }, info) => {
  test.skip(!info.project.name.startsWith('mobile'), 'gestos mobile');
  await setup(page);
  const cdp = await page.context().newCDPSession(page);
  const a = await point(page, '.basic-attack', 8);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [a] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
  await expect.poll(() => input(page)).toEqual({ moveX: 0, aiming: false, held: 0, action: null });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [a] });
  await page.getByRole('button', { name: 'Pausar' }).click();
  await expect.poll(() => input(page)).toEqual({ moveX: 0, aiming: false, held: 0, action: null });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.getByRole('button', { name: 'Continuar' }).click();
  const before = await readState(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [a] });
  await page.setViewportSize(info.project.name.includes('retrato') ? { width: 844, height: 390 } : { width: 390, height: 844 });
  await expect.poll(() => input(page)).toEqual({ moveX: 0, aiming: false, held: 0, action: null });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  expect((await readState(page)).trajectoryId).toBe(before.trajectoryId);
});

test('controles cabem em 360×640, escalas e modo canhoto sem colisão', async ({ page }, info) => {
  test.skip(!info.project.name.startsWith('mobile'), 'layout mobile');
  await setup(page);
  for (const size of [{ width: 360, height: 640 }, { width: 390, height: 844 }, { width: 844, height: 390 }, { width: 640, height: 360 }]) {
    await page.setViewportSize(size);
    for (const scale of [0.8, 1, 1.4]) {
      await page.getByRole('button', { name: 'Pausar' }).click();
      await page.getByRole('button', { name: 'Configurações' }).click();
      const slider = page.getByLabel('Escala do HUD/toque');
      await slider.press('Home');
      for (let i = 0; i < Math.round((scale - 0.8) / 0.05); i++) await slider.press('ArrowRight');
      await page.getByLabel('Layout para canhotos (espelhar)').setChecked(scale !== 1);
      await page.getByRole('button', { name: 'Voltar' }).click();
      await page.getByRole('button', { name: 'Continuar' }).click();
      const problems = await page.locator('.touch button, .touch .stick').evaluateAll((els) => {
        const rs = els.map((e) => ({ n: e.getAttribute('aria-label'), r: e.getBoundingClientRect() }));
        const issues: string[] = [];
        for (const a of rs) {
          if (a.r.width < 47.5 || a.r.height < 47.5 || a.r.left < 0 || a.r.top < 0 || a.r.right > innerWidth || a.r.bottom > innerHeight) issues.push(`bounds: ${a.n}`);
          for (const b of rs) if (a !== b && Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 2 && Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 2) issues.push(`${a.n} × ${b.n}`);
        }
        return issues;
      });
      expect(problems, `${size.width}x${size.height} scale=${scale}`).toEqual([]);
    }
  }
});
