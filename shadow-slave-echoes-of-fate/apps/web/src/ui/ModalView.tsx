import { vigilia } from '@eof/content';
import type { PlayerView } from '@eof/engine';
import { portraitDataUrl } from '@eof/visual';
import type { GameRuntime } from '../runtime/GameRuntime';

const RESOLUTION_TEXT: Record<string, string> = {
  evacuate_cistern: 'Evacuação pelo canal antigo da cisterna',
  repel_creature: 'Resistência: a criatura foi derrotada ou afastada',
  negotiate_exit: 'Negociação: o comando cedeu e o portão foi aberto',
};
const DIM_LABEL: Record<string, string> = { objetivo: 'Objetivo (35%)', adaptacao: 'Adaptação (20%)', risco: 'Risco enfrentado (15%)', impacto: 'Impacto (15%)', descoberta: 'Descoberta (15%)' };
const npcName = (id: string) => vigilia.npcs.find((n) => n.id === id)?.name ?? id;

/** Diálogos, inspeções, avaliação, morte e fim do MVP. Tudo isso pausa o mundo. */
export function ModalView({ view, runtime, onNewGame, onCheckpoint }: { view: PlayerView; runtime: GameRuntime; onNewGame: () => void; onCheckpoint: () => void }) {
  if (view.phase === 'evaluation' && view.evaluation) {
    const ev = view.evaluation;
    return (
      <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="eval-title">
        <div className="panel eval">
          <p className="kicker">O Feitiço avalia a prova</p>
          <h2 id="eval-title">{ev.resolution ? RESOLUTION_TEXT[ev.resolution] : 'Sem resolução'}</h2>
          {ev.insights && ev.insights.length > 0 && (
            <>
              <p className="fine">O Feitiço registra:</p>
              <ul className="insights">{ev.insights.map((t) => <li key={t}>{t}</li>)}</ul>
            </>
          )}
          <details className="numbers">
            <summary data-nav>Detalhes da avaliação — nota {ev.score.toFixed(1)}</summary>
          <ul className="dims">
            {Object.entries(ev.dimensions).map(([k, v]) => (
              <li key={k}><span>{DIM_LABEL[k]}</span><div className="bar-track"><div className="bar-fill st" style={{ width: `${v * 100}%` }} /></div><b>{Math.round(v * 100)}%</b></li>
            ))}
          </ul>
          <p className="fine">Risco mede exposição: tempo sob ameaça percebida e ações concluídas sob ela. Dano recebido não aumenta a nota.</p>
          </details>
          <p>Sobreviventes: {ev.survivors.map(npcName).join(', ') || 'ninguém'}{ev.dead.length > 0 && <> · Mortos: {ev.dead.map(npcName).join(', ')}</>}</p>
          <div className="grant">
            <p><b>Rank do personagem:</b> Adormecido</p>
            <p><b>Aspecto:</b> {ev.aspectName} <small>(Rank do Aspecto: {ev.aspectRankName} — potencial, não o seu Rank)</small></p>
            <p><b>Primeira habilidade:</b> {ev.abilityName}</p>
            <p><b>Defeito — {ev.flawName}:</b> {ev.flawRule}</p>
            {ev.attributes.length > 0 && <p><b>Atributos:</b> {ev.attributes.join(', ')}</p>}
            <p><b>Estilhaços:</b> {ev.shards} {ev.memories.length > 0 && <>· <b>Memória:</b> Faca de Sal</>}</p>
          </div>
          <p className="fine">A nota não julga mérito moral. O Aspecto nasce das afinidades do que você fez nesta prova.</p>
          <button data-nav autoFocus onClick={() => runtime.command({ type: 'closeModal' })}>Despertar no Reino Desperto</button>
        </div>
      </div>
    );
  }
  if (view.phase === 'ended') {
    const mvp = view.recentEvents.some((e) => e.type === 'mvpComplete') || !view.deathCause;
    if (mvp) {
      return (
        <div className="overlay" role="dialog" aria-modal="true">
          <div className="panel">
            <p className="kicker">Fim do MVP</p>
            <h2>Adormecido</h2>
            <p>{view.character?.name} sobreviveu à primeira prova e retornou ao Reino Desperto. O solstício e a primeira jornada ao Reino dos Sonhos aguardam a próxima fase (F5), após revisão criativa.</p>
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
