import { expect, test, type Page } from '@playwright/test';
import { mkdirSync, readFileSync } from 'node:fs';
import { createGame, dispatch, makeEnvelope, step, emptyInput, type GameState } from '../../../packages/engine/src/index';
import { finishNightmare } from '../../../packages/engine/src/evaluation';
import { readState, tile, walkTo } from './ui-bot';

/**
 * F4.3 — habilidades do Aspecto pela interface. O Adormecido é alcançado importando um save gerado pelo
 * próprio engine (mesmo caminho do import real). O save não tem o campo `abilities`: é exatamente o formato
 * de um save v0.4.2, então o teste também cobre compatibilidade. Rotas completas até o Adormecido pela UI
 * continuam em f41.spec.ts.
 */
const OUT = process.env['EOF_EVIDENCE'] ?? './test-results/f4-3';
mkdirSync(OUT, { recursive: true });

type Aspect = 'asp_guardiao' | 'asp_cartografo' | 'asp_vazio';

function awakenedSave(aspectId: Aspect, opts: { quick?: boolean } = {}): string {
  const s: GameState = createGame({ seed: `F43-${aspectId}` });
  let n = 0;
  const cmd = (type: 'beginNightmare' | 'closeModal') => dispatch(s, { id: `f43-${++n}`, type } as never);
  dispatch(s, { id: 'f43-c', type: 'createCharacter', payload: {
    name: 'Adormecida', appearance: { body: 1, hair: 1, skin: 1, hairColor: 2 }, origin: 'manutencao', aptitude: 'atencao',
    experiences: ['exp_arquivo', 'exp_irmaos', 'exp_promessa'], mode: 'padrao',
  } });
  cmd('beginNightmare'); cmd('closeModal');
  finishNightmare(s, 'evacuate_cistern');
  s.evaluation!.aspectId = aspectId; // fixa o Aspecto do cenário de teste
  cmd('closeModal');
  if (opts.quick) s.inventory.push({ id: 'f43-cantil', itemId: 'cantil', qty: 2 }, { id: 'f43-bandagem', itemId: 'bandagem', qty: 1 });
  for (let i = 0; i < 12; i++) step(s, emptyInput(s.tick + 1));
  if (s.phase !== 'awakened' || s.abilities) throw new Error('fixture inválida');
  return JSON.stringify(makeEnvelope(s, 'e2e', 'F4.3'));
}

async function importSave(page: Page, json: string, opts: { touch?: boolean } = {}) {
  await page.goto('/?debug=1');
  if (opts.touch) {
    await page.getByRole('button', { name: 'Configurações' }).click();
    await page.locator('label', { hasText: 'Controles de toque' }).locator('select').selectOption('on');
    await page.getByLabel('Mostrar treino e dicas').uncheck();
    await page.getByRole('button', { name: 'Voltar' }).click();
  }
  page.once('dialog', (d) => d.accept());
  await page.locator('input[type="file"]').setInputFiles({ name: 'adormecido.json', mimeType: 'application/json', buffer: Buffer.from(json) });
  await page.waitForFunction(() => !!(window as unknown as { __eof?: unknown }).__eof);
  await expect.poll(async () => (await readState(page)).phase).toBe('awakened');
}

const rejection = async (page: Page) => [...(await readState(page)).eventLog].reverse().find((e) => e.type === 'actionRejected')?.data?.['reason'];
const used = async (page: Page) => (await readState(page)).chronicle.filter((e) => e.type === 'abilityUsed').length;

test('Linha de Sal pelo teclado: risca, recusa na recarga, pausa não dispara, export/import preserva', async ({ page, browser }, info) => {
  test.skip(info.project.name !== 'desktop-1280', 'teclado no desktop');
  await importSave(page, awakenedSave('asp_guardiao'));
  await expect(page.locator('.ability-chip')).toContainText('Linha de Sal');
  await expect(page.locator('.ability-chip')).toContainText('porta ao alcance');
  await expect(page.getByText(/junto a uma porta estreita e aperte Q/)).toBeVisible(); // dica única do Adormecido

  // pausa: Q durante a pausa não executa nada, nem ao retomar
  await page.getByRole('button', { name: 'Pausar' }).click();
  await page.keyboard.press('KeyQ');
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.waitForTimeout(400);
  expect(await used(page)).toBe(0);
  expect((await readState(page)).abilities?.mark).toBeUndefined();

  await page.keyboard.press('KeyQ');
  await expect.poll(async () => (await readState(page)).abilities?.mark?.passageId).toBe('porta_sala_norte');
  await expect(page.locator('.hud-warning.ability')).toContainText('Linha de Sal na porta da sala norte');
  await page.screenshot({ path: `${OUT}/desktop-linha-de-sal.png` });
  const cd = (await readState(page)).abilities!.cooldownUntil;
  await page.waitForTimeout(700);
  await page.keyboard.press('KeyQ');
  await expect.poll(() => rejection(page)).toBe('recarga');
  expect((await readState(page)).abilities!.cooldownUntil).toBe(cd);
  expect(await used(page)).toBe(1);

  // longe da porta: rejeitado com orientação, sem custo
  expect(await walkTo(page, tile('clinica', 4, 11))).toBe(true);
  await page.waitForTimeout(3200); // recarga de 3 s termina
  await page.keyboard.press('KeyQ');
  await expect.poll(() => rejection(page)).toBe('sem_passagem');
  await expect(page.locator('.hud-warning')).toContainText('Não há porta estreita ao alcance');
  expect(await used(page)).toBe(1);

  // export → import em outro contexto preserva a marca
  await page.getByRole('button', { name: 'Pausar' }).click();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Exportar save' }).click()]);
  const exported = readFileSync((await dl.path())!, 'utf8');
  const other = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const p2 = await other.newPage();
  await importSave(p2, exported);
  expect((await readState(p2)).abilities?.mark?.passageId).toBe('porta_sala_norte');
  await other.close();
});

test('Pegadas Frescas e Engolir o Som pelo teclado: rastros da ronda e silêncio quebrado ao correr', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-1280', 'teclado no desktop');
  test.setTimeout(120_000);
  await importSave(page, awakenedSave('asp_cartografo'));
  // a enfermeira faz a ronda entre os leitos; depois de alguns segundos há passos para ler
  await page.waitForTimeout(9000);
  expect(await walkTo(page, tile('clinica', 10, 9), { within: 12 })).toBe(true);
  await page.keyboard.press('KeyQ');
  await expect.poll(async () => (await readState(page)).abilities?.tracks?.points.length ?? 0).toBeGreaterThan(0);
  await expect(page.locator('.hud-warning.ability')).toContainText('O chão conta');
  const st = await readState(page);
  const d = st.entities['dalva']!;
  for (const pt of st.abilities!.tracks!.points) expect(Math.hypot(pt.x - d.pos.x, pt.y - d.pos.y)).toBeGreaterThanOrEqual(24);
  await page.screenshot({ path: `${OUT}/desktop-pegadas-frescas.png` });

  await importSave(page, awakenedSave('asp_vazio'));
  await page.keyboard.press('KeyQ');
  await expect.poll(async () => ((await readState(page)).abilities?.silentUntil ?? 0) > 0).toBe(true);
  await expect(page.locator('.hud-warning.ability')).toContainText('engole o próprio som');
  await page.keyboard.down('KeyD'); await page.waitForTimeout(700);
  expect((await readState(page)).entities['player']!.noise).toBe(0);
  await page.screenshot({ path: `${OUT}/desktop-engolir-o-som.png` });
  await page.keyboard.down('ShiftLeft'); await page.waitForTimeout(300);
  await page.keyboard.up('ShiftLeft'); await page.keyboard.up('KeyD');
  await expect.poll(async () => (await readState(page)).abilities?.silentUntil).toBeUndefined();
});

async function point(page: Page, selector: string, id: number) {
  const b = (await page.locator(selector).first().boundingBox())!;
  return { x: b.x + b.width / 2, y: b.y + b.height / 2, id, radiusX: 8, radiusY: 8, force: 1 };
}

async function layoutOk(page: Page) {
  const r = await page.evaluate(() => {
    const vis = (e: Element) => (e as HTMLElement).offsetParent !== null;
    const small = Array.from(document.querySelectorAll('.touch button, .touch .stick, .hud button, .quickbar button')).filter(vis)
      .map((e) => { const b = e.getBoundingClientRect(); return { t: e.getAttribute('aria-label') || e.textContent?.trim(), w: b.width, h: b.height }; })
      .filter((x) => x.w < 47.5 || x.h < 47.5);
    const els = Array.from(document.querySelectorAll('.touch .stick, .touch button, .quickbar button')).filter(vis);
    const rs = els.map((e) => ({ n: e.getAttribute('aria-label') || e.textContent?.trim(), r: e.getBoundingClientRect() }));
    const overlaps: string[] = [];
    for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
      const a = rs[i]!.r; const b = rs[j]!.r;
      if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2) overlaps.push(`${rs[i]!.n} × ${rs[j]!.n}`);
    }
    const out = rs.filter((x) => x.r.left < -1 || x.r.top < -1 || x.r.right > innerWidth + 1 || x.r.bottom > innerHeight + 1).map((x) => x.n);
    return { small, overlaps, out };
  });
  expect(r).toEqual({ small: [], overlaps: [], out: [] });
}

test('toque: cancelar Habilidade no × não usa nem inicia recarga; soltar confirma; layout com itens rápidos', async ({ page }, info) => {
  test.skip(!info.project.name.startsWith('mobile'), 'gestos mobile');
  await importSave(page, awakenedSave('asp_guardiao', { quick: true }), { touch: true });
  const skill = page.getByRole('button', { name: 'Habilidade' });
  await expect(skill).toBeVisible();
  await expect(page.locator('.quickbar button')).toHaveCount(2);
  await layoutOk(page);
  const cdp = await page.context().newCDPSession(page);
  const s = await point(page, '.skill-btn', 11);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [s] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ ...s, y: s.y - 20 }] });
  const cancel = await point(page, '.aim-cancel', 11);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [cancel] });
  await expect(page.locator('.combat-hub')).toHaveClass(/cancelling/);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(400);
  let st = await readState(page);
  expect(st.abilities?.mark).toBeUndefined();
  expect(st.abilities?.cooldownUntil ?? 0).toBe(0);
  expect(st.chronicle.some((e) => e.type === 'abilityUsed')).toBe(false);

  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [s] });
  await page.waitForTimeout(80);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect.poll(async () => (await readState(page)).abilities?.mark?.passageId).toBe('porta_sala_norte');
  await expect(skill).toHaveClass(/cooling/);
  await page.screenshot({ path: `${OUT}/${info.project.name}-habilidade-marca.png` });
  st = await readState(page);
  expect(st.chronicle.filter((e) => e.type === 'abilityUsed')).toHaveLength(1);
  // item rápido continua funcional com a habilidade desbloqueada (após o cast de 0,5 s, como qualquer ação)
  await expect.poll(async () => (await readState(page)).entities['player']!.action).not.toBe('cast');
  const thirst = (await readState(page)).needs.thirst;
  await page.locator('.quickbar button', { hasText: 'Cantil' }).click();
  await expect.poll(async () => (await readState(page)).needs.thirst).toBeLessThan(thirst);
  await expect.poll(async () => page.locator('.skill-btn.cooling').count(), { timeout: 5000 }).toBe(0);

  // resoluções exigidas: alvos ≥ 48 px, sem sobreposição nem saída da tela, com habilidade e itens rápidos
  for (const vp of [{ width: 360, height: 640 }, { width: 390, height: 844 }, { width: 844, height: 390 }, { width: 640, height: 360 }]) {
    await page.setViewportSize(vp);
    await page.waitForTimeout(350);
    await expect(skill).toBeVisible();
    await layoutOk(page);
    await page.screenshot({ path: `${OUT}/${info.project.name}-${vp.width}x${vp.height}-adormecido.png` });
  }
  expect((await readState(page)).abilities?.mark?.passageId).toBe('porta_sala_norte');
});
