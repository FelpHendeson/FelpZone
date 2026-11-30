import { describe, expect, it } from 'vitest';
import { catalog } from '@eof/content';
import {
  createTestField, dispatch, getPlayerView, load, makeEnvelope, moveCircle, serialize, stateHash, step, TILE, validateEnvelope,
  type GameState,
} from '../src/index';
import { finishNightmare } from '../src/evaluation';
import { ABILITY_RULES, castSkill1 } from '../src/abilities';
import { shouldThink } from '../src/ai';
import { cid, frame, idle, newNightmare } from './bot';

/** Adormecido na clínica com o Aspecto indicado (o sorteio real é coberto em routes/balance). */
function awakened(aspectId: string, seed = 21): GameState {
  const s = newNightmare(seed);
  finishNightmare(s, 'evacuate_cistern');
  s.evaluation!.aspectId = aspectId; // fixture de teste: fixa o Aspecto sorteado
  expect(dispatch(s, { id: cid(), type: 'closeModal' }).ok).toBe(true);
  expect(s.phase).toBe('awakened');
  return s;
}

const press = (s: GameState) => step(s, frame(s, { press: ['skill1'] }));
const lastRejection = (s: GameState) => [...s.eventLog].reverse().find((e) => e.type === 'actionRejected')?.data?.['reason'];
const walk = (s: GameState, moveX: number, moveY: number, until: (s: GameState) => boolean) => {
  for (let i = 0; i < 600 && !until(s); i++) step(s, frame(s, { moveX, moveY }));
};

describe('F4.5 — identidade dos Aspectos preserva IDs (saves não ressorteiam)', () => {
  it('IDs mantidos, nomes e efeitos revistos', () => {
    const names = Object.fromEntries(catalog.aspects.map((a) => [a.id, [a.name, a.abilities[0]!.effect]]));
    expect(names).toEqual({
      asp_guardiao: ['Sentinela de Sal', 'salt_line'],
      asp_cartografo: ['Batedor de Rastros', 'fresh_tracks'],
      asp_vazio: ['Ladrão de Ruído', 'swallow_sound'],
    });
  });
});

describe('Linha de Sal (Sentinela de Sal)', () => {
  it('risca sal na porta próxima, dura 45 s, persiste no save e expira', () => {
    const s = awakened('asp_guardiao');
    press(s);
    expect(s.abilities?.mark?.passageId).toBe('porta_sala_norte');
    expect(s.abilities!.mark!.until).toBe(s.tick + ABILITY_RULES.salt_line.durationTicks);
    expect(s.entities['player']!.action).toBe('cast');
    expect(s.chronicle.some((e) => e.type === 'abilityUsed' && e.data?.['effect'] === 'salt_line')).toBe(true);
    expect(getPlayerView(s).abilityFx.marks[0]).toMatchObject({ x: 12 * TILE, y: 4 * TILE, name: 'Porta da sala norte' });
    expect(load(serialize(s)).abilities?.mark).toEqual(s.abilities!.mark);
    idle(s, ABILITY_RULES.salt_line.durationTicks);
    expect(s.abilities!.mark).toBeUndefined();
    expect(s.eventLog.some((e) => e.type === 'abilityEnded' && e.data?.['effect'] === 'salt_line')).toBe(true);
  });

  it('recusa na recarga e longe de portas, sem cast, recarga ou efeito', () => {
    const s = awakened('asp_guardiao');
    press(s);
    const mark = { ...s.abilities!.mark! };
    const cd = s.abilities!.cooldownUntil;
    idle(s, ABILITY_RULES.castTicks + 1);
    press(s);
    expect(lastRejection(s)).toBe('recarga');
    expect(s.entities['player']!.action).not.toBe('cast');
    expect(s.abilities!.cooldownUntil).toBe(cd);
    expect(s.abilities!.mark).toEqual(mark);
    const far = awakened('asp_guardiao', 22);
    walk(far, 0, 1, (x) => x.entities['player']!.pos.y > 10 * TILE);
    press(far);
    expect(lastRejection(far)).toBe('sem_passagem');
    expect(far.abilities?.mark).toBeUndefined();
    expect(far.abilities?.cooldownUntil ?? 0).toBe(0);
  });

  it('criatura hostil para no sal; pessoa atravessa; criatura sobre o sal pode sair', () => {
    const s = awakened('asp_guardiao');
    const from = { x: 12.9 * TILE, y: 2.5 * TILE };
    expect(moveCircle(s, 'clinica', from, 12, 0, 4 * TILE, true).y).toBeGreaterThan(5 * TILE);
    press(s);
    expect(moveCircle(s, 'clinica', from, 12, 0, 4 * TILE, true).y).toBeLessThanOrEqual(4 * TILE - 12 + 0.01);
    expect(moveCircle(s, 'clinica', from, 12, 0, 4 * TILE, false).y).toBeGreaterThan(5 * TILE);
    expect(moveCircle(s, 'clinica', { x: 12.9 * TILE, y: 4.5 * TILE }, 12, 0, 2 * TILE, true).y).toBeGreaterThan(5.5 * TILE);
  });

  it('save da F4.3 com "Marca do Limiar" vira Linha de Sal com prazo, sem ressortear', () => {
    const s = awakened('asp_guardiao');
    press(s);
    const legacy = JSON.parse(serialize(s)) as GameState;
    delete legacy.abilities!.mark!.until;
    (legacy.abilities as unknown as Record<string, unknown>)['sensed'] = { mapId: 'clinica', until: 0, points: [] };
    const r = load(JSON.stringify(legacy));
    step(r, frame(r));
    expect(r.evaluation!.aspectId).toBe('asp_guardiao');
    expect(r.abilities!.mark!.until).toBeGreaterThan(r.tick);
    expect('sensed' in r.abilities!).toBe(false);
  });
});

describe('Pegadas Frescas (Batedor de Rastros)', () => {
  /** A enfermeira faz a ronda entre os leitos no Adormecido; o jogador lê o chão no meio do salão. */
  function walker(): GameState {
    return awakened('asp_cartografo');
  }
  it('sem ninguém andando por perto: recusa sem recarga', () => {
    const s = awakened('asp_cartografo');
    for (const id of Object.keys(s.entities)) if (id !== 'player') delete s.entities[id];
    idle(s, 200);
    press(s);
    expect(lastRejection(s)).toBe('sem_rastro');
    expect(s.abilities?.cooldownUntil ?? 0).toBe(0);
  });
  it('mostra rastros de 2 a 25 s, nunca a posição atual, sem nome; expira em 10 s', () => {
    const s = walker();
    // move a pessoa de forma determinística por 4 s (passos de 1 px/tick)
    idle(s, 900);
    s.entities['player']!.pos = { x: 10 * TILE + 16, y: 9 * TILE + 16 };
    press(s);
    const t = s.abilities!.tracks!;
    expect(t.points.length).toBeGreaterThanOrEqual(2);
    const d = s.entities['dalva']!;
    for (const pt of t.points) {
      expect(pt.age).toBeGreaterThanOrEqual(2);
      expect(Math.hypot(pt.x - d.pos.x, pt.y - d.pos.y)).toBeGreaterThanOrEqual(24);
      expect(pt.kind).toBe('pessoa');
    }
    expect(JSON.stringify(getPlayerView(s).abilityFx.tracks)).not.toContain('dalva');
    idle(s, ABILITY_RULES.fresh_tracks.showTicks);
    expect(getPlayerView(s).abilityFx.tracks).toEqual([]);
  });
  it('rastros só são amostrados para quem tem o Aspecto', () => {
    const s = awakened('asp_guardiao');
    idle(s, 120);
    expect(s.abilities?.trail).toBeUndefined();
  });
});

describe('Engolir o Som (Ladrão de Ruído)', () => {
  it('andar em silêncio não faz ruído; correr quebra o silêncio e o ruído volta', () => {
    const s = awakened('asp_vazio');
    press(s);
    idle(s, ABILITY_RULES.castTicks + 1);
    for (let i = 0; i < 30; i++) step(s, frame(s, { moveX: 1 }));
    expect(s.entities['player']!.noise).toBe(0);
    expect(getPlayerView(s).abilityFx.silentRatio).toBeGreaterThan(0);
    step(s, frame(s, { moveX: 1, hold: ['sprint'] }));
    step(s, frame(s, { moveX: 1, hold: ['sprint'] }));
    expect(s.abilities!.silentUntil).toBeUndefined();
    expect(s.entities['player']!.noise).toBeGreaterThan(0);
    expect(s.eventLog.some((e) => e.type === 'abilityEnded' && e.data?.['effect'] === 'swallow_sound')).toBe(true);
  });
  it('acaba sozinho em 6 s e recarrega em 15 s', () => {
    const s = awakened('asp_vazio');
    press(s);
    idle(s, ABILITY_RULES.swallow_sound.durationTicks + 1);
    expect(s.abilities!.silentUntil).toBeUndefined();
    expect(getPlayerView(s).ability!.cooldownRatio).toBeGreaterThan(0);
    idle(s, ABILITY_RULES.swallow_sound.cooldownTicks);
    expect(getPlayerView(s).ability!.cooldownRatio).toBe(0);
  });
  it.each(['silencio', 'sem_habilidade', 'corrida', 'expirado', 'visivel'] as const)(
    'percepção da criatura dentro do alcance dos passos: %s', (mode) => {
      const s = createTestField('asp_vazio');
      if (mode !== 'sem_habilidade') {
        press(s);
        idle(s, ABILITY_RULES.castTicks + 1);
      }
      const p = s.entities['player']!;
      const c = s.entities['lab_creature']!;
      p.pos = { x: 10 * TILE, y: 10 * TILE };
      c.pos = { x: p.pos.x + 60, y: p.pos.y };
      c.facing = { x: mode === 'visivel' ? -1 : 1, y: 0 };
      c.ai = { mode: 'wander', timer: 9999, goal: { mapId: c.mapId, ...c.pos } };
      // Atrás, fora do alcance de contato, mas dentro dos 70 px de ruído ao andar.
      // Alinha a entrada ao tick de decisão e verifica o alvo (a IA pode já estar em telegraph).
      while (!shouldThink({ ...s, tick: s.tick + 1 }, c.id)) s.tick++;
      if (mode === 'expirado') s.abilities!.silentUntil = s.tick + 1;
      step(s, frame(s, { moveY: 1, hold: mode === 'corrida' ? ['sprint'] : [] }));
      if (mode === 'silencio') {
        expect(p.noise).toBe(0);
        expect(c.ai.targetId).toBeUndefined();
        expect(getPlayerView(s).abilityFx.silentRatio).toBeGreaterThan(0);
      } else {
        expect(c.ai.targetId).toBe('player');
        if (mode === 'corrida' || mode === 'expirado') expect(s.abilities!.silentUntil).toBeUndefined();
      }
  });
  it('dano recebido encerra o silêncio no mesmo tick, sem emitir o encerramento duas vezes', () => {
    const s = createTestField('asp_vazio');
    press(s);
    idle(s, ABILITY_RULES.castTicks + 1);
    const p = s.entities['player']!;
    const c = s.entities['lab_creature']!;
    p.pos = { x: 10 * TILE, y: 10 * TILE };
    c.pos = { x: p.pos.x + 40, y: p.pos.y };
    c.facing = { x: -1, y: 0 };
    c.action = 'active'; c.actionTicks = 3; c.actionTotal = 3;
    c.attack = { id: 'golpe-teste', kind: 'creature', hit: [] };
    const hp = p.hp;
    step(s, frame(s));
    expect(p.hp).toBeLessThan(hp);
    expect(s.abilities!.silentUntil).toBeUndefined();
    expect(s.eventLog.filter((e) => e.type === 'abilityEnded' && e.data?.['effect'] === 'swallow_sound'))
      .toEqual([expect.objectContaining({ data: { effect: 'swallow_sound', reason: 'ferido' } })]);
  });
});

describe('Regras gerais', () => {
  it('custo de essência > 0 falha antes do cast para Adormecido', () => {
    const s = awakened('asp_guardiao');
    const ab = catalog.aspects.find((a) => a.id === 'asp_guardiao')!.abilities[0]!;
    const cost = ab.cost;
    ab.cost = 5;
    try {
      expect(castSkill1(s, s.entities['player']!)).toBe(false);
      expect(lastRejection(s)).toBe('essencia_bloqueada');
      expect(s.abilities?.mark).toBeUndefined();
    } finally { ab.cost = cost; }
  });

  it('save sem campo abilities (v0.4.2) carrega e usa a habilidade; envelope válido', () => {
    const s = awakened('asp_guardiao');
    const legacy = JSON.parse(serialize(s)) as GameState;
    delete legacy.abilities;
    expect(validateEnvelope(JSON.stringify(makeEnvelope(legacy, 'perfil', 'legado', '2026-11-01T00:00:00.000Z'))).ok).toBe(true);
    const r = load(JSON.stringify(legacy));
    press(r);
    expect(r.abilities?.mark).toBeDefined();
  });

  it('determinismo: mesma sequência gera o mesmo hash', () => {
    const run = () => { const s = awakened('asp_vazio', 30); press(s); for (let i = 0; i < 90; i++) step(s, frame(s, { moveX: 1 })); return stateHash({ ...s, processedCommands: [] }); };
    expect(run()).toBe(run());
  });

  it('fora do Adormecido a habilidade não age', () => {
    const s = newNightmare(4);
    press(s);
    expect(s.abilities).toBeUndefined();
    expect(getPlayerView(s).ability).toBeNull();
  });
});
