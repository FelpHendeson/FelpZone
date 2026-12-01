import { describe, expect, it } from 'vitest';
import { createGame, dispatch, load, serialize } from '../src/index';
import { bondOf, memorialLines } from '../src/story';
import { CREATION, cid, interactWith, walkTo } from './bot';
import { adormecido, at, choose, close, prepareAndSleep, press } from './f5-helpers';

/** F5.2 — fio pessoal da trajetória e a Vigília real na Bacia (texto e registro; nenhuma regra de combate muda). */
describe('F5.2 — história', () => {
  it('o vínculo vem das experiências da criação e aparece na abertura', () => {
    const s = createGame({ seed: 3 });
    dispatch(s, { id: cid(), type: 'createCharacter', payload: CREATION });
    expect(bondOf(s).name).toBe('Nico'); // exp_irmaos tem prioridade
    expect(s.modal?.lines.join(' ')).toContain('Nico do lado de fora do vidro');
    const t = createGame({ seed: 4 });
    dispatch(t, { id: cid(), type: 'createCharacter', payload: { ...CREATION, experiences: ['exp_arquivo', 'exp_telhados', 'exp_silencio'] } });
    expect(bondOf(t).name).toBe('Pipo');
  });

  it('o bilhete do vínculo pode ser lido na clínica (inclusive em save antigo)', () => {
    const s = adormecido('asp_guardiao');
    delete s.objects['bilhete'];
    const r = load(serialize(s));
    expect(interactWith(r, 'bilhete')).toBe(true);
    expect(r.modal?.title).toBe('Bilhete de Nico');
    expect(r.flags['letterRead']).toBe(true);
  });

  it('a pedra dos nomes contrasta a história real com a prova; vestígio anunciado uma vez; Brann reconhece', () => {
    const s = adormecido('asp_guardiao', 23);
    s.evaluation!.survivors = ['iara', 'sela'];
    prepareAndSleep(s, ['dos_protocolo', 'dos_rotas']);
    expect(walkTo(s, at('torres', 14, 17), 3000, 20)).toBe(true);
    expect(interactWith(s, 'pedra_vigilia')).toBe(true);
    expect(s.modal?.lines.join(' ')).toMatch(/Ninguém atravessou o portão/);
    expect(s.modal?.lines.join(' ')).toMatch(/Iara, Sela saíram vivos/);
    close(s);
    expect(interactWith(s, 'pedra_vigilia')).toBe(true); close(s);
    expect(s.chronicle.filter((e) => e.type === 'vestige')).toHaveLength(1);
    expect(s.knowledge).toContain('k_vigilia_real');
    expect(memorialLines({ ...s, evaluation: undefined } as typeof s).join(' ')).toMatch(/nunca esteve lá/);
  });

  it('o primeiro descanso no abrigo traz a lembrança do vínculo (uma vez)', () => {
    const s = adormecido('asp_vazio', 29);
    prepareAndSleep(s, ['dos_protocolo', 'dos_rotas']);
    expect(walkTo(s, at('torres', 14, 17), 3000, 20)).toBe(true);
    for (let k = 0; k < 2; k++) {
      expect(interactWith(s, 'abrigo_torres')).toBe(true);
      if (s.modal?.options.some((o) => o.id === 'rest')) choose(s, 'rest');
      close(s);
    }
    const flashes = s.chronicle.filter((e) => e.type === 'memoryFlash');
    expect(flashes).toHaveLength(1);
    expect(String(flashes[0]!.data?.['text'])).toContain('Nico');
  });

  it('o Defeito do Ladrão de Ruído apaga primeiro a voz do vínculo, e a conclusão registra a perda', () => {
    const s = adormecido('asp_vazio', 31);
    s.phase = 'desperto'; s.flags['soulRank'] = 2; s.essence = { value: 60, max: 60 };
    s.abilities = { cooldownUntil: 0, voiceUses: 2 }; // fixture: dois usos anteriores
    let ok = false;
    for (let i = 0; i < 4 && !ok; i++) {
      const o = s.entities['oren']!;
      walkTo(s, { mapId: o.mapId, x: o.pos.x, y: o.pos.y + 36 }, 900, 14);
      const p = s.entities['player']!;
      ok = press(s, 'skill2', { x: s.entities['oren']!.pos.x - p.pos.x, y: s.entities['oren']!.pos.y - p.pos.y });
    }
    expect(ok).toBe(true);
    expect(s.abilities!.forgottenVoices?.[0]).toBe('a voz de Nico');
    expect(interactWith(s, 'oren')).toBe(true);
    choose(s, 'oren_done');
    expect(s.flags['chapterComplete']).toBe(true);
    expect(s.modal?.lines.join(' ') ?? '').toMatch(/Nico espera. Você sabe disso — só não lembra mais/);
  });
});
