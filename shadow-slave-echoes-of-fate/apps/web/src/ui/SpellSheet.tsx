import { ABILITY_NAMES, ASPECT_INFO, vigilia } from '@eof/content';
import type { PlayerView } from '@eof/engine';
import { iconDataUrl, portraitDataUrl } from '@eof/visual';
import type { GameRuntime } from '../runtime/GameRuntime';
import { spellMessages } from '../runtime/spell';

/** Histórico persistido: anúncios derivados da crônica da trajetória (sem os de primeira habilidade). */
function spellHistory(runtime: GameRuntime) {
  const s = runtime.state;
  return s.chronicle.filter((e) => e.type !== 'abilityUsed').flatMap((e) => spellMessages(e, s)).slice(-12).reverse();
}

/**
 * F5.2 — runas do Feitiço: o registro da alma como uma lista curta de runas (forma inspirada na novel [C]; rótulos e
 * textos originais em português [O]). Só o que o Feitiço já concedeu aparece; o resto fica como traço.
 */
function Runes({ view }: { view: PlayerView }) {
  const ev = view.evaluation;
  const r = view.soulRank;
  const rank = r >= 2 ? 'Desperto' : r >= 1 ? 'Adormecido' : 'Aspirante (sem Rank)';
  const abilities = [view.ability?.name, view.ability2?.name].filter(Boolean).join(' · ');
  const rows: [string, string][] = [
    ['Nome', view.character?.name ?? '—'],
    ['Nome Verdadeiro', '—'],
    ['Rank', rank],
    ['Alma', r >= 1 ? `Núcleo ${r >= 2 ? 'Desperto' : 'Adormecido'}. Fragmentos: ${view.soulFragments}/1000.` : '—'],
    ['Memórias', view.memories.map((m) => m.name).join(', ') || '—'],
    ['Ecos', '—'],
    ['Atributos', ev?.attributes.join(', ') || '—'],
    ['Aspecto', ev ? `${ev.aspectName} (${ev.aspectRankName})` : '—'],
    ['Habilidades', abilities || '—'],
    ['Defeito', ev?.flawName ?? '—'],
  ];
  return (
    <div className="runes" aria-label="Runas do Feitiço">
      {rows.map(([k, v]) => <p key={k}><span className="rune-k">{k}:</span> <span className={`rune-v ${v === '—' ? 'unknown' : ''}`}>{v}</span></p>)}
    </div>
  );
}

/** Ficha do Feitiço + inventário + diário. Separa Rank da alma e do Aspecto; oculta o desconhecido (UX-02). */
export function SpellSheet({ view, runtime, onClose }: { view: PlayerView; runtime: GameRuntime; onClose: () => void }) {
  const c = view.character;
  const ev = view.evaluation;
  const effect = view.ability?.effect;
  const abText = effect ? ABILITY_NAMES[effect] : undefined;
  const ab2 = view.ability2 ? ABILITY_NAMES[view.ability2.effect] : undefined;
  const rankName = view.soulRank >= 2 ? 'Desperto' : view.soulRank >= 1 ? 'Adormecido' : 'Aspirante — humano infectado, sem Rank';
  const info = ev ? ASPECT_INFO[ev.aspectId] : undefined;
  const origin = vigilia.creation.origins.find((o) => o.id === c?.origin);
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
      <div className="panel sheet">
        <div className="sheet-head">
          {c && <img className="portrait" src={portraitDataUrl(c.appearance, 84)} alt="Retrato" width={84} height={84} />}
          <div>
            <p className="kicker"><img src={iconDataUrl('feitico', 16)} alt="" width={16} height={16} /> Registro do Feitiço</p>
            <h2 id="sheet-title">{c?.name}</h2>
            <p className="fine">{origin?.name} · modo {c?.mode === 'cronica' ? 'Crônica' : 'Padrão'}</p>
          </div>
          <button data-nav autoFocus className="close" onClick={onClose} aria-label="Fechar">×</button>
        </div>
        <Runes view={view} />
        <div className="sheet-grid">
          <section>
            <h3>Alma</h3>
            <dl>
              <dt>Rank</dt><dd>{rankName}</dd>
              <dt>Classe</dt><dd>{view.soulRank >= 1 ? '1 núcleo' : '—'}</dd>
              <dt>Essência</dt><dd>{view.player.essence === null ? '—' : view.soulRank >= 2 ? `${view.player.essence}/${view.player.essenceMax} · controle consciente: enche devagar com o tempo` : `${view.player.essence}/${view.player.essenceMax} · controle consciente bloqueado (Adormecido percebe o núcleo, não a essência)`}</dd>
              <dt>Fragmentos</dt><dd>{view.soulRank >= 1 ? `${view.soulFragments} / 1000` : '—'}</dd>
            </dl>
            <h3>Aspecto</h3>
            {ev ? (
              <dl>
                <dt>Nome</dt><dd>{ev.aspectName} <small>(Rank do Aspecto: {ev.aspectRankName})</small></dd>
                {info && <><dt>Natureza</dt><dd><i>{info.flavor}</i></dd></>}
                <dt>Habilidade</dt><dd>{abText ? <><b>{abText.name}</b>{abText.flavor && <> — <i>{abText.flavor}</i></>}<br />{abText.text}</> : '—'}</dd>
                {info && <><dt>Limites</dt><dd>{info.limits} {view.soulRank >= 2 ? 'Desperto: controla essência.' : 'Adormecido: sem controle consciente de essência.'}</dd></>}
                {ab2 && view.ability2 && <><dt>Desperto</dt><dd><b>{ab2.name}</b>{ab2.flavor && <> — <i>{ab2.flavor}</i></>}<br />{ab2.text}</dd></>}
                <dt>Defeito</dt><dd><b>{ev.flawName}</b>: {ev.flawRule}{view.forgottenVoices.length > 0 && <><br /><small>Vozes esquecidas: {view.forgottenVoices.join('; ')}.</small></>}</dd>
                <dt>Atributos</dt><dd>{ev.attributes.join(', ') || '—'}</dd>
              </dl>
            ) : <p className="fine">Desconhecido. O Feitiço ainda não se pronunciou.</p>}
          </section>
          <section>
            <h3>Inventário</h3>
            <ul className="inv">
              {view.inventory.map((i) => (
                <li key={i.itemId}>
                  <span>{i.name} ×{i.qty}</span>
                  {i.usable && <button data-nav onClick={() => runtime.command({ type: 'useItem', payload: { itemId: i.itemId } })}>Usar</button>}
                </li>
              ))}
              {view.inventory.length === 0 && <li className="fine">Vazio.</li>}
            </ul>
            <h3><img src={iconDataUrl('memoria', 16)} alt="" width={16} height={16} /> Memórias</h3>
            <ul className="inv">{view.memories.map((m) => <li key={m.id}>{m.name} <small>({m.state})</small></li>)}{view.memories.length === 0 && <li className="fine">Nenhuma.</li>}</ul>
          </section>
          <section>
            <h3>Diário — pistas</h3>
            <ul className="journal">
              {view.knowledge.map((k) => <li key={k.id}><b>{k.title}</b><p>{k.text}</p></li>)}
              {view.knowledge.length === 0 && <li className="fine">Nenhuma pista registrada.</li>}
            </ul>
            <h3>Objetivos</h3>
            <ul className="objectives">{view.objectives.map((o) => <li key={o}>{o}</li>)}</ul>
            <h3>Anúncios do Feitiço</h3>
            <ul className="spell-history">
              {spellHistory(runtime).map((m) => <li key={m.id} className={`tone-${m.tone}`}>[{m.text}]</li>)}
              {spellHistory(runtime).length === 0 && <li className="fine">O Feitiço ainda não se pronunciou sobre você.</li>}
            </ul>
          </section>
        </div>

      </div>
    </div>
  );
}
