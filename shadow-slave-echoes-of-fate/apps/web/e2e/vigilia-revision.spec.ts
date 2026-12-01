import { expect, test, type Page } from './fixtures';
import { mkdirSync } from 'node:fs';
import { makeEnvelope } from '../../../packages/engine/src';
import { newNightmare } from '../../../packages/engine/test/bot';
import { interact, readState, closeModal } from './ui-bot';

const OUT = process.env['EOF_EVIDENCE'] ?? './test-results/f5-1';
mkdirSync(OUT, { recursive: true });
async function enter(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem('eof.settings.v1', JSON.stringify({ touchControls: 'off', hints: false }));
  });
  await page.goto('/?debug=1');
  page.once('dialog', (d) => d.accept());
  await page.locator('input[type="file"]').setInputFiles({ name: 'save.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(makeEnvelope(newNightmare(11), 'perfil-1', 'auto'))) });
  await page.waitForFunction(() => !!(window as unknown as { __eof?: unknown }).__eof);
}

test('diálogo mantém foco, Espaço funciona e Esc fecha sem empilhar pausa', async ({ page }, info) => {
  await enter(page);
  expect(await interact(page, 'iara')).toBe(true);
  const dialog = page.getByRole('dialog');
  await expect(dialog).toHaveCount(1);
  const before = await readState(page);
  await dialog.locator('.modal-options button').first().focus();
  await page.keyboard.press('Space');
  await expect(dialog.locator('.modal-lines')).toContainText('ninguém andou pegando escondido');
  await page.keyboard.press('KeyJ');
  await page.keyboard.press('KeyD');
  await page.waitForTimeout(350);
  expect((await readState(page)).tick).toBe(before.tick);
  for (let i = 0; i < 9; i++) {
    await page.keyboard.press('Tab');
    expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
  }
  const close = dialog.getByRole('button', { name: 'Fechar diálogo', exact: true });
  const box = (await close.boundingBox())!;
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.y + box.height).toBeLessThanOrEqual(page.viewportSize()!.height);
  await page.screenshot({ path: `${OUT}/${info.project.name}-dialogo.png` });
  if (info.project.name === 'mobile-paisagem-844') {
    await page.setViewportSize({ width: 640, height: 360 });
    const small = (await close.boundingBox())!;
    expect(small.y + small.height).toBeLessThanOrEqual(360);
    await expect(dialog.locator('.modal-options button').last()).toBeInViewport();
    await page.screenshot({ path: `${OUT}/mobile-640x360-dialogo.png` });
  }
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  if (info.project.name === 'desktop-1280') {
    // Gamepad API simulado: segurar o A usado para conversar não avança a primeira resposta.
    await page.evaluate(() => {
      const pad = { id: 'QA', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === 0, touched: false, value: i === 0 ? 1 : 0 })) };
      (window as unknown as { __qaPad: typeof pad }).__qaPad = pad;
      Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [pad] });
    });
    await expect(dialog.locator('.modal-lines')).toContainText('Iara segura uma caneca');
    await page.waitForTimeout(300);
    await expect(dialog.locator('.modal-lines')).toContainText('Iara segura uma caneca');
    await page.evaluate(() => { (window as unknown as { __qaPad: { buttons: { pressed: boolean }[] } }).__qaPad.buttons[0]!.pressed = false; });
    await page.waitForTimeout(100);
    await page.evaluate(() => { (window as unknown as { __qaPad: { buttons: { pressed: boolean }[] } }).__qaPad.buttons[0]!.pressed = true; });
    await expect(dialog.locator('.modal-lines')).toContainText('ninguém andou pegando escondido');
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await page.waitForTimeout(250);
    await expect(dialog).toHaveCount(0); // A ainda segurado não reabre a conversa no mundo.
    await page.evaluate(() => { (window as unknown as { __qaPad: { buttons: { pressed: boolean }[] } }).__qaPad.buttons[0]!.pressed = false; });
  }
  const x = (await readState(page)).entities['player']!.pos.x;
  await page.keyboard.down('KeyD'); await page.waitForTimeout(220); await page.keyboard.up('KeyD');
  expect((await readState(page)).entities['player']!.pos.x).toBeGreaterThan(x + 5);
});

test('movimento durante ataque e retícula real no mouse, sem mira fantasma na entrada', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-1280', 'mouse e teclado; multitouch coberto na suíte mobile');
  await enter(page);
  const p = (await readState(page)).entities['player']!;
  const before = p.pos.x;
  await page.keyboard.down('KeyD'); await page.keyboard.press('KeyJ');
  await page.waitForTimeout(300); await page.keyboard.up('KeyD');
  const after = (await readState(page)).entities['player']!;
  expect(after.pos.x).toBeGreaterThan(before + 12);
  expect(after.facing.x).toBeGreaterThan(0);
  await page.mouse.move(720, 430);
  await expect(page.locator('canvas').first()).toHaveCSS('cursor', 'none');
  await page.screenshot({ path: `${OUT}/desktop-mira-alcance.png` });
});

test('oficina acessível e livro das bombas pela interface', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-1280', 'percurso com teclado; diálogo roda nas três resoluções');
  test.setTimeout(150_000);
  await enter(page);
  expect(await interact(page, 'caixote_ferramentas')).toBe(true);
  expect((await readState(page)).entities['player']!.mapId).toBe('oficina');
  expect(await interact(page, 'livro_bombas')).toBe(true);
  await expect(page.getByRole('dialog')).toContainText('comporta de limpeza');
  await page.screenshot({ path: `${OUT}/desktop-oficina-livro.png` });
  await closeModal(page);
  const s = await readState(page);
  expect(s.inventory.some((i) => i.itemId === 'pe_de_cabra')).toBe(true);
  expect(s.knowledge).toContain('clue_bombas');
  expect(Object.values(s.entities).filter((e) => e.species === 'cre_saltling')).toHaveLength(2);
});
