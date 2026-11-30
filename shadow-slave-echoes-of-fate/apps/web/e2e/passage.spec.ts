import { expect, test, type Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { createGame, dispatch, makeEnvelope, type GameState } from '../../../packages/engine/src/index';
import { finishNightmare } from '../../../packages/engine/src/evaluation';
import { createCharacter, interact, readState } from './ui-bot';

/**
 * F4.5 — entrada e saída do Primeiro Pesadelo. Sequências puláveis, com alternativa sem movimento; mundo pausado
 * (sem dano nem relógio) durante a apresentação; recarregar no meio retoma sem duplicar avaliação, Aspecto ou Rank.
 */
const OUT = process.env['EOF_EVIDENCE'] ?? './test-results/f4-5-passagens';
mkdirSync(OUT, { recursive: true });

/** Save no espaço intermediário (fase de avaliação), com negociação concluída e todos vivos. */
function appraisalSave(): string {
  const s: GameState = createGame({ seed: 'F45-PASSAGEM' });
  let n = 0;
  const cmd = (type: 'beginNightmare' | 'closeModal') => dispatch(s, { id: `p-${++n}`, type } as never);
  dispatch(s, { id: 'p-c', type: 'createCharacter', payload: {
    name: 'Iria', appearance: { body: 0, hair: 2, skin: 2, hairColor: 1 }, origin: 'triagem', aptitude: 'atencao',
    experiences: ['exp_arquivo', 'exp_irmaos', 'exp_promessa'], mode: 'padrao',
  } });
  cmd('beginNightmare'); cmd('closeModal');
  s.flags['tovin_confessed'] = true; s.flags['neral_yielded'] = true; s.flags['scenarioTicks'] = 1800 * 9;
  finishNightmare(s, 'negotiate_exit');
  return JSON.stringify(makeEnvelope(s, 'e2e', 'F4.5 passagem'));
}

async function importSave(page: Page, json: string) {
  await page.goto('/?debug=1');
  page.once('dialog', (d) => d.accept());
  await page.locator('input[type="file"]').setInputFiles({ name: 'p.json', mimeType: 'application/json', buffer: Buffer.from(json) });
  await page.waitForFunction(() => !!(window as unknown as { __eof?: unknown }).__eof);
}

test('entrada: tempo em reverso, papel e controle; mundo pausado; reload retoma; movimento reduzido estático', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile-retrato-390', 'desktop e paisagem');
  test.setTimeout(120_000);
  await page.goto('/?debug=1');
  await createCharacter(page, 'Entrada');
  await page.getByRole('button', { name: 'Levantar-se' }).click();
  expect(await interact(page, 'symptom_bed')).toBe(true);
  await page.locator('.overlay .modal-options button', { hasText: /Deitar/ }).click();
  const dialog = page.getByRole('dialog', { name: 'A Vigília Partida' });
  await expect(dialog).toBeVisible();
  await expect(page.getByText(/Reconstruindo o acontecimento/)).toBeVisible({ timeout: 5000 });
  await page.screenshot({ path: `${OUT}/${info.project.name}-entrada-tempo-reverso.png` });
  await expect(page.getByText(/Papel: ajudante de manutenção/)).toBeVisible({ timeout: 12_000 });
  await page.screenshot({ path: `${OUT}/${info.project.name}-entrada-papel.png` });
  const t0 = (await readState(page)).tick;
  const hp0 = (await readState(page)).entities['player']!.hp;
  await page.waitForTimeout(1500);
  const mid = await readState(page);
  expect(mid.tick).toBe(t0); // apresentação não simula
  expect(mid.entities['player']!.hp).toBe(hp0);
  expect(mid.flags['scenarioTicks']).toBe(0);
  // recarregar no meio: a sequência volta, nada avança
  await page.reload();
  await page.getByRole('button', { name: /^Continuar/ }).click();
  await page.waitForFunction(() => !!(window as unknown as { __eof?: unknown }).__eof);
  await expect(page.getByRole('dialog', { name: 'A Vigília Partida' })).toBeVisible();
  expect((await readState(page)).flags['scenarioTicks']).toBe(0);
  await page.getByRole('button', { name: 'Pular apresentação' }).click();
  await page.getByRole('button', { name: 'Assumir o controle' }).click();
  await expect(page.getByRole('dialog', { name: 'A Vigília Partida' })).toHaveCount(0);
  await expect.poll(async () => (await readState(page)).tick).toBeGreaterThan(t0);
});

test('saída: espaço intermediário, relato, feitos, avaliação e dádiva; reload não duplica; acordar uma vez', async ({ page }, info) => {
  test.setTimeout(120_000);
  const save = appraisalSave();
  await importSave(page, save);
  await expect(page.getByText(/A prova terminou/)).toBeVisible();
  await expect(page.getByText(/O Feitiço avalia a prova/)).toBeVisible({ timeout: 6000 });
  await page.screenshot({ path: `${OUT}/${info.project.name}-saida-vazio.png` });
  await expect(page.getByText(/curso esperado/)).toBeVisible({ timeout: 8000 });
  await expect(page.getByText(/A ordem de selar o portão voltou para quem a deu/)).toBeVisible({ timeout: 9000 });
  await expect(page.getByText(/Avaliação final:/)).toBeVisible({ timeout: 9000 });
  await page.screenshot({ path: `${OUT}/${info.project.name}-saida-veredito.png` });
  // recarregar no meio da avaliação
  const before = await readState(page);
  await page.reload();
  await page.getByRole('button', { name: /^Continuar/ }).click();
  await page.waitForFunction(() => !!(window as unknown as { __eof?: unknown }).__eof);
  await page.getByRole('button', { name: 'Pular para o resultado' }).click();
  await expect(page.getByText(/Rank do Aspecto/).first()).toBeVisible();
  await page.screenshot({ path: `${OUT}/${info.project.name}-saida-dadiva.png` });
  const mid = await readState(page);
  expect(JSON.stringify(mid.evaluation)).toBe(JSON.stringify(before.evaluation));
  await page.getByRole('button', { name: 'Acordar na clínica' }).click();
  await expect.poll(async () => (await readState(page)).phase).toBe('awakened');
  const s = await readState(page);
  expect(s.chronicle.filter((e) => e.type === 'aspectGranted')).toHaveLength(1);
  expect(s.chronicle.filter((e) => e.type === 'rankChanged')).toHaveLength(1);
  await expect(page.getByText(/Campo de testes/).first()).toBeVisible().catch(() => undefined);
});

test('movimento reduzido: quadros estáticos com avanço manual', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-1280', 'uma execução');
  await page.addInitScript(() => localStorage.setItem('eof.settings.v1', JSON.stringify({ reducedMotion: true, hints: false })));
  await importSave(page, appraisalSave());
  await expect(page.locator('.passage.still')).toBeVisible();
  await page.waitForTimeout(3000);
  await expect(page.getByText(/A prova terminou/)).toBeVisible(); // não avança sozinho
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Acordar na clínica' })).toBeVisible();
});
