import { describe, expect, it } from 'vitest';
import { catalog } from '@eof/content';
import {
  dispatch, getPlayerView, load, makeEnvelope, moveCircle, serialize, stateHash, step, TILE, validateEnvelope,
  type GameState,
} from '../src/index';
import { finishNightmare } from '../src/evaluation';
import { ABILITY_RULES, castSkill1 } from '../src/abilities';
import { lineOfSight } from '../src/world';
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

describe('F4.3 — Marca do Limiar (mark_passage)', () => {
  it('grava a marca na passagem próxima, inicia cast e recarga, persiste no save', () => {
    const s = awakened('asp_guardiao');
    expect(getPlayerView(s).ability?.hint).toBe('passagem ao alcance');
    press(s);
    expect(s.abilities?.mark?.passageId).toBe('porta_sala_norte');
    expect(s.entities['player']!.action).toBe('cast');
    expect(s.abilities!.cooldownUntil).toBe(s.tick + ABILITY_RULES.mark_passage.cooldownTicks);
    expect(s.chronicle.some((e) => e.type === 'abilityUsed' && e.data?.['effect'] === 'mark_passage')).toBe(true);
    const v = getPlayerView(s);
    expect(v.abilityFx.marks).toEqual([{ x: 12 * TILE, y: 4 * TILE, w: 2 * TILE, h: TILE, name: 'Porta da sala norte' }]);
    expect(v.objectives.some((o) => o.includes('Marca do Limiar ativa'))).toBe(true);
    const r = load(serialize(s));
    expect(r.abilities?.mark).toEqual(s.abilities!.mark);
  });

  it('rejeita na recarga e longe de passagens sem custo, cast ou alteração da marca', () => {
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
    expect(getPlayerView(far).ability?.hint).toMatch(/aproxime-se/);
    press(far);
    expect(lastRejection(far)).toBe('sem_passagem');
    expect(far.abilities?.mark).toBeUndefined();
    expect(far.abilities?.cooldownUntil ?? 0).toBe(0);
    expect(far.entities['player']!.action).not.toBe('cast');
  });

  it('bloqueia criaturas hostis na passagem; pessoas, jogador e boneco atravessam', () => {
    const s = awakened('asp_guardiao');
    const from = { x: 12.9 * TILE, y: 2.5 * TILE }; // sala norte, acima da porta
    const free = moveCircle(s, 'clinica', from, 12, 0, 4 * TILE, true);
    expect(free.y).toBeGreaterThan(5 * TILE); // sem marca a criatura passa
    press(s);
    const warded = moveCircle(s, 'clinica', from, 12, 0, 4 * TILE, true);
    expect(warded.y).toBeLessThanOrEqual(4 * TILE - 12 + 0.01); // parada na soleira
    const person = moveCircle(s, 'clinica', from, 12, 0, 4 * TILE, false);
    expect(person.y).toBeGreaterThan(5 * TILE);
    // criatura já sobre a marca pode sair (não fica presa)
    const inside = moveCircle(s, 'clinica', { x: 12.9 * TILE, y: 4.5 * TILE }, 12, 0, 2 * TILE, true);
    expect(inside.y).toBeGreaterThan(5.5 * TILE);
  });
});

describe('F4.3 — Memorizar Rota (memorize_route)', () => {
  it('completa o mapa conhecido uma vez; repetir é rejeitado sem cast', () => {
    const s = awakened('asp_cartografo');
    idle(s, 10);
    expect(s.explored['clinica']).toContain('0');
    press(s);
    expect(s.explored['clinica']).not.toContain('0');
    idle(s, ABILITY_RULES.memorize_route.cooldownTicks + 1);
    press(s);
    expect(lastRejection(s)).toBe('rota_memorizada');
    expect(s.entities['player']!.action).not.toBe('cast');
  });
});

describe('F4.3 — Sentir Ausência (sense_absence)', () => {
  it('revela piso vazio além das paredes e objetos fora de vista, por tempo limitado, sem revelar pessoas', () => {
    const s = awakened('asp_vazio');
    // desce para a fileira livre (há um pilar à direita do ponto inicial) e vai para leste:
    // dali a parede da sala norte esconde o cartaz
    walk(s, 0, 1, (x) => x.entities['player']!.pos.y > 8.4 * TILE);
    walk(s, 1, 0, (x) => x.entities['player']!.pos.x > 16 * TILE);
    const p = s.entities['player']!;
    const knownBefore = (s.explored['clinica'] ?? '').split('').filter((c) => c === '1').length;
    const entitiesBefore = getPlayerView(s).entities.map((e) => e.id);
    press(s);
    const sensed = s.abilities!.sensed!;
    expect(sensed.points.length).toBeGreaterThan(0);
    for (const pt of sensed.points) {
      expect(lineOfSight(s, 'clinica', p.pos, pt)).toBe(false);
      expect(Math.hypot(pt.x - p.pos.x, pt.y - p.pos.y)).toBeLessThanOrEqual((ABILITY_RULES.sense_absence.radiusTiles + 1) * TILE);
    }
    expect(sensed.points.some((x) => x.label === 'Aviso de controles')).toBe(true);
    const knownAfter = s.explored['clinica']!.split('').filter((c) => c === '1').length;
    expect(knownAfter).toBeGreaterThan(knownBefore);
    const v = getPlayerView(s);
    expect(v.abilityFx.sensed.length).toBe(sensed.points.length);
    expect(v.entities.map((e) => e.id)).toEqual(entitiesBefore); // não revela presenças
    idle(s, ABILITY_RULES.sense_absence.durationTicks);
    expect(getPlayerView(s).abilityFx.sensed).toEqual([]);
    expect(getPlayerView(s).ability?.cooldownRatio).toBeGreaterThan(0);
    idle(s, ABILITY_RULES.sense_absence.cooldownTicks);
    expect(getPlayerView(s).ability?.cooldownRatio).toBe(0);
  });
});

describe('F4.3 — regras gerais', () => {
  it('custo de essência > 0 falha antes do cast para Adormecido', () => {
    const s = awakened('asp_guardiao');
    const ab = catalog.aspects.find((a) => a.id === 'asp_guardiao')!.abilities[0]!;
    const cost = ab.cost;
    ab.cost = 5;
    try {
      expect(castSkill1(s, s.entities['player']!)).toBe(false);
      expect(lastRejection(s)).toBe('essencia_bloqueada');
      expect(s.abilities?.mark).toBeUndefined();
      expect(s.entities['player']!.action).not.toBe('cast');
    } finally { ab.cost = cost; }
  });

  it('save anterior à F4.3 (sem campo abilities) carrega e usa a habilidade; envelope continua válido', () => {
    const s = awakened('asp_guardiao');
    const legacy = JSON.parse(serialize(s)) as GameState;
    delete legacy.abilities;
    const env = makeEnvelope(legacy, 'perfil', 'legado', '2026-11-01T00:00:00.000Z');
    expect(validateEnvelope(JSON.stringify(env)).ok).toBe(true);
    const r = load(JSON.stringify(legacy));
    expect(getPlayerView(r).ability?.cooldownRatio).toBe(0);
    press(r);
    expect(r.abilities?.mark).toBeDefined();
  });

  it('determinismo: mesma sequência gera o mesmo hash', () => {
    // ids de comando do bot variam entre execuções: compara a simulação, não o histórico de comandos
    const run = () => { const s = awakened('asp_vazio', 30); walk(s, 0, 1, (x) => x.entities['player']!.pos.y > 8.4 * TILE); walk(s, 1, 0, (x) => x.entities['player']!.pos.x > 16 * TILE); press(s); idle(s, 90); return stateHash({ ...s, processedCommands: [] }); };
    expect(run()).toBe(run());
  });

  it('fora do Adormecido a habilidade não age', () => {
    const s = newNightmare(4);
    press(s);
    expect(s.abilities).toBeUndefined();
    expect(getPlayerView(s).ability).toBeNull();
  });
});
