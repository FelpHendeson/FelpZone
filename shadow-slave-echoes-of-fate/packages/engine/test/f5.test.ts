import { describe, expect, it } from 'vitest';
import {
  createTestField, dispatch, getPlayerView, isContinuable, load, makeEnvelope, serialize, stateHash, step, validateEnvelope,
} from '../src/index';
import { emit } from '../src/events';
import { cid, frame, interactWith, newNightmare, walkTo } from './bot';
import { adormecido, at, choose, close, converse, prepareAndSleep, press, wait } from './f5-helpers';
import type { GameState } from '../src/types';

const rankEvents = (s: GameState) => s.chronicle.filter((e) => e.type === 'rankChanged' && e.data?.['to'] === 2).length;
const rejected = (s: GameState, reason: string) => s.eventLog.some((e) => e.type === 'actionRejected' && e.data?.['reason'] === reason && e.data?.['button'] === 'skill2');

/**
 * Rota principal pela ponte: haste, bolsa, prancha; na ponte, toca o marco para atrair a matilha, sai da área
 * (volta às torres) enquanto ela vai ao som, retorna pela margem norte e cobre o vão.
 */
function lurePackAndCross(s: GameState, waitFor?: string): void {
  expect(walkTo(s, at('ponte', 2, 12), 4000, 20)).toBe(true);
  if (waitFor) waitNear(s, waitFor);
  expect(interactWith(s, 'marco_3')).toBe(true); close(s);
  // recua pelo oeste enquanto a matilha desce até o som; depois sobe pela margem e segue pelo tabuleiro
  expect(walkTo(s, at('ponte', 1, 12), 600, 14)).toBe(true);
  wait(s, 300);
  if (waitFor) waitNear(s, waitFor);
  expect(walkTo(s, at('ponte', 2, 7), 600, 14)).toBe(true);
  expect(walkTo(s, at('ponte', 12, 7), 900, 10)).toBe(true);
  expect(interactWith(s, 'vao_ponte')).toBe(true); close(s);
  expect(s.flags['bridge_fixed']).toBe(true);
}

function bridgeRoute(s: GameState): void {
  expect(interactWith(s, 'haste_baixio')).toBe(true);
  expect(interactWith(s, 'bolsa_batedor')).toBe(true);
  expect(walkTo(s, at('torres', 14, 17), 3000, 20)).toBe(true);
  expect(interactWith(s, 'prancha_torres')).toBe(true);
  lurePackAndCross(s);
  expect(walkTo(s, at('farol', 13, 12), 4000, 20)).toBe(true);
}

/** Espera um acompanhante chegar perto (no máximo ~10 s). */
function waitNear(s: GameState, id: string): void {
  for (let k = 0; k < 20; k++) {
    const n = s.entities[id]; const p = s.entities['player']!;
    if (!n || n.action === 'dead' || (n.mapId === p.mapId && Math.hypot(n.pos.x - p.pos.x, n.pos.y - p.pos.y) < 80)) return;
    wait(s, 30);
  }
}

function crossAtGateway(s: GameState): void {
  expect(interactWith(s, 'gateway_farol')).toBe(true);
  expect(s.modal?.options.map((o) => o.id)).toContain('cross_gateway');
  choose(s, 'cross_gateway');
}

describe('F5 — continuidade dos saves', () => {
  it('save da v0.4.5 encerrado pelo antigo "fim do MVP" volta como Adormecido, com tudo o que tinha', () => {
    const s = adormecido('asp_cartografo');
    s.inventory.push({ id: 'inv_estilhaco', itemId: 'estilhaco', qty: 2 });
    s.memories.push({ id: 'memi_x', memoryId: 'mem_faca', ownerId: 'player', state: 'selada' });
    // reprodução fiel do que o comando antigo fazia
    delete s.entities['oren']; delete s.objects['arquivo_triagem'];
    s.phase = 'ended';
    emit(s, 'mvpComplete', 'player', undefined, true);
    expect(isContinuable(s)).toBe(true);
    const before = { aspect: s.evaluation!.aspectId, flaw: s.evaluation!.flawId, traj: s.trajectoryId, name: s.character!.name, chron: s.chronicle.length };
    const r = load(serialize(s));
    expect(r.phase).toBe('awakened');
    expect(r.flags['mvpReopened']).toBe(true);
    expect(r.evaluation!.aspectId).toBe(before.aspect);
    expect(r.evaluation!.flawId).toBe(before.flaw);
    expect(r.trajectoryId).toBe(before.traj);
    expect(r.character!.name).toBe(before.name);
    expect(r.inventory.find((i) => i.itemId === 'estilhaco')?.qty).toBe(2);
    expect(r.memories).toHaveLength(1);
    expect(r.chronicle.length).toBe(before.chron);
    expect(r.entities['oren']?.mapId).toBe('clinica');
    expect(r.objects['arquivo_triagem']).toBeTruthy();
    expect(getPlayerView(r).objectives.join(' ')).toMatch(/solstício/);
  });

  it('morte nunca é reaberta (Padrão), nem por load', () => {
    const s = newNightmare(31);
    const p = s.entities['player']!;
    p.hp = 0; p.action = 'dead';
    step(s, frame(s));
    expect(s.phase).toBe('ended');
    expect(s.flags['playerDead']).toBe(true);
    expect(isContinuable(s)).toBe(false);
    const r = load(serialize(s));
    expect(r.phase).toBe('ended');
    expect(isContinuable(r)).toBe(false);
  });

  it('Adormecido salvo na v0.4.5 (sem Oren nem arquivo) ganha a preparação ao carregar', () => {
    const s = adormecido('asp_guardiao');
    delete s.entities['oren']; delete s.objects['arquivo_triagem'];
    const r = load(serialize(s));
    expect(r.phase).toBe('awakened');
    expect(r.entities['oren']).toBeTruthy();
    expect(r.objects['arquivo_triagem']?.mapId).toBe('clinica');
  });

  it('o comando antigo de fim do MVP é recusado (substituído pela continuação)', () => {
    const s = adormecido('asp_vazio');
    expect(dispatch(s, { id: cid(), type: 'finishMvp' }).ok).toBe(false);
    expect(s.phase).toBe('awakened');
  });
});

describe('F5 — preparação e travessia', () => {
  it('duas pastas no máximo; o solstício guarda a mochila e leva Memórias e conhecimento', () => {
    const s = adormecido('asp_guardiao');
    s.memories.push({ id: 'memi_y', memoryId: 'mem_faca', ownerId: 'player', state: 'selada' });
    const bag = s.inventory.map((i) => `${i.itemId}:${i.qty}`).sort();
    converse(s, 'oren', 'oren_solstice', 'oren_carry');
    expect(s.flags['oren_briefed']).toBe(true);
    for (const d of ['dos_marcos', 'dos_bestiario']) { expect(interactWith(s, 'arquivo_triagem')).toBe(true); choose(s, `study:${d}`); close(s); }
    expect(interactWith(s, 'arquivo_triagem')).toBe(true);
    expect(s.modal?.kind).toBe('notice'); // sem tempo para a terceira
    expect(dispatch(s, { id: cid(), type: 'dialogChoice', payload: { optionId: 'study:dos_rotas' } }).ok).toBe(false);
    close(s);
    expect(s.knowledge).toEqual(expect.arrayContaining(['dos_marcos', 'dos_bestiario']));
    expect(s.knowledge).not.toContain('dos_rotas');
    expect(interactWith(s, 'symptom_bed')).toBe(true);
    expect(s.modal?.title).toBe('Dormir até o solstício');
    choose(s, 'solstice');
    expect(s.phase).toBe('dream');
    expect(s.modal?.sequence).toBe('travessia');
    // modal pausa o mundo (sem relógio nem dano durante a travessia)
    const t = s.tick; step(s, frame(s)); expect(s.tick).toBe(t);
    close(s);
    expect(s.inventory).toEqual([]);
    expect((s.stored ?? []).map((i) => `${i.itemId}:${i.qty}`).sort()).toEqual(bag);
    expect(s.memories).toHaveLength(1);
    expect(s.knowledge).toEqual(expect.arrayContaining(['dos_marcos', 'dos_bestiario']));
    expect(s.entities['player']!.mapId).toBe('baixio');
    const v = getPlayerView(s);
    expect(v.realm).toBe('sonhos');
    expect(v.sight).toBeLessThan(600);
    // travessia é única
    expect(dispatch(s, { id: cid(), type: 'beginNightmare' }).ok).toBe(false);
  });
});

describe('F5 — Bacia dos Sinos, Gateway e Despertar', () => {
  it('rota da ponte + protocolo: o Gateway promove a Desperto uma única vez (reload, import e repetição)', () => {
    const s = adormecido('asp_guardiao', 41);
    prepareAndSleep(s, ['dos_protocolo', 'dos_rotas']);
    bridgeRoute(s);
    converse(s, 'portao_farol', 'brann_ask', 'brann_protocol');
    expect(s.flags['farol_open']).toBe(true);
    expect(s.flags['farol_how']).toBe('protocolo');
    // export/import imediatamente antes do Gateway
    const env = makeEnvelope(load(serialize(s)), 'p', 'antes do gateway');
    const v1 = validateEnvelope(JSON.stringify(env));
    expect(v1.ok).toBe(true);
    crossAtGateway(s);
    expect(s.phase).toBe('desperto');
    expect(s.flags['soulRank']).toBe(2);
    expect(s.modal?.sequence).toBe('despertar');
    expect(rankEvents(s)).toBe(1);
    // mochila do Reino Desperto de volta; achados do Reino dos Sonhos ficaram lá
    expect(s.inventory.some((i) => i.itemId === 'cano')).toBe(true);
    expect(s.inventory.some((i) => i.itemId === 'haste' || i.itemId === 'prancha')).toBe(false);
    expect(s.stored).toBeUndefined();
    // repetição e reload não promovem de novo
    expect(dispatch(s, { id: cid(), type: 'dialogChoice', payload: { optionId: 'cross_gateway' } }).ok).toBe(false);
    const r = load(serialize(s));
    expect(r.phase).toBe('desperto');
    expect(rankEvents(r)).toBe(1);
    expect(r.flags['soulRank']).toBe(2);
    // importar o save de antes do Gateway e atravessar de novo é a MESMA transação uma vez nesse estado
    const again = load(JSON.stringify(v1.ok ? v1.envelope.state : null));
    expect(again.phase).toBe('dream');
    crossAtGateway(again);
    expect(rankEvents(again)).toBe(1);
    const view = getPlayerView(r);
    expect(view.soulRank).toBe(2);
    expect(view.player.essence).toBe(60);
    expect(view.ability2?.name).toBe('Ouvir a Linha');
  });

  it('sem prancha: o aqueduto leva ao Farol e a placa de Veyr dá a contrassenha (Ladrão de Ruído em silêncio)', () => {
    const s = adormecido('asp_vazio', 43);
    prepareAndSleep(s, ['dos_marcos', 'dos_bestiario']);
    expect(walkTo(s, at('torres', 14, 17), 3000, 20)).toBe(true);
    expect(interactWith(s, 'placa_veyr')).toBe(true); close(s);
    expect(s.knowledge).toContain('clue_contrassenha');
    expect(walkTo(s, at('aqueduto', 4, 4), 4000, 20)).toBe(true);
    expect(walkTo(s, at('farol', 13, 12), 3000, 20)).toBe(true);
    expect(s.entities['player']!.action).not.toBe('dead');
    expect(s.flags['bridge_fixed']).not.toBe(true);
    converse(s, 'portao_farol', 'brann_counter');
    expect(s.flags['farol_how']).toBe('contrassenha');
    crossAtGateway(s);
    expect(s.phase).toBe('desperto');
    expect(s.flags['route']).toBe('aqueduto');
    expect(getPlayerView(s).ability2?.name).toBe('Roubar a Voz');
  });

  it('Engolir o Som atravessa a câmara do Rastejante sem ser caçado; o mesmo trajeto com barulho é caçado', () => {
    const s0 = adormecido('asp_vazio', 44);
    prepareAndSleep(s0, ['dos_marcos', 'dos_bestiario']);
    walkTo(s0, at('torres', 14, 17), 3000, 20);
    expect(walkTo(s0, at('aqueduto', 7, 5), 4000, 12)).toBe(true);
    // fixture: o Rastejante parado na câmara, de costas para o corredor (a visão não conta — só a vibração)
    const c0 = s0.entities['rastejante']!;
    c0.pos = { x: 16 * 32 + 16, y: 9 * 32 + 16 }; c0.facing = { x: 0, y: 1 };
    c0.ai = { ...c0.ai!, mode: 'wander', timer: 99999, goal: { mapId: 'aqueduto', x: c0.pos.x, y: c0.pos.y } };
    const snap = serialize(s0);
    const run = (silent: boolean) => {
      const s = load(snap);
      if (silent) expect(press(s, 'skill1')).toBe(true);
      let hunted = false;
      // passa a ~1,5 tile atrás dele (dentro do alcance do passo: 70 px)
      for (const g of [at('aqueduto', 13, 8), at('aqueduto', 16, 7), at('aqueduto', 19, 8)]) {
        for (let i = 0; i < 8 && !hunted; i++) { walkTo(s, g, 40, 14); if (s.entities['rastejante']!.ai?.mode === 'hunt') hunted = true; }
      }
      return hunted;
    };
    expect(run(false)).toBe(true);
    expect(run(true)).toBe(false);
  });

  it('testemunho: Ilse tratada e acompanhando abre o portão sem contrassenha nem protocolo (Batedor de Rastros)', () => {
    const s = adormecido('asp_cartografo', 47);
    prepareAndSleep(s, ['dos_marcos', 'dos_bestiario']);
    expect(interactWith(s, 'bolsa_batedor')).toBe(true);
    expect(walkTo(s, at('torres', 14, 17), 3000, 20)).toBe(true);
    // Pegadas Frescas: a ronda do Sineiro das torres aparece no chão (nunca a posição atual)
    expect(walkTo(s, at('torres', 21, 11), 2000, 16)).toBe(true);
    wait(s, 300);
    if (press(s, 'skill1')) {
      const tr = s.abilities!.tracks!;
      expect(tr.points.some((p) => p.kind === 'criatura')).toBe(true);
    }
    expect(interactWith(s, 'prancha_torres')).toBe(true);
    converse(s, 'ilse', 'ilse_ask', 'ilse_treat', 'ilse_follow');
    expect(s.flags['ilse_treated']).toBe(true);
    expect(s.entities['ilse']!.ai!.follow).toBe(true);
    lurePackAndCross(s, 'ilse');
    waitNear(s, 'ilse');
    expect(walkTo(s, at('farol', 13, 12), 4000, 20)).toBe(true);
    for (let i = 0; i < 40 && getPlayerView(s).entities.every((e) => e.id !== 'ilse'); i++) wait(s, 60);
    wait(s, 240);
    const ilse = s.entities['ilse']!;
    expect(ilse.action).not.toBe('dead');
    expect(ilse.mapId).toBe('farol');
    converse(s, 'portao_farol', 'brann_ilse');
    expect(s.flags['farol_how']).toBe('testemunho');
    crossAtGateway(s);
    expect(s.flags['ilseOutcome']).toBe('farol');
    expect(getPlayerView(s).ability2?.name).toBe('Rastro Antigo');
  });

  it('Linha de Sal na cabeceira segura a matilha fora da ponte (Sentinela de Sal)', () => {
    const s = adormecido('asp_guardiao', 53);
    prepareAndSleep(s, ['dos_rotas', 'dos_bestiario']);
    expect(walkTo(s, at('ponte', 2, 7), 6000, 20)).toBe(true);
    // provoca a matilha correndo perto dela, depois recua para o tabuleiro e risca o sal na cabeceira
    walkTo(s, at('ponte', 6, 8), 400, 24, true);
    expect(walkTo(s, at('ponte', 12, 7), 900, 8, true)).toBe(true);
    expect(press(s, 'skill1')).toBe(true);
    expect(s.abilities!.mark!.passageId).toBe('pon_cabeceira');
    walkTo(s, at('ponte', 15, 7), 300, 8);
    const hpBefore = s.entities['player']!.hp;
    let crossed = 0;
    for (let i = 0; i < 600; i++) {
      step(s, frame(s));
      for (const id of ['sineiro_c', 'sineiro_d']) if (s.entities[id]!.pos.x > 11 * 32 + 4) crossed++;
    }
    expect(crossed).toBe(0);
    expect(s.entities['player']!.hp).toBeGreaterThanOrEqual(hpBefore - 0.2 * 10);
  });
});

describe('F5 — essência e segunda habilidade', () => {
  it('bloqueadas antes do Despertar (recusa sem custo), disponíveis depois', () => {
    const s = adormecido('asp_guardiao');
    expect(getPlayerView(s).ability2).toBeNull();
    expect(getPlayerView(s).player.essence).toBe(0);
    expect(press(s, 'skill2')).toBe(false);
    expect(rejected(s, 'rank')).toBe(true);
    expect(s.essence).toBeUndefined();
  });

  it('Ouvir a Linha: exige linha; sente Oren atravessando a porta; essência insuficiente recusa sem gastar', () => {
    const s = adormecido('asp_guardiao', 61);
    prepareAndSleep(s, ['dos_protocolo', 'dos_rotas']);
    bridgeRoute(s);
    converse(s, 'portao_farol', 'brann_protocol');
    crossAtGateway(s); close(s);
    expect(press(s, 'skill2')).toBe(false);
    expect(rejected(s, 'sem_linha')).toBe(true);
    expect(s.essence!.value).toBe(60);
    expect(walkTo(s, at('clinica', 13, 6), 2000, 8)).toBe(true);
    expect(press(s, 'skill1')).toBe(true);
    expect(s.abilities!.mark!.passageId).toBe('porta_sala_norte');
    expect(press(s, 'skill2')).toBe(true);
    expect(s.essence!.value).toBeGreaterThanOrEqual(52);
    expect(s.essence!.value).toBeLessThan(54); // custo 8 (a regeneração devolve 1 a cada 1,5 s)
    walkTo(s, at('clinica', 4, 10), 600, 16);
    wait(s, 900);
    expect(s.chronicle.some((e) => e.type === 'lineSensed' && e.data?.['who'] === 'pessoa')).toBe(true);
    // gasta até não bastar: a recusa não cobra
    s.essence!.value = 5;
    expect(press(s, 'skill2')).toBe(false);
    expect(rejected(s, 'essencia')).toBe(true);
    expect(s.essence!.value).toBeGreaterThanOrEqual(5); // nada cobrado (só a regeneração natural)
    expect(s.essence!.value).toBeLessThan(8);
    converse(s, 'oren', 'oren_done');
    expect(s.flags['chapterComplete']).toBe(true);
    expect(s.chronicle.filter((e) => e.type === 'chapterComplete')).toHaveLength(1);
    const r = load(serialize(s));
    expect(getPlayerView(r).chapterComplete).toBe(true);
    expect(r.phase).toBe('desperto');
  });

  it('Roubar a Voz cala o alvo e aciona o Defeito com aviso antes do limiar', () => {
    const s = adormecido('asp_vazio', 67);
    prepareAndSleep(s, ['dos_protocolo', 'dos_rotas']);
    bridgeRoute(s);
    converse(s, 'portao_farol', 'brann_protocol');
    crossAtGateway(s); close(s);
    expect(press(s, 'skill2')).toBe(false);
    expect(rejected(s, 'sem_alvo')).toBe(true);
    const uses: string[] = [];
    for (let k = 0; k < 3; k++) {
      const o = s.entities['oren']!;
      walkTo(s, { mapId: o.mapId, x: o.pos.x, y: o.pos.y }, 1200, 50);
      const p = s.entities['player']!;
      wait(s, Math.max(0, (s.abilities?.cooldown2Until ?? 0) - s.tick + 1));
      const ok = press(s, 'skill2', { x: o.pos.x - p.pos.x, y: o.pos.y - p.pos.y });
      uses.push(String(ok));
      if (k === 0) expect(o.mutedUntil).toBeGreaterThan(s.tick);
    }
    expect(uses).toEqual(['true', 'true', 'true']);
    expect(s.chronicle.some((e) => e.type === 'flawWarning')).toBe(true);
    const forgot = s.chronicle.filter((e) => e.type === 'flawTriggered');
    expect(forgot).toHaveLength(1);
    expect(s.abilities!.forgottenVoices).toHaveLength(1);
    expect(s.essence!.value).toBeLessThan(60);
  });
});

describe('F5 — determinismo e isolamento', () => {
  it('mesma seed e mesmas entradas reproduzem a jornada (hash igual), inclusive após save/load no meio', () => {
    const run = (reload: boolean) => {
      let s = adormecido('asp_guardiao', 71);
      prepareAndSleep(s, ['dos_protocolo', 'dos_rotas']);
      expect(interactWith(s, 'marco_1')).toBe(true); close(s);
      if (reload) s = load(serialize(s));
      expect(walkTo(s, at('torres', 14, 17), 3000, 20)).toBe(true);
      // ids de comando do bot mudam entre execuções: compara só o estado de jogo
      const n = load(serialize(s));
      return stateHash({ tick: n.tick, rng: n.rngState, entities: n.entities, flags: n.flags, objects: n.objects, needs: n.needs, inv: n.inventory } as unknown as GameState);
    };
    expect(run(false)).toBe(run(true));
  });

  it('Campo de testes continua isolado: sem segunda habilidade nem fases da campanha', () => {
    const s = createTestField('asp_guardiao');
    expect(getPlayerView(s).ability2).toBeNull();
    expect(press(s, 'skill2')).toBe(false);
    expect(s.phase).toBe('awakened');
    expect(isContinuable(s)).toBe(false);
  });

  it('morte no Reino dos Sonhos (Padrão) encerra a trajetória; Crônica registra checkpoints na Bacia', () => {
    const s = adormecido('asp_vazio', 73, 'cronica');
    prepareAndSleep(s, ['dos_protocolo', 'dos_rotas']);
    expect(s.eventLog.some((e) => e.type === 'checkpoint' && e.data?.['map'] === 'baixio')).toBe(true);
    const p = s.entities['player']!;
    p.hp = 1;
    // deixa o Sineiro do baixio alcançar (sem esquivar): morte real
    const c = s.entities['sineiro_a']!;
    for (let i = 0; i < 60 && s.phase === 'dream'; i++) {
      if (Math.hypot(c.pos.x - p.pos.x, c.pos.y - p.pos.y) > 40) walkTo(s, { mapId: 'baixio', x: c.pos.x, y: c.pos.y }, 60, 30, true);
      else wait(s, 60);
    }
    expect(s.phase).toBe('ended');
    expect(s.flags['deathPhase']).toBe('dream');
    expect(isContinuable(s)).toBe(false);
  });
});
