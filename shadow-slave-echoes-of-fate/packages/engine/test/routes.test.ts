import { describe, expect, it } from 'vitest';
import { dispatch, getPlayerView, stateHash } from '../src/index';
import { cid, leaveVigilia, fightCreature, idle, interactWith, newNightmare, talk, tile, walkTo } from './bot';

/** QA-03 / GDD-02: três abordagens materialmente distintas resolvem o cerco. */
describe('A Vigília Partida — três rotas', () => {
  it('rota 1: investigação + evacuação pela cisterna', () => {
    const s = newNightmare(11);
    expect(interactWith(s, 'livro')).toBe(true);
    expect(s.knowledge).toContain('clue_livro');
    dispatch(s, { id: cid(), type: 'closeModal' });
    expect(interactWith(s, 'caixote_ferramentas')).toBe(true);
    expect(s.inventory.some((i) => i.itemId === 'pe_de_cabra')).toBe(true);
    expect(interactWith(s, 'sino')).toBe(true); // distração
    expect(s.entities['creature']!.ai!.mode).toBe('distracted');
    expect(interactWith(s, 'pegadas')).toBe(true);
    dispatch(s, { id: cid(), type: 'closeModal' });
    talk(s, 'sela', 'sela_canal');
    expect(interactWith(s, 'grade')).toBe(true);
    expect(s.objects['grade']!.open).toBe(true);
    talk(s, 'iara', 'iara_evacuate');
    expect(s.flags['evacuating']).toBe(true);
    // a criatura ainda está na torre (distraída): voltar direto ao canal
    expect(interactWith(s, 'grade')).toBe(true);
    expect(s.flags['resolution']).toBe('evacuate_cistern');
    leaveVigilia(s);
    expect(s.phase).toBe('evaluation');
    expect(s.evaluation!.dimensions.descoberta).toBeGreaterThanOrEqual(0.5);
  });

  it('rota 2: confronto — levar suprimentos e derrotar a criatura', () => {
    const s = newNightmare(12);
    expect(interactWith(s, 'item_bandagem_alo')).toBe(true);
    expect(interactWith(s, 'item_cantil_cor')).toBe(true);
    expect(interactWith(s, 'item_bandagem_cis')).toBe(true);
    expect(walkTo(s, tile('cisterna', 13, 3), 4000, 16)).toBe(true);
    const ok = fightCreature(s, 12000);
    expect(ok).toBe(true);
    expect(s.flags['resolution']).toBe('repel_creature');
    expect(s.inventory.find((i) => i.itemId === 'estilhaco')!.qty).toBeGreaterThanOrEqual(1);
  });

  it('rota 3: negociação — prova do selo, chave, rendição e distração', () => {
    const s = newNightmare(13);
    expect(interactWith(s, 'trava')).toBe(true);
    dispatch(s, { id: cid(), type: 'closeModal' });
    expect(interactWith(s, 'registro')).toBe(true);
    dispatch(s, { id: cid(), type: 'closeModal' });
    talk(s, 'tovin', 'tovin_accuse');
    expect(s.inventory.some((i) => i.itemId === 'chave_portao')).toBe(true);
    talk(s, 'neral', 'neral_confront');
    expect(s.flags['neral_yielded']).toBe(true);
    expect(interactWith(s, 'sino')).toBe(true);
    expect(interactWith(s, 'portao_selado')).toBe(true);
    expect(s.objects['portao_selado']!.open).toBe(true);
    expect(interactWith(s, 'portao_selado')).toBe(true);
    expect(s.flags['resolution']).toBe('negotiate_exit');
  });

  it('avaliação retorna Adormecido uma única vez e sem segunda promoção', () => {
    const s = newNightmare(13);
    interactWith(s, 'trava'); dispatch(s, { id: cid(), type: 'closeModal' });
    interactWith(s, 'registro'); dispatch(s, { id: cid(), type: 'closeModal' });
    talk(s, 'tovin', 'tovin_accuse');
    talk(s, 'neral', 'neral_confront');
    interactWith(s, 'sino');
    interactWith(s, 'portao_selado');
    interactWith(s, 'portao_selado');
    leaveVigilia(s);
    expect(s.phase).toBe('evaluation');
    const v = getPlayerView(s);
    expect(v.evaluation?.aspectName).toBeTruthy();
    expect(dispatch(s, { id: 'continuar', type: 'closeModal' }).ok).toBe(true);
    expect(s.phase).toBe('awakened');
    expect(dispatch(s, { id: 'continuar', type: 'closeModal' }).duplicate).toBe(true);
    expect(s.chronicle.filter((e) => e.type === 'rankChanged')).toHaveLength(1);
    expect(getPlayerView(s).soulRank).toBe(1);
    // QA-07: Adormecido não opera controle consciente de essência
    expect(getPlayerView(s).player.essence).toBe(0);
    idle(s, 30);
    // F5: o antigo fim do MVP foi substituído pela preparação para o solstício
    expect(dispatch(s, { id: cid(), type: 'finishMvp' }).ok).toBe(false);
    expect(s.phase).toBe('awakened');
    expect(s.entities['oren']?.mapId).toBe('clinica');
    expect(stateHash(s)).toMatch(/^[0-9a-f]{8}$/);
  });
});
