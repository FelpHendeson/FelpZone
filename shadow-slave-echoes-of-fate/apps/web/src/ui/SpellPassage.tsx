import { useEffect, useRef, useState, type ReactNode } from 'react';
import { vigilia } from '@eof/content';
import type { PlayerView } from '@eof/engine';
import type { GameRuntime } from '../runtime/GameRuntime';

/**
 * F4.5 — passagens do Primeiro Pesadelo, arte e texto originais [O] sobre referências do cânone [C]:
 *  - Entrada: o lugar se reconstrói com o tempo correndo ao contrário (cap. 23) até a noite da prova; pistas do
 *    papel que o jogador ocupa; transição explícita para o controle.
 *  - Saída: espaço intermediário do Feitiço — vazio estrelado tecido por fios (cap. 15) —, relato breve, feitos,
 *    avaliação final e só então a revelação do Aspecto, antes do retorno à clínica.
 * A engine fica pausada (modal/fase de avaliação). Pular, fechar ou recarregar não duplica nada: a avaliação foi
 * calculada uma única vez e "Acordar" só despacha closeModal.
 */
type Step = { key: string; body: ReactNode; hold: number };

function useSteps(steps: Step[], reduced: boolean) {
  const [i, setI] = useState(0);
  // a view é reemitida com frequência; o temporizador depende só do passo atual (não da identidade do array)
  const holds = useRef(steps.map((s) => s.hold));
  holds.current = steps.map((s) => s.hold);
  const count = steps.length;
  useEffect(() => {
    if (reduced || i >= count - 1) return;
    const t = window.setTimeout(() => setI((n) => Math.min(n + 1, count - 1)), holds.current[i]);
    return () => window.clearTimeout(t);
  }, [i, reduced, count]);
  return { i, next: () => setI((n) => Math.min(n + 1, steps.length - 1)), skip: () => setI(steps.length - 1), last: i >= steps.length - 1 };
}

/** Vazio estrelado com fios prateados (seed fixa); estático com redução de movimento. */
function SpellVoid({ reduced, seed }: { reduced: boolean; seed: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext('2d'); if (!ctx) return;
    let raf = 0; let r = seed >>> 0;
    const rnd = () => { r = (r * 1664525 + 1013904223) >>> 0; return r / 4294967296; };
    const stars = Array.from({ length: 90 }, () => ({ x: rnd(), y: rnd(), s: 0.4 + rnd() * 1.4, p: rnd() * 6.28 }));
    const draw = (t: number) => {
      const w = c.width = c.clientWidth * devicePixelRatio; const h = c.height = c.clientHeight * devicePixelRatio;
      ctx.fillStyle = '#05060a'; ctx.fillRect(0, 0, w, h);
      const drift = reduced ? 0 : t / 60000;
      const pts = stars.map((st) => ({ x: ((st.x + drift * st.s * 0.2) % 1) * w, y: st.y * h, s: st.s, p: st.p }));
      ctx.lineWidth = devicePixelRatio * 0.6;
      for (let a = 0; a < pts.length; a++) for (let b = a + 1; b < pts.length; b++) {
        const d = Math.hypot(pts[a]!.x - pts[b]!.x, pts[a]!.y - pts[b]!.y);
        if (d > w * 0.12) continue;
        ctx.strokeStyle = `rgba(196, 208, 226, ${0.22 * (1 - d / (w * 0.12))})`;
        ctx.beginPath(); ctx.moveTo(pts[a]!.x, pts[a]!.y); ctx.lineTo(pts[b]!.x, pts[b]!.y); ctx.stroke();
      }
      for (const pt of pts) {
        const tw = reduced ? 1 : 0.65 + 0.35 * Math.sin(t / 700 + pt.p);
        ctx.fillStyle = `rgba(232, 236, 246, ${0.85 * tw})`;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.s * devicePixelRatio, 0, 6.283); ctx.fill();
      }
      if (!reduced) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [reduced, seed]);
  return <canvas ref={ref} className="spell-void" aria-hidden />;
}

const Spell = ({ children }: { children: ReactNode }) => <p className="spell-line">[{children}]</p>;

export function NightmareEntry({ view, runtime }: { view: PlayerView; runtime: GameRuntime }) {
  const reduced = runtime.settings.reducedMotion;
  const steps: Step[] = [
    { key: 'inicio', hold: 2600, body: <><Spell>Aspirante.</Spell><Spell>O Feitiço do Pesadelo reconhece a sua alma. A Primeira Prova vai começar.</Spell></> },
    { key: 'tempo', hold: 5200, body: <div className="rewind">
      <Spell>Reconstruindo o acontecimento…</Spell>
      <p className="rewind-years" aria-live="polite"><span>trezentos anos</span><span>cem anos</span><span>vinte anos</span><span>esta noite</span></p>
      <p className="fine">O mato recua das pedras. As rachaduras se fecham. A água volta à cisterna. Alguém acende uma lamparina que apagou há séculos.</p>
    </div> },
    { key: 'lugar', hold: 4200, body: <><Spell>A Vigília Partida. Um refúgio de pedra num cinturão de sal, na noite em que foi selado.</Spell>
      <p className="fine">Quatro pessoas ainda acreditam que vão ver o amanhecer.</p></> },
    { key: 'papel', hold: 5200, body: <div className="role">
      <Spell>Papel: ajudante de manutenção.</Spell>
      <ul className="role-clues">
        <li>Nas suas mãos, um cano de ferro que ainda cheira a ferrugem.</li>
        <li>No cinto, as argolas das bombas d’água — as mãos de alguém que conserta a cisterna.</li>
        <li>Ninguém aqui sabe o seu nome. Vão chamar você do que você for nesta noite.</li>
      </ul>
    </div> },
    { key: 'controle', hold: 0, body: <>
      {(view.modal?.lines ?? []).slice(1).map((l) => <p key={l}>{l}</p>)}
      <p className="fine">O mundo continua parado até você assumir. Mova-se, investigue, converse; fugir também é uma escolha.</p>
    </> },
  ];
  const { i, next, skip, last } = useSteps(steps, reduced);
  const s = steps[i]!;
  return (
    <div className={`passage entry step-${s.key} ${reduced ? 'still' : ''}`} role="dialog" aria-modal="true" aria-labelledby="passage-title">
      <div className="passage-veil" aria-hidden />
      <div className="passage-card">
        <p className="kicker" id="passage-title">A Vigília Partida</p>
        <div className="passage-body" aria-live="polite">{s.body}</div>
        <div className="passage-actions">
          {!last && <button data-nav onClick={skip}>Pular apresentação</button>}
          {!last && reduced && <button data-nav autoFocus className="primary" onClick={next}>Continuar</button>}
          {last && <button data-nav autoFocus className="primary" onClick={() => runtime.command({ type: 'closeModal' })}>Assumir o controle</button>}
        </div>
      </div>
    </div>
  );
}

const RESOLUTION_TITLE: Record<string, string> = {
  evacuate_cistern: 'Evacuação pelo canal antigo',
  repel_creature: 'O caçador da cisterna deixou de caçar',
  negotiate_exit: 'O portão aberto pela verdade',
};
const VERDICT_TEXT: Record<string, string> = { comum: 'comum', notavel: 'notável', excelente: 'excelente', glorioso: 'gloriosa' };
const npcName = (id: string) => vigilia.npcs.find((n) => n.id === id)?.name ?? id;
const DIM_LABEL: Record<string, string> = { objetivo: 'Objetivo', adaptacao: 'Abordagens distintas', risco: 'Exposição ao risco', impacto: 'Sobreviventes', descoberta: 'Pistas' };

export function SpellAppraisal({ view, runtime }: { view: PlayerView; runtime: GameRuntime }) {
  const reduced = runtime.settings.reducedMotion;
  const ev = view.evaluation!;
  const ap = ev.appraisal;
  const steps: Step[] = [
    { key: 'fim', hold: 2200, body: <><Spell>A prova terminou.</Spell><p className="fine">A vigília se desfaz como areia. Você não cai: fica suspenso entre o sonho e o despertar.</p></> },
    { key: 'vazio', hold: 3000, body: <><Spell>O Feitiço avalia a prova…</Spell><p className="fine">Estrelas sem céu, ligadas por fios prateados. Algo pesa o que você fez.</p></> },
    { key: 'relato', hold: 5200, body: <>{ap ? <Spell>{ap.summary}</Spell> : (ev.insights ?? []).map((t) => <p key={t}>{t}</p>)}</> },
    { key: 'feitos', hold: 5200, body: <ul className="feats">{(ap?.feats ?? []).map((f) => <li key={f.id}><Spell>{f.text}</Spell></li>)}{ap && ap.feats.length === 0 && <li><Spell>Nada do que estava escrito para aquela noite mudou.</Spell></li>}</ul> },
    { key: 'veredito', hold: 3800, body: ap
      ? <><Spell>Avaliação final: <b className={`verdict v-${ap.verdict}`}>{VERDICT_TEXT[ap.verdict]}</b>.</Spell><p className="remark">{ap.remark}</p></>
      : <p className="fine">Avaliação registrada numa versão anterior do jogo.</p> },
    { key: 'dadiva', hold: 0, body: <div className="grant">
      <Spell>Aspirante, receba o que trouxe da prova.</Spell>
      <p><b>Rank da alma:</b> Adormecido</p>
      <p><b>Aspecto:</b> {ev.aspectName} <small>(Rank do Aspecto: {ev.aspectRankName} — potencial, não o seu Rank)</small></p>
      <p><b>Primeira habilidade:</b> {view.ability?.name ?? ev.abilityName}</p>
      <p><b>Defeito — {ev.flawName}:</b> {ev.flawRule}</p>
      {ev.attributes.length > 0 && <p><b>Atributos:</b> {ev.attributes.join(', ')}</p>}
      <p><b>Estilhaços:</b> {ev.shards}{ev.memories.length > 0 && <> · <b>Memória:</b> Faca de Sal</>}</p>
      <details className="numbers">
        <summary data-nav>Detalhes de desenvolvimento</summary>
        {ap && <p className="fine">Desvio do curso esperado: {ap.deviation} de {ap.max}. Limiares: notável ≥ 4,5 · excelente ≥ 7,5 · gloriosa ≥ 10,5. Pesos e termos são adaptação deste jogo; só “glorious” aparece na novel (cap. 15).</p>}
        <p className="fine">Sobreviventes: {ev.survivors.map(npcName).join(', ') || 'ninguém'}{ev.dead.length > 0 && <> · Mortos: {ev.dead.map(npcName).join(', ')}</>}</p>
        <ul className="dims">{Object.entries(ev.dimensions).map(([k, v]) => <li key={k}><span>{DIM_LABEL[k] ?? k}</span><div className="bar-track"><div className="bar-fill st" style={{ width: `${v * 100}%` }} /></div><b>{Math.round(v * 100)}%</b></li>)}</ul>
        <p className="fine">A avaliação não decide o Rank do Aspecto: ele vem das afinidades do que você fez, sorteado com pesos fixos.</p>
      </details>
    </div> },
  ];
  const { i, next, skip, last } = useSteps(steps, reduced);
  const s = steps[i]!;
  return (
    <div className={`passage appraisal step-${s.key} ${reduced ? 'still' : ''}`} role="dialog" aria-modal="true" aria-labelledby="appraisal-title">
      <SpellVoid reduced={reduced} seed={view.tick + (view.character?.name.length ?? 0)} />
      <div className="passage-card">
        <p className="kicker" id="appraisal-title">{ev.resolution ? RESOLUTION_TITLE[ev.resolution] : 'Fim da prova'}</p>
        <div className="passage-body" aria-live="polite">{s.body}</div>
        <div className="passage-actions">
          {!last && <button data-nav onClick={skip}>Pular para o resultado</button>}
          {!last && reduced && <button data-nav autoFocus className="primary" onClick={next}>Continuar</button>}
          {last && <button data-nav autoFocus className="primary" onClick={() => runtime.command({ type: 'closeModal' })}>Acordar na clínica</button>}
        </div>
      </div>
    </div>
  );
}

// ================================================================ F5 — travessia, Despertar e conclusão

const SECOND_NAME: Record<string, string> = { asp_guardiao: 'Ouvir a Linha', asp_cartografo: 'Rastro Antigo', asp_vazio: 'Roubar a Voz' };

/**
 * Travessia do solstício [O sobre C]: diferente da entrada do Pesadelo — não há reconstrução do passado, papel nem
 * avaliação. O Adormecido cai de verdade num lugar que existe e acorda como ele mesmo, na neblina. Mundo pausado.
 */
export function DreamCrossing({ view, runtime }: { view: PlayerView; runtime: GameRuntime }) {
  const reduced = runtime.settings.reducedMotion;
  const steps: Step[] = [
    { key: 'solsticio', hold: 2600, body: <><Spell>Solstício de inverno.</Spell><p className="fine">O sono vem sem febre desta vez. Ninguém reconstrói nada para você: o Feitiço só leva.</p></> },
    { key: 'queda', hold: 3800, body: <><Spell>Você não tem papel, nem noite histórica.</Spell><p className="fine">Cai como você é: com seu nome, seu corpo e o que o Feitiço já lhe deu. A mochila ficou na clínica.</p></> },
    { key: 'neblina', hold: 4200, body: <><Spell>{view.modal?.lines[0] ?? 'Reino dos Sonhos.'}</Spell>
      <p className="fine">Lodo frio nas mãos. Juncos mais altos que você. Ao longe, um sino de pedra responde a outro.</p></> },
    { key: 'controle', hold: 0, body: <>
      {(view.modal?.lines ?? []).slice(1).map((l) => <p key={l}>{l}</p>)}
      <p className="fine">Não há relógio de cerco nem avaliação aqui. A neblina limita a visão de todos; descanse em abrigos elevados.</p>
    </> },
  ];
  const { i, next, skip, last } = useSteps(steps, reduced);
  const s = steps[i]!;
  return (
    <div className={`passage crossing step-${s.key} ${reduced ? 'still' : ''}`} role="dialog" aria-modal="true" aria-labelledby="crossing-title">
      <div className="passage-veil" aria-hidden />
      <div className="passage-card">
        <p className="kicker" id="crossing-title">Primeira jornada ao Reino dos Sonhos</p>
        <div className="passage-body" aria-live="polite">{s.body}</div>
        <div className="passage-actions">
          {!last && <button data-nav onClick={skip}>Pular apresentação</button>}
          {!last && reduced && <button data-nav autoFocus className="primary" onClick={next}>Continuar</button>}
          {last && <button data-nav autoFocus className="primary" onClick={() => runtime.command({ type: 'closeModal' })}>{view.modal?.options[0]?.label ?? 'Levantar-se'}</button>}
        </div>
      </div>
    </div>
  );
}

/** Despertar pelo Gateway [O sobre C]: a promoção já foi gravada; esta sequência só apresenta. Pular ou recarregar não repete nada. */
export function Awakening({ view, runtime }: { view: PlayerView; runtime: GameRuntime }) {
  const reduced = runtime.settings.reducedMotion;
  const ev = view.evaluation;
  const second = view.ability2?.name ?? (ev ? SECOND_NAME[ev.aspectId] : undefined) ?? '—';
  const steps: Step[] = [
    { key: 'anel', hold: 2600, body: <><Spell>Você atravessou o Gateway.</Spell><p className="fine">A luz parada do anel se fecha atrás de você. Do outro lado, o cheiro de sal da clínica.</p></> },
    { key: 'rank', hold: 4200, body: <>
      <Spell>Rank da alma: Desperto.</Spell>
      <Spell>{ev?.aspectName ?? 'Aspecto'} — segunda habilidade: {second}.</Spell>
      <p className="fine">Pela primeira vez você sente a essência: uma segunda respiração, que enche devagar e esvazia quando você pede demais.</p>
    </> },
    { key: 'relato', hold: 0, body: <>
      {(view.modal?.lines ?? []).map((l) => <p key={l}>{l}</p>)}
      <p className="fine">De agora em diante, cada vez que dormir, você acorda no Reino dos Sonhos, perto do Gateway do Farol Mudo.</p>
    </> },
  ];
  const { i, next, skip, last } = useSteps(steps, reduced);
  const s = steps[i]!;
  return (
    <div className={`passage awakening step-${s.key} ${reduced ? 'still' : ''}`} role="dialog" aria-modal="true" aria-labelledby="awakening-title">
      <div className="passage-veil" aria-hidden />
      <div className="awakening-ring" aria-hidden />
      <div className="passage-card">
        <p className="kicker" id="awakening-title">Despertar</p>
        <div className="passage-body" aria-live="polite">{s.body}</div>
        <div className="passage-actions">
          {!last && <button data-nav onClick={skip}>Pular apresentação</button>}
          {!last && reduced && <button data-nav autoFocus className="primary" onClick={next}>Continuar</button>}
          {last && <button data-nav autoFocus className="primary" onClick={() => runtime.command({ type: 'closeModal' })}>{view.modal?.options[0]?.label ?? 'Abrir os olhos'}</button>}
        </div>
      </div>
    </div>
  );
}

/** Conclusão do capítulo (F5): persistida pela engine; fechar deixa o jogo livre na clínica. */
export function ChapterEnd({ view, runtime, onMenu }: { view: PlayerView; runtime: GameRuntime; onMenu: () => void }) {
  return (
    <div className="passage conclusion" role="dialog" aria-modal="true" aria-labelledby="conclusion-title">
      <div className="passage-veil" aria-hidden />
      <div className="passage-card">
        <p className="kicker" id="conclusion-title">Fim do primeiro capítulo</p>
        <h2>{view.modal?.title ?? 'Desperto'}</h2>
        <div className="passage-body">{(view.modal?.lines ?? []).map((l) => <p key={l}>{l}</p>)}</div>
        <div className="passage-actions">
          <button data-nav onClick={() => { runtime.command({ type: 'closeModal' }); onMenu(); }}>Voltar ao menu</button>
          <button data-nav autoFocus className="primary" onClick={() => runtime.command({ type: 'closeModal' })}>{view.modal?.options[0]?.label ?? 'Continuar'}</button>
        </div>
      </div>
    </div>
  );
}
