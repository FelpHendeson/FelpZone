/* eslint-disable @typescript-eslint/no-explicit-any -- inspeção do Phaser no navegador (objetos internos sem tipos públicos) */
import { expect, test, type Page } from '@playwright/test';
import { createCharacter, enterNightmare } from './ui-bot';

/**
 * F4.5 — faixa escura. Causas reproduzidas: (1) canvas do Phaser mantinha o tamanho da orientação anterior após
 * rotação/redimensionamento; (2) vinheta e textura de iluminação (fixas na tela) recebiam o zoom da câmera e
 * deixavam de cobrir/alinhar com a tela; (3) aberturas de luz um quadro atrasadas. Este teste mede os três.
 */
type Cam = { vw: number; vh: number; canvas: number[]; zoom: number; light: number[] | null; vignette: number[] | null; hole: number[]; player: number[] };
async function camState(page: Page): Promise<Cam> {
  return page.evaluate(() => {
    const w = window as unknown as { __eof: { game: any; runtime: { view: { player: { x: number; y: number } } } } };
    const g = w.__eof.game; const sc = g.scene.getScene('world'); const c = sc.cameras.main;
    const rt = sc.lighting?.rt; const vg = sc.vignette;
    // retângulo em tela de um objeto fixo, considerando o zoom aplicado pelo Phaser em torno do centro
    const screen = (o: any, ww: number, hh: number) => {
      const x0 = (o.x - c.width / 2) * c.zoom + c.width / 2; const y0 = (o.y - c.height / 2) * c.zoom + c.height / 2;
      return [x0, y0, x0 + ww * o.scaleX * c.zoom, y0 + hh * o.scaleY * c.zoom].map((n) => Math.round(n));
    };
    const p = w.__eof.runtime.view.player;
    const cx = c.clampX ? c.clampX(c.scrollX) : c.scrollX; const cy = c.clampY ? c.clampY(c.scrollY) : c.scrollY;
    const hole = [(p.x - cx - c.width / 2) * c.zoom + c.width / 2, (p.y - cy - c.height / 2) * c.zoom + c.height / 2].map(Math.round);
    const ps = [(p.x - c.worldView.x) * c.zoom, (p.y - c.worldView.y) * c.zoom].map(Math.round);
    return { vw: innerWidth, vh: innerHeight, canvas: [g.scale.width, g.scale.height], zoom: c.zoom, light: rt ? screen(rt, rt.width, rt.height) : null, vignette: vg ? [vg.scaleX * c.zoom, vg.x, vg.y].map((n: number) => Math.round(n * 100) / 100) : null, hole, player: ps };
  });
}

test('rotação e redimensionamento: canvas, iluminação e vinheta acompanham a tela; luz sobre o personagem', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile-paisagem-844', 'uma execução basta (rotação emulada)');
  test.setTimeout(180_000);
  await page.goto('/?debug=1');
  await createCharacter(page, 'Camera');
  await enterNightmare(page); // pesadelo: escuridão alta e iluminação ativa
  for (const vp of [{ width: 844, height: 390 }, { width: 360, height: 640 }, { width: 640, height: 360 }, { width: 800, height: 380 }, { width: 412, height: 915 }]) {
    await page.setViewportSize(vp);
    await page.waitForTimeout(500);
    const s = await camState(page);
    expect(s.canvas, `canvas ${vp.width}×${vp.height}`).toEqual([vp.width, vp.height]);
    if (s.light) [0, 0, vp.width, vp.height].forEach((v, i) => expect(Math.abs(s.light![i]! - v), `luz cobre a tela ${vp.width}×${vp.height}`).toBeLessThanOrEqual(1));
    if (s.vignette) expect(s.vignette[0], 'vinheta sem zoom').toBeCloseTo(1, 2);
    // a abertura de luz é desenhada sobre o personagem (tolerância: suavização da câmera)
    expect(Math.hypot(s.hole[0]! - s.player[0]!, s.hole[1]! - s.player[1]!), `luz × personagem ${vp.width}×${vp.height}`).toBeLessThan(6);
    await page.screenshot({ path: `test-results/camera-${vp.width}x${vp.height}.png` });
  }
});
