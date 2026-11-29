import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

test.describe.configure({ mode: 'serial' });

type W = { __eof: { runtime: { state: { tick: number; phase: string; entities: Record<string, { pos: { x: number; y: number } }>; character?: { name: string } }; paused: boolean; pauseReason: string | null; command: (c: unknown) => { ok: boolean } } } };

async function quickStart(page: Page, name: string) {
  await page.getByRole('button', { name: 'Nova trajetória' }).click();
  await page.getByLabel('Nome').fill(name);
  const boxes = page.locator('input[type="checkbox"]');
  for (const i of [1, 4, 5]) await boxes.nth(i).check();
  await page.getByRole('button', { name: 'Começar' }).click();
  await page.waitForFunction(() => !!(window as unknown as { __eof?: unknown }).__eof);
  await page.getByRole('button', { name: 'Levantar-se' }).click();
}

test('gamepad padrão: analógico move, Start pausa, desconexão pausa (XP-03 / QA-26)', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-1280', 'cenário de desktop');
  // Gamepad API simulada (mapeamento "standard"); hardware real não disponível neste ambiente.
  await page.addInitScript(() => {
    const pad = { id: 'Simulado (STANDARD GAMEPAD)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })) };
    (window as unknown as { __pad: typeof pad }).__pad = pad;
    Object.defineProperty(navigator, 'getGamepads', { value: () => [pad.connected ? pad : null, null, null, null] });
  });
  await page.goto('/?debug=1');
  await quickStart(page, 'Pad');
  await page.waitForTimeout(300);
  const x0 = await page.evaluate(() => (window as unknown as W).__eof.runtime.state.entities['player']!.pos.x);
  await page.evaluate(() => { (window as unknown as { __pad: { axes: number[] } }).__pad.axes[0] = 0.9; });
  await page.waitForTimeout(700);
  await page.evaluate(() => { (window as unknown as { __pad: { axes: number[] } }).__pad.axes[0] = 0.05; }); // dentro da zona morta
  const x1 = await page.evaluate(() => (window as unknown as W).__eof.runtime.state.entities['player']!.pos.x);
  expect(x1).toBeGreaterThan(x0 + 40);
  await page.waitForTimeout(300);
  const x2 = await page.evaluate(() => (window as unknown as W).__eof.runtime.state.entities['player']!.pos.x);
  expect(x2).toBe(x1); // deadzone: 0,05 não move
  // Start → pausa
  await page.evaluate(() => { (window as unknown as { __pad: { buttons: { pressed: boolean }[] } }).__pad.buttons[9]!.pressed = true; });
  await page.waitForTimeout(150);
  await page.evaluate(() => { (window as unknown as { __pad: { buttons: { pressed: boolean }[] } }).__pad.buttons[9]!.pressed = false; });
  await expect(page.getByRole('heading', { name: 'Pausa' })).toBeVisible();
  // navegação de menu por D-pad + A: "Continuar" tem foco; A confirma
  await page.evaluate(() => { (window as unknown as { __pad: { buttons: { pressed: boolean }[] } }).__pad.buttons[0]!.pressed = true; });
  await page.waitForTimeout(150);
  await page.evaluate(() => { (window as unknown as { __pad: { buttons: { pressed: boolean }[] } }).__pad.buttons[0]!.pressed = false; });
  await expect(page.getByRole('heading', { name: 'Pausa' })).toBeHidden();
  // desconexão → pausa e limpa inputs
  await page.evaluate(() => { const w = window as unknown as { __pad: { connected: boolean } }; w.__pad.connected = false; window.dispatchEvent(new Event('gamepaddisconnected')); });
  await expect(page.getByText('o controle foi desconectado')).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as W).__eof.runtime.pauseReason)).toBe('gamepad');
});

test('offline após primeiro carregamento + save no IndexedDB (XP-05 / QA-21)', async ({ page, context }, info) => {
  test.skip(info.project.name === 'mobile-paisagem-844', 'um cenário mobile basta');
  await page.goto('/?debug=1');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await quickStart(page, `Off${info.project.name.length}`);
  await page.waitForTimeout(500);
  await page.getByRole('button', { name: 'Pausar' }).click();
  await page.getByRole('button', { name: 'Salvar', exact: true }).click();
  await expect(page.getByText('Jogo salvo neste dispositivo.')).toBeVisible();
  const tick = await page.evaluate(() => (window as unknown as W).__eof.runtime.state.tick);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Echoes of Fate' })).toBeVisible();
  await expect(page.getByText('Offline')).toBeVisible();
  await page.getByRole('button', { name: /Continuar/ }).click();
  await page.waitForFunction(() => !!(window as unknown as { __eof?: unknown }).__eof);
  const restored = await page.evaluate(() => (window as unknown as W).__eof.runtime.state.tick);
  expect(restored).toBeGreaterThanOrEqual(tick);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => (window as unknown as W).__eof.runtime.state.tick)).toBeGreaterThan(restored);
  await context.setOffline(false);
});

test('export no "PC" e import no "celular" preservam o estado (XP-06 / QA-22)', async ({ browser }, info) => {
  test.skip(info.project.name !== 'desktop-1280', 'executa o par PC→mobile uma vez');
  const pc = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const p1 = await pc.newPage();
  await p1.goto('/?debug=1');
  await quickStart(p1, 'Portavel');
  await p1.waitForTimeout(800);
  await p1.getByRole('button', { name: 'Pausar' }).click();
  const [dl] = await Promise.all([p1.waitForEvent('download'), p1.getByRole('button', { name: 'Exportar save' }).click()]);
  const path = await dl.path();
  const json = JSON.parse(readFileSync(path!, 'utf8'));
  expect(json.format).toBe('eof-save');
  const tick = json.state.tick as number;
  await pc.close();

  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const p2 = await mobile.newPage();
  await p2.goto('/?debug=1');
  p2.once('dialog', (d) => d.accept());
  await p2.locator('input[type="file"]').setInputFiles({ name: 'save.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(json)) });
  await p2.waitForFunction(() => !!(window as unknown as { __eof?: unknown }).__eof);
  const st = await p2.evaluate(() => { const s = (window as unknown as W).__eof.runtime.state; return { tick: s.tick, name: s.character?.name, phase: s.phase }; });
  expect({ name: st.name, phase: st.phase }).toEqual({ name: 'Portavel', phase: 'symptoms' });
  expect(st.tick).toBeGreaterThanOrEqual(tick); // retomou do tick exportado (e já avançou)
  expect(st.tick - tick).toBeLessThan(600);

  // arquivo adulterado é rejeitado com caminho
  const bad = { ...json, state: { ...json.state, tick: json.state.tick + 1 } };
  await p2.goto('/?debug=1');
  await p2.locator('input[type="file"]').setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(bad)) });
  await expect(p2.getByText(/Arquivo rejeitado: \$\.hash/)).toBeVisible();
  await mobile.close();
});
