import { vigilia } from '@eof/content';
import type { PlayerView } from '@eof/engine';
import { portraitDataUrl } from '@eof/visual';
import type { GameRuntime } from '../runtime/GameRuntime';
import { NightmareEntry, SpellAppraisal } from './SpellPassage';


/** Diálogos, inspeções, avaliação, morte e fim do MVP. Tudo isso pausa o mundo. */
export function ModalView({ view, runtime, onNewGame, onCheckpoint }: { view: PlayerView; runtime: GameRuntime; onNewGame: () => void; onCheckpoint: () => void }) {
  if (view.phase === 'evaluation' && view.evaluation) return <SpellAppraisal view={view} runtime={runtime} />;
  if (view.modal?.sequence === 'entrada') return <NightmareEntry view={view} runtime={runtime} />;
  if (view.phase === 'ended') {
    const mvp = view.recentEvents.some((e) => e.type === 'mvpComplete') || !view.deathCause;
    if (mvp) {
      return (
        <div className="overlay" role="dialog" aria-modal="true">
          <div className="panel">
            <p className="kicker">Fim desta versão</p>
            <h2>Adormecido</h2>
            <p>{view.character?.name} sobreviveu ao Primeiro Pesadelo e voltou ao mundo desperto. O que vem depois — o solstício e a primeira jornada ao Reino dos Sonhos — ainda não está neste jogo.</p>
            <p className="fine">Você pode experimentar os três Aspectos e repetir o confronto com a criatura no <b>Campo de testes</b>, no menu principal. Sua trajetória fica salva.</p>
            <button data-nav autoFocus onClick={onNewGame}>Voltar ao menu</button>
          </div>
        </div>
      );
    }
    return (
      <div className="overlay death" role="dialog" aria-modal="true">
        <div className="panel">
          <p className="kicker">Trajetória encerrada</p>
          <h2>{view.character?.name} morreu</h2>
          <p>Causa: {view.deathCause}.</p>
          <p className="fine">Minuto de cenário: {view.scenarioMinute ?? '—'}. Pistas conhecidas: {view.knowledge.length}/4.</p>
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
