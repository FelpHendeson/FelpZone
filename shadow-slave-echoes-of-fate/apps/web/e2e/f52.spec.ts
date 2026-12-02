import { expect, test, type Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { createGame, dispatch, makeEnvelope, type GameState } from '../../../packages/engine/src/index';
import { load, serialize } from '../../../packages/engine/src/game';
import { readState } from './ui-bot';
import { adormecido, prepareAndSleep } from '../../../packages/engine/test/f5-helpers';

/**
 * F5.2 — voz do Feitiço e peso do combate. Fixture: Pesadelo com o Rastejante já ferido ao lado do personagem
 * (ponto de partida); o golpe e a morte acontecem pela interface (mouse), e o anúncio vem do evento autoritativo.
 */
const OUT = process.env['EOF_EVIDENCE'] ?? './test-results/f5-2';
mkdirSync(OUT, { recursive: true });

function nearKillSave(): string {
  const s: GameState = createGame({ seed: 'F52-kill' });
  dispatch(s, { id: 'c', type: 'createCharacter', payload: {
    name: 'Felipa Ferreira', appearance: { body: 1, hair: 1, skin: 1, hairColor: 2 }, origin: 'manutencao', aptitude: 'vigor',
    experiences: ['exp_arquivo', 'exp_irmaos', 'exp_promessa'], mode: 'padrao',
  } });
  dispatch(s, { id: 'b', type: 'beginNightmare' });
  dispatch(s, { id: 'x', type: 'closeModal' });
  const p = s.entities['player']!;
  const c = s.entities['creature']!;
  c.mapId = p.mapId; c.pos = { x: p.pos.x + 40, y: p.pos.y }; c.hp = 4; c.facing = { x: 1, y: 0 };
  c.ai = { mode: 'wander', timer: 99999, goal: { mapId: c.mapId, x: c.pos.x, y: c.pos.y } };
  p.facing = { x: 1, y: 0 };
  return JSON.stringify(makeEnvelope(load(serialize(s)), 'e2e', 'F5.2'));
}

async function creatureOnScreen(page: Page) {
  return page.evaluate(() => {
    const h = (window as unknown as { __eof: { runtime: { state: GameState }; game: { scene: { getScene: (k: string) => { cameras: { main: { worldView: { x: number; y: number }; zoom: number } } } } } } }).__eof;
    const c = h.runtime.state.entities['creature']!;
    const cam = h.game.scene.getScene('world').cameras.main;
    return { x: (c.pos.x - cam.worldView.x) * cam.zoom, y: (c.pos.y - cam.worldView.y) * cam.zoom };
  });
}

test('golpe que mata: o Feitiço anuncia a morte, o estilhaço e a ficha guarda o registro', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-1280', 'mouse no desktop');
  await page.addInitScript(() => localStorage.setItem('eof.settings.v1', JSON.stringify({ hints: false })));
  await page.goto('/?debug=1');
  page.once('dialog', (d) => d.accept());
  await page.locator('input[type="file"]').setInputFiles({ name: 'f52.json', mimeType: 'application/json', buffer: Buffer.from(nearKillSave()) });
  await page.waitForFunction(() => !!(window as unknown as { __eof?: unknown }).__eof);
  await expect.poll(async () => (await readState(page)).phase).toBe('nightmare');
  for (let i = 0; i < 6 && (await readState(page)).entities['creature']!.action !== 'dead'; i++) {
    const pt = await creatureOnScreen(page);
    await page.mouse.move(pt.x, pt.y);
    await page.mouse.down(); await page.waitForTimeout(200);
    if (i === 0) await page.screenshot({ path: `${OUT}/golpe-rastro.png` });
    await page.mouse.up();
    await page.waitForTimeout(500);
  }
  await expect.poll(async () => (await readState(page)).chronicle.some((e) => e.type === 'creatureSlain')).toBe(true);
  await expect(page.locator('.spell-feed')).toContainText('Você matou uma Besta Adormecida: Rastejante de Sal.');
  await expect(page.locator('.spell-feed')).toContainText('estilhaço');
  await page.waitForTimeout(250);
  await page.screenshot({ path: `${OUT}/feiticao-anuncia-morte.png` });
  await page.getByRole('button', { name: 'Descer para a estrada' }).click();
  await page.keyboard.press('Tab');
  await expect(page.locator('.spell-history')).toContainText('Rastejante de Sal');
  await page.screenshot({ path: `${OUT}/ficha-anuncios.png` });
});

/** Capturas de atmosfera por área (fixture só posiciona o personagem; nada é jogado aqui). */
test('capturas de atmosfera: clínica, Pesadelo e Bacia', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile-retrato-390', 'desktop e paisagem');
  test.setTimeout(180_000);
  const places: [string, string, number, number][] = [
    ['clinica', 'awakened', 11, 7], ['alojamento', 'nightmare', 8, 8], ['cisterna', 'nightmare', 13, 3],
    ['baixio', 'dream', 10, 12], ['torres', 'dream', 9, 9], ['ponte', 'dream', 6, 7], ['farol', 'dream', 13, 13],
  ];
  for (const [mapId, phase, tx, ty] of places) {
    const s = adormecido('asp_guardiao', 5);
    if (phase !== 'awakened') prepareAndSleep(s, ['dos_rotas', 'dos_protocolo']);
    if (phase === 'nightmare') { s.phase = 'nightmare'; }
    const p = s.entities['player']!;
    p.mapId = mapId; p.pos = { x: tx * 32 + 16, y: ty * 32 + 16 };
    await page.addInitScript(() => localStorage.setItem('eof.settings.v1', JSON.stringify({ hints: false })));
    await page.goto('/?debug=1');
    page.once('dialog', (d) => d.accept());
    await page.locator('input[type="file"]').setInputFiles({ name: 'cap.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(makeEnvelope(load(serialize(s)), 'e2e', 'cap'))) });
    await page.waitForFunction(() => !!(window as unknown as { __eof?: unknown }).__eof);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${OUT}/${info.project.name}-atmosfera-${mapId}.png` });
  }
});

test('tela de criação: ficha de triagem, aparência, lembranças e vínculo', async ({ page }, info) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Nova trajetória' }).click();
  await page.screenshot({ path: `${OUT}/${info.project.name}-criacao-inicio.png` });
  await page.getByLabel('Nome').fill('Felipa Ferreira');
  await page.getByRole('radio', { name: 'Pele: Escura' }).click();
  await page.getByRole('button', { name: 'Cabelo: próximo' }).click();
  const boxes = page.locator('input[type="checkbox"]');
  for (const i of [2, 0, 3]) await boxes.nth(i).check();
  await expect(page.locator('.bond-note')).toContainText('Nico');
  await expect(page.getByRole('button', { name: 'Começar' })).toBeEnabled();
  await page.locator('.creation-step').nth(2).scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${OUT}/${info.project.name}-criacao-lembrancas.png` });
});

/** F5.3: capturas das criaturas em pixel art (fixture só posiciona; nada é jogado aqui). */
test('capturas de criaturas e pessoas em pixel art', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-1280', 'desktop');
  const s = adormecido('asp_guardiao', 9);
  prepareAndSleep(s, ['dos_rotas', 'dos_protocolo']);
  const p = s.entities['player']!;
  p.mapId = 'baixio'; p.pos = { x: 10 * 32 + 16, y: 11 * 32 + 16 };
  const place = (id: string, dx: number, dy: number, fx: number, fy: number) => {
    const e = s.entities[id]!; e.mapId = 'baixio'; e.pos = { x: p.pos.x + dx, y: p.pos.y + dy }; e.facing = { x: fx, y: fy };
    e.ai = { ...e.ai!, mode: 'wander', timer: 99999, goal: { mapId: 'baixio', x: e.pos.x, y: e.pos.y }, home: { mapId: 'baixio', x: e.pos.x, y: e.pos.y } };
  };
  place('sineiro_a', 110, -30, -1, 0);
  place('sineiro_b', -120, 20, 0, 1);
  place('rastejante', 40, 90, 0, -1);
  const cria = JSON.parse(JSON.stringify(s.entities['rastejante'])) as typeof p;
  cria.id = 'cria_cap'; cria.species = 'cre_saltling'; cria.radius = 10; s.entities['cria_cap'] = cria;
  place('cria_cap', -60, 100, 1, 0);
  for (const id of ['sineiro_a', 'sineiro_b', 'rastejante', 'cria_cap']) s.entities[id]!.ai!.mode = 'wander';
  await page.addInitScript(() => localStorage.setItem('eof.settings.v1', JSON.stringify({ hints: false })));
  await page.goto('/?debug=1');
  page.once('dialog', (d) => d.accept());
  await page.locator('input[type="file"]').setInputFiles({ name: 'cap.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(makeEnvelope(load(serialize(s)), 'e2e', 'cap'))) });
  await page.waitForFunction(() => !!(window as unknown as { __eof?: unknown }).__eof);
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/${info.project.name}-criaturas.png` });
});
