import { expect, test, type Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { makeEnvelope } from '../../../packages/engine/src/index';
import { load, serialize } from '../../../packages/engine/src/game';
import { adormecido, at as eat, choose, close as eclose, converse, prepareAndSleep } from '../../../packages/engine/test/f5-helpers';
import { interactWith, walkTo as ewalk } from '../../../packages/engine/test/bot';
import { closeModal, interact, readState, tile, walkTo } from './ui-bot';
import { dreamStartSave, legacyMvpEndSave, type Aspect } from './f5-fixtures';

/**
 * F5 — do Adormecido ao Desperto pela interface (docs/31-plano-f5.md).
 * A jornada contínua parte de um save da v0.4.5 encerrado pelo antigo "fim do MVP" e segue só com teclado e cliques.
 * Testes específicos partem de fixtures (início da Bacia / Desperto) gerados pelo engine e importados pela UI.
 */
const OUT = process.env['EOF_EVIDENCE'] ?? './test-results/f5';
mkdirSync(OUT, { recursive: true });
const shot = (page: Page, name: string, project: string) => page.screenshot({ path: `${OUT}/${project}-${name}.png` });

async function importSave(page: Page, json: string, opts: { touch?: boolean; hints?: boolean } = {}) {
  await page.addInitScript(({ touch, hints }) => {
    localStorage.setItem('eof.settings.v1', JSON.stringify({ touchControls: touch ? 'on' : 'auto', hints }));
  }, { touch: opts.touch ?? false, hints: opts.hints ?? false });
  await page.goto('/?debug=1');
  page.once('dialog', (d) => d.accept());
  await page.locator('input[type="file"]').setInputFiles({ name: 'save.json', mimeType: 'application/json', buffer: Buffer.from(json) });
  await page.waitForFunction(() => !!(window as unknown as { __eof?: unknown }).__eof);
}

async function option(page: Page, label: RegExp) {
  await page.locator('.overlay .modal-options button', { hasText: label }).click();
  await page.waitForTimeout(120);
}

async function talkTo(page: Page, id: string, ...labels: RegExp[]) {
  if (!(await interact(page, id))) throw new Error(`não alcançou ${id}`);
  for (const l of labels) await option(page, l);
  await closeModal(page);
}

/** Desperto gerado pelo engine com entradas de bot (rota da ponte + protocolo), para testes de HUD e habilidades. */
function despertoSave(aspect: Aspect): string {
  const s = adormecido(aspect, 61);
  prepareAndSleep(s, ['dos_protocolo', 'dos_rotas']);
  for (const id of ['haste_baixio', 'bolsa_batedor']) interactWith(s, id);
  ewalk(s, eat('torres', 14, 17), 3000, 20); interactWith(s, 'prancha_torres');
  ewalk(s, eat('ponte', 2, 12), 4000, 20); interactWith(s, 'marco_3'); eclose(s);
  ewalk(s, eat('ponte', 1, 12), 600, 14); for (let i = 0; i < 300; i++) ewalk(s, eat('ponte', 1, 12), 1, 14);
  ewalk(s, eat('ponte', 2, 7), 600, 14); ewalk(s, eat('ponte', 12, 7), 900, 10); interactWith(s, 'vao_ponte'); eclose(s);
  ewalk(s, eat('farol', 13, 12), 4000, 20);
  converse(s, 'portao_farol', 'brann_protocol');
  interactWith(s, 'gateway_farol'); choose(s, 'cross_gateway'); eclose(s);
  if (s.phase !== 'desperto') throw new Error('fixture Desperto falhou');
  return JSON.stringify(makeEnvelope(load(serialize(s)), 'e2e', `F5 Desperto ${aspect}`));
}

test('jornada contínua: save da v0.4.5 (fim do MVP) → solstício → Bacia → Gateway → Desperto → conclusão', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-1280', 'jornada completa por teclado no desktop');
  test.setTimeout(600_000);
  const P = info.project.name;
  await importSave(page, legacyMvpEndSave('asp_guardiao'), { hints: true });
  // continuação, não morte: Adormecido de volta à clínica, com o mesmo Aspecto e itens
  await expect.poll(async () => (await readState(page)).phase).toBe('awakened');
  const st0 = await readState(page);
  expect(st0.flags['mvpReopened']).toBe(true);
  expect(st0.evaluation?.aspectId).toBe('asp_guardiao');
  expect(st0.inventory.find((i) => i.itemId === 'estilhaco')?.qty).toBe(2);
  await expect(page.locator('.hud-name small')).toHaveText('Adormecido');
  if (!(await page.locator('.objectives-panel').count())) await page.getByRole('button', { name: 'Objetivos' }).click();
  await expect(page.locator('.objectives')).toContainText('solstício');
  await shot(page, 'clinica-preparacao', P);

  // preparação: Oren, duas pastas, leito
  await talkTo(page, 'oren', /solstício/);
  expect((await readState(page)).flags['oren_briefed']).toBe(true);
  for (const d of [/protocolo do Farol/, /rotas para o Farol/]) {
    expect(await interact(page, 'arquivo_triagem')).toBe(true);
    await option(page, d);
    await closeModal(page);
  }
  expect((await readState(page)).flags['prepStudies']).toBe(2);
  expect(await interact(page, 'symptom_bed')).toBe(true);
  await expect(page.locator('.overlay h2')).toHaveText('Dormir até o solstício');
  await option(page, /Deitar e esperar o solstício/);
  // travessia: sequência distinta do Pesadelo (sem tempo em reverso, sem papel)
  await expect(page.getByText('Primeira jornada ao Reino dos Sonhos')).toBeVisible();
  await expect(page.locator('.rewind-years')).toHaveCount(0);
  await page.waitForTimeout(3000);
  await shot(page, 'travessia', P);
  await page.getByRole('button', { name: 'Pular apresentação' }).click();
  await page.getByRole('button', { name: 'Levantar-se na neblina' }).click();
  const d0 = await readState(page);
  expect(d0.phase).toBe('dream');
  expect(d0.inventory).toEqual([]);
  expect(d0.stored?.some((i) => i.itemId === 'estilhaco')).toBe(true);

  // Bacia: haste, bolsa, marco (onda na direção do caminho)
  expect(await interact(page, 'haste_baixio')).toBe(true);
  expect(await interact(page, 'bolsa_batedor')).toBe(true);
  expect(await interact(page, 'marco_1')).toBe(true);
  await page.waitForTimeout(400);
  await shot(page, 'baixio-marco', P);
  await expect(page.locator('.hud-warning')).toContainText('marco ressoa');
  expect(await walkTo(page, tile('torres', 14, 17), { within: 20, maxMs: 90_000 })).toBe(true);
  expect(await interact(page, 'prancha_torres')).toBe(true);
  await talkTo(page, 'ilse', /O que você viu/);
  await shot(page, 'torres-abrigo', P);

  // Ponte: atrai a matilha com o marco, sai da frente, volta pela margem e cobre o vão
  expect(await walkTo(page, tile('ponte', 2, 12), { within: 20, maxMs: 90_000 })).toBe(true);
  expect(await interact(page, 'marco_3')).toBe(true);
  expect(await walkTo(page, tile('ponte', 1, 12), { within: 14 })).toBe(true);
  await page.waitForTimeout(5000);
  await shot(page, 'ponte-matilha-no-marco', P);
  expect(await walkTo(page, tile('ponte', 2, 7), { within: 14 })).toBe(true);
  expect(await walkTo(page, tile('ponte', 12, 7), { within: 10 })).toBe(true);
  expect(await interact(page, 'vao_ponte')).toBe(true);
  await expect.poll(async () => (await readState(page)).flags['bridge_fixed']).toBe(true);
  await shot(page, 'ponte-prancha', P);

  // Farol: o protocolo estudado na clínica abre o portão
  expect(await walkTo(page, tile('farol', 13, 12), { within: 20, maxMs: 90_000 })).toBe(true);
  expect(await interact(page, 'portao_farol')).toBe(true);
  await shot(page, 'farol-brann', P);
  await option(page, /voltamos pela âncora/);
  await closeModal(page);
  expect((await readState(page)).flags['farol_how']).toBe('protocolo');
  expect(await walkTo(page, tile('farol', 14, 6), { within: 20 })).toBe(true);
  await shot(page, 'farol-gateway', P);
  expect(await interact(page, 'gateway_farol')).toBe(true);
  await option(page, /Atravessar o Gateway/);
  await page.waitForTimeout(2800);
  await shot(page, 'despertar', P);
  const a = await readState(page);
  expect(a.phase).toBe('desperto');
  expect(a.flags['soulRank']).toBe(2);
  expect(a.chronicle.filter((e) => e.type === 'rankChanged' && e.data?.['to'] === 2)).toHaveLength(1);
  await page.getByRole('button', { name: 'Pular apresentação' }).click();
  await page.getByRole('button', { name: 'Abrir os olhos na clínica' }).click();
  await expect(page.locator('.hud-name small')).toHaveText('Desperto');
  await expect(page.locator('.ability-chip.second')).toContainText('Ouvir a Linha');
  expect((await readState(page)).inventory.some((i) => i.itemId === 'estilhaco')).toBe(true);
  expect((await readState(page)).inventory.some((i) => i.itemId === 'haste')).toBe(false);

  // treino: Linha de Sal (Q) + Ouvir a Linha (R); Oren atravessa a porta
  expect(await walkTo(page, tile('clinica', 13, 6), { within: 8 })).toBe(true);
  await page.keyboard.press('KeyQ');
  await page.waitForTimeout(700);
  await page.keyboard.press('KeyR');
  await expect.poll(async () => (await readState(page)).chronicle.some((e) => e.type === 'abilityUsed' && e.data?.['rank'] === 2)).toBe(true);
  expect((await readState(page)).essence!.value).toBeLessThan(60);
  await expect.poll(async () => (await readState(page)).chronicle.some((e) => e.type === 'lineSensed'), { timeout: 30_000 }).toBe(true);
  await shot(page, 'desperto-ouvir-a-linha', P);
  await talkTo(page, 'oren', /Estou pronto/).catch(() => undefined);
  await expect(page.getByText('Fim do primeiro capítulo')).toBeVisible();
  await shot(page, 'conclusao', P);
  await page.getByRole('button', { name: 'Continuar na clínica' }).click();
  expect((await readState(page)).flags['chapterComplete']).toBe(true);

  // persistido: recarregar e continuar pelo menu
  await page.waitForTimeout(500);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: /Menu principal|Voltar ao menu|Sair/ }).first().click();
  await page.getByRole('button', { name: /Continuar/ }).click();
  await page.waitForFunction(() => !!(window as unknown as { __eof?: unknown }).__eof);
  const r = await readState(page);
  expect(r.phase).toBe('desperto');
  expect(r.flags['chapterComplete']).toBe(true);
  expect(r.chronicle.filter((e) => e.type === 'rankChanged' && e.data?.['to'] === 2)).toHaveLength(1);
});

test('aqueduto + contrassenha (Ladrão de Ruído, pelo toque): sem prancha, em silêncio', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile-paisagem-844', 'toque em paisagem');
  test.setTimeout(400_000);
  const P = info.project.name;
  await importSave(page, dreamStartSave('asp_vazio', ['dos_marcos', 'dos_bestiario']), { touch: true });
  await expect.poll(async () => (await readState(page)).phase).toBe('dream');
  await expect(page.getByRole('button', { name: 'Habilidade' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Desperto' })).toHaveCount(0); // segunda habilidade só depois do Gateway
  await shot(page, 'baixio-neblina', P);
  expect(await walkTo(page, tile('torres', 14, 17), { within: 20, maxMs: 90_000 })).toBe(true);
  expect(await interact(page, 'placa_veyr')).toBe(true);
  await closeModal(page);
  expect(await walkTo(page, tile('aqueduto', 5, 5), { within: 16, maxMs: 90_000 })).toBe(true);
  await page.getByRole('button', { name: 'Habilidade' }).click();
  await expect.poll(async () => (await readState(page)).abilities?.silentUntil ?? 0).toBeGreaterThan(0);
  await shot(page, 'aqueduto-silencio', P);
  expect(await walkTo(page, tile('farol', 13, 12), { within: 20, maxMs: 120_000 })).toBe(true);
  expect(await interact(page, 'portao_farol')).toBe(true);
  await option(page, /Dois toques e o silêncio/);
  await closeModal(page);
  expect(await walkTo(page, tile('farol', 14, 6), { within: 20 })).toBe(true);
  expect(await interact(page, 'gateway_farol')).toBe(true);
  await option(page, /Atravessar o Gateway/);
  await page.getByRole('button', { name: 'Pular apresentação' }).click();
  await page.getByRole('button', { name: 'Abrir os olhos na clínica' }).click();
  const s = await readState(page);
  expect(s.flags['route']).toBe('aqueduto');
  await expect(page.getByRole('button', { name: 'Desperto' })).toBeVisible();
  await shot(page, 'desperto-toque', P);
});

test('Desperto em retrato: botão da segunda habilidade, Roubar a Voz e Defeito com aviso', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile-retrato-390', 'retrato');
  test.setTimeout(300_000);
  const P = info.project.name;
  await importSave(page, despertoSave('asp_vazio'), { touch: true });
  await expect.poll(async () => (await readState(page)).phase).toBe('desperto');
  await expect(page.getByRole('button', { name: 'Desperto' })).toBeVisible();
  for (let k = 0; k < 2; k++) {
    const s = await readState(page);
    const o = s.entities['oren']!;
    expect(await walkTo(page, { mapId: o.mapId, x: o.pos.x, y: o.pos.y }, { within: 50 })).toBe(true);
    await page.waitForTimeout(12_500 * (k > 0 ? 1 : 0));
    const btn = page.getByRole('button', { name: 'Desperto' });
    const box = (await btn.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down(); await page.waitForTimeout(80); await page.mouse.up();
    await page.waitForTimeout(600);
  }
  const s = await readState(page);
  const uses = s.chronicle.filter((e) => e.type === 'abilityUsed' && e.data?.['rank'] === 2).length;
  expect(uses).toBeGreaterThanOrEqual(1);
  await shot(page, 'desperto-retrato', P);
  if (uses >= 2) expect(s.chronicle.some((e) => e.type === 'flawWarning')).toBe(true);
});

test('derrota no Reino dos Sonhos: Padrão encerra de vez; Crônica volta ao checkpoint da Bacia', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-1280', 'desktop');
  test.setTimeout(300_000);
  for (const mode of ['padrao', 'cronica'] as const) {
    await importSave(page, dreamStartSave('asp_guardiao', ['dos_rotas', 'dos_bestiario'], mode, `F5-death-${mode}`));
    await expect.poll(async () => (await readState(page)).phase).toBe('dream');
    // Crônica: o checkpoint da chegada já foi gravado pelo runtime
    if (mode === 'cronica') { expect(await walkTo(page, tile('baixio', 14, 1), { within: 20, maxMs: 90_000 })).toBe(true); await page.waitForTimeout(800); }
    // vai até o Sineiro do baixio e fica parado (sem esquivar)
    for (let i = 0; i < 60; i++) {
      const s = await readState(page);
      if (s.phase === 'ended') break;
      const c = s.entities['sineiro_a']!;
      if (s.entities['player']!.mapId !== 'baixio') { await walkTo(page, tile('baixio', 14, 2), { within: 30 }); continue; }
      await walkTo(page, { mapId: 'baixio', x: c.pos.x, y: c.pos.y }, { within: 30, maxMs: 2500 });
      await page.waitForTimeout(1200);
    }
    await expect.poll(async () => (await readState(page)).phase, { timeout: 120_000 }).toBe('ended');
    await expect(page.getByText(/morreu/)).toBeVisible();
    await expect(page.getByText('No Reino dos Sonhos a morte é real.', { exact: false })).toBeVisible();
    await shot(page, `morte-${mode}`, info.project.name);
    if (mode === 'padrao') {
      await expect(page.getByRole('button', { name: /checkpoint/ })).toHaveCount(0);
      await page.getByRole('button', { name: 'Menu principal' }).click();
      await expect(page.getByRole('button', { name: /^Continuar/ })).toHaveCount(0);
    } else {
      await page.getByRole('button', { name: /Voltar ao último checkpoint/ }).click();
      await expect.poll(async () => (await readState(page)).phase).toBe('dream');
      const s = await readState(page);
      expect(s.entities['player']!.action).not.toBe('dead');
    }
  }
});
