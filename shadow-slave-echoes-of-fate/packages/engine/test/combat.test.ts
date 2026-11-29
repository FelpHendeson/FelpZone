import { describe, expect, it } from 'vitest';
import { COMBAT, CREATURE, computeDamage, dispatch, getPlayerView, step, TILE, type GameState } from '../src/index';
import { cid, frame, idle, newNightmare } from './bot';

/** Isola o duelo: criatura fixa num ponto, NPCs fora do mapa. */
function arena(seed = 1): GameState {
  const s = newNightmare(seed);
  for (const id of ['iara', 'neral', 'tovin', 'sela']) s.entities[id]!.mapId = '__fora';
  const p = s.entities['player']!;
  const c = s.entities['creature']!;
  p.mapId = 'cisterna'; c.mapId = 'cisterna';
  p.pos = { x: 13 * TILE + 16, y: 11 * TILE + 16 };
  c.pos = { x: 13 * TILE + 16 + 200, y: 11 * TILE + 16 };
  delete c.ai; // alvo sem IA para testes de geometria
  c.facing = { x: -1, y: 0 };
  return s;
}

describe('combate em tempo real (COM / QA-05 / QA-18)', () => {
  it('ataque fora de alcance não causa dano; custo cobrado uma vez', () => {
    const s = arena();
    const c = s.entities['creature']!;
    const p = s.entities['player']!;
    const st = p.stamina;
    step(s, frame(s, { aimX: 1, aimY: 0, press: ['attackLight'] }));
    expect(p.stamina).toBe(st - COMBAT.light.cost);
    idle(s, 60);
    expect(c.hp).toBe(c.hpMax);
    expect(p.stamina).toBeGreaterThan(st - COMBAT.light.cost); // regenerou após 700 ms
  });

  it('cada instância atinge o alvo no máximo uma vez', () => {
    const s = arena();
    const c = s.entities['creature']!;
    c.pos = { x: s.entities['player']!.pos.x + 36, y: s.entities['player']!.pos.y };
    step(s, frame(s, { aimX: 1, aimY: 0, press: ['attackLight'] }));
    idle(s, 40);
    const hits = s.eventLog.filter((e) => e.type === 'hit' && e.data?.['target'] === 'creature');
    expect(hits).toHaveLength(1);
    expect(c.hp).toBeCloseTo(c.hpMax - computeDamage(s.entities['player']!, c, 'light'), 5);
  });

  it('golpe pelas costas atinge as juntas frágeis (×1,5)', () => {
    const s = arena();
    const p = s.entities['player']!;
    const c = s.entities['creature']!;
    c.facing = { x: -1, y: 0 };
    p.pos = { x: c.pos.x - 30, y: c.pos.y };
    const front = computeDamage(p, c, 'light');
    p.pos = { x: c.pos.x + 30, y: c.pos.y };
    const back = computeDamage(p, c, 'light');
    expect(back).toBeGreaterThan(front);
  });

  it('esquiva com i-frames evita a investida; parede continua sólida', () => {
    const s = arena();
    const p = s.entities['player']!;
    const c = s.entities['creature']!;
    // parede à esquerda: tile x=0 é parede; posiciona colado
    p.pos = { x: 1 * TILE + 13, y: 11 * TILE + 16 };
    step(s, frame(s, { moveX: -1, moveY: 0, press: ['dodge'] }));
    idle(s, COMBAT.dodge.ticks + 2);
    expect(p.pos.x).toBeGreaterThanOrEqual(1 * TILE + 12 - 0.01);
    // invulnerabilidade: hit durante i-frame é evadido
    c.pos = { x: p.pos.x + 30, y: p.pos.y };
    c.facing = { x: -1, y: 0 };
    step(s, frame(s, { moveX: 1, press: ['dodge'] }));
    const start = Math.floor((COMBAT.dodge.ticks - COMBAT.dodge.iframes) / 2);
    idle(s, start);
    expect(p.invuln).toBe(1);
    const hp = p.hp;
    c.action = 'active'; c.actionTicks = 2; c.actionTotal = 2; c.attack = { id: 'x', kind: 'creature', hit: [] };
    step(s, frame(s));
    expect(p.hp).toBe(hp);
    expect(s.eventLog.some((e) => e.type === 'hitEvaded')).toBe(true);
  });

  it('esquiva longa contra parede não atravessa (sem tunneling)', () => {
    const s = arena();
    const p = s.entities['player']!;
    p.pos = { x: 13 * TILE + 16, y: 16 * TILE + 16 };
    for (let i = 0; i < 6; i++) { step(s, frame(s, { moveY: 1, press: ['dodge'] })); idle(s, 30); }
    expect(p.pos.y).toBeLessThan(17 * TILE);
  });

  it('bloqueio frontal absorve; bloqueio de costas falha', () => {
    const s = arena();
    const p = s.entities['player']!;
    const c = s.entities['creature']!;
    c.pos = { x: p.pos.x + 30, y: p.pos.y };
    c.facing = { x: -1, y: 0 };
    step(s, frame(s, { aimX: 1, aimY: 0, hold: ['block'] }));
    const hp = p.hp;
    c.action = 'active'; c.actionTicks = 2; c.actionTotal = 2; c.attack = { id: 'b1', kind: 'creature', hit: [] };
    step(s, frame(s, { aimX: 1, aimY: 0, hold: ['block'] }));
    expect(p.hp).toBe(hp);
    expect(s.eventLog.some((e) => e.type === 'blocked')).toBe(true);
    // de costas
    idle(s, 120);
    step(s, frame(s, { aimX: -1, aimY: 0, hold: ['block'] }));
    c.action = 'active'; c.actionTicks = 2; c.actionTotal = 2; c.attack = { id: 'b2', kind: 'creature', hit: [] };
    step(s, frame(s, { aimX: -1, aimY: 0, hold: ['block'] }));
    expect(p.hp).toBeLessThan(hp);
  });

  it('modal (diálogo/pausa) congela simulação, IA e timers', () => {
    const s = newNightmare(2);
    s.modal = { kind: 'notice', title: 't', lines: [], options: [{ id: 'close', label: 'ok' }] };
    const tick = s.tick;
    const ct = s.flags['scenarioTicks'];
    const cpos = { ...s.entities['creature']!.pos };
    for (let i = 0; i < 600; i++) step(s, frame(s, { moveX: 1 }));
    expect(s.tick).toBe(tick);
    expect(s.flags['scenarioTicks']).toBe(ct);
    expect(s.entities['creature']!.pos).toEqual(cpos);
  });

  it('criatura telegrafa por 650 ms antes da investida', () => {
    expect(CREATURE.windup).toBe(39);
  });
});

describe('itens, loot e estoque (QA-05 / QA-14)', () => {
  it('pegar item é idempotente e comando duplicado não repete efeito', () => {
    const s = newNightmare(4);
    const o = s.objects['item_pederneira']!;
    const p = s.entities['player']!;
    p.pos = { x: o.x * TILE + 16, y: o.y * TILE + 16 + 20 };
    step(s, frame(s, { aimX: 0, aimY: -1, press: ['interact'] }));
    step(s, frame(s, { press: ['interact'] }));
    expect(s.inventory.filter((i) => i.itemId === 'pederneira')[0]!.qty).toBe(1);
    const r1 = dispatch(s, { id: 'use-1', type: 'useItem', payload: { itemId: 'pederneira' } });
    expect(r1.ok).toBe(false); // não utilizável: rejeitado sem custo
    expect(s.inventory.find((i) => i.itemId === 'pederneira')!.qty).toBe(1);
  });

  it('consumível não fica negativo e comando repetido é ignorado', () => {
    const s = newNightmare(4);
    s.inventory.push({ id: 'inv_cantil', itemId: 'cantil', qty: 1 });
    s.needs.thirst = 80;
    expect(dispatch(s, { id: 'drink-1', type: 'useItem', payload: { itemId: 'cantil' } }).ok).toBe(true);
    expect(dispatch(s, { id: 'drink-1', type: 'useItem', payload: { itemId: 'cantil' } }).duplicate).toBe(true);
    expect(dispatch(s, { id: 'drink-2', type: 'useItem', payload: { itemId: 'cantil' } }).ok).toBe(false);
    expect(s.inventory.some((i) => i.itemId === 'cantil')).toBe(false);
    expect(s.needs.thirst).toBe(35);
  });

  it('loot da criatura é calculado uma única vez por morte', () => {
    const s = arena(8);
    const c = s.entities['creature']!;
    c.hp = 1;
    c.pos = { x: s.entities['player']!.pos.x + 36, y: s.entities['player']!.pos.y };
    step(s, frame(s, { aimX: 1, aimY: 0, press: ['attackLight'] }));
    idle(s, 30);
    expect(c.action).toBe('dead');
    const shards = s.inventory.find((i) => i.itemId === 'estilhaco')!.qty;
    idle(s, 200);
    expect(s.inventory.find((i) => i.itemId === 'estilhaco')!.qty).toBe(shards);
    expect(s.chronicle.filter((e) => e.type === 'loot')).toHaveLength(1);
  });
});

describe('morte, relógio e PlayerView (QA-02 / QA-08 / QA-15)', () => {
  it('morte padrão encerra a trajetória', () => {
    const s = newNightmare(9);
    const p = s.entities['player']!;
    p.hp = 1;
    p.wounds.push({ severity: 'grave', bleedPerSec: 2, treated: false });
    idle(s, 120);
    expect(s.phase).toBe('ended');
    expect(s.deathCause).toBe('sangramento');
    const tick = s.tick;
    idle(s, 60);
    expect(s.tick).toBe(tick);
  });

  it('NPC ignorado segue a agenda e o relógio avança sem o jogador', () => {
    const s = newNightmare(10);
    const iara0 = { ...s.entities['iara']!.pos };
    idle(s, 12 * 1800 + 600);
    expect(s.scenarioEventsFired).toEqual(expect.arrayContaining(['evt_patrol', 'evt_water']));
    expect(s.entities['iara']!.ai!.intent).not.toBe('rotina');
    expect(s.entities['iara']!.pos).not.toEqual(iara0);
  });

  it('sem resolução, o desabamento final encerra a prova', () => {
    const s = newNightmare(10);
    const p = s.entities['player']!;
    // isola o relógio: criatura fora do mapa (testado em outros casos); personagem hidratado(a) aguarda o fim
    const c = s.entities['creature']!; c.mapId = '__fora'; delete c.ai;
    for (let m = 0; m < 31 && s.phase === 'nightmare'; m++) { s.needs.thirst = 0; idle(s, 1800); if (p.hp < 50) p.hp = p.hpMax; }
    expect(s.phase).toBe('ended');
    expect(s.flags['collapse']).toBe(true);
    expect(s.deathCause).toMatch(/desabou/);
  });

  it('PlayerView não expõe segredos nem entidades fora da percepção', () => {
    const s = newNightmare(11);
    const v = getPlayerView(s);
    const json = JSON.stringify(v);
    expect(json).not.toContain('chave_portao');
    expect(json).not.toContain('trust');
    expect(json).not.toContain('rngState');
    expect(v.entities.some((e) => e.kind === 'creature')).toBe(false); // criatura está na cisterna
    expect(v.knowledge).toHaveLength(0);
  });

  it('descanso é rejeitado com ameaça percebida', () => {
    const s = newNightmare(12);
    const p = s.entities['player']!;
    const c = s.entities['creature']!;
    c.mapId = p.mapId; c.pos = { x: p.pos.x + 80, y: p.pos.y };
    const r = dispatch(s, { id: cid(), type: 'rest' });
    expect(r.ok).toBe(false);
    expect(r.reason).toBe('ameaça percebida');
  });
});
