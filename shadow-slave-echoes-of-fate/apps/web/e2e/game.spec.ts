import { expect, test, type Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const SHOTS = './test-results/screenshots'; // Capturas históricas em docs/evidencias não são sobrescritas.
mkdirSync(SHOTS, { recursive: true });

interface RtProbe { tick: number; phase: string; x: number; y: number; mapId: string; paused: boolean; modal: string | null; hp: number }
const probe = (page: Page) => page.evaluate((): RtProbe => {
  const rt = (window as unknown as { __eof: { runtime: { state: { tick: number; phase: string; modal?: { title: string }; entities: Record<string, { pos: { x: number; y: number }; mapId: string; hp: number }> }; paused: boolean } } }).__eof.runtime;
  const p = rt.state.entities['player']!;
  return { tick: rt.state.tick, phase: rt.state.phase, x: p.pos.x, y: p.pos.y, mapId: p.mapId, paused: rt.paused, modal: rt.state.modal?.title ?? null, hp: p.hp };
});

async function createCharacter(page: Page, name = 'Ravi') {
  await page.goto('/?debug=1');
  await page.getByRole('button', { name: 'Nova trajetória' }).click();
  await page.getByLabel('Nome').fill(name);
  const boxes = page.locator('input[type="checkbox"]');
  for (const i of [0, 2, 3]) await boxes.nth(i).check();
  await page.getByRole('button', { name: 'Começar' }).click();
  await page.waitForFunction(() => !!(window as unknown as { __eof?: unknown }).__eof);
  await expect(page.locator('.hud-status')).toBeVisible();
  // introdução dos sintomas (F4.1)
  await page.getByRole('button', { name: 'Levantar-se' }).click();
}

async function noHorizontalOverflow(page: Page) {
  const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, sh: document.documentElement.scrollHeight, ch: document.documentElement.clientHeight }));
  expect(o.sw).toBeLessThanOrEqual(o.cw);
  expect(o.sh).toBeLessThanOrEqual(o.ch);
}

/** Elementos interativos visíveis do HUD/toque não podem ultrapassar a viewport. */
async function hudInsideViewport(page: Page) {
  const out = await page.evaluate(() => {
    const vw = innerWidth; const vh = innerHeight;
    return Array.from(document.querySelectorAll<HTMLElement>('.hud-status, .hud-map, .hud-top-buttons, .touch .stick, .touch-buttons, .prompt'))
      .filter((e) => e.offsetParent !== null)
      .map((e) => { const r = e.getBoundingClientRect(); return { c: e.className, ok: r.left >= -1 && r.top >= -1 && r.right <= vw + 1 && r.bottom <= vh + 1 }; })
      .filter((x) => !x.ok);
  });
  expect(out).toEqual([]);
}

test('menu, criação, sintomas e controles do dispositivo', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/?debug=1');
  await page.screenshot({ path: `${SHOTS}/${info.project.name}-01-menu.png` });
  await createCharacter(page);
  await page.waitForTimeout(600);
  const a = await probe(page);
  expect(a.phase).toBe('symptoms');
  const touch = info.project.name.startsWith('mobile');
  if (!touch) {
    // teclado: D por ~700 ms
    await page.keyboard.down('KeyD');
    await page.waitForTimeout(700);
    await page.keyboard.up('KeyD');
  } else {
    // multitouch: arrasta o joystick esquerdo com pointer de toque
    await expect(page.locator('.stick-move')).toBeVisible();
    const box = (await page.locator('.stick-move').boundingBox())!;
    const cx = box.x + box.width / 2; const cy = box.y + box.height / 2;
    const fire = (type: string, x: number, y: number) => page.locator('.stick-move').dispatchEvent(type, { pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, bubbles: true });
    await fire('pointerdown', cx, cy);
    await fire('pointermove', cx + 50, cy);
    await page.waitForTimeout(700);
    await fire('pointerup', cx + 50, cy);
    await page.waitForTimeout(100);
    const held = await page.evaluate(() => (window as unknown as { __eof: { runtime: { input: { touch: { moveX: number } } } } }).__eof.runtime.input.touch.moveX);
    expect(held).toBe(0); // soltar limpa o estado (sem input preso)
  }
  const b = await probe(page);
  expect(b.x).toBeGreaterThan(a.x + 30);
  await noHorizontalOverflow(page);
  await hudInsideViewport(page);
  await page.screenshot({ path: `${SHOTS}/${info.project.name}-02-clinica.png` });

  // pausa congela a simulação (UX-06)
  await page.getByRole('button', { name: 'Pausar' }).click();
  await expect(page.getByRole('heading', { name: 'Pausa' })).toBeVisible();
  const t1 = (await probe(page)).tick;
  await page.waitForTimeout(700);
  expect((await probe(page)).tick).toBe(t1);
  await page.screenshot({ path: `${SHOTS}/${info.project.name}-03-pausa.png` });
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.waitForTimeout(400);
  expect((await probe(page)).tick).toBeGreaterThan(t1);
  expect(errors).toEqual([]);
});

test('Pesadelo: entrar, ficha do Feitiço e HUD do Pesadelo', async ({ page }, info) => {
  await createCharacter(page, 'Ione');
  await page.evaluate(() => {
    const rt = (window as unknown as { __eof: { runtime: { command: (c: unknown) => unknown } } }).__eof.runtime;
    rt.command({ type: 'beginNightmare' });
  });
  await expect(page.getByRole('dialog', { name: 'A Vigília Partida' })).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/${info.project.name}-04-inicio-pesadelo.png` });
  await page.getByRole('button', { name: 'Pular apresentação' }).click();
  await page.getByRole('button', { name: 'Assumir o controle' }).click();
  await page.waitForTimeout(500);
  expect((await probe(page)).mapId).toBe('alojamento');
  await noHorizontalOverflow(page);
  await hudInsideViewport(page);
  await page.screenshot({ path: `${SHOTS}/${info.project.name}-05-alojamento.png` });
  await page.getByRole('button', { name: 'Ficha do Feitiço e inventário' }).click();
  await expect(page.getByText('Registro do Feitiço')).toBeVisible();
  await expect(page.getByText('Desconhecido. O Feitiço ainda não se pronunciou.')).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/${info.project.name}-06-ficha.png` });
  await page.getByRole('button', { name: 'Fechar' }).click();
});

test('background pausa sem catch-up (QA-20)', async ({ page }) => {
  await createCharacter(page);
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  const t = (await probe(page)).tick;
  await page.waitForTimeout(1500);
  const after = await probe(page);
  expect(after.tick).toBe(t);
  expect(after.paused).toBe(true);
  await expect(page.getByText('Nada avançou enquanto você esteve fora.')).toBeVisible();
});
