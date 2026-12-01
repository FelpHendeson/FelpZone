import { useEffect, useRef } from 'react';
import { npcDefById } from '@eof/content';
import type { Modal, PlayerView } from '@eof/engine';
import { portraitDataUrl } from '@eof/visual';
import type { GameRuntime } from '../runtime/GameRuntime';
import { Awakening, ChapterEnd, DreamCrossing, NightmareEntry, SpellAppraisal } from './SpellPassage';


/** Diálogos, inspeções, avaliação, passagens (Pesadelo, travessia, Despertar, conclusão) e morte. Tudo isso pausa o mundo. */
export function ModalView({ view, runtime, onNewGame, onCheckpoint }: { view: PlayerView; runtime: GameRuntime; onNewGame: () => void; onCheckpoint: () => void }) {
  if (view.phase === 'evaluation' && view.evaluation) return <SpellAppraisal view={view} runtime={runtime} />;
  if (view.modal?.sequence === 'entrada') return <NightmareEntry view={view} runtime={runtime} />;
  if (view.modal?.sequence === 'travessia') return <DreamCrossing view={view} runtime={runtime} />;
  if (view.modal?.sequence === 'despertar') return <Awakening view={view} runtime={runtime} />;
  if (view.modal?.sequence === 'conclusao') return <ChapterEnd view={view} runtime={runtime} onMenu={onNewGame} />;
  if (view.phase === 'ended') {
    // F5: o antigo "fim do MVP" é reaberto no carregamento; aqui só resta a morte (nunca revertida no modo Padrão)
    const dream = view.realm === 'sonhos';
    return (
      <div className="overlay death" role="dialog" aria-modal="true">
        <div className="panel">
          <p className="kicker">Trajetória encerrada</p>
          <h2>{view.character?.name} morreu</h2>
          <p>Causa: {view.deathCause}.</p>
          {dream
            ? <p className="fine">No Reino dos Sonhos a morte é real. Lugar: {view.mapName}.</p>
            : <p className="fine">Minuto de cenário: {view.scenarioMinute ?? '—'}. Pistas encontradas: {view.knowledge.length}.</p>}
          {view.character?.mode === 'cronica'
            ? <button data-nav autoFocus onClick={onCheckpoint}>Voltar ao último checkpoint (Crônica)</button>
            : <p className="fine">Modo padrão: a morte é definitiva.</p>}
          <button data-nav autoFocus={view.character?.mode !== 'cronica'} onClick={onNewGame}>Menu principal</button>
        </div>
      </div>
    );
  }
  const m = view.modal;
  if (!m) return null;
  return <Conversation m={m} runtime={runtime} />;
}

function Conversation({ m, runtime }: { m: Modal; runtime: GameRuntime }) {
  const panel = useRef<HTMLDivElement>(null);
  const lines = useRef<HTMLDivElement>(null);
  const lastChoice = useRef(-Infinity);
  const response = `${m.title}|${m.lines.join('|')}|${m.options.map((o) => o.id).join('|')}`;
  useEffect(() => {
    if (lines.current) lines.current.scrollTop = 0;
    if (!panel.current?.contains(document.activeElement)) panel.current?.querySelector<HTMLButtonElement>('.modal-options button')?.focus();
  }, [response]);
  const npc = m.npcId ? npcDefById[m.npcId] : undefined;
  const choose = (optionId: string) => {
    if (performance.now() - lastChoice.current < 100) return;
    lastChoice.current = performance.now();
    runtime.command(runtime.isTestField && m.kind === 'inspect' ? { type: 'closeModal' } : { type: 'dialogChoice', payload: { optionId } });
  };
  return (
    <div className="overlay conversation-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title" onKeyDown={(e) => { if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault(); }}>
      <div ref={panel} className={`panel conversation modal-${m.kind}`}>
        <div className="modal-head">
          {npc && <img className="portrait" src={portraitDataUrl(npc.appearance, 72)} alt={`Retrato de ${npc.name}`} width={72} height={72} />}
          <h2 id="modal-title">{m.title}</h2>
          {m.options.some((o) => o.id === 'close') && <button className="dialog-close" aria-label="Fechar diálogo" onClick={() => choose('close')}>×</button>}
        </div>
        <div ref={lines} className="modal-lines" tabIndex={0} aria-live="polite">{m.lines.map((l, i) => <p key={i}>{l}</p>)}</div>
        <div className="modal-options">
          {m.options.map((o, i) => (
            <button key={o.id} data-nav autoFocus={i === 0} onClick={() => choose(o.id)}>{o.label}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
