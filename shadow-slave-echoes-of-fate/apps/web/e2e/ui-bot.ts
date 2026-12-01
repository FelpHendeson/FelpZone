/**
 * Bot de interface para E2E: joga somente por teclado (keydown/keyup reais) e cliques em botões.
 * Lê o estado apenas para decidir a direção (como um jogador olhando a tela); nunca escreve no estado.
 * Pathfinding roda no Node sobre uma cópia serializada do estado.
 */
import type { Page } from '@playwright/test';
import type { GameState } from '../../../packages/engine/src/types';

const TILE = 32;

type Vec = { x: number; y: number };
type Goal = Vec & { mapId: string; entityId?: string };
type Handle = { __eof: { runtime: { state: GameState; view: { interactPrompt: { objectId: string } | null } }; debug: { findPathLocal: (s: GameState, m: string, a: Vec, b: Vec, r: number) => Vec[] | null; mapRoute: (s: GameState, a: string, b: string) => { mapId: string; exitId: string }[] | null; exitCenter: (m: string, e: string) => Vec } } };

/** Próximo ponto do caminho calculado na página (handle de diagnóstico). */
async function nextWaypoint(page: Page, goal: Goal): Promise<{ status: 'arrived' | 'blocked' | 'dead' | 'modal' | 'move'; dx: number; dy: number }> {
  return page.evaluate(({ goal }) => {
    const h = (window as unknown as Handle).__eof;
    const s = h.runtime.state;
    const moving = goal.entityId ? s.entities[goal.entityId] : undefined;
    if (moving) goal = { ...goal, mapId: moving.mapId, x: moving.pos.x, y: moving.pos.y };
    const p = s.entities['player'];
    if (!p || p.action === 'dead' || s.phase === 'ended' || s.phase === 'evaluation') return { status: 'dead' as const, dx: 0, dy: 0 };
    if (s.modal) return { status: 'modal' as const, dx: 0, dy: 0 };
    let target: Vec = goal;
    if (p.mapId !== goal.mapId) {
      const route = h.debug.mapRoute(s, p.mapId, goal.mapId);
      if (!route || !route[0]) return { status: 'blocked' as const, dx: 0, dy: 0 };
      target = h.debug.exitCenter(p.mapId, route[0].exitId);
    }
    const path = h.debug.findPathLocal(s, p.mapId, p.pos, target, p.radius) ?? [target];
    let next = path[0] ?? target;
    if (path.length > 1 && Math.hypot(next.x - p.pos.x, next.y - p.pos.y) < 8) next = path[1]!;
    return { status: 'move' as const, dx: next.x - p.pos.x, dy: next.y - p.pos.y, gx: goal.x - p.pos.x, gy: goal.y - p.pos.y, same: p.mapId === goal.mapId } as never;
  }, { goal });
}

export async function readState(page: Page): Promise<GameState> {
  return page.evaluate(() => JSON.parse(JSON.stringify((window as unknown as Handle).__eof.runtime.state)) as GameState);
}

export async function prompt(page: Page): Promise<string | null> {
  return page.evaluate(() => (window as unknown as Handle).__eof.runtime.view.interactPrompt?.objectId ?? null);
}

const KEYS = { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD' } as const;

async function setKeys(page: Page, held: Set<string>, want: Set<string>): Promise<void> {
  for (const k of [...held]) if (!want.has(k)) { await page.keyboard.up(k); held.delete(k); }
  for (const k of want) if (!held.has(k)) { await page.keyboard.down(k); held.add(k); }
}

export const tile = (mapId: string, tx: number, ty: number) => ({ mapId, x: tx * TILE + 16, y: ty * TILE + 16 });

/** Caminha até o alvo (multi-área) segurando WASD; retorna false se travar ou morrer. */
export async function walkTo(page: Page, goal: Goal, opts: { within?: number; maxMs?: number; sprint?: boolean } = {}): Promise<boolean> {
  const within = opts.within ?? 14;
  const deadline = Date.now() + (opts.maxMs ?? 60_000);
  const held = new Set<string>();
  try {
    if (opts.sprint) { await page.keyboard.down('ShiftLeft'); }
    while (Date.now() < deadline) {
      const w = await nextWaypoint(page, goal) as { status: string; dx: number; dy: number; gx?: number; gy?: number; same?: boolean };
      if (w.status === 'dead' || w.status === 'blocked') return false;
      if (w.status === 'modal') { await setKeys(page, held, new Set()); await closeModal(page); continue; }
      if (w.same && Math.hypot(w.gx ?? 99, w.gy ?? 99) <= within) return true;
      const want = new Set<string>();
      if (w.dx > 4) want.add(KEYS.right); if (w.dx < -4) want.add(KEYS.left);
      if (w.dy > 4) want.add(KEYS.down); if (w.dy < -4) want.add(KEYS.up);
      await setKeys(page, held, want);
      await page.waitForTimeout(60);
    }
    return false;
  } finally {
    await setKeys(page, held, new Set());
    if (opts.sprint) await page.keyboard.up('ShiftLeft');
  }
}

export async function closeModal(page: Page): Promise<void> {
  const btn = page.locator('.overlay .modal-options button').last();
  if (await btn.count()) await btn.click();
}

/** Trecho final da Vigília F5.1, por inputs/diálogo reais. Saves legados não o exigem. */
export async function leaveVigilia(page: Page): Promise<void> {
  const s = await readState(page);
  if (!s.flags['nightmareAftermath'] || s.phase !== 'nightmare') return;
  await closeModal(page);
  if (!await interact(page, 'marco_estrada')) throw new Error('Não alcançou o marco na estrada');
  await page.getByRole('button', { name: 'Deixar a Vigília para trás', exact: true }).click();
}

/** Navega pelo analógico de movimento real, com eventos de toque; não escreve na engine. */
export async function walkTouchTo(page: Page, goal: Goal, opts: { within?: number; maxMs?: number } = {}): Promise<boolean> {
  const cdp = await page.context().newCDPSession(page);
  let active = false;
  const deadline = Date.now() + (opts.maxMs ?? 60_000);
  const end = async () => { if (active) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); active = false; } };
  try {
    while (Date.now() < deadline) {
      const w = await nextWaypoint(page, goal) as { status: string; dx: number; dy: number; gx?: number; gy?: number; same?: boolean };
      if (w.status === 'dead' || w.status === 'blocked') return false;
      if (w.status === 'modal') { await end(); await closeModal(page); continue; }
      if (w.same && Math.hypot(w.gx ?? 99, w.gy ?? 99) <= (opts.within ?? 14)) return true;
      const b = (await page.locator('.stick-move').boundingBox())!;
      const center = { x: b.x + b.width / 2, y: b.y + b.height / 2, id: 31, radiusX: 7, radiusY: 7, force: 1 };
      if (!active) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [center] }); active = true; }
      const len = Math.hypot(w.dx, w.dy) || 1;
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ ...center, x: center.x + w.dx / len * 38, y: center.y + w.dy / len * 38 }] });
      await page.waitForTimeout(60);
    }
    return false;
  } finally { await end(); await cdp.detach(); }
}

/** Aproxima-se até o prompt indicar o alvo e aperta E. Aguarda canalizações. */
export async function interact(page: Page, id: string, maxMs = 60_000, touch = false): Promise<boolean> {
  const s = await readState(page);
  const o = s.objects[id];
  const n = s.entities[id];
  const goal = o ? tile(o.mapId, o.x, o.y) : n ? { mapId: n.mapId, x: n.pos.x, y: n.pos.y } : null;
  if (!goal) return false;
  for (let attempt = 0; attempt < 5; attempt++) {
    const cur = await readState(page);
    const ng = cur.entities[id] ? { mapId: cur.entities[id]!.mapId, x: cur.entities[id]!.pos.x, y: cur.entities[id]!.pos.y } : goal;
    await (touch ? walkTouchTo : walkTo)(page, { ...ng, ...(n ? { entityId: id } : {}) }, { within: o ? 40 : 30, maxMs });
    if (touch) {
      if ((await prompt(page)) !== id) continue;
      await page.getByRole('button', { name: 'Interagir', exact: true }).tap();
      await page.waitForTimeout(150);
      await expectInteractionEnd(page);
      return true;
    }
    // encara o alvo com um toque curto na direção dele
    for (let i = 0; i < 8 && (await prompt(page)) !== id; i++) {
      if (i === 4) break; // depois tenta com a mira apontada
      const st = await readState(page);
      const p = st.entities['player']!;
      const tx = st.objects[id] ? st.objects[id]!.x * TILE + 16 : st.entities[id]!.pos.x;
      const ty = st.objects[id] ? st.objects[id]!.y * TILE + 16 : st.entities[id]!.pos.y;
      const dx = tx - p.pos.x; const dy = ty - p.pos.y;
      const k = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? KEYS.right : KEYS.left) : (dy > 0 ? KEYS.down : KEYS.up);
      await page.keyboard.down(k); await page.waitForTimeout(70); await page.keyboard.up(k);
    }
    // aponta o mouse para o alvo na tela (projeção pela câmera real), como um jogador faria
    {
      const pt = await page.evaluate((id) => {
        const h = (window as unknown as { __eof: { runtime: { state: GameState }; game: { scene: { getScene: (k: string) => { cameras: { main: { worldView: { x: number; y: number }; zoom: number } } } } } } }).__eof;
        const s = h.runtime.state;
        const tx = s.objects[id] ? s.objects[id]!.x * 32 + 16 : s.entities[id]!.pos.x;
        const ty = s.objects[id] ? s.objects[id]!.y * 32 + 16 : s.entities[id]!.pos.y;
        const cam = h.game.scene.getScene('world').cameras.main;
        return { x: (tx - cam.worldView.x) * cam.zoom, y: (ty - cam.worldView.y) * cam.zoom };
      }, id);
      await page.mouse.move(pt.x, pt.y);
      await page.waitForTimeout(100);
    }
    if ((await prompt(page)) !== id) continue;
    await page.keyboard.press('KeyE');
    await page.waitForTimeout(150);
    for (let i = 0; i < 80; i++) {
      const st = await readState(page);
      if (st.entities['player']?.action !== 'interact') break;
      await page.waitForTimeout(100);
    }
    return true;
  }
  return false;
}

async function expectInteractionEnd(page: Page) {
  for (let i = 0; i < 80; i++) {
    if ((await readState(page)).entities['player']?.action !== 'interact') return;
    await page.waitForTimeout(100);
  }
}

/** Fala com NPC e escolhe a opção pelo texto do botão. */
export async function talk(page: Page, npcId: string, optionLabel: RegExp): Promise<void> {
  if (!(await interact(page, npcId))) throw new Error(`não alcançou ${npcId}`);
  await page.locator('.overlay .modal-options button', { hasText: optionLabel }).click();
  await page.waitForTimeout(100);
  await closeModal(page);
}

/** Cria personagem pela UI. */
export async function createCharacter(page: Page, name: string, opts: { cronica?: boolean; seed?: string } = {}): Promise<void> {
  await page.getByRole('button', { name: 'Nova trajetória' }).click();
  await page.getByLabel('Nome').fill(name);
  const boxes = page.locator('input[type="checkbox"]');
  for (const i of [0, 2, 3]) await boxes.nth(i).check();
  if (opts.cronica) await page.getByText('Checkpoints a cada transição de área.').click();
  // F5.2: a seed fica em "Opções avançadas" (recolhida)
  if (opts.seed) { await page.getByText('Opções avançadas').click(); await page.getByLabel('Seed (opcional)').fill(opts.seed); }
  await page.getByRole('button', { name: 'Começar' }).click();
  await page.waitForFunction(() => !!(window as unknown as { __eof?: unknown }).__eof);
}

/** F4.5: entrada do Pesadelo é uma sequência; o jogador pode pular e assume o controle explicitamente. */
export async function passEntry(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Pular apresentação' }).click();
  await page.getByRole('button', { name: 'Assumir o controle' }).click();
}

/** Resultado do Feitiço: pula as etapas e acorda na clínica. */
export async function passAppraisal(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Pular para o resultado' }).click();
  await page.getByRole('button', { name: 'Acordar na clínica' }).click();
}

/** Sintomas → leito → confirmação → Pesadelo, tudo pela UI. */
export async function enterNightmare(page: Page): Promise<void> {
  // pula a introdução de sintomas se presente
  const intro = page.locator('.overlay .modal-options button').first();
  if (await intro.isVisible().catch(() => false)) await closeModal(page);
  if (!(await interact(page, 'symptom_bed'))) throw new Error('não alcançou o leito');
  await page.locator('.overlay .modal-options button', { hasText: /Deitar/ }).click();
  await passEntry(page);
  await page.waitForTimeout(300);
}
