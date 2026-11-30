import { describe, expect, it } from 'vitest';
import { catalog } from '@eof/content';
import { buttonBit, controlTestField, createGame, createTestField, emptyInput, getPlayerView, step, TEST_MAP, type TestAspect } from '../src/index';

describe('Campo de testes isolado', () => {
  it('prepara os três Aspectos sem alterar mapa, sorteio ou progressão da campanha', () => {
    for (const aspect of catalog.aspects) {
      const s = createTestField(aspect.id as TestAspect);
      expect(s.phase).toBe('awakened');
      expect(s.flags['testField']).toBe(true);
      expect(s.evaluation).toMatchObject({ aspectId: aspect.id, aspectRank: aspect.rank, flawId: aspect.flawId });
      expect(s.entities['player']!.mapId).toBe(TEST_MAP);
      expect(s.entities['lab_creature']!.ai).toBeUndefined();
      expect(getPlayerView(s).ability).not.toBeNull();
    }
    expect(createGame().flags['testField']).toBeUndefined();
    expect(() => controlTestField(createGame(), 'release')).toThrow();
  });
  it('criatura com IA real não atravessa a marca e atravessa quando a marca é removida', () => {
    const s = createTestField();
    const f = emptyInput(1); f.pressed = buttonBit('skill1'); step(s, f);
    expect(s.abilities?.mark?.passageId).toBe('passagem_testes');
    controlTestField(s, 'release');
    for (let i = 0; i < 360; i++) step(s, emptyInput(s.tick + 1));
    expect(s.entities['lab_creature']!.pos.x).toBeGreaterThanOrEqual(416);
    expect(s.entities['player']!.hp).toBe(s.entities['player']!.hpMax);
    controlTestField(s, 'effects');
    for (let i = 0; i < 180; i++) step(s, emptyInput(s.tick + 1));
    expect(s.entities['lab_creature']!.pos.x).toBeLessThan(416);
  });
  it('recupera uma morte de teste e repõe a criatura sem conceder loot de campanha', () => {
    const s = createTestField();
    s.entities['player']!.hp = 0; s.entities['player']!.action = 'dead';
    step(s, emptyInput(1)); expect(s.phase).toBe('ended');
    controlTestField(s, 'recover');
    expect(s.phase).toBe('awakened'); expect(s.entities['player']!.hp).toBe(s.entities['player']!.hpMax);
    expect(s.flags['playerDead']).toBeUndefined(); expect(s.deathCause).toBeUndefined();
    s.entities['lab_creature']!.hp = 0; s.entities['lab_creature']!.action = 'dead';
    const inventory = JSON.stringify(s.inventory);
    step(s, emptyInput(s.tick + 1));
    expect(JSON.stringify(s.inventory)).toBe(inventory);
    controlTestField(s, 'release'); expect(s.entities['lab_creature']!.hp).toBe(s.entities['lab_creature']!.hpMax);
    controlTestField(s, 'recall'); expect(s.entities['lab_creature']!.ai).toBeUndefined();
  });
  it('F4.5: rastros e silêncio repetíveis sem o relógio do Pesadelo', () => {
    const press = (st: ReturnType<typeof createTestField>) => { const f = emptyInput(st.tick + 1); f.pressed = buttonBit('skill1'); step(st, f); };
    const idle = (st: ReturnType<typeof createTestField>, n: number) => { for (let i = 0; i < n; i++) step(st, emptyInput(st.tick + 1)); };
    // Batedor: sem ninguém andando, nada para ler (recusa sem recarga)
    const b = createTestField('asp_cartografo');
    press(b);
    expect(b.abilities!.cooldownUntil).toBe(0);
    controlTestField(b, 'release'); idle(b, 240); controlTestField(b, 'recall'); idle(b, 150);
    press(b);
    expect(b.abilities!.tracks!.points.length).toBeGreaterThan(0);
    expect(b.abilities!.tracks!.points.every((p) => p.kind === 'criatura')).toBe(true);
    controlTestField(b, 'effects'); expect(b.abilities!.tracks).toBeUndefined();
    // Ladrão de Ruído: silêncio ativo, recarga zerável
    const v = createTestField('asp_vazio');
    press(v);
    expect(v.abilities!.silentUntil).toBeGreaterThan(v.tick);
    controlTestField(v, 'cooldown'); expect(v.abilities!.cooldownUntil).toBe(0);
    expect(v.flags['scenarioTicks']).toBeUndefined();
  });
});
