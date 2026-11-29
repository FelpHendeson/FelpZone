import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020';
import { rawContent, validateContent } from '@eof/content';
import { ASPECT_RANK_DIST, createGame, dispatch, makeEnvelope, validateEnvelope, MAX_IMPORT_BYTES } from '../src/index';
import { CREATION, newNightmare } from './bot';

const schema = JSON.parse(readFileSync(fileURLToPath(new URL('../../../data/catalog.schema.json', import.meta.url)), 'utf8'));

describe('conteúdo (TDD-04 / QA-11)', () => {
  it('catálogo, mapas e cenário passam na validação referencial', () => {
    expect(validateContent(rawContent)).toEqual([]);
  });

  it('catálogo passa no JSON Schema 2020-12', () => {
    const ajv = new Ajv2020({ allErrors: true, strict: false });
    const validate = ajv.compile(schema);
    const ok = validate(rawContent.catalog);
    expect(validate.errors ?? []).toEqual([]);
    expect(ok).toBe(true);
  });

  it('JSON inválido é rejeitado com caminho', () => {
    const broken = JSON.parse(JSON.stringify(rawContent));
    broken.catalog.creatures[0].memoryId = 'mem_inexistente';
    broken.maps.maps[1].tiles[2] = '#';
    broken.vigilia.objects[0].kind = 'teleporte';
    const issues = validateContent(broken);
    const paths = issues.map((i) => i.path);
    expect(paths).toContain('catalog.creatures[0].memoryId');
    expect(paths).toContain('maps.maps[1].tiles[2]');
    expect(paths).toContain('vigilia.objects[0].kind');
  });

  it('distribuição de Rank de Aspecto é uma probabilidade válida', () => {
    expect(ASPECT_RANK_DIST.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 6);
    for (let i = 1; i < ASPECT_RANK_DIST.length; i++) expect(ASPECT_RANK_DIST[i]!).toBeLessThanOrEqual(ASPECT_RANK_DIST[i - 1]!);
  });
});

describe('saves portáveis (TDD-03 / QA-13 / QA-22)', () => {
  it('envelope exportado é validado e reimportado com estado equivalente', () => {
    const s = newNightmare(21);
    const env = makeEnvelope(s, 'perfil-1', 'teste', '2026-11-29T00:00:00.000Z');
    const raw = JSON.stringify(env);
    const r = validateEnvelope(raw);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.envelope.state.tick).toBe(s.tick);
  });

  it('save corrompido é rejeitado com caminho, sem alterar nada', () => {
    const s = newNightmare(22);
    const env = makeEnvelope(s, 'p', 'x');
    const tampered = JSON.parse(JSON.stringify(env));
    tampered.state.inventory.push({ id: 'inv_chave', itemId: 'chave_portao', qty: 1 });
    const r = validateEnvelope(JSON.stringify(tampered));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.issues[0]!.path).toBe('$.hash');
    const neg = JSON.parse(JSON.stringify(env));
    neg.state.inventory = [{ id: 'a', itemId: 'cano', qty: -3 }];
    const r2 = validateEnvelope(JSON.stringify(neg));
    expect(r2.ok).toBe(false);
    if (!r2.ok) expect(r2.issues.map((i) => i.path)).toContain('$.state.inventory[0].qty');
    expect(validateEnvelope('{oops').ok).toBe(false);
    expect(validateEnvelope('x'.repeat(MAX_IMPORT_BYTES + 1)).ok).toBe(false);
  });

  it('criação é validada: três experiências distintas obrigatórias', () => {
    const s = createGame({ seed: 1 });
    const bad = { ...CREATION, experiences: ['exp_arquivo', 'exp_arquivo', 'exp_irmaos'] };
    expect(dispatch(s, { id: 'x', type: 'createCharacter', payload: bad }).ok).toBe(false);
    expect(s.phase).toBe('creation');
    expect(dispatch(s, { id: 'y', type: 'createCharacter', payload: CREATION }).ok).toBe(true);
    expect(s.phase).toBe('symptoms');
  });
});

describe('F4.1 — trajetória e minuto terminal (QA-F41-01/02)', () => {
  it('morte preserva o minuto terminal e o relógio não volta a correr', async () => {
    const { idle } = await import('./bot');
    const { getPlayerView } = await import('../src/index');
    const s = newNightmare(31);
    idle(s, 1800 * 3 + 30);
    const p = s.entities['player']!;
    p.hp = 0.5;
    p.wounds.push({ severity: 'grave', bleedPerSec: 2, treated: false });
    idle(s, 120);
    expect(s.phase).toBe('ended');
    expect(s.flags['terminalMinute']).toBe(3);
    expect(getPlayerView(s).scenarioMinute).toBe(3);
    const ticks = s.flags['scenarioTicks'];
    idle(s, 600);
    expect(s.flags['scenarioTicks']).toBe(ticks);
  });

  it('save v0.4 sem trajectoryId recebe identidade estável no load', async () => {
    const { load, serialize } = await import('../src/index');
    const s = newNightmare(32);
    delete s.trajectoryId;
    const a = load(serialize(s));
    const b = load(serialize(s));
    expect(a.trajectoryId).toMatch(/^legacy-/);
    expect(a.trajectoryId).toBe(b.trajectoryId);
    const other = newNightmare(32);
    other.character!.name = 'Outra';
    delete other.trajectoryId;
    expect(load(serialize(other)).trajectoryId).not.toBe(a.trajectoryId);
  });
});
