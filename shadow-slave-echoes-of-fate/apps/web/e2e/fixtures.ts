import { test as base } from '@playwright/test';
export { expect, type Page } from '@playwright/test';

/** Teclado/toque de QA não dependem de um controle conectado ao computador.
 * A suíte platform possui seu próprio Gamepad API simulado; nenhum dispositivo físico é certificado. */
export const test = base.extend<{ isolateGamepad: void }>({
  isolateGamepad: [async ({ page }, use, info) => {
    if (!info.title.startsWith('gamepad padrão:')) {
      await page.addInitScript(() => Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [] }));
    }
    await use();
  }, { auto: true }],
});
