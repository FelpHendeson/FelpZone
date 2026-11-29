import { expect, test } from '@playwright/test';
import { createCharacter, enterNightmare, readState, tile, walkTo } from './ui-bot';

/**
 * QA-F41-01/02: Crônica pelo caminho real da UI — atravessar áreas, morrer, recuperar o checkpoint.
 * Morte obtida jogando: o personagem entra na cisterna e permanece no alcance da criatura.
 */
test('Crônica: morrer após transição restaura o último checkpoint do mesmo personagem', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-1440', 'fluxo longo executado uma vez (desktop)');
  test.setTimeout(240_000);
  await page.goto('/?debug=1');
  await createCharacter(page, 'Cronista', { cronica: true, seed: 'F41-CRONICA' });
  await enterNightmare(page);
  expect((await readState(page)).phase).toBe('nightmare');
  // atravessa alojamento → corredor → cisterna (duas transições)
  expect(await walkTo(page, tile('corredor', 16, 4))).toBe(true);
  expect(await walkTo(page, tile('cisterna', 13, 3))).toBe(true);
  // aproxima-se do covil e espera a criatura
  await walkTo(page, tile('cisterna', 8, 9), { within: 20, maxMs: 20_000 });
  const minuteAtDeath = await (async () => {
    for (let i = 0; i < 600; i++) {
      const s = await readState(page);
      if (s.phase === 'ended') return Math.floor(Number(s.flags['terminalMinute'] ?? -1));
      await page.waitForTimeout(200);
    }
    return -2;
  })();
  await expect(page.getByText('Trajetória encerrada')).toBeVisible();
  // QA-F41-02: minuto de cenário preservado no encerramento
  await expect(page.getByText(/Minuto de cenário: \d+/)).toBeVisible();
  await page.screenshot({ path: '../../docs/evidencias/f4-1/depois-morte-com-minuto.png' });
  expect(minuteAtDeath).toBeGreaterThanOrEqual(0);
  await page.getByRole('button', { name: /Voltar ao último checkpoint/ }).click();
  await expect(page.getByText('Trajetória encerrada')).toBeHidden({ timeout: 5000 });
  const s = await readState(page);
  expect(s.phase).toBe('nightmare');
  expect(s.entities['player']!.action).not.toBe('dead');
  expect(s.character?.name).toBe('Cronista');
  expect(s.entities['player']!.mapId).toBe('cisterna'); // último checkpoint = entrada da cisterna
  await page.screenshot({ path: '../../docs/evidencias/f4-1/depois-cronica-recuperada.png' });
  const traj = s.trajectoryId;
  // persistência: recarregar e continuar traz a mesma trajetória viva
  await page.waitForTimeout(800);
  await page.reload();
  await page.getByRole('button', { name: /Continuar/ }).click();
  await page.waitForFunction(() => !!(window as unknown as { __eof?: unknown }).__eof);
  const after = await readState(page);
  expect(after.trajectoryId).toBe(traj);
  expect(after.phase).toBe('nightmare');
  expect(after.character?.name).toBe('Cronista');
});
