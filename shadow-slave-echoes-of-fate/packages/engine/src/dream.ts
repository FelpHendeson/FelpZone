import { bacia, catalog, clueById, mapById } from '@eof/content';
import { TILE, msToTicks } from './constants';
import { dist } from './math';
import { rngDerived, rngFloat } from './rng';
import { setAction } from './combat';
import { emit } from './events';
import { spawnDreamCreature, spawnDummy, spawnNpc, spawnPlayer } from './entities';
import { lureToMarker } from './dreamAi';
import { hasItem, know, learn, removeItem } from './scenario';
import { bondOf, memorialLines } from './story';
import type { CommandResult, Entity, GameState, MapObjectState, Modal } from './types';

/**
 * F5 — do Adormecido ao Desperto (docs/31-plano-f5.md).
 * Cânone verificado (compêndio "The Nightmare Spell"): Adormecidos são levados ao Reino dos Sonhos no solstício de inverno;
 * só voltam por um Gateway e, ao voltar, Despertam (núcleo sobe de Rank, segunda habilidade, percepção de essência).
 * Bacia dos Sinos, Farol Mudo, Oren, Ilse e Brann são originais [O]; o que atravessa na primeira jornada é adaptação [A].
 */
export const F5 = {
  studyLimit: 2,
  essenceMax: 60,
  /** +1 de essência a cada 1,5 s ativos no Desperto */
  essenceRegenTicks: 90,
  plankTicksMs: 4000,
  plankNoise: 300,
  markerMs: 700,
  markerNoise: 420,
} as const;

export const DOSSIERS = ['dos_marcos', 'dos_bestiario', 'dos_rotas', 'dos_protocolo'] as const;
const DOSSIER_LABEL: Record<string, string> = {
  dos_marcos: 'Estudar: marcos acústicos da Bacia', dos_bestiario: 'Estudar: bestiário da Bacia',
  dos_rotas: 'Estudar: rotas para o Farol', dos_protocolo: 'Estudar: protocolo do Farol',
};

/** Para onde cada marco aponta (próximo marco, ou a saída que leva adiante). Coordenadas em tiles. */
const MARKER_NEXT: Record<string, { x: number; y: number; to: string }> = {
  marco_1: { x: 15, y: 0, to: 'o Campo das Torres, ao norte' },
  marco_2: { x: 31, y: 9, to: 'a ponte, a leste' },
  marco_3: { x: 31, y: 7.5, to: 'a outra margem, além da ponte' },
};

// ================================================================ continuidade de saves

/** Save anterior à F5 encerrado pelo antigo botão "fim do MVP" — conclusão bem-sucedida, não morte. */
export function isLegacyMvpEnd(s: GameState): boolean {
  return s.phase === 'ended' && s.flags['playerDead'] !== true && !s.deathCause
    && Number(s.flags['soulRank'] ?? 0) >= 1 && s.chronicle.some((e) => e.type === 'mvpComplete');
}

/** Trajetória que o menu pode continuar: viva (ou encerrada só pelo fim do MVP antigo). Morte nunca. */
export function isContinuable(s: GameState): boolean {
  if (s.flags['testField'] === true) return false;
  if (s.phase === 'creation') return false;
  return s.phase !== 'ended' || isLegacyMvpEnd(s);
}

/**
 * Migração aditiva aplicada no carregamento (schema 1 mantido; campos novos opcionais):
 *  - "fim do MVP" antigo → Adormecido de volta à clínica, com tudo o que tinha (identidade, Aspecto, Defeito, itens, Memórias, histórico);
 *  - Adormecido na clínica sem a preparação da F5 → Oren e o arquivo passam a existir.
 * Morte nunca é revertida.
 */
export function upgradeState(s: GameState): GameState {
  if (isLegacyMvpEnd(s)) {
    s.phase = 'awakened';
    s.flags['mvpReopened'] = true;
    delete s.modal;
    if (!s.entities['player']) spawnPlayer(s, 'clinica', 'awake');
  }
  if (s.phase === 'awakened' && s.flags['testField'] !== true) setupClinicPrep(s);
  // F5.2: jornadas já em curso recebem os objetos novos da Bacia (pedra dos nomes) sem alterar o resto
  if (s.phase === 'dream') ensureObjects(s, ['baixio', 'torres', 'aqueduto', 'ponte', 'farol']);
  return s;
}

/** Instancia objetos da F5 que ainda não existem no estado (saves anteriores não os têm). Idempotente. */
export function ensureObjects(state: GameState, mapIds: string[]): void {
  for (const o of bacia.objects) {
    if (!mapIds.includes(o.map) || state.objects[o.id]) continue;
    const obj: MapObjectState = { id: o.id, kind: o.kind, mapId: o.map, x: o.x, y: o.y, used: 0 };
    if (o.stock !== undefined) obj.stock = o.stock;
    state.objects[o.id] = obj;
  }
}

/** Clínica do Adormecido: Oren, a Dalva e o arquivo da triagem. Idempotente. */
export function setupClinicPrep(state: GameState): void {
  ensureObjects(state, ['clinica']);
  if (!state.entities['oren']) spawnNpc(state, 'oren');
  if (!state.entities['dalva']) spawnNpc(state, 'dalva', 'clinica', 'start');
  if (!state.entities['dummy']) spawnDummy(state);
}

// ================================================================ preparação e solstício

const studies = (s: GameState) => Number(s.flags['prepStudies'] ?? 0);

function openArchive(state: GameState): void {
  const left = DOSSIERS.filter((d) => !know(state, d));
  if (studies(state) >= F5.studyLimit) {
    state.modal = { kind: 'notice', title: 'Arquivo da triagem', lines: ['Você já usou o tempo que tinha antes do solstício. O que estudou está no seu diário.'], options: [{ id: 'close', label: 'Fechar' }] };
    return;
  }
  state.modal = {
    kind: 'confirm', objectId: 'arquivo_triagem', title: 'Arquivo da triagem',
    lines: [
      `Pastas de quem voltou do Reino dos Sonhos. Até o solstício dá para estudar com calma mais ${F5.studyLimit - studies(state)} delas; cada estudo leva horas.`,
      'Escolha o que levar na cabeça: no outro lado, a mochila não vai com você.',
    ],
    options: [...left.map((d) => ({ id: `study:${d}`, label: DOSSIER_LABEL[d]! })), { id: 'close', label: 'Fechar o arquivo' }],
  };
}

function solsticeModal(state: GameState): void {
  const lines = ['Deitar agora é deixar o tempo correr até o solstício. O Feitiço leva você ao Reino dos Sonhos, e só um Gateway traz de volta.'];
  if (!state.flags['oren_briefed']) lines.push('Você ainda não falou com Oren, da Diretoria de Triagem, na sala norte.');
  if (studies(state) < F5.studyLimit) lines.push(`Ainda dá para estudar ${F5.studyLimit - studies(state)} pasta(s) no arquivo.`);
  lines.push('Itens comuns ficam guardados aqui; vão com você o corpo, o Aspecto, as Memórias e o que você sabe. Esta escolha é irreversível.');
  state.modal = { kind: 'confirm', objectId: 'symptom_bed', title: 'Dormir até o solstício', lines, options: [{ id: 'solstice', label: 'Deitar e esperar o solstício' }, { id: 'close', label: 'Ainda não' }] };
}

const DREAM_CAST: [string, string, string, string][] = [
  ['sineiro_a', 'cre_bell', 'baixio', 'sineiro_a'],
  ['sineiro_b', 'cre_bell', 'torres', 'sineiro_b'],
  ['sineiro_c', 'cre_bell', 'ponte', 'sineiro_c'],
  ['sineiro_d', 'cre_bell', 'ponte', 'sineiro_d'],
  ['rastejante', 'cre_salt', 'aqueduto', 'rastejante'],
];

/** Travessia do solstício: transação única (fase awakened → dream). */
export function beginDream(state: GameState): boolean {
  if (state.phase !== 'awakened' || state.flags['dreamStarted']) return false;
  state.flags['dreamStarted'] = true;
  state.flags['dreamTick'] = state.tick;
  // [A] a mochila fica no Reino Desperto; Memórias, Aspecto e conhecimento atravessam
  state.stored = state.inventory.map((i) => ({ ...i }));
  state.inventory = [];
  for (const id of Object.keys(state.entities)) if (id !== 'player') delete state.entities[id];
  state.phase = 'dream';
  spawnPlayer(state, 'baixio', 'arrival');
  const p = state.entities['player']!;
  p.hp = p.hpMax; p.wounds = []; p.stamina = p.staminaMax; p.facing = { x: 0, y: -1 };
  state.needs = { thirst: 15, fatigue: 10 };
  ensureObjects(state, ['baixio', 'torres', 'aqueduto', 'ponte', 'farol']);
  for (const [id, sp, map, spawn] of DREAM_CAST) spawnDreamCreature(state, id, sp, map, spawn);
  const ilse = spawnNpc(state, 'ilse');
  ilse.hp = 22;
  spawnNpc(state, 'brann');
  // efeitos do Adormecido na clínica não atravessam
  state.abilities = { cooldownUntil: 0 };
  state.modal = {
    kind: 'notice', sequence: 'travessia', title: 'Reino dos Sonhos',
    lines: ['Bacia dos Sinos — Reino dos Sonhos.', 'Não há papel para interpretar: aqui você é você mesmo, e a morte é real.', 'Encontre um Gateway para voltar.'],
    options: [{ id: 'close', label: 'Levantar-se na neblina' }],
  };
  emit(state, 'phase', 'player', { phase: 'dream' }, true);
  emit(state, 'checkpoint', 'player', { map: 'baixio' });
  return true;
}

// ================================================================ interações da Bacia

export function f5ObjectLabel(state: GameState, o: MapObjectState): string | undefined {
  switch (o.kind) {
    case 'dossier': return studies(state) >= F5.studyLimit ? 'Arquivo da triagem (estudado)' : 'Abrir o arquivo da triagem';
    case 'marker': return 'Tocar o marco acústico';
    case 'shelter': return 'Descansar no abrigo elevado';
    case 'gap': return state.flags['bridge_fixed'] ? 'Prancha sobre o vão' : hasItem(state, 'prancha') ? 'Cobrir o vão com a prancha' : 'Examinar o vão';
    case 'citadel_gate': return state.flags['farol_open'] ? 'Portão aberto' : 'Chamar o vigia';
    case 'gateway': return 'Tocar o Gateway';
    case 'letter': return 'Ler o bilhete';
    case 'memorial': return 'Examinar a pedra dos nomes';
    default: return undefined;
  }
}

function channel(state: GameState, p: Entity, objectId: string, ms: number, noise: number): void {
  setAction(p, 'interact', msToTicks(ms * (state.character?.origin === 'manutencao' ? 0.75 : 1)));
  p.interactTarget = objectId;
  p.noise = Math.max(p.noise, noise);
}

const notice = (state: GameState, title: string, lines: string[]): void => {
  state.modal = { kind: 'notice', title, lines, options: [{ id: 'close', label: 'Continuar' }] };
};

/** Interações da F5. Retorna true se o objeto foi tratado aqui. */
export function startF5Interaction(state: GameState, p: Entity, o: MapObjectState): boolean {
  switch (o.kind) {
    case 'dossier':
      if (state.phase !== 'awakened') { notice(state, 'Arquivo da triagem', ['Pastas de outros Adormecidos. O seu relato vai entrar aqui também, um dia.']); return true; }
      openArchive(state);
      return true;
    case 'symptom_bed':
      if (state.phase === 'awakened') { solsticeModal(state); return true; }
      if (state.phase === 'desperto') {
        notice(state, 'Leito de observação', ['Agora, cada vez que dormir, você vai acordar no Reino dos Sonhos, perto do Gateway em que se ancorou.', 'Esta versão do jogo termina antes desse próximo sono.']);
        return true;
      }
      return false;
    case 'marker':
      channel(state, p, o.id, F5.markerMs, F5.markerNoise);
      return true;
    case 'letter': {
      // F5.2: quem ficou do lado de fora (vínculo da criação)
      const b = bondOf(state);
      if (!state.flags['letterRead']) { state.flags['letterRead'] = true; emit(state, 'letterRead', p.id, { bond: b.id }, true); }
      state.modal = { kind: 'inspect', objectId: o.id, title: `Bilhete de ${b.name}`, lines: [...b.letter, `(${b.name}, ${b.who}, deixou isto com a enfermeira.)`], options: [{ id: 'close', label: 'Guardar o bilhete' }] };
      return true;
    }
    case 'memorial': {
      // F5.2: a Vigília existiu — vestígio da prova no Reino dos Sonhos
      const first = !know(state, 'k_vigilia_real');
      learn(state, 'k_vigilia_real');
      if (first) emit(state, 'vestige', p.id, { nightmare: 'A Vigília Partida' }, true);
      state.modal = { kind: 'inspect', objectId: o.id, title: 'Pedra dos nomes', lines: memorialLines(state), options: [{ id: 'close', label: 'Guardar na memória' }] };
      return true;
    }
    case 'shelter':
      state.modal = {
        kind: 'confirm', objectId: o.id, title: 'Abrigo elevado',
        lines: ['Uma plataforma de pedra acima do lodo. O que caça na névoa não sobe aqui.', 'Descansar leva meio minuto, reduz o cansaço e fecha um pouco as feridas. Recusado se houver ameaça por perto.'],
        options: [{ id: 'rest', label: 'Descansar' }, { id: 'close', label: 'Cancelar' }],
      };
      return true;
    case 'gap':
      state.flags['seen_gap'] = true;
      if (state.flags['bridge_fixed']) { notice(state, 'Ponte Quebrada', ['A prancha cobre o vão. Balança, mas aguenta.']); return true; }
      if (!hasItem(state, 'prancha')) {
        const lines = ['O meio da ponte caiu. O vão é largo demais para pular, e a água embaixo corre funda.'];
        lines.push(know(state, 'dos_rotas') ? 'O relato da triagem fala de pranchas no Campo das Torres — e do velho aqueduto, que passa por baixo do rio.' : 'Uma prancha comprida cobriria o vão.');
        notice(state, 'Ponte Quebrada', lines);
        return true;
      }
      channel(state, p, o.id, F5.plankTicksMs, F5.plankNoise);
      return true;
    case 'citadel_gate':
      if (state.flags['farol_open']) { notice(state, 'Portão do Farol', ['O portão está aberto. O Gateway fica no pátio, ao norte.']); return true; }
      state.flags['brann_met'] = true;
      openF5Dialog(state, 'brann');
      return true;
    case 'gateway': {
      if (state.phase !== 'dream') { notice(state, 'Gateway', ['A âncora já conhece você.']); return true; }
      state.modal = {
        kind: 'confirm', objectId: o.id, title: 'Gateway do Farol Mudo',
        lines: [
          'Um anel de pedra com o meio cheio de luz parada. Não é um rasgo como um Gate: é uma âncora, posta aqui por quem conquistou este lugar.',
          'Atravessar leva você de volta ao Reino Desperto. Quem volta pela primeira vez Desperta — e passa a acordar aqui, perto desta âncora, toda vez que dormir.',
          'O que você achou no Reino dos Sonhos fica aqui; Memórias e o que você aprendeu vão junto. Esta escolha é irreversível.',
        ],
        options: [{ id: 'cross_gateway', label: 'Atravessar o Gateway' }, { id: 'close', label: 'Ainda não' }],
      };
      return true;
    }
    default:
      return false;
  }
}

export function completeF5Channel(state: GameState, p: Entity, o: MapObjectState): boolean {
  if (o.kind === 'marker') {
    o.used++;
    state.flags[`marker_${o.id}`] = true;
    const ox = o.x * TILE + TILE / 2; const oy = o.y * TILE + TILE / 2;
    const lured = lureToMarker(state, o.mapId, ox, oy);
    const next = MARKER_NEXT[o.id];
    const dx = next ? next.x * TILE - ox : 0; const dy = next ? next.y * TILE - oy : 0; const d = Math.hypot(dx, dy) || 1;
    emit(state, 'markerRung', p.id, { marker: o.id, x: ox, y: oy, dx: Math.round((dx / d) * 100) / 100, dy: Math.round((dy / d) * 100) / 100, to: next?.to ?? '', lured }, true);
    return true;
  }
  if (o.kind === 'gap') {
    if (state.flags['bridge_fixed'] || !removeItem(state, 'prancha', 1)) return true;
    state.flags['bridge_fixed'] = true;
    o.open = true; // a apresentação desenha a prancha sobre o vão
    emit(state, 'bridgeFixed', p.id, { map: o.mapId }, true);
    return true;
  }
  return false;
}

/** Escolhas de confirmação da F5 (arquivo, solstício, Gateway). undefined = não é da F5. */
export function f5Choice(state: GameState, optionId: string): CommandResult | undefined {
  if (optionId.startsWith('study:')) {
    const id = optionId.slice(6);
    if (state.phase !== 'awakened' || !DOSSIERS.includes(id as typeof DOSSIERS[number]) || know(state, id) || studies(state) >= F5.studyLimit) return { ok: false, reason: 'estudo indisponível' };
    learn(state, id);
    state.flags['prepStudies'] = studies(state) + 1;
    emit(state, 'studied', 'player', { dossier: id }, true);
    const c = clueById[id]!;
    state.modal = { kind: 'inspect', objectId: 'arquivo_triagem', title: c.title, lines: [c.text, studies(state) >= F5.studyLimit ? 'As horas passaram. Não há mais tempo para outro estudo antes do solstício.' : 'Algumas horas passaram.'], options: [{ id: 'close', label: 'Guardar na memória' }] };
    return { ok: true };
  }
  if (optionId === 'solstice') {
    state.modal = undefined;
    return beginDream(state) ? { ok: true } : { ok: false, reason: 'fase inválida' };
  }
  if (optionId === 'cross_gateway') {
    state.modal = undefined;
    return crossGateway(state);
  }
  return undefined;
}

// ================================================================ Gateway e Despertar

/** Rota usada para chegar ao Farol (para o relato): ponte ou aqueduto. */
function routeTaken(state: GameState): string {
  return state.flags['farolVia'] === 'aqueduto' ? 'aqueduto' : 'ponte';
}

function ilseOutcome(state: GameState): 'farol' | 'bacia' | 'morta' {
  const i = state.entities['ilse'];
  if (!i || i.action === 'dead') return 'morta';
  return i.mapId === 'farol' ? 'farol' : 'bacia';
}

/**
 * Promoção a Desperto (PRG-03): transação única, validada por fase e por flag. Recarregar, importar ou repetir o
 * comando não promove de novo; a sequência "despertar" só apresenta o que já foi gravado.
 */
export function crossGateway(state: GameState): CommandResult {
  if (state.phase !== 'dream') return { ok: false, reason: 'fase inválida' };
  if (state.flags['gatewayCrossed'] === true || Number(state.flags['soulRank'] ?? 0) >= 2) return { ok: false, reason: 'já atravessou' };
  const p = state.entities['player'];
  if (!p || p.action === 'dead' || p.mapId !== 'farol' || !state.flags['farol_open']) return { ok: false, reason: 'longe do Gateway' };
  const gw = state.objects['gateway_farol'];
  if (!gw || dist(p.pos, { x: gw.x * TILE + 16, y: gw.y * TILE + 16 }) > 90) return { ok: false, reason: 'longe do Gateway' };

  const route = routeTaken(state);
  const ilse = ilseOutcome(state);
  const left = state.inventory.filter((i) => i.qty > 0).map((i) => `${i.itemId}×${i.qty}`);
  state.flags['gatewayCrossed'] = true;
  state.flags['route'] = route;
  state.flags['ilseOutcome'] = ilse;
  state.flags['soulRank'] = 2;
  state.essence = { value: F5.essenceMax, max: F5.essenceMax };
  // a mochila do Reino Desperto volta; o que foi achado no Reino dos Sonhos fica lá (Memórias continuam)
  state.inventory = (state.stored ?? []).map((i) => ({ ...i }));
  delete state.stored;
  for (const id of Object.keys(state.entities)) if (id !== 'player') delete state.entities[id];
  delete state.entities['player'];
  state.phase = 'desperto';
  spawnPlayer(state, 'clinica', 'awake');
  spawnNpc(state, 'dalva', 'clinica', 'start');
  spawnNpc(state, 'oren');
  spawnDummy(state);
  state.needs = { thirst: 25, fatigue: 35 };
  const ab = state.abilities ?? { cooldownUntil: 0 };
  state.abilities = { cooldownUntil: 0, cooldown2Until: 0, ...(ab.voiceUses !== undefined ? { voiceUses: ab.voiceUses } : {}), ...(ab.forgottenVoices ? { forgottenVoices: ab.forgottenVoices } : {}) };
  emit(state, 'gatewayCrossed', 'player', { route, ilse, left: left.join(',') }, true);
  emit(state, 'rankChanged', 'player', { from: 1, to: 2 }, true);
  emit(state, 'phase', 'player', { phase: 'desperto' }, true);
  const lines = [
    route === 'aqueduto' ? 'Você chegou ao Farol por baixo do rio, pelo aqueduto de Veyr.' : 'Você chegou ao Farol pela ponte que estava quebrada.',
    ilse === 'farol' ? 'Ilse atravessou o portão do Farol com você.' : ilse === 'morta' ? 'Ilse não sobreviveu à Bacia.' : 'Ilse ficou para trás, na Bacia dos Sinos.',
    `Fragmentos de alma absorvidos: ${Number(state.flags['fragments'] ?? 0)}.`,
  ];
  if (left.length) lines.push('O que você achou no Reino dos Sonhos ficou do outro lado.');
  state.modal = { kind: 'notice', sequence: 'despertar', title: 'Desperto', lines, options: [{ id: 'close', label: 'Abrir os olhos na clínica' }] };
  return { ok: true };
}

/** Conclusão do capítulo (F5): uma vez, persistida; o jogo continua livre na clínica. */
export function completeChapter(state: GameState): boolean {
  if (state.phase !== 'desperto' || state.flags['chapterComplete']) return false;
  state.flags['chapterComplete'] = true;
  emit(state, 'chapterComplete', 'player', { route: String(state.flags['route'] ?? ''), ilse: String(state.flags['ilseOutcome'] ?? '') }, true);
  const name = state.character?.name ?? '';
  state.modal = {
    kind: 'notice', sequence: 'conclusao', title: 'Desperto',
    lines: [
      `${name} sobreviveu ao Primeiro Pesadelo, atravessou a Bacia dos Sinos e voltou pelo Gateway do Farol Mudo.`,
      'Agora você controla a própria essência, e o Aspecto respondeu com uma segunda habilidade.',
      ...storyCoda(state),
      'O Segundo Pesadelo e o que vem depois não estão nesta versão. A trajetória fica salva: você pode continuar treinando na clínica.',
    ],
    options: [{ id: 'close', label: 'Continuar na clínica' }],
  };
  return true;
}

/** F5.2: fecho da trama pessoal — quem espera lá fora e o que a Bacia guardou da prova. */
function storyCoda(state: GameState): string[] {
  const b = bondOf(state);
  const lost = (state.abilities?.forgottenVoices ?? []).includes(b.voice);
  const out = [lost ? `Lá fora, ${b.name} espera. Você sabe disso — só não lembra mais como soa a voz.` : `Lá fora, ${b.name} espera. Dessa vez, você tem o que contar.`];
  if (know(state, 'k_vigilia_real')) out.push('Em algum lugar da Bacia, uma pedra ainda guarda os nomes da Vigília. Você sabe que eles mereciam outro fim.');
  return out;
}

// ================================================================ essência e espólio

export function essenceTick(state: GameState): void {
  const es = state.essence;
  if (!es || state.phase !== 'desperto') return;
  if (state.tick % F5.essenceRegenTicks === 0 && es.value < es.max) es.value = Math.min(es.max, es.value + 1);
}

const FRAGMENTS: Record<string, number> = { cre_bell: 30, cre_salt: 40 };
const MEMORY_OF: Record<string, string> = { cre_bell: 'mem_badalo', cre_salt: 'mem_faca' };

/** Espólio idempotente das criaturas do Reino dos Sonhos: fragmentos (alma) e, raramente, uma Memória. */
export function dreamLoot(state: GameState): void {
  for (const id of Object.keys(state.entities).sort()) {
    const e = state.entities[id]!;
    if (e.kind !== 'creature' || !e.species || e.action !== 'dead' || state.flags[`looted_${id}`]) continue;
    state.flags[`looted_${id}`] = true;
    const ev = [...state.chronicle].reverse().find((x) => x.type === 'death' && x.actorId === id);
    const key = ev?.id ?? `death_${id}_${state.tick}`;
    const rng = rngDerived(state.seed, `dreamloot:${key}`);
    const fragments = FRAGMENTS[e.species] ?? 20;
    state.flags['fragments'] = Number(state.flags['fragments'] ?? 0) + fragments;
    let memory: string | null = null;
    if (rngFloat(rng) < 0.12) {
      memory = MEMORY_OF[e.species] ?? null;
      if (memory) state.memories.push({ id: `memi_${key}`, memoryId: memory, ownerId: 'player', state: 'selada' });
    }
    emit(state, 'loot', 'player', { fragments, memory, species: e.species }, true, key);
  }
}

// ================================================================ diálogos da F5

interface DialogOption { id: string; label: string; available: (s: GameState) => boolean; apply: (s: GameState) => string[] }
type F5Dialog = { greeting: (s: GameState) => string; options: DialogOption[] };

const addTrust = (s: GameState, id: string, v: number) => {
  const ai = s.entities[id]?.ai;
  if (ai) ai.trust = Math.max(-100, Math.min(100, (ai.trust ?? 0) + v));
};

function openFarol(s: GameState, how: string): void {
  if (s.flags['farol_open']) return;
  s.flags['farol_open'] = true;
  s.flags['farol_how'] = how;
  const g = s.objects['portao_farol']; if (g) g.open = true;
  emit(s, 'farolOpened', 'brann', { how }, true);
}

const ilseNearGate = (s: GameState) => {
  const i = s.entities['ilse'];
  return !!i && i.action !== 'dead' && i.mapId === 'farol' && dist(i.pos, { x: 13.5 * TILE, y: 11 * TILE }) < 8 * TILE;
};
const usedSecond = (s: GameState) => s.chronicle.some((e) => e.type === 'abilityUsed' && e.data?.['rank'] === 2);

export const F5_DIALOGS: Record<string, F5Dialog> = {
  oren: {
    greeting: (s) => s.phase === 'desperto'
      ? (s.flags['chapterComplete'] ? 'Oren fecha a pasta. “Por hoje chega. Vai comer alguma coisa.”' : usedSecond(s) ? '“Sentiu a diferença? Não precisa fazer de novo. Me diz como foi.”' : 'Oren se levanta quando vê você na porta. “A Dalva acabou de avisar. Eu ia lá.” Ele afasta uma cadeira. “Senta. Tá tremendo.”')
      : s.flags['oren_briefed'] ? 'Oren virou a cadeira para a janela. “Lembrou de mais alguma coisa?”'
        : '“Dalva disse que você já consegue andar.” O homem tira uma pasta da cadeira ao lado. “Oren. Trabalho com a triagem. Quer sentar ou prefere ficar de pé?”',
    options: [
      { id: 'oren_solstice', label: 'O que acontece no solstício?', available: (s) => s.phase === 'awakened',
        apply: (s) => { s.flags['oren_briefed'] = true; addTrust(s, 'oren', 3); return [
          '“No solstício de inverno, o próximo sono leva você ao Reino dos Sonhos. Não é outra prova como a primeira. Tem gente nossa vivendo lá.”',
          'Ele abre um mapa cheio de correções. “Quem passou por esta triagem tem aparecido na Bacia dos Sinos. Neblina, água até a canela. Se cair lá, procure as torres.”',
          '“O Gateway fica no Farol Mudo, a leste. É por ele que você volta. É assim que um Adormecido Desperta. Eu queria poder ir junto, mas você vai ter que achar o caminho.”',
        ]; } },
      { id: 'oren_carry', label: 'O que eu posso levar?', available: (s) => s.phase === 'awakened',
        apply: () => ['“A mochila fica comigo. Quando voltar, eu devolvo. Aspecto e Memórias continuam com você.”', 'Ele bate o dedo nas pastas. “Estes relatos vieram de quem fez o caminho. Dá tempo de ler dois com atenção. Eu começaria pelo que você tem mais medo de encontrar.”'] },
      { id: 'oren_gate', label: 'Gate e Gateway não são a mesma coisa?', available: (s) => !know(s, 'k_gateway'),
        apply: (s) => { learn(s, 'k_gateway'); return ['“Nem perto. Gate é rasgo: por onde as criaturas de lá entram aqui. Gateway é âncora: por onde a gente volta.”', '“A Cidadela do Farol foi erguida em volta de um Gateway. É pra lá que você vai.”']; } },
      { id: 'oren_essence', label: 'Como eu uso a essência?', available: (s) => s.phase === 'desperto',
        apply: (s) => {
          const ab = catalog.aspects.find((a) => a.id === s.evaluation?.aspectId)?.abilities.find((a) => a.rank === 2);
          const tip: Record<string, string> = {
            hear_the_line: '“Risque sal na porta da sala norte e escute a linha. Eu atravesso aquela porta a cada poucos segundos.”',
            old_tracks: '“Leia o chão do salão. A Dalva passou por ali faz minutos, e eu também.”',
            steal_voice: '“Chegue perto de alguém e cale a voz dele. Pode ser eu. Só lembre do preço do seu Defeito.”',
          };
          return ['“Tenta sentir de onde vem a habilidade. Antes você fazia sem conseguir acompanhar. Agora dá pra sentir a essência sendo gasta.”', '“Vai devagar no treino. Se ficar tonto, para.”', tip[ab?.effect ?? ''] ?? ''].filter(Boolean);
        } },
      { id: 'oren_done', label: 'Estou pronto(a).', available: (s) => s.phase === 'desperto' && usedSecond(s) && !s.flags['chapterComplete'],
        apply: (s) => { completeChapter(s); return []; } },
      { id: 'oren_next', label: 'E agora?', available: (s) => s.phase === 'desperto' && !!s.flags['chapterComplete'],
        apply: () => ['“Agora, toda vez que dormir, você vai acordar perto do Farol. O Segundo Pesadelo é outra conversa.”', '(Esta versão do jogo termina aqui. A trajetória fica salva.)'] },
    ],
  },
  ilse: {
    greeting: (s) => s.flags['ilse_treated']
      ? (s.entities['ilse']?.ai?.follow ? '“Tô logo atrás de você.”' : '“A perna aguenta. Devagar, mas aguenta.”')
      : 'A moça arrasta o pé bom para longe da borda. “Não pisa aí. A pedra tá solta.” Só então olha para você. “Você também acabou de chegar?”',
    options: [
      { id: 'ilse_ask', label: 'O que você viu?', available: () => true,
        apply: (s) => { learn(s, 'k_ilse'); addTrust(s, 'ilse', 3); return ['“Uma luz, depois da ponte. Tentei chegar perto, mas escorreguei naquela descida. A perna abriu.”', '“Aquelas coisas ficaram andando embaixo da escada. Não subiram. Eu contei cinco voltas, depois perdi a conta.”', '“Ilse. Meu nome é Ilse. Ainda não tinha falado pra ninguém aqui.”']; } },
      { id: 'ilse_treat', label: 'Deixa eu enfaixar sua perna.', available: (s) => !s.flags['ilse_treated'] && hasItem(s, 'bandagem'),
        apply: (s) => {
          removeItem(s, 'bandagem', 1);
          s.flags['ilse_treated'] = true;
          addTrust(s, 'ilse', 12);
          const i = s.entities['ilse']; if (i) i.hp = Math.min(i.hpMax, i.hp + 20);
          emit(s, 'ilseHelped', 'player', undefined, true);
          return ['Ilse segura o pano enquanto você dá o nó. Quando apoia o pé, prende a respiração, mas não cai.', '“Tá. Tá melhor. Obrigada. Achei que você ia pegar as coisas da bolsa e ir embora.”'];
        } },
      { id: 'ilse_need', label: 'Você precisa de alguma coisa para a perna?', available: (s) => !s.flags['ilse_treated'] && !hasItem(s, 'bandagem'),
        apply: () => ['“Um pano limpo. Uma bandagem. Qualquer coisa pra apertar.”', '“Vi uma bolsa de batedor caída no baixio, perto da água. Não tive coragem de descer.”'] },
      { id: 'ilse_follow', label: 'Vem comigo até o Farol.', available: (s) => !!s.flags['ilse_treated'] && !s.entities['ilse']?.ai?.follow,
        apply: (s) => { const ai = s.entities['ilse']?.ai; if (ai) ai.follow = true; emit(s, 'promise', 'player', { npc: 'ilse', promise: 'acompanhar' }); return ['“Eu consigo andar. Correr, não.” Ela testa o peso na perna outra vez. “Olha pra trás de vez em quando, tá?”']; } },
      { id: 'ilse_stay', label: 'Espera aqui no abrigo.', available: (s) => !!s.entities['ilse']?.ai?.follow,
        apply: (s) => { const ai = s.entities['ilse']?.ai; if (ai) ai.follow = false; return ['“Tá. Se a ponte tiver passagem, eu tento sozinha.”']; } },
    ],
  },
  brann: {
    greeting: (s) => s.flags['farol_open'] ? '“O pátio fica logo ali. Vai até a âncora. Eu fico no portão.”' : 'Uma portinhola se abre acima da tranca. “Mais pra luz. Preciso ver sua boca quando fala.”',
    options: [
      { id: 'brann_ask', label: 'Sou Adormecida(o). Preciso do Gateway.', available: (s) => !s.flags['farol_open'],
        apply: (s) => { s.flags['brann_asked'] = true; return ['“Eu sei como isso parece. Mas já ouvi meu irmão pedindo pra abrir, oito dias depois de enterrar ele.”', '“Quem te mandou explicou o protocolo? Ou você viu a inscrição nas torres? Se veio acompanhado, pede pra pessoa falar também.”']; } },
      { id: 'brann_counter', label: '“Dois toques e o silêncio.”', available: (s) => !s.flags['farol_open'] && know(s, 'clue_contrassenha'),
        apply: (s) => { openFarol(s, 'contrassenha'); return ['“…Ninguém de fora sabe essa. Entra antes que eu me arrependa.”', '(O portão se abre.)']; } },
      { id: 'brann_protocol', label: '“Viemos pelo sal e voltamos pela âncora.”', available: (s) => !s.flags['farol_open'] && know(s, 'dos_protocolo'),
        apply: (s) => { openFarol(s, 'protocolo'); return ['“Triagem do Cinturão de Sal. Faz tempo que não chega ninguém de lá inteiro.”', '(O portão se abre.)']; } },
      { id: 'brann_ilse', label: 'Ilse chegou comigo. Ouça nós dois.', available: (s) => !s.flags['farol_open'] && !!s.flags['ilse_treated'] && ilseNearGate(s),
        apply: (s) => { openFarol(s, 'testemunho'); return ['Ilse se aproxima do portão. “Eu tava presa nas torres. Essa pessoa me ajudou a descer.” Brann pede que os dois contem ao mesmo tempo como atravessaram.', 'Ele escuta as vozes se atropelando, faz mais uma pergunta a Ilse e solta a tranca. “Tá. Entra. Um de cada vez.”']; } },
      { id: 'brann_vigilia', label: 'Você conhece a Vigília da Cisterna?', available: (s) => know(s, 'k_vigilia_real') && !s.flags['brann_vigilia'],
        apply: (s) => { s.flags['brann_vigilia'] = true; return [
          '“Uma das torres de Veyr. No Silêncio Longo mandaram selar todas, pra nada subir pelos canais.”',
          '“Os vigias mais velhos dizem que o sino de lá tocou três vezes e parou. Ninguém abriu. Por que a pergunta?”',
        ]; } },
      { id: 'brann_gateway', label: 'O que tem lá dentro?', available: () => true,
        apply: (s) => { learn(s, 'k_gateway'); return ['“A âncora. Um Gateway. A Cidadela foi erguida em volta dele, pedra por pedra, por gente que já morreu.”', '“Quem atravessa volta pro mundo de vocês. Quem volta Desperta.”']; } },
    ],
  },
};

export function openF5Dialog(state: GameState, npcId: string): void {
  const d = F5_DIALOGS[npcId];
  if (!d) return;
  state.stats.talks++;
  state.modal = buildF5Dialog(state, npcId, [d.greeting(state)]);
}

export function buildF5Dialog(state: GameState, npcId: string, lines: string[]): Modal {
  const d = F5_DIALOGS[npcId]!;
  const options = d.options.filter((o) => o.available(state)).map((o) => ({ id: o.id, label: o.label }));
  options.push({ id: 'close', label: 'Encerrar conversa' });
  const npc = state.entities[npcId];
  const role: Record<string, string> = { oren: 'Desperto da Diretoria de Triagem', ilse: 'Adormecida do mesmo solstício', brann: 'Vigia do Farol Mudo' };
  return { kind: 'dialog', npcId, title: `${npc?.name ?? npcId} — ${role[npcId] ?? ''}`, lines, options };
}

// ================================================================ objetivos (só o que o personagem sabe)

export function prepObjectives(s: GameState, abilityLine: string | null): string[] {
  const out: string[] = [];
  if (!s.flags['oren_briefed']) out.push('Oren, da Diretoria de Triagem, espera na sala norte: fale com ele sobre o solstício.');
  else out.push('No solstício o Feitiço leva você ao Reino dos Sonhos; só um Gateway traz de volta.');
  const left = F5.studyLimit - studies(s);
  if (left > 0) out.push(`Arquivo da triagem (sala norte): há tempo para estudar ${left} pasta(s). O que você sabe atravessa; a mochila não.`);
  if (abilityLine) out.push(abilityLine);
  out.push('Quando estiver pronto(a), deite no leito de observação para dormir até o solstício.');
  if (s.flags['mvpReopened']) out.push('(Trajetória da versão anterior: a história continua a partir daqui.)');
  return out;
}

export function dreamObjectives(s: GameState): string[] {
  const p = s.entities['player'];
  const f = s.flags;
  const k = (id: string) => s.knowledge.includes(id);
  const urgent: string[] = [];
  if (p && p.wounds.some((w) => !w.treated)) urgent.push(hasItem(s, 'bandagem') ? 'Você está sangrando: use uma bandagem.' : 'Você está sangrando: procure algo para estancar.');
  if (s.needs.thirst >= 70) urgent.push('Sede alta: beba numa poça de chuva.');
  if (s.needs.fatigue >= 70) urgent.push('Cansaço alto: descanse num abrigo elevado ou coma raízes de junco.');
  const out: string[] = [];
  const goal = f['oren_briefed'] || k('k_gateway') ? 'Chegue ao Gateway da Cidadela do Farol Mudo, a leste.' : k('k_ilse') ? 'Ilse viu uma luz parada a leste, além da ponte.' : 'Só um Gateway leva de volta. Procure sinais de gente.';
  if (f['farol_open']) out.push('O portão do Farol está aberto: o Gateway fica no pátio, ao norte.');
  else if (f['brann_met']) {
    const ways: string[] = [];
    if (k('clue_contrassenha')) ways.push('a resposta da placa de Veyr');
    if (k('dos_protocolo')) ways.push('o protocolo da triagem');
    if (f['ilse_treated'] && s.entities['ilse']?.action !== 'dead') ways.push('a Ilse, se ela chegar ao portão com você');
    out.push(ways.length ? `Brann só abre para quem prova ser gente: você tem ${ways.join(', ')}.` : 'Brann só abre para quem prova ser gente: uma resposta antiga de Veyr, o protocolo de quem te mandou ou alguém que fale junto com você.');
  } else out.push(goal);
  if (!f['farol_open'] && p?.mapId !== 'farol') {
    if (f['bridge_fixed']) out.push('A prancha cobre o vão da ponte: a outra margem está aberta.');
    else if (f['seen_gap']) out.push(hasItem(s, 'prancha') ? 'Ponha a prancha no vão da ponte — vai fazer barulho.' : k('dos_rotas') ? 'A ponte caiu no meio: há pranchas no Campo das Torres, ou o aqueduto passa por baixo do rio.' : 'A ponte caiu no meio: uma prancha comprida cobriria o vão.');
    else if (k('dos_rotas')) out.push('A ponte para o Farol caiu no meio; há pranchas no Campo das Torres e o aqueduto passa por baixo do rio.');
  }
  const rung = Object.keys(f).filter((x) => x.startsWith('marker_marco_')).length;
  if (rung > 0 && !f['farol_open']) out.push('Os marcos que você tocou apontaram o caminho; o som deles atrai o que caça na névoa.');
  else if (k('dos_marcos') && !f['farol_open']) out.push('Marcos acústicos apontam o caminho ao serem tocados, mas o som atrai criaturas.');
  const ilse = s.entities['ilse'];
  if (ilse && ilse.action !== 'dead' && k('k_ilse') && !f['ilse_treated']) out.push('Ilse, no abrigo das torres, não anda com a perna daquele jeito.');
  return [...urgent, ...out];
}

export function despertoObjectives(s: GameState): string[] {
  if (s.flags['chapterComplete']) return ['Capítulo concluído: você Despertou.', 'O Segundo Pesadelo não está nesta versão. Treine à vontade; a trajetória fica salva.'];
  return [
    'Você Despertou: agora sente e controla a essência (barra azul).',
    usedSecond(s) ? 'Segunda habilidade usada. Fale com Oren quando estiver pronto(a).' : 'Fale com Oren na sala norte e experimente a segunda habilidade (R / Y / botão Desperto).',
  ];
}

export const DREAM_MAPS = ['baixio', 'torres', 'aqueduto', 'ponte', 'farol'] as const;
export const isDreamMap = (mapId: string): boolean => mapById[mapId]?.realm === 'sonhos';
