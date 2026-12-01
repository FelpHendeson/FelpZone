import { describe, expect, it } from 'vitest';
import { createGame, dispatch, getPlayerView, load, serialize, step } from '../src';
import { playerControl, setAction } from '../src/combat';
import { resolve } from '../src/scenario';
import { cid, CREATION, frame, interactWith, leaveVigilia, newNightmare } from './bot';

describe('F5.1 — mobilidade e Vigília ampliada', () => {
  it('save antigo ainda nos sintomas recebe os objetos ao começar a prova nova', () => {
    const s = createGame({ seed: 11 });
    dispatch(s, { id: cid(), type: 'createCharacter', payload: CREATION });
    s.contentVersion = '0.5.0';
    for (const [id, o] of Object.entries(s.objects)) if (o.mapId === 'oficina' || o.mapId === 'estrada') delete s.objects[id];
    s.objects['caixote_ferramentas'] = { id: 'caixote_ferramentas', kind: 'item', mapId: 'corredor', x: 14, y: 6, used: 0 };
    const r = load(serialize(s));
    expect(dispatch(r, { id: cid(), type: 'beginNightmare' }).ok).toBe(true);
    expect(r.objects['livro_bombas']?.mapId).toBe('oficina');
    expect(r.objects['roda_bombas']?.kind).toBe('pump');
    expect(r.objects['agua_estrada']?.stock).toBe(2);
    expect(r.objects['ataduras_estrada']?.removed).not.toBe(true);
    expect(r.objects['caixote_ferramentas']?.mapId).toBe('oficina');
    expect(r.flags['vigiliaExpanded']).toBe(true);
  });
  it.each(['light', 'heavy'] as const)('move durante %s e desliza pela parede sem perder a ação', (kind) => {
    const s = newNightmare(); const p = s.entities['player']!;
    p.pos = { x: 44, y: 220 }; // parede oeste; diagonal pressiona a parede
    p.attack = { id: 'fixture', kind, hit: [] };
    setAction(p, 'active', 6);
    const y = p.pos.y;
    for (let i = 0; i < 20; i++) playerControl(s, p, frame(s, { moveX: -1, moveY: 1 }));
    expect(p.pos.x).toBeGreaterThanOrEqual(44);
    expect(p.pos.y).toBeGreaterThan(y + 8);
    expect(p.action).toBe('active');
    expect(p.attack?.hit).toEqual([]);
  });

  it('esquiva cancela leve/recuperação, cobra uma vez e não cancela pesado preparado', () => {
    for (const [kind, action, expected] of [['light', 'windup', 'dodge'], ['heavy', 'recovery', 'dodge'], ['heavy', 'windup', 'windup'], ['light', 'active', 'active']] as const) {
      const s = newNightmare(); const p = s.entities['player']!;
      p.attack = { id: 'fixture', kind, hit: [] }; setAction(p, action, 10);
      playerControl(s, p, frame(s, { moveX: 1, press: ['dodge'] }));
      expect(p.action).toBe(expected);
      expect(p.stamina).toBe(expected === 'dodge' ? 80 : 100);
    }
  });

  it('oficina: ferramentas acessíveis, reparar faz ruído e não duplica suprimentos', () => {
    const s = newNightmare(11);
    expect(s.entities['creature']!.hpMax).toBe(100);
    expect(Object.values(s.entities).filter((e) => e.species === 'cre_saltling')).toHaveLength(2);
    expect(interactWith(s, 'caixote_ferramentas')).toBe(true);
    expect(s.entities['player']!.mapId).toBe('oficina');
    expect(interactWith(s, 'livro_bombas')).toBe(true);
    dispatch(s, { id: cid(), type: 'closeModal' });
    expect(s.knowledge).toContain('clue_bombas');
    // Fixture após limpar a oficina: a travessia acima usou a IA real; aqui isolamos o contrato da roda.
    for (const id of ['cria_a', 'cria_b']) { s.entities[id]!.hp = 0; s.entities[id]!.action = 'dead'; }
    const p = s.entities['player']!; p.pos = { x: 11 * 32 + 16, y: 10 * 32 + 16 };
    expect(interactWith(s, 'roda_bombas')).toBe(true);
    expect(dispatch(s, { id: cid(), type: 'dialogChoice', payload: { optionId: 'pump_close' } }).ok).toBe(true);
    step(s, frame(s));
    expect(p.noise).toBe(180);
    expect(s.flags['pumpFixed']).toBeUndefined();
    for (let i = 1; i < 180; i++) step(s, frame(s));
    expect(s.knowledge).toContain('k_dreno_fechado');
    const stock = s.objects['barril_alo']!.stock;
    expect(interactWith(s, 'roda_bombas')).toBe(true);
    expect(s.modal?.options.some((o) => o.id === 'pump_close')).toBe(false);
    expect(s.objects['barril_alo']!.stock).toBe(stock);
  });

  it('resolver não encerra de repente; estrada, diálogo e saída persistem uma vez', () => {
    const s = newNightmare(13);
    s.entities['tovin']!.action = 'dead'; s.entities['tovin']!.hp = 0;
    resolve(s, 'negotiate_exit');
    expect(s.phase).toBe('nightmare');
    expect(s.entities['player']!.mapId).toBe('estrada');
    expect(s.entities['tovin']!.action).toBe('dead');
    expect(s.evaluation).toBeUndefined();
    const r = load(serialize(s));
    dispatch(r, { id: cid(), type: 'closeModal' });
    expect(interactWith(r, 'iara')).toBe(true);
    expect(r.modal?.lines.join(' ')).toContain('contando copos');
    dispatch(r, { id: cid(), type: 'closeModal' });
    leaveVigilia(r);
    expect(r.phase).toBe('evaluation');
    expect(r.evaluation!.dead).toContain('tovin');
    expect(r.chronicle.filter((e) => e.type === 'aspectGranted')).toHaveLength(1);
  });

  it('morte simultânea nunca é transformada em saída/vitória', () => {
    const s = newNightmare(); const p = s.entities['player']!;
    p.hp = 0; p.action = 'dead';
    resolve(s, 'repel_creature');
    step(s, frame(s));
    expect(s.phase).toBe('ended');
    expect(s.flags['nightmareAftermath']).toBeUndefined();
  });

  it('save anterior conserva encerramento, PV e ausência das crias', () => {
    const s = newNightmare(); delete s.flags['vigiliaExpanded'];
    s.contentVersion = '0.5.0';
    delete s.entities['cria_a']; delete s.entities['cria_b'];
    s.entities['creature']!.hp = s.entities['creature']!.hpMax = 70;
    Object.assign(s.objects['caixote_ferramentas']!, { mapId: 'corredor', x: 14, y: 6 });
    s.entities['player']!.mapId = 'corredor'; s.entities['player']!.pos = { x: 464, y: 144 };
    const r = load(serialize(s));
    expect(getPlayerView(r).exits.find((e) => e.id === 'cor_ofi')?.blocked).toBe(true);
    expect(r.objects['caixote_ferramentas']).toMatchObject({ mapId: 'corredor', x: 14, y: 6 });
    expect(r.entities['creature']!.hpMax).toBe(70);
    resolve(r, 'negotiate_exit');
    expect(r.phase).toBe('evaluation');
    expect(r.entities['cria_a']).toBeUndefined();
  });
});
