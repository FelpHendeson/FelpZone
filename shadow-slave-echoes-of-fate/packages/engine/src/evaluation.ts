import { catalog, vigilia } from '@eof/content';
import { rngDerived, rngFloat, rngWeighted } from './rng';
import { emit } from './events';
import { SCENARIO_MINUTE_TICKS } from './constants';
import type { Affinity, Appraisal, Evaluation, GameState, Verdict } from './types';

const AFFINITIES: Affinity[] = ['protecao', 'juramento', 'investigacao', 'movimento', 'isolamento', 'furtividade'];
/** BAL-03: distribuição de Rank de Aspecto 1..7. */
export const ASPECT_RANK_DIST = [0.48, 0.27, 0.14, 0.07, 0.03, 0.009, 0.001];
const NPC_IDS = ['iara', 'neral', 'tovin', 'sela'];

const norm = (v: number, max: number) => Math.max(0, Math.min(1, max <= 0 ? 0 : v / max));

/** ASP-01: origem ≤20%, ações do Pesadelo ≥60%, eventos ≤20%. Determinístico por histórico. */
export function affinityScores(state: GameState): Record<Affinity, number> {
  const origin: Record<Affinity, number> = Object.fromEntries(AFFINITIES.map((a) => [a, 0])) as Record<Affinity, number>;
  const actions = { ...origin };
  const events = { ...origin };
  const c = state.character;
  if (c) {
    const o = vigilia.creation.origins.find((x) => x.id === c.origin);
    for (const a of o?.affinities ?? []) if (a in origin) origin[a as Affinity] += 1;
    for (const id of c.experiences) {
      const e = vigilia.creation.experiences.find((x) => x.id === id);
      if (e && e.affinity in origin) origin[e.affinity as Affinity] += 0.5;
    }
  }
  const s = state.stats;
  actions.investigacao += s.cluesInspected * 1.5 + (state.knowledge.length > 4 ? 1 : 0);
  actions.protecao += s.blocks * 0.5 + s.npcsProtected * 2 + (state.flags['evacuating'] ? 2 : 0);
  actions.juramento += state.chronicle.filter((e) => e.type === 'promise').length * 1.5;
  actions.movimento += s.dodges * 0.4 + Math.min(4, s.sprintTicks / 600);
  actions.furtividade += Math.min(5, s.sneakTicksNearThreat / 300) + (state.stats.approaches.includes('distracao') ? 1.5 : 0);
  actions.isolamento += Math.max(0, 3 - s.talks * 0.5);
  for (const ev of state.chronicle) {
    if (ev.type === 'creatureRepelled') events.protecao += 1;
    if (ev.type === 'gateOpened') events.juramento += 0.5;
    if (ev.type === 'death' && ev.actorId && NPC_IDS.includes(ev.actorId)) events.isolamento += 1;
  }
  const normalize = (r: Record<Affinity, number>) => {
    const t = AFFINITIES.reduce((acc, a) => acc + r[a], 0);
    return Object.fromEntries(AFFINITIES.map((a) => [a, t > 0 ? r[a] / t : 1 / AFFINITIES.length])) as Record<Affinity, number>;
  };
  const no = normalize(origin);
  const na = normalize(actions);
  const ne = normalize(events);
  const out = {} as Record<Affinity, number>;
  for (const a of AFFINITIES) out[a] = Math.round((0.2 * no[a] + 0.6 * na[a] + 0.2 * ne[a]) * 10000) / 10000;
  return out;
}

/** Rank sorteado pela distribuição e condicionado aos candidatos existentes (BAL-03). */
export function pickAspect(state: GameState, aff: Record<Affinity, number>): { aspectId: string; rank: number } {
  const rng = rngDerived(state.seed, 'aspect');
  const weights = catalog.aspects.map((a) => {
    const match = a.affinities.reduce((acc, x) => acc + (aff[x as Affinity] ?? 0), 0);
    const pRank = ASPECT_RANK_DIST[a.rank - 1] ?? 0;
    return Math.max(1e-6, match) * pRank;
  });
  const i = rngWeighted(rng, weights);
  const a = catalog.aspects[i]!;
  return { aspectId: a.id, rank: a.rank };
}

/**
 * Risco enfrentado (F4.1, DESIGN-F41-06): exposição, não dano.
 * 60% tempo sob ameaça percebida (satura em 90 s), 30% ações concluídas sob ameaça (satura em 4),
 * 10% golpes desferidos (satura em 6). Dano recebido NÃO entra: ferir-se de propósito não melhora a nota.
 */
export function riskScore(state: GameState): number {
  const s = state.stats;
  const exposure = Math.min(1, (s.threatTicks ?? 0) / (60 * 90));
  const acts = Math.min(1, (s.actsUnderThreat ?? 0) / 4);
  const strikes = Math.min(1, s.hitsLanded / 6);
  return Math.round((0.6 * exposure + 0.3 * acts + 0.1 * strikes) * 1000) / 1000;
}

const NAME: Record<string, string> = { iara: 'Iara', neral: 'Neral', tovin: 'Tovin', sela: 'Sela' };

/** Leitura do Feitiço: frases originais, cada uma presa a um fato registrado na partida. */
export function insightsFor(state: GameState, resolution: string | null, survivors: string[], dead: string[]): string[] {
  const out: string[] = [];
  const k = (id: string) => state.knowledge.includes(id);
  const ev = (t: string) => state.chronicle.some((e) => e.type === t);
  const clues = state.knowledge.filter((x) => x.startsWith('clue_')).length;
  if (resolution === 'evacuate_cistern') out.push('Você não venceu a muralha: encontrou o caminho por baixo dela e levou outros junto.');
  if (resolution === 'repel_creature') out.push(state.entities['creature']?.action === 'dead' ? 'Você ficou onde o medo mandava correr, e a coisa que caçava pelo som se calou.' : 'Você não precisou matar: bastou tornar o lugar hostil para quem caçava nele.');
  if (resolution === 'negotiate_exit') out.push('Você abriu o portão com provas, não com força: o comando cedeu diante do que estava escrito.');
  if (k('clue_livro')) out.push('Leu o livro que ninguém conferia e percebeu que a água fugia por algum lugar.');
  if (k('clue_marca') && k('clue_toques')) out.push('Ligou a marca na trava ao registro dos toques: a mão e a ordem tinham nomes.');
  if (state.flags['sela_follow']) out.push('Ofereceu abrigo a quem não pertencia à muralha.');
  if (state.flags['tovin_reassured']) out.push(survivors.includes('tovin') ? 'Prometeu proteger o aprendiz, e ele sobreviveu à noite.' : 'Prometeu proteger o aprendiz. A promessa não bastou.');
  if (ev('bellRung')) out.push('Usou o sino como isca: o som que a criatura seguia passou a trabalhar para você.');
  if (ev('braziersLit')) out.push('Acendeu fogo onde só havia escuro e sal.');
  if ((state.stats.threatTicks ?? 0) > 60 * 20) out.push('Passou tempo demais perto do que caçava, e seguiu em frente mesmo assim.');
  else if (clues >= 2 && (state.stats.threatTicks ?? 0) < 60 * 5) out.push('Quase nunca foi visto: resolveu o cerco pelas bordas.');
  for (const id of dead) out.push(`${NAME[id] ?? id} não sobreviveu.`);
  return out.slice(0, 7);
}

/**
 * F4.5 — Avaliação pelo DESVIO do curso histórico [A]. O Pesadelo reconstrói um acontecimento antigo (cap. 23,
 * hipótese dos personagens). Curso esperado da Vigília Partida sem a intervenção do jogador:
 *   o portão continua selado, ninguém descobre quem o selou, a água acaba (min 12), o caçador da cisterna sai
 *   (min 18), a passagem desaba (min 24) e a vigília cai no minuto 30 — ninguém sai, ninguém sobrevive.
 * Cada fato da partida que contradiz esse curso é um desvio com peso fixo. Nada conta repetição de golpes,
 * esquivas, conversas ou tempo exposto ao perigo. Salvar todos ou matar o monstro sozinhos não dão a nota máxima.
 * Escala (termos): "glorioso" confirmado no cap. 15; "comum", "notável" e "excelente" são rótulos deste jogo.
 */
export const APPRAISAL_WEIGHTS = { cerco: 3, vida: 1.5, verdade: 1, criatura: 1, sede: 0.5, promessa: 0.5 } as const;
export const APPRAISAL_MAX = 3 + 4 * 1.5 + 1 + 1 + 0.5 + 1;
export const VERDICT_LABEL: Record<Verdict, string> = { comum: 'comum', notavel: 'notável', excelente: 'excelente', glorioso: 'gloriosa' };

export function verdictFor(deviation: number): Verdict {
  if (deviation >= 10.5) return 'glorioso';
  if (deviation >= 7.5) return 'excelente';
  if (deviation >= 4.5) return 'notavel';
  return 'comum';
}

const list = (names: string[]) => names.length <= 1 ? names.join('') : `${names.slice(0, -1).join(', ')} e ${names[names.length - 1]}`;

export function appraise(state: GameState, resolution: string | null, survivors: string[]): Appraisal {
  const W = APPRAISAL_WEIGHTS;
  const feats: Appraisal['feats'] = [];
  const f = state.flags;
  const c = state.entities['creature'];
  const killed = c?.action === 'dead';
  const fled = !killed && (c?.ai?.mode === 'escaped' || c?.ai?.repelled === true);
  if (resolution === 'evacuate_cistern') feats.push({ id: 'cerco', weight: W.cerco, text: 'O cerco foi rompido por baixo: o canal antigo levou gente para fora da muralha.' });
  if (resolution === 'negotiate_exit') feats.push({ id: 'cerco', weight: W.cerco, text: 'O portão que devia continuar selado foi aberto por quem o comandava.' });
  if (resolution === 'repel_creature') feats.push({ id: 'cerco', weight: W.cerco, text: 'O cerco terminou porque o caçador deixou de caçar.' });
  if (survivors.length > 0) feats.push({ id: 'vidas', weight: W.vida * survivors.length, text: `${list(survivors.map((id) => NAME[id] ?? id))} ${survivors.length > 1 ? 'viram' : 'viu'} o amanhecer.` });
  if (f['tovin_confessed'] || f['neral_yielded']) feats.push({ id: 'verdade', weight: W.verdade, text: 'A ordem de selar o portão voltou para quem a deu.' });
  if (killed) feats.push({ id: 'criatura', weight: W.criatura, text: 'O caçador da cisterna foi abatido.' });
  else if (fled) feats.push({ id: 'criatura', weight: W.criatura, text: 'O caçador da cisterna fugiu para o escuro de onde veio.' });
  const minute = Math.floor(Number(f['scenarioTicks'] ?? 0) / SCENARIO_MINUTE_TICKS);
  if (resolution && minute < 12) feats.push({ id: 'sede', weight: W.sede, text: 'A sede não chegou a ninguém.' });
  const kept: string[] = [];
  if (f['tovin_reassured'] && survivors.includes('tovin')) kept.push('Tovin');
  if (f['iara_convinced'] && f['evacuating']) kept.push('Iara');
  if (f['resistance'] && (killed || fled)) kept.push('Neral');
  if (kept.length) feats.push({ id: 'promessa', weight: Math.min(1, W.promessa * kept.length), text: `Promessa cumprida a ${list(kept)}.` });
  const deviation = Math.round(feats.reduce((a, x) => a + x.weight, 0) * 10) / 10;
  const verdict = verdictFor(deviation);
  const who = 'Um ajudante de manutenção sem nome';
  const how = resolution === 'evacuate_cistern' ? `${who} desceu ao canal que ninguém lembrava e conduziu os outros para fora antes do fim.`
    : resolution === 'negotiate_exit' ? `${who} juntou a marca na trava e o registro dos toques e pôs a verdade diante do comando.`
      : resolution === 'repel_creature' ? (killed ? `${who} ficou onde todos fugiam e enfrentou o que caçava pelo som.` : `${who} tornou a vigília hostil ao caçador até ele desistir.`)
        : `${who} atravessou a noite.`;
  const summary = `${how} No curso esperado, a vigília caía selada no trigésimo minuto e ninguém saía.`;
  const REMARK: Record<Verdict, string> = {
    comum: 'A história mal notou a sua passagem.',
    notavel: 'O curso da noite se curvou.',
    excelente: 'Poucos teriam mudado tanto aquela noite.',
    glorioso: 'Uma noite que terminaria em silêncio terminou com vozes.',
  };
  return { verdict, deviation, max: APPRAISAL_MAX, summary, feats, remark: REMARK[verdict] };
}

export function computeEvaluation(state: GameState, resolution: string | null): Evaluation {
  const survivors = NPC_IDS.filter((id) => state.entities[id] && state.entities[id]!.action !== 'dead');
  const dead = NPC_IDS.filter((id) => !survivors.includes(id));
  const s = state.stats;
  const dimensions = {
    objetivo: resolution ? 1 : 0,
    adaptacao: norm(new Set(s.approaches).size, 4),
    risco: riskScore(state),
    impacto: norm(survivors.length, NPC_IDS.length),
    descoberta: norm(state.knowledge.filter((k) => k.startsWith('clue_')).length, 4),
  };
  const score = Math.round((0.35 * dimensions.objetivo + 0.2 * dimensions.adaptacao + 0.15 * dimensions.risco + 0.15 * dimensions.impacto + 0.15 * dimensions.descoberta) * 1000) / 10;
  const aff = affinityScores(state);
  const { aspectId, rank } = pickAspect(state, aff);
  const aspect = catalog.aspects.find((a) => a.id === aspectId)!;
  const attributes: string[] = [];
  if (state.character?.aptitude === 'vigor') attributes.push('Resiliente');
  if (state.character?.aptitude === 'folego') attributes.push('Incansável');
  if (state.character?.aptitude === 'atencao') attributes.push('Observador');
  if (dimensions.descoberta >= 0.75) attributes.push('Leitor de Rastros');
  // F4.5: atributo por investidas realmente evitadas, não por repetição de esquivas
  if ((s.evaded ?? 0) >= 3) attributes.push('Esquivo');
  return {
    resolution,
    score,
    dimensions,
    survivors,
    dead,
    aspectId,
    aspectRank: rank,
    flawId: aspect.flawId,
    affinityScores: aff,
    shards: state.inventory.find((i) => i.itemId === 'estilhaco')?.qty ?? 0,
    memories: state.memories.map((m) => m.memoryId),
    attributes,
    insights: insightsFor(state, resolution, survivors, dead),
    appraisal: appraise(state, resolution, survivors),
  };
}

/** Loot calculado uma única vez por evento de morte (MEM-02), RNG derivado do id do evento. */
export function rollCreatureLoot(state: GameState, deathEventId: string): void {
  if (state.flags[`loot_${deathEventId}`]) return;
  state.flags[`loot_${deathEventId}`] = true;
  const rng = rngDerived(state.seed, `loot:${deathEventId}`);
  const shards = 1 + (rngFloat(rng) < 0.35 ? 1 : 0);
  const inv = state.inventory.find((i) => i.itemId === 'estilhaco');
  if (inv) inv.qty += shards; else state.inventory.push({ id: 'inv_estilhaco', itemId: 'estilhaco', qty: shards });
  let memory: string | null = null;
  if (rngFloat(rng) < 0.08) {
    memory = 'mem_faca';
    state.memories.push({ id: `memi_${deathEventId}`, memoryId: 'mem_faca', ownerId: 'player', state: 'selada' });
  }
  emit(state, 'loot', 'player', { shards, memory }, true, deathEventId);
}

export function finishNightmare(state: GameState, resolution: string): void {
  if (state.evaluation) return;
  state.phase = 'evaluation';
  state.evaluation = computeEvaluation(state, resolution);
  emit(state, 'aspectGranted', 'player', { aspect: state.evaluation.aspectId, rank: state.evaluation.aspectRank }, true);
  emit(state, 'rankChanged', 'player', { from: 0, to: 1 }, true);
  state.flags['soulRank'] = 1;
  state.modal = undefined;
}
