import { expect, test, type Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { closeModal, interact, readState, tile, walkTo } from './ui-bot';

/**
 * Playtest manual automatizado CONTRA A PRODUÇÃO (não faz parte da suíte padrão: só roda com PLAYTEST_URL).
 * Joga pela interface (teclado, mouse e cliques) e grava capturas + FPS para avaliação.
 */
const URL = process.env['PLAYTEST_URL'];
const OUT = './test-results/playtest';
mkdirSync(OUT, { recursive: true });
const fps = (page: Page) => page.evaluate(() => (window as unknown as { __eof: { runtime: { fps: number } } }).__eof.runtime.fps);
const log: string[] = [];

test('playtest na produção: criação → clínica → Pesadelo → combate', async ({ page }, info) => {
  test.skip(!URL || info.project.name !== 'desktop-1280', 'só com PLAYTEST_URL, no desktop');
  test.setTimeout(600_000);
  const P = (n: string) => page.screenshot({ path: `${OUT}/${n}.png` });
  await page.goto(`${URL}/?debug=1`);
  await P('01-menu');
  await page.getByRole('button', { name: 'Nova trajetória' }).click();
  await page.getByLabel('Nome').fill('Kael Varo');
  await page.getByRole('button', { name: 'Cabelo: próximo' }).click();
  for (const t of ['Criou irmãos', 'Conhece os telhados', 'Aprendeu a não ser']) await page.locator('.card', { hasText: t }).click();
  await P('02-criacao');
  await page.getByRole('button', { name: 'Começar' }).click();
  await page.waitForFunction(() => !!(window as unknown as { __eof?: unknown }).__eof);
  await page.waitForTimeout(600);
  await P('03-abertura');
  log.push(`abertura: ${(await page.locator('.overlay').innerText()).replace(/\n/g, ' | ').slice(0, 400)}`);
  await closeModal(page);
  await page.waitForTimeout(800);
  await P('04-clinica');
  // anda e golpeia o saco de treino com o mouse
  expect(await walkTo(page, tile('clinica', 6, 8), { within: 30 })).toBe(true);
  const dummy = await page.evaluate(() => {
    const h = (window as unknown as { __eof: { runtime: { state: { entities: Record<string, { pos: { x: number; y: number } }> } }; game: { scene: { getScene: (k: string) => { cameras: { main: { worldView: { x: number; y: number }; zoom: number } } } } } } }).__eof;
    const d = h.runtime.state.entities['dummy']!; const cam = h.game.scene.getScene('world').cameras.main;
    return { x: (d.pos.x - cam.worldView.x) * cam.zoom, y: (d.pos.y - cam.worldView.y) * cam.zoom };
  });
  await page.mouse.move(dummy.x, dummy.y);
  for (let i = 0; i < 4; i++) { await page.mouse.down(); await page.waitForTimeout(90); await page.mouse.up(); await page.waitForTimeout(i === 1 ? 215 : 380); if (i === 1) await P('05-golpe-saco'); }
  await page.mouse.down({ button: 'right' }); await page.waitForTimeout(80); await page.mouse.up({ button: 'right' }); await page.waitForTimeout(470); await P('06-pesado'); await page.mouse.up({ button: 'right' });
  log.push(`fps clínica: ${await fps(page)}`);
  await interact(page, 'dalva');
  await P('07-dialogo-dalva');
  log.push(`dalva: ${(await page.locator('.overlay').innerText()).replace(/\n/g, ' | ').slice(0, 300)}`);
  await closeModal(page);
  // leito → Pesadelo
  expect(await interact(page, 'symptom_bed')).toBe(true);
  await page.locator('.overlay .modal-options button', { hasText: /Deitar/ }).click();
  await page.waitForTimeout(1500);
  await P('08-entrada-pesadelo');
  await page.getByRole('button', { name: 'Pular apresentação' }).click();
  await page.getByRole('button', { name: 'Assumir o controle' }).click();
  await page.waitForTimeout(900);
  await P('09-alojamento');
  log.push(`fps alojamento: ${await fps(page)}`);
  expect(await walkTo(page, tile('corredor', 10, 5), { within: 30, maxMs: 60_000 })).toBe(true);
  await P('10-corredor');
  expect(await walkTo(page, tile('cisterna', 13, 4), { within: 30, maxMs: 60_000 })).toBe(true);
  await page.waitForTimeout(500);
  await P('11-cisterna');
  // espera a criatura e luta com o mouse (esquiva no fim da antecipação)
  let telegraphShot = false; let hits = 0;
  for (let i = 0; i < 160; i++) {
    const s = await readState(page);
    if (s.phase !== 'nightmare') break;
    const p = s.entities['player']!; const c = s.entities['creature']!;
    if (!c || c.action === 'dead' || p.action === 'dead') break;
    const pt = await page.evaluate(() => {
      const h = (window as unknown as { __eof: { runtime: { state: { entities: Record<string, { pos: { x: number; y: number } }> } }; game: { scene: { getScene: (k: string) => { cameras: { main: { worldView: { x: number; y: number }; zoom: number } } } } } } }).__eof;
      const c = h.runtime.state.entities['creature']!; const cam = h.game.scene.getScene('world').cameras.main;
      return { x: (c.pos.x - cam.worldView.x) * cam.zoom, y: (c.pos.y - cam.worldView.y) * cam.zoom };
    });
    await page.mouse.move(pt.x, pt.y);
    const d = Math.hypot(c.pos.x - p.pos.x, c.pos.y - p.pos.y);
    if (c.mapId !== p.mapId) { await walkTo(page, { mapId: c.mapId, x: c.pos.x, y: c.pos.y }, { within: 80, maxMs: 4000 }); continue; }
    if (c.action === 'windup') {
      if (!telegraphShot) { await P('12-aviso-ataque'); telegraphShot = true; }
      await page.waitForTimeout(260); await page.keyboard.press('Space'); await page.waitForTimeout(250); continue;
    }
    if (d > 70) { await walkTo(page, { mapId: c.mapId, x: c.pos.x, y: c.pos.y }, { within: 56, maxMs: 1200 }); continue; }
    await page.mouse.down(); await page.waitForTimeout(80); await page.mouse.up(); hits++;
    if (hits === 3) await P('13-luta');
    await page.waitForTimeout(260);
  }
  const end = await readState(page);
  await P('14-fim-luta');
  log.push(`luta: fase=${end.phase} jogador=${end.entities['player']?.hp} criatura=${end.entities['creature']?.hp} ação=${end.entities['creature']?.action} golpes=${end.stats.hitsLanded} recebidos=${end.stats.hitsTaken}`);
  log.push(`fps luta: ${await fps(page)}`);
  console.log('PLAYTEST\n' + log.join('\n'));
});

test('playtest na produção: paisagem com toque', async ({ page }, info) => {
  test.skip(!URL || info.project.name !== 'mobile-paisagem-844', 'só com PLAYTEST_URL');
  test.setTimeout(300_000);
  const P = (n: string) => page.screenshot({ path: `${OUT}/mobile-${n}.png` });
  await page.goto(`${URL}/?debug=1`);
  await page.getByRole('button', { name: 'Nova trajetória' }).click();
  await page.getByLabel('Nome').fill('Kael');
  for (const t of ['Criou irmãos', 'Conhece os telhados', 'Aprendeu a não ser']) await page.locator('.card', { hasText: t }).click();
  await P('01-criacao');
  await page.getByRole('button', { name: 'Começar' }).click();
  await page.waitForFunction(() => !!(window as unknown as { __eof?: unknown }).__eof);
  await closeModal(page);
  await page.waitForTimeout(900);
  await P('02-clinica-toque');
  expect(await interact(page, 'symptom_bed')).toBe(true);
  await page.locator('.overlay .modal-options button', { hasText: /Deitar/ }).click();
  await page.getByRole('button', { name: 'Pular apresentação' }).click();
  await page.getByRole('button', { name: 'Assumir o controle' }).click();
  await page.waitForTimeout(900);
  await P('03-alojamento-toque');
  console.log('PLAYTEST mobile fps', await fps(page));
});
