import { vigilia } from '@eof/content';
import type { PlayerView } from '@eof/engine';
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
            : <p className="fine">Minuto de cenário: {view.scenarioMinute ?? '—'}. Pistas conhecidas: {view.knowledge.length}/4.</p>}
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
  const npc = m.npcId ? vigilia.npcs.find((n) => n.id === m.npcId) : undefined;
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className={`panel modal-${m.kind}`}>
        <div className="modal-head">
          {npc && <img className="portrait" src={portraitDataUrl(npc.appearance, 72)} alt={`Retrato de ${npc.name}`} width={72} height={72} />}
          <h2 id="modal-title">{m.title}</h2>
        </div>
        <div className="modal-lines" aria-live="polite">{m.lines.map((l, i) => <p key={i}>{l}</p>)}</div>
        <div className="modal-options">
          {m.options.map((o, i) => (
            <button key={o.id} data-nav autoFocus={i === 0} onClick={() => runtime.command(runtime.isTestField && m.kind === 'inspect' ? { type: 'closeModal' } : { type: 'dialogChoice', payload: { optionId: o.id } })}>{o.label}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
