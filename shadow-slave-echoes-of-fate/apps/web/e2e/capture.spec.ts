import { test, type Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';

/**
 * Roteiro de capturas antes/depois (F4.1). Só roda com CAPTURE_TAG definido.
 * Usa o mesmo roteiro nas duas versões. A entrada no Pesadelo usa o comando do runtime
 * apenas para enquadrar a tela (captura, não teste de resolução).
 *   CAPTURE_TAG=antes CAPTURE_URL=http://localhost:4174 npx playwright test e2e/capture.spec.ts
 */
const TAG = process.env['CAPTURE_TAG'];
const URL = process.env['CAPTURE_URL'] ?? 'http://localhost:4173';
const OUT = '../../docs/evidencias/f4-1';

async function shot(page: Page, name: string, project: string) {
  mkdirSync(OUT, { recursive: true });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/${TAG}-${project}-${name}.png` });
}

test('capturas antes/depois', async ({ page }, info) => {
  test.skip(!TAG, 'defina CAPTURE_TAG para gerar capturas');
  const project = info.project.name;
  await page.goto(`${URL}/?debug=1`);
  await shot(page, '01-menu', project);
  if (project.startsWith('mobile')) {
    await page.getByRole('button', { name: 'Configurações' }).click();
    await page.locator('label', { hasText: 'Controles de toque' }).locator('select').selectOption('on');
    await page.getByRole('button', { name: 'Voltar' }).click();
  }
  await page.getByRole('button', { name: 'Nova trajetória' }).click();
  await page.getByLabel('Nome').fill('Captura');
  const boxes = page.locator('input[type="checkbox"]');
  for (const i of [0, 2, 3]) await boxes.nth(i).check();
  await page.getByRole('button', { name: 'Começar' }).click();
  await page.waitForFunction(() => !!(window as unknown as { __eof?: unknown }).__eof);
  await shot(page, '02-clinica', project);
  const intro = page.locator('.overlay .modal-options button').first();
  if (await intro.isVisible().catch(() => false)) await intro.click();
  await page.evaluate(() => (window as unknown as { __eof: { runtime: { command: (c: unknown) => unknown } } }).__eof.runtime.command({ type: 'beginNightmare' }));
  await shot(page, '03-transicao-pesadelo', project);
  await page.locator('.overlay .modal-options button').first().click();
  await shot(page, '04-alojamento', project);
  await page.getByRole('button', { name: 'Ficha do Feitiço e inventário' }).click();
  await shot(page, '05-ficha', project);
  await page.getByRole('button', { name: 'Fechar' }).click();
  await page.getByRole('button', { name: 'Pausar' }).click();
  await shot(page, '06-pausa', project);
});
