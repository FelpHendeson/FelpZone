import { expect, test, type Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { createTestField, makeEnvelope } from '../../../packages/engine/src/index';
import { closeModal, createCharacter, interact, readState } from './ui-bot';

const OUT = process.env['EOF_EVIDENCE'] ?? './test-results/f4-4';
mkdirSync(OUT, { recursive: true });
const openPanel = (page: Page) => page.getByRole('button', { name: 'Abrir painel de testes' }).click();
const resume = (page: Page) => page.getByRole('button', { name: 'Retomar teste' }).click();
async function records(page: Page) {
  return page.evaluate(() => new Promise<string>((resolve, reject) => {
    const r = indexedDB.open('echoes-of-fate');
    r.onerror = () => reject(r.error);
    r.onsuccess = () => {
      const db = r.result;
      const req = db.transaction('saves', 'readonly').objectStore('saves').getAll();
      req.onsuccess = () => { resolve(JSON.stringify(req.result)); db.close(); };
      req.onerror = () => reject(req.error);
    };
  }));
}

test('campo isolado: barreira contra IA real, três Aspectos, saída sem alterar saves ou backups', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-1280', 'fluxo completo no desktop');
  await page.goto('/?debug=1');
  await createCharacter(page, 'Campanha preservada', { cronica: true });
  await closeModal(page);
  await page.getByRole('button', { name: 'Pausar', exact: true }).click();
  await page.getByRole('button', { name: 'Salvar', exact: true }).click();
  await page.getByRole('button', { name: 'Salvar e sair para o menu' }).click();
  await expect(page.getByRole('button', { name: /^Continuar/ })).toBeVisible();
  const before = await records(page);
  expect(JSON.parse(before).length).toBeGreaterThan(1);

  await page.getByRole('button', { name: /^Campo de testes/ }).click();
  await expect(page.getByRole('dialog', { name: 'Campo de testes' })).toBeVisible();
  await page.screenshot({ path: `${OUT}/desktop-painel.png` });
  await resume(page);
  await page.keyboard.press('KeyQ');
  await expect.poll(async () => (await readState(page)).abilities?.mark?.passageId).toBe('passagem_testes');
  await openPanel(page);
  await page.getByRole('button', { name: 'Repor e soltar criatura' }).click();
  await resume(page);
  await page.waitForTimeout(6200);
  let s = await readState(page);
  expect(s.entities['lab_creature']!.pos.x).toBeGreaterThanOrEqual(416);
  expect(s.entities['lab_creature']!.pos.x).toBeLessThan(480);
  expect(s.entities['player']!.hp).toBe(s.entities['player']!.hpMax);
  await page.screenshot({ path: `${OUT}/desktop-criatura-barrada.png` });
  await openPanel(page);
  await page.getByRole('button', { name: 'Limpar efeitos' }).click();
  await resume(page);
  await expect.poll(async () => (await readState(page)).entities['lab_creature']!.pos.x, { timeout: 8000 }).toBeLessThan(416);
  await page.screenshot({ path: `${OUT}/desktop-sem-barreira.png` });

  // Morrer no laboratório abre recuperação, sem morte nem checkpoint da campanha.
  await expect(page.getByRole('button', { name: 'Recuperar personagem' })).toBeVisible({ timeout: 60_000 });
  await page.getByRole('button', { name: 'Recuperar personagem' }).click();
  await expect(page.getByRole('button', { name: 'Retomar teste' })).toBeEnabled();
  await page.getByRole('button', { name: 'Recolher criatura' }).click();
  await page.getByLabel('Aspecto de teste').selectOption('asp_cartografo');
  await page.getByRole('button', { name: 'Repor e soltar criatura' }).click();
  await resume(page);
  await page.waitForTimeout(4000);
  await openPanel(page);
  await page.getByRole('button', { name: 'Recolher criatura' }).click();
  await resume(page);
  await page.waitForTimeout(2600);
  await page.keyboard.press('KeyQ');
  await expect.poll(async () => (await readState(page)).abilities?.tracks?.points.length ?? 0).toBeGreaterThan(0);
  await page.screenshot({ path: `${OUT}/desktop-pegadas.png` });
  await openPanel(page);
  await page.getByLabel('Aspecto de teste').selectOption('asp_vazio');
  await resume(page);
  await page.keyboard.press('KeyQ');
  await expect.poll(async () => ((await readState(page)).abilities?.silentUntil ?? 0) > 0).toBe(true);
  await page.screenshot({ path: `${OUT}/desktop-silencio.png` });
  expect(await interact(page, 'lab_registro')).toBe(true);
  await expect(page.getByRole('dialog', { name: 'Registro atrás da parede' })).toBeVisible();
  await page.getByRole('button', { name: 'Fechar', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Registro atrás da parede' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Ficha do Feitiço e inventário' }).click();
  await expect(page.getByText('Ladrão de Ruído', { exact: false }).first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'Encerrar sessão (fim do MVP)' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Fechar', exact: true }).click();
  await page.getByRole('button', { name: 'Pausar', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Exportar save' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Salvar', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Painel de testes', exact: true }).click();
  await page.getByRole('button', { name: 'Sair do campo', exact: true }).click();
  await expect(page.getByRole('button', { name: /^Continuar/ })).toBeVisible();
  expect(await records(page)).toBe(before);
  await page.reload();
  await expect(page.getByRole('button', { name: /^Continuar/ })).toBeVisible();
  expect(await records(page)).toBe(before);
  await page.getByRole('button', { name: /^Continuar/ }).click();
  await page.waitForFunction(() => !!(window as unknown as { __eof?: unknown }).__eof);
  s = await readState(page);
  expect(s.character?.name).toBe('Campanha preservada');
  expect(s.flags['testField']).toBeUndefined();
});

test('não importa um estado de laboratório como campanha', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-1280', 'validação de import no desktop');
  await page.goto('/?debug=1');
  const fixture = JSON.stringify(makeEnvelope(createTestField(), 'test', 'não importar'));
  await page.locator('input[type="file"]').setInputFiles({ name: 'lab.json', mimeType: 'application/json', buffer: Buffer.from(fixture) });
  await expect(page.getByText('Uma sessão de testes não pode ser importada como campanha.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Nova trajetória' })).toBeVisible();
  expect(await records(page)).toBe('[]');
});

test('campo mobile: gesto da habilidade, painel e controles nas quatro resoluções', async ({ page }, info) => {
  test.skip(!info.project.name.startsWith('mobile'), 'toque no mobile');
  await page.goto('/?debug=1');
  await page.getByRole('button', { name: 'Configurações' }).click();
  await page.locator('label', { hasText: 'Controles de toque' }).locator('select').selectOption('on');
  await page.getByRole('button', { name: 'Voltar' }).click();
  await page.getByRole('button', { name: /^Campo de testes/ }).click();
  await resume(page);
  await page.getByRole('button', { name: 'Habilidade', exact: true }).tap();
  await expect.poll(async () => (await readState(page)).abilities?.mark?.passageId).toBe('passagem_testes');
  for (const vp of [{ width: 360, height: 640 }, { width: 390, height: 844 }, { width: 844, height: 390 }, { width: 640, height: 360 }]) {
    await page.setViewportSize(vp); await page.waitForTimeout(350);
    const layout = await page.evaluate(() => {
      const elements = Array.from(document.querySelectorAll('.test-field-badge, .touch .stick, .touch button, .hud button, .quickbar button')).filter((e) => (e as HTMLElement).offsetParent !== null);
      const boxes = elements.map((e) => ({ n: e.getAttribute('aria-label') ?? e.textContent, b: e.getBoundingClientRect() }));
      const errors: string[] = [];
      for (const { n, b } of boxes) if (b.width < 47.5 || b.height < 47.5 || b.left < -1 || b.top < -1 || b.right > innerWidth + 1 || b.bottom > innerHeight + 1) errors.push(`dimensão: ${n}`);
      const badge = boxes.find((x) => x.n === 'Abrir painel de testes')!.b;
      for (const { n, b } of boxes.filter((x) => x.n !== 'Abrir painel de testes')) if (Math.min(badge.right, b.right) - Math.max(badge.left, b.left) > 2 && Math.min(badge.bottom, b.bottom) - Math.max(badge.top, b.top) > 2) errors.push(`sobreposição: ${n}`);
      return errors;
    });
    expect(layout).toEqual([]);
    await page.screenshot({ path: `${OUT}/${info.project.name}-${vp.width}x${vp.height}.png` });
    await openPanel(page);
    await expect(page.getByLabel('Aspecto de teste')).toBeVisible();
    await page.getByLabel('Aspecto de teste').selectOption('asp_vazio');
    await page.screenshot({ path: `${OUT}/${info.project.name}-${vp.width}x${vp.height}-painel.png` });
    await resume(page);
  }
  await openPanel(page);
  await page.getByRole('button', { name: 'Sair do campo', exact: true }).click();
  expect(await records(page)).toBe('[]');
});
