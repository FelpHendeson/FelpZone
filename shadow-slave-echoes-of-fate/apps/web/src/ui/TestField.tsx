import { catalog } from '@eof/content';
import type { PlayerView, TestAspect } from '@eof/engine';
import type { GameRuntime } from '../runtime/GameRuntime';

const GUIDES: Record<TestAspect, string> = {
  asp_guardiao: 'Você começa ao lado da passagem. Use Q / Habilidade para riscar a Linha de Sal, solte a criatura e veja-a parar no sal. O sal dura 45 s; Limpar efeitos remove na hora. Você atravessa normalmente.',
  asp_cartografo: 'Solte a criatura e deixe-a andar alguns segundos; recolha-a ou afaste-se e use Q / Habilidade. Pegadas e garras mostram por onde ela passou entre 2 e 25 s atrás, nunca onde está agora.',
  asp_vazio: 'Solte a criatura, use Q / Habilidade e ande por trás dela: em silêncio, ela não ouve você (a visão continua valendo). Correr, atacar ou ser ferido quebram o silêncio.',
};

export function TestFieldBadge({ view, onOpen }: { view: PlayerView; onOpen: () => void }) {
  return <button className="test-field-badge" onClick={onOpen} aria-label="Abrir painel de testes"><b>CAMPO DE TESTES</b><span>{view.phase === 'ended' ? 'Teste interrompido' : 'Painel · trocar Aspecto e reiniciar'}</span></button>;
}

/** A paused, accessible control room. All mutations go through the isolated runtime. */
export function TestFieldPanel({ runtime, view, onClose, onExit }: {
  runtime: GameRuntime; view: PlayerView; onClose: () => void; onExit: () => void;
}) {
  const aspect = (view.evaluation?.aspectId ?? 'asp_guardiao') as TestAspect;
  const c = runtime.state.entities['lab_creature'];
  const status = !c || c.action === 'dead' ? 'derrotada' : c.ai ? 'ativa' : 'aguardando liberação';
  return <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="test-field-title">
    <section className="panel test-field-panel">
      <p className="kicker">Modo de teste · fora da campanha</p>
      <h2 id="test-field-title">Campo de testes</h2>
      <p className="fine">Sessão temporária. Sua trajetória continua salva no menu; nada deste campo é gravado ou levado para a campanha.</p>
      <label>Aspecto de teste
        <select data-nav value={aspect} onChange={(e) => runtime.resetTestField(e.target.value as TestAspect)}>
          {catalog.aspects.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
      </label>
      <p className="test-field-guide">{GUIDES[aspect]}</p>
      <p className="test-field-status" role="status">Vida {Math.round(view.player.hp)}/{view.player.hpMax} · Criatura {status} · {view.abilityFx.marks.length ? 'Linha de Sal ativa' : view.abilityFx.silentRatio > 0 ? 'Em silêncio' : view.abilityFx.tracks.length ? 'Rastros visíveis' : 'Sem efeito ativo'}</p>
      {view.phase === 'ended' && <p className="err">O personagem caiu neste teste. Recupere-o ou reinicie a área para continuar.</p>}
      <div className="test-field-actions">
        <button data-nav onClick={() => runtime.resetTestField(aspect)}>Reiniciar área</button>
        <button data-nav onClick={() => runtime.controlTestField('recover')}>Recuperar personagem</button>
        <button data-nav onClick={() => runtime.controlTestField('release')}>Repor e soltar criatura</button>
        <button data-nav onClick={() => runtime.controlTestField('recall')}>Recolher criatura</button>
        <button data-nav onClick={() => runtime.controlTestField('cooldown')}>Zerar recarga</button>
        <button data-nav onClick={() => runtime.controlTestField('effects')}>Limpar efeitos</button>
      </div>
      <p className="fine">O saco de treino fica ao sul. Ataques, esquiva, defesa, ferimentos e Defeitos usam as mesmas regras do jogo. O painel pausa a simulação; soltar a criatura e retomar inicia o confronto.</p>
      <div className="row">
        <button data-nav onClick={onExit}>Sair do campo</button>
        <button data-nav autoFocus className="primary" disabled={view.phase === 'ended'} onClick={onClose}>Retomar teste</button>
      </div>
    </section>
  </div>;
}
