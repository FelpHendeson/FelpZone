import { useEffect, useRef, useState } from 'react';
import type { PlayerView } from '@eof/engine';
import type { GameRuntime } from '../runtime/GameRuntime';
import type { Settings } from '../runtime/settings';

/**
 * Tutorial prático e dicas contextuais (UX-F41-05). Passos concluem pelo que o jogador FAZ,
 * nunca por leitura. Texto adapta-se ao dispositivo em uso. Estado em localStorage (não afeta a simulação).
 */
type Device = 'keyboard' | 'gamepad' | 'touch';
type StepId = 'mover' | 'mirar' | 'golpear' | 'esquivar' | 'interagir' | 'ferimentos';

const STEPS: { id: StepId; title: string; how: Record<Device, string> }[] = [
  { id: 'mover', title: 'Mover', how: { keyboard: 'WASD ou setas. Shift corre (gasta fôlego e faz barulho).', gamepad: 'Analógico esquerdo. L3 alterna corrida.', touch: 'Arraste o círculo da esquerda. "Correr" alterna a corrida.' } },
  { id: 'mirar', title: 'Mirar', how: { keyboard: 'Aponte com o mouse: a marca clara à frente do corpo mostra a mira.', gamepad: 'Analógico direito.', touch: 'Arraste o botão Atacar: o setor azul mostra a direção e o alcance real. Pesado permite mirar sem atacar até soltar.' } },
  { id: 'golpear', title: 'Golpear o saco de treino', how: { keyboard: 'Clique esquerdo (leve) ou direito (pesado). O arco mostra o alcance real; "errou" indica golpe no vazio.', gamepad: 'RT leve, LT pesado.', touch: 'Toque em Atacar para um golpe; segure para repetir, arrastando para mirar. Pesado e Habilidade usam ao soltar; arraste até × para cancelar.' } },
  { id: 'esquivar', title: 'Esquivar', how: { keyboard: 'Espaço. No meio do movimento você fica intocável por um instante — paredes continuam sólidas.', gamepad: 'B / Círculo.', touch: 'Esquiva.' } },
  { id: 'interagir', title: 'Interagir', how: { keyboard: 'Aproxime-se até o aviso dourado e aperte E.', gamepad: 'Botão A / Cruz.', touch: 'Toque no aviso dourado ou em Interagir.' } },
  { id: 'ferimentos', title: 'Ferimentos e fuga', how: {
    keyboard: 'Golpes fortes abrem ferimentos que sangram até serem tratados com bandagem (itens rápidos). Fugir é válido: quebre a linha de visão, ande em vez de correr e use portas e luz.',
    gamepad: 'Bandagens ficam na ficha (View) e nos itens rápidos. Fugir é válido: quebre a linha de visão e ande em vez de correr.',
    touch: 'Bandagens aparecem nos itens rápidos. Fugir é válido: quebre a linha de visão e ande em vez de correr.',
  } },
];

type HintId = 'ameaca' | 'ferido' | 'sangrando' | 'folego' | 'erro' | 'escuro' | 'habilidade' | 'neblina' | 'abrigo' | 'desperto';
const HINTS: Record<HintId, string> = {
  ameaca: 'Ela caça pelo som e pela vista. Andar faz menos barulho que correr; paredes cortam a visão. Quando a linha vermelha surgir, esquive para o lado.',
  ferido: 'Você foi atingido. Vida perdida não volta sozinha aqui dentro — escolha suas lutas.',
  sangrando: 'Sangramento: perde vida a cada segundo até tratar. Use uma bandagem; o alojamento e a cisterna guardam algumas.',
  folego: 'Sem fôlego. Pare de correr e de golpear por um instante: a stamina volta depois de uma breve pausa.',
  erro: 'Golpe no vazio. O setor claro mostra o alcance real do ataque — aproxime-se antes de golpear.',
  escuro: 'Os braseiros espantam a criatura. Com uma pederneira, a luz vira ferramenta.',
  habilidade: '',
  neblina: 'Na neblina todos enxergam pouco — você e o que caça você. Ondas no chão são sons de algo fora de vista. Ande em vez de correr.',
  abrigo: 'Abrigos elevados são seguros: o que caça na névoa não sobe neles. Descanse ali para recuperar o fôlego (e, na Crônica, salvar um checkpoint).',
  desperto: '',
};

/** Dica única do Desperto: a segunda habilidade custa essência (texto por efeito e dispositivo). */
const SECOND_HINT: Record<string, Record<Device, string>> = {
  hear_the_line: { keyboard: 'Ouvir a Linha: risque o sal (Q) numa porta e aperte R. Quem cruzar a linha será sentido, mesmo fora de vista. Custa 8 de essência.', gamepad: 'Ouvir a Linha: risque o sal (X) e aperte Y.', touch: 'Ouvir a Linha: risque o sal (Habilidade) e use o botão Desperto.' },
  old_tracks: { keyboard: 'Rastro Antigo: aperte R para ler rastros de até 10 minutos. Custa 8 de essência.', gamepad: 'Rastro Antigo: aperte Y.', touch: 'Rastro Antigo: use o botão Desperto.' },
  steal_voice: { keyboard: 'Roubar a Voz: de frente para alguém, a até 5 passos, aperte R. Custa 10 de essência — e cada terceira voz roubada apaga uma lembrança.', gamepad: 'Roubar a Voz: de frente para o alvo, aperte Y.', touch: 'Roubar a Voz: de frente para o alvo, use o botão Desperto.' },
};

/** Dica única do Adormecido: como e onde a primeira habilidade age (texto por efeito e dispositivo). */
const ABILITY_HINT: Record<string, Record<Device, string>> = {
  salt_line: {
    keyboard: 'Linha de Sal: pare junto a uma porta estreita e aperte Q. Criaturas hostis não cruzam o sal por 45 s; pessoas passam.',
    gamepad: 'Linha de Sal: pare junto a uma porta estreita e aperte X. Criaturas hostis não cruzam o sal por 45 s.',
    touch: 'Linha de Sal: junto a uma porta, segure o botão da habilidade e solte. Arraste até × para desistir sem gastar.',
  },
  fresh_tracks: {
    keyboard: 'Pegadas Frescas: aperte Q para ver por onde pessoas e criaturas passaram há poucos segundos — nunca onde estão agora.',
    gamepad: 'Pegadas Frescas: aperte X para ler os rastros recentes ao seu redor.',
    touch: 'Pegadas Frescas: segure o botão da habilidade e solte para ler o chão. Arraste até × para desistir.',
  },
  swallow_sound: {
    keyboard: 'Engolir o Som: aperte Q e ande. Por 6 s seus passos não fazem barulho; correr, atacar ou ser ferido quebram o silêncio.',
    gamepad: 'Engolir o Som: aperte X e ande devagar. Correr ou atacar quebram o silêncio.',
    touch: 'Engolir o Som: segure o botão da habilidade e solte; depois ande sem correr por 6 s.',
  },
};

interface CoachStore { done: StepId[]; hints: HintId[]; finished: boolean }
const KEY = 'eof.coach.v1';
const loadStore = (): CoachStore => { try { return { done: [], hints: [], finished: false, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { return { done: [], hints: [], finished: false }; } };
const saveStore = (s: CoachStore) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* sem storage */ } };

export function Coach({ view, runtime, settings }: { view: PlayerView; runtime: GameRuntime; settings: Settings }) {
  const [store, setStore] = useState<CoachStore>(loadStore);
  const [hint, setHint] = useState<HintId | null>(null);
  // F5.4: dicas na fila — durante uma ameaça só a própria dica de ameaça aparece; o resto espera a calma
  const [queue, setQueue] = useState<HintId[]>([]);
  const [collapsed, setCollapsed] = useState(false);
  const start = useRef<{ x: number; y: number; fx: number; fy: number } | null>(null);
  const device: Device = runtime.input.lastDevice;

  const mark = (id: StepId) => setStore((s) => (s.done.includes(id) ? s : (() => { const n = { ...s, done: [...s.done, id] }; saveStore(n); return n; })()));
  const showHint = (id: HintId) => setStore((s) => {
    if (s.hints.includes(id)) return s;
    const n = { ...s, hints: [...s.hints, id] }; saveStore(n); setQueue((q) => [...q, id]); return n;
  });

  // progresso do tutorial: só por ações reais
  useEffect(() => {
    if (view.phase !== 'symptoms' && view.phase !== 'awakened') return;
    const p = view.player;
    start.current ??= { x: p.x, y: p.y, fx: p.fx, fy: p.fy };
    const s0 = start.current;
    if (Math.hypot(p.x - s0.x, p.y - s0.y) > 64) mark('mover');
    if ((Math.abs(p.fx - s0.fx) + Math.abs(p.fy - s0.fy) > 0.6 && runtime.input.mouseAim !== null) || (runtime.input.touch.aiming && runtime.input.touch.manualAim)) mark('mirar');
    for (const e of view.recentEvents) {
      if (e.type === 'hit' && e.data?.['target'] === 'dummy') mark('golpear');
      if (e.type === 'dodge' && e.actorId === 'player') mark('esquivar');
    }
    if (view.modal && (view.modal.kind === 'inspect' || view.modal.kind === 'dialog')) mark('interagir');
    if (store.done.length >= 5 && !store.done.includes('ferimentos')) mark('ferimentos');
  });

  // dica única da habilidade no Adormecido; da segunda habilidade no Desperto (F5)
  useEffect(() => {
    if (view.phase === 'awakened' && !view.modal && view.ability) showHint('habilidade');
    if (view.phase === 'desperto' && !view.modal && view.ability2) showHint('desperto');
  });

  // F5: dicas únicas na Bacia dos Sinos
  useEffect(() => {
    if (view.phase !== 'dream' || view.modal) return;
    showHint('neblina');
    if (view.interactPrompt?.label.startsWith('Descansar no abrigo')) showHint('abrigo');
  });

  // dicas contextuais únicas no Pesadelo e no Reino dos Sonhos
  useEffect(() => {
    if ((view.phase !== 'nightmare' && view.phase !== 'dream') || view.modal) return;
    if (view.threatPerceived) showHint('ameaca');
    if (view.player.bleeding) showHint('sangrando');
    for (const e of view.recentEvents) {
      if (e.type === 'hit' && e.data?.['target'] === 'player') showHint('ferido');
      if (e.type === 'actionRejected' && e.data?.['reason'] === 'stamina') showHint('folego');
      if (e.type === 'miss') showHint('erro');
    }
    if (view.mapId === 'cisterna' && view.objects.some((o) => o.kind === 'brazier' && !o.lit)) showHint('escuro');
  });

  const calm = !view.threatPerceived && view.player.action !== 'windup' && view.player.action !== 'active';
  useEffect(() => {
    if (hint || queue.length === 0 || view.modal) return;
    const next = queue.find((id) => calm || id === 'ameaca');
    if (!next) return;
    setQueue((q) => q.filter((id) => id !== next));
    setHint(next);
  }, [hint, queue, view.modal, calm]);
  // durante a luta uma dica aberta (que não seja a de ameaça) sai da frente
  useEffect(() => { if (!calm && hint && hint !== 'ameaca') setHint(null); }, [calm, hint]);

  useEffect(() => {
    if (!hint) return;
    const t = setTimeout(() => setHint(null), hint === 'ameaca' ? 6000 : 8000);
    return () => clearTimeout(t);
  }, [hint]);

  if (!settings.hints) return null;
  const showTutorial = view.phase === 'symptoms' && !store.finished && !view.modal;
  return (
    <>
      {showTutorial && (
        <aside className={`coach ${collapsed ? 'collapsed' : ''}`} aria-label="Treino">
          <div className="coach-head">
            <b>Treino na clínica</b>
            <button className="mini" onClick={() => setCollapsed((c) => !c)} aria-expanded={!collapsed}>{collapsed ? 'Abrir' : 'Recolher'}</button>
            <button className="mini" onClick={() => setStore((s) => { const n = { ...s, finished: true }; saveStore(n); return n; })}>Pular</button>
          </div>
          {!collapsed && (
            <ol>
              {STEPS.map((st) => {
                const ok = store.done.includes(st.id);
                return (
                  <li key={st.id} className={ok ? 'ok' : ''}>
                    <span className="mark" aria-hidden>{ok ? '✓' : '○'}</span>
                    <div><b>{st.title}</b>{!ok && <p>{st.how[device]}</p>}</div>
                  </li>
                );
              })}
            </ol>
          )}
          {store.done.length >= STEPS.length && <p className="fine">Pronto. Quando quiser, deite-se no leito de observação.</p>}
        </aside>
      )}
      {hint && !view.modal && (
        <div className="hint" role="status">
          <p>{hint === 'habilidade' ? ABILITY_HINT[view.ability?.effect ?? '']?.[device] ?? '' : hint === 'desperto' ? SECOND_HINT[view.ability2?.effect ?? '']?.[device] ?? '' : HINTS[hint]}</p>
          <button className="mini" onClick={() => setHint(null)}>Entendi</button>
        </div>
      )}
    </>
  );
}
