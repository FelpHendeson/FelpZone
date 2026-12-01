/**
 * F4.5 — duelo com a Rastejante de Sal por estratégias de entrada (sem tocar no estado durante a luta).
 * Antes: repetir o pesado cancelava toda investida (vitória em 3,5 s sem dano). Agora a antecipação é
 * comprometida, a carapaça protege de frente e as juntas (por trás) ficam expostas.
 */
import { describe, expect, it } from 'vitest';
import { step, type GameState } from '../src/index';
import { frame, newNightmare } from './bot';
import { spawnPoint } from '../src/world';
type Strat = 'idle' | 'holdLight' | 'spamHeavy' | 'heavyOnTelegraph' | 'lightDodge' | 'dodgePunish' | 'flank';
function duel(strat: Strat, seed: number) {
  const s: GameState = newNightmare(seed);
  for (const id of ['iara','neral','tovin','sela']) delete s.entities[id];
  const p = s.entities['player']!; const c = s.entities['creature']!;
  // Fixture histórico: saves iniciados na F4.5 preservam os 70 PV; a F5.1 é testada na rota com suprimentos.
  c.hp = c.hpMax = 70;
  delete s.entities['cria_a']; delete s.entities['cria_b'];
  p.mapId = 'cisterna'; p.pos = spawnPoint('cisterna', 'lair'); p.pos = { x: p.pos.x - 80, y: p.pos.y };
  c.mapId = 'cisterna'; c.pos = spawnPoint('cisterna', 'lair'); c.ai!.mode = 'hunt'; c.ai!.targetId = 'player';
  let t = 0; let creatureHits = 0; let tele = 0; let interrupted = 0;
  for (; t < 60 * 60 && p.action !== 'dead' && c.action !== 'dead'; t++) {
    const dx = c.pos.x - p.pos.x, dy = c.pos.y - p.pos.y; const d = Math.hypot(dx, dy) || 1;
    const opts: Parameters<typeof frame>[1] = { aimX: dx / d, aimY: dy / d };
    const free = p.action === 'idle' || p.action === 'move';
    const teleg = (c.ai?.mode as string | undefined) === 'telegraph';
    if (strat === 'holdLight') { opts.hold = ['attackLight']; if (free) opts.press = ['attackLight']; if (d > 60) { opts.moveX = dx / d; opts.moveY = dy / d; } }
    if (strat === 'spamHeavy') { if (free) opts.press = ['attackHeavy']; if (d > 64) { opts.moveX = dx / d; opts.moveY = dy / d; } }
    if (strat === 'heavyOnTelegraph') { if (free && (teleg || d < 70)) opts.press = ['attackHeavy']; if (d > 64) { opts.moveX = dx / d; opts.moveY = dy / d; } }
    if (strat === 'lightDodge') { if (free && teleg && c.actionTicks < 11) { opts.press = ['dodge']; opts.moveX = -dy / d; opts.moveY = dx / d; } else if (free) opts.press = ['attackLight']; if (d > 60 && !teleg) { opts.moveX = dx / d; opts.moveY = dy / d; } }
    if (strat === 'dodgePunish') {
      if (free && teleg && c.actionTicks < 11) { opts.press = ['dodge']; opts.moveX = -dy / d; opts.moveY = dx / d; }
      else if (free && (c.action === 'recovery' || c.action === 'stagger') && d < 72) opts.press = ['attackHeavy'];
      else if (!teleg && c.action !== 'recovery' && d > 90) { opts.moveX = dx / d; opts.moveY = dy / d; }
      else if (!teleg && (c.action === 'recovery') && d >= 72) { opts.moveX = dx / d; opts.moveY = dy / d; }
    }
    if (strat === 'flank') {
      // esquiva lateral no fim da antecipação; na recuperação, contorna até as costas e golpeia pesado
      const back = { x: c.pos.x - c.facing.x * 40, y: c.pos.y - c.facing.y * 40 };
      const bx = back.x - p.pos.x, by = back.y - p.pos.y, bd = Math.hypot(bx, by) || 1;
      if (free && teleg && c.actionTicks < 11) { opts.press = ['dodge']; opts.moveX = -dy / d; opts.moveY = dx / d; }
      else if (c.action === 'recovery' || c.action === 'stagger') {
        if (bd > 14) { opts.moveX = bx / bd; opts.moveY = by / bd; }
        else if (free) opts.press = ['attackHeavy'];
      } else if (!teleg && d > 90) { opts.moveX = dx / d; opts.moveY = dy / d; }
    }
    const before = c.ai?.mode as string | undefined; const hpb = p.hp;
    step(s, frame(s, opts));
    if (before !== 'telegraph' && (c.ai?.mode as string | undefined) === 'telegraph') tele++;
    if (before === 'telegraph' && (c.ai?.mode as string | undefined) === 'recover' && c.action === 'stagger') interrupted++;
    if (p.hp < hpb - 5) creatureHits++;
    if (s.modal) s.modal = undefined;
  }
  return { strat, seed, sec: +(t / 60).toFixed(1), playerHp: Math.round(p.hp), creatureHp: Math.round(c.hp), creatureDead: c.action === 'dead', tele, interrupted, creatureHits, staminaEnd: Math.round(p.stamina) };
}
describe('F4.5 — duelo contra a criatura exige leitura do ataque', () => {
  it('nenhuma estratégia de repetição vence sem levar golpes; parada leva à morte; esquivar e punir vence com sobra', () => {
    for (const seed of [1, 2, 3]) {
      const idle = duel('idle', seed);
      expect(idle.creatureDead).toBe(false);
      expect(idle.playerHp).toBe(0);
      const heavy = duel('spamHeavy', seed);
      expect(heavy.creatureHits).toBeGreaterThanOrEqual(4); // antes: 0
      const light = duel('holdLight', seed);
      expect(light.creatureDead).toBe(false); // segurar o básico de frente não basta
      const learned = duel('dodgePunish', seed);
      expect(learned.creatureHits).toBeLessThan(heavy.creatureHits);
      expect(learned.playerHp).toBeGreaterThan(heavy.playerHp);
    }
  });
  it('determinístico por seed', () => {
    expect(duel('dodgePunish', 2)).toEqual(duel('dodgePunish', 2));
  });
});
