import { useEffect, useRef, useState } from 'react';
import { mapById } from '@eof/content';
import type { PlayerView } from '@eof/engine';
import { iconDataUrl, type IconId } from '@eof/visual';
import type { GameRuntime } from '../runtime/GameRuntime';
import type { Settings } from '../runtime/settings';

const icon = (id: IconId) => iconDataUrl(id, 32);

function Bar({ id, label, value, max, tone }: { id: IconId; label: string; value: number; max: number; tone: string }) {
  const pct = Math.max(0, Math.min(1, max > 0 ? value / max : 0));
  return (
    <div className="bar" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={Math.round(max)} aria-valuenow={Math.round(value)}>
      <img src={icon(id)} alt="" width={18} height={18} />
      <div className="bar-track"><div className={`bar-fill ${tone}`} style={{ width: `${pct * 100}%` }} /></div>
      <span className="bar-num">{Math.round(value)}</span>
    </div>
  );
}

function Need({ id, label, value }: { id: IconId; label: string; value: number }) {
  const level = value >= 100 ? 'crit' : value >= 70 ? 'warn' : 'ok';
  return (
    <div className={`need ${level}`} title={`${label}: ${Math.round(value)}/100`}>
      <img src={icon(id)} alt="" width={16} height={16} />
      <span>{label}</span>
      <b>{Math.round(value)}</b>
      {level !== 'ok' && <em>{level === 'crit' ? '!!' : '!'}</em>}
    </div>
  );
}

function Minimap({ view }: { view: PlayerView }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const def = mapById[view.mapId];
    const c = ref.current;
    if (!def || !c) return;
    const w = def.tiles[0]!.length; const h = def.tiles.length;
    const s = 3;
    c.width = w * s; c.height = h * s;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, c.width, c.height);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (view.explored[y * w + x] !== '1') continue; // somente o conhecido
      const ch = def.tiles[y]![x]!;
      // F5: juncos, abrigo elevado, tabuleiro da ponte, vão e portão da Cidadela com tons próprios
      ctx.fillStyle = ch === '#' ? '#6d6874' : ch === '~' ? '#2c4a5e' : ch === '.' || ch === ',' || ch === 'r' ? '#2a2d38'
        : ch === 'H' ? '#5a5f4c' : ch === '=' ? '#5c4b3a' : ch === 'X' ? '#14181f' : ch === 'D' ? '#8a6d3f' : '#4c4652';
      ctx.fillRect(x * s, y * s, s, s);
    }
    // saídas: losango dourado (bloqueada: vermelho) — não depende só de cor: forma própria
    for (const ex of view.exits) {
      const cx = (ex.x + ex.w / 2) / 32 * s; const cy = (ex.y + ex.h / 2) / 32 * s;
      ctx.fillStyle = ex.blocked ? '#D47B72' : '#E9D9A8';
      ctx.beginPath(); ctx.moveTo(cx, cy - 3); ctx.lineTo(cx + 3, cy); ctx.lineTo(cx, cy + 3); ctx.lineTo(cx - 3, cy); ctx.closePath(); ctx.fill();
    }
    for (const o of view.objects) { ctx.fillStyle = '#B7A078'; ctx.fillRect(Math.floor(o.x / 32) * s, Math.floor(o.y / 32) * s, s, s); }
    // Linha de Sal: barra clara sobre a porta; rastros: pontos pequenos (pessoa claro, criatura vermelho) — forma + cor
    for (const mk of view.abilityFx.marks) { ctx.fillStyle = '#EDE7D8'; ctx.fillRect(mk.x / 32 * s, mk.y / 32 * s, Math.max(s, mk.w / 32 * s), Math.max(s, mk.h / 32 * s)); }
    for (const pt of view.abilityFx.tracks) { ctx.fillStyle = pt.kind === 'criatura' ? '#D47B72' : '#D8CFBD'; ctx.fillRect(Math.floor(pt.x / 32) * s + 1, Math.floor(pt.y / 32) * s + 1, 1, 1); }
    for (const e of view.entities) { ctx.fillStyle = e.kind === 'creature' ? '#D47B72' : '#8A9FC8'; ctx.fillRect(Math.floor(e.x / 32) * s - 1, Math.floor(e.y / 32) * s - 1, s + 1, s + 1); }
    ctx.fillStyle = '#E7DFD0';
    ctx.fillRect(Math.floor(view.player.x / 32) * s - 1, Math.floor(view.player.y / 32) * s - 1, s + 2, s + 2);
  }, [view]);
  return (
    <>
      <canvas ref={ref} className="minimap" aria-label={`Mapa conhecido: ${view.mapName}`} />
      <ul className="legend" aria-label="Legenda do mapa">
        <li><i className="sw you" />você</li><li><i className="sw ppl" />pessoas</li><li><i className="sw thr" />ameaça</li>
        <li><i className="sw obj" />objetos</li><li><i className="sw ext" />saídas</li>
        {(view.abilityFx.marks.length > 0 || view.abilityFx.tracks.length > 0) && <li><i className="sw abl" />habilidade</li>}
      </ul>
    </>
  );
}

/** Frases originais de ambientação ao entrar em cada área. */
const MAP_FLAVOR: Record<string, string> = {
  clinica: 'Lâmpadas fracas, macas alinhadas e o cheiro de sal que entra por todas as frestas.',
  alojamento: 'Catres desfeitos. Quem dormia aqui saiu às pressas — ou não saiu.',
  corredor: 'O vento da muralha carrega um ranger de metal que ninguém consegue localizar.',
  cisterna: 'Água rasa, sal nas paredes. Algo raspa a pedra longe da luz.',
  torre: 'Cordas tensas sobem até o sino. Cada passo ecoa duas vezes.',
  portao: 'O portão está frio ao toque. Do outro lado, só névoa.',
  baixio: 'Lodo até o tornozelo, juncos mais altos que você e uma neblina que engole o próprio som.',
  torres: 'Torres de sino tombadas como árvores. Uma plataforma de pedra se ergue acima do lodo.',
  aqueduto: 'Água parada e escuridão. A pedra vibra a cada passo — e alguma coisa sente.',
  ponte: 'O rio corre fundo e largo. A ponte de pedra atravessa a névoa e some no meio.',
  farol: 'Muralhas antigas, uma luz parada lá dentro. Ninguém toca sino aqui.',
};

function AreaBanner({ view }: { view: PlayerView }) {
  const [shown, setShown] = useState<string | null>(null);
  const last = useRef(view.mapId);
  useEffect(() => {
    if (view.mapId === last.current) return;
    last.current = view.mapId;
    setShown(view.mapId);
    const t = setTimeout(() => setShown(null), 3800);
    return () => clearTimeout(t);
  }, [view.mapId]);
  if (!shown || view.modal) return null;
  return <div className="area-banner" role="status"><b>{view.mapName}</b><span>{MAP_FLAVOR[shown] ?? ''}</span></div>;
}

/** Sintomas do Feitiço na clínica: sussurros originais e pulsação (estática com redução de movimento). */
const WHISPERS = [
  { at: 20, text: 'Por um instante, o chão parece inclinado para um lado que não existe.' },
  { at: 55, text: 'Alguém conta badaladas de um sino que você não ouve.' },
  { at: 95, text: 'A febre sobe. As vozes já não esperam você dormir.' },
  { at: 130, text: 'Suas mãos tremem. O leito parece chamar.' },
];
function Symptoms({ view, tick }: { view: PlayerView; tick: number }) {
  if (view.phase !== 'symptoms' || view.modal) return null;
  const sec = tick / 60;
  const w = [...WHISPERS].reverse().find((x) => sec >= x.at && sec < x.at + 9);
  const intensity = Math.min(1, sec / 150);
  return (
    <>
      <div className="fever" style={{ opacity: 0.15 + intensity * 0.45 }} aria-hidden />
      {w && <div className="whisper" role="status">{w.text}</div>}
    </>
  );
}

export function Hud({ view, runtime, settings, onPause, onSheet }: { view: PlayerView; runtime: GameRuntime; settings: Settings; onPause: () => void; onSheet: () => void }) {
  const p = view.player;
  // objetivos abertos por padrão em telas largas; recolhíveis em qualquer orientação
  const [objOpen, setObjOpen] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 900 && window.innerHeight >= 600);
  const quick = view.inventory.filter((i) => i.usable);
  const lastWarn = [...view.recentEvents].reverse().find((e) => WARN_EVENTS.has(e.type) || (e.type === 'abilityUsed' && e.actorId === 'player'));
  const warnText = lastWarn?.type === 'warning' ? String(lastWarn.data?.['text'] ?? '')
    : lastWarn?.type === 'scenarioEvent' ? SCENARIO_TEXT[String(lastWarn.data?.['effect'])] ?? ''
      : lastWarn?.type === 'actionRejected' ? rejectText(lastWarn.data ?? {})
        : lastWarn?.type === 'abilityUsed' ? abilityText(lastWarn.data ?? {})
          : lastWarn ? f5Text(lastWarn.type, lastWarn.data ?? {}) : '';
  const warnTone = lastWarn?.type === 'abilityUsed' || lastWarn?.type === 'lineSensed' ? 'ability' : lastWarn?.type === 'flawWarning' || lastWarn?.type === 'flawTriggered' ? 'flaw' : '';
  const ab = view.ability;
  const abKey = runtime.input.lastDevice === 'gamepad' ? 'X' : runtime.input.lastDevice === 'touch' ? 'Habilidade' : 'Q';
  return (
    <div className={`hud ${settings.leftHanded ? 'left-handed' : ''}`}>
      <section className="hud-status" aria-label="Estado">
        <div className="hud-name">{view.character?.name ?? ''} <small>{view.soulRank >= 2 ? 'Desperto' : view.soulRank >= 1 ? 'Adormecido' : 'Aspirante'}</small></div>
        <Bar id="vida" label="Vida" value={p.hp} max={p.hpMax} tone="hp" />
        <Bar id="stamina" label="Stamina" value={p.stamina} max={p.staminaMax} tone="st" />
        {p.essence !== null && <Bar id="essencia" label={view.soulRank >= 2 ? 'Essência' : 'Essência (controle bloqueado)'} value={p.essence} max={p.essenceMax ?? 100} tone={view.soulRank >= 2 ? 'es live' : 'es'} />}
        <div className="needs">
          <Need id="agua" label="Sede" value={view.needs.thirst} />
          <Need id="fadiga" label="Fadiga" value={view.needs.fatigue} />
          {p.wounds.length > 0 && (
            <div className={`need ${p.bleeding ? 'crit' : 'warn'}`} title="Ferimentos">
              <img src={icon('ferimento')} alt="" width={16} height={16} />
              <span>{p.bleeding ? 'Sangrando' : 'Ferido'}</span>
              <b>{p.wounds.filter((w) => !w.treated).length}</b>
            </div>
          )}
        </div>
        {ab && (
          <div className={`ability-chip ${ab.cooldownRatio > 0 ? 'cooling' : 'ready'}`} role="status" aria-label={`Habilidade ${ab.name}: ${ab.cooldownRatio > 0 ? 'recompondo' : 'pronta'}, ${ab.hint}`}>
            <kbd>{abKey}</kbd><b>{ab.name}</b><span>{ab.cooldownRatio > 0 ? 'recompondo…' : ab.hint}</span>
            <i className="ability-cd" style={{ width: `${(1 - ab.cooldownRatio) * 100}%` }} aria-hidden />
          </div>
        )}
        {view.ability2 && (
          <div className={`ability-chip second ${view.ability2.cooldownRatio > 0 || !view.ability2.affordable ? 'cooling' : 'ready'}`} role="status"
            aria-label={`Segunda habilidade ${view.ability2.name}: custa ${view.ability2.cost} de essência, ${view.ability2.affordable ? view.ability2.hint : 'essência insuficiente'}`}>
            <kbd>{runtime.input.lastDevice === 'gamepad' ? 'Y' : runtime.input.lastDevice === 'touch' ? 'Desperto' : 'R'}</kbd><b>{view.ability2.name}</b>
            <span>{view.ability2.cooldownRatio > 0 ? 'recompondo…' : view.ability2.affordable ? `${view.ability2.cost} de essência · ${view.ability2.hint}` : `precisa de ${view.ability2.cost} de essência`}</span>
            <i className="ability-cd" style={{ width: `${(1 - view.ability2.cooldownRatio) * 100}%` }} aria-hidden />
          </div>
        )}
      </section>
      <section className="hud-map" aria-label="Mapa e objetivos">
        <div className="hud-place">{view.mapName}{view.scenarioMinute !== null && <span className="clock"> · min {view.scenarioMinute}/30</span>}</div>
        <Minimap view={view} />
        {view.threatPerceived && <div className="threat" role="alert">Ameaça percebida</div>}
      </section>
      <div className="hud-top-buttons">
        <button className="icon-btn" onClick={onSheet} aria-label="Ficha do Feitiço e inventário"><img src={icon('feitico')} alt="" width={24} height={24} /></button>
        <button className="icon-btn" onClick={onPause} aria-label="Pausar">II</button>
        <button className={`icon-btn obj-btn ${objOpen ? 'on' : ''}`} onClick={() => setObjOpen((o) => !o)} aria-expanded={objOpen} aria-label="Objetivos">◎</button>
      </div>
      {objOpen && !view.threatPerceived && (
        <section className="objectives-panel" aria-label="Objetivos">
          <h3>Objetivos</h3>
          <ul className="objectives">{view.objectives.map((o) => <li key={o}>{o}</li>)}</ul>
          <details className="map-help"><summary>Legenda do mapa</summary>Claro = você; azul = pessoas; vermelho = ameaça; dourado = objetos; losango = saída; barra clara = Linha de Sal; pontos pequenos = rastros lidos. Apenas áreas conhecidas.</details>
        </section>
      )}
      <AreaBanner view={view} />
      <Symptoms view={view} tick={view.tick} />
      {warnText && <div className={`hud-warning ${warnTone}`} role="status">{warnText}</div>}
      {view.interactPrompt && (
        <button className="prompt" onClick={() => runtime.input.touch.pressedQueue.push('interact')}>
          <kbd>{runtime.input.lastDevice === 'gamepad' ? 'A' : runtime.input.lastDevice === 'touch' ? 'Toque' : 'E'}</kbd> {view.interactPrompt.label}
        </button>
      )}
      {quick.length > 0 && (
        <div className="quickbar" aria-label="Itens rápidos">
          {quick.map((i) => (
            <button key={i.itemId} onClick={() => runtime.command({ type: 'useItem', payload: { itemId: i.itemId } })} title={`Usar ${i.name}`}>
              {i.name.split(' ')[0]} <b>×{i.qty}</b>
            </button>
          ))}
        </div>
      )}
      {runtime.saveError && <div className="hud-warning err">Falha ao salvar: {runtime.saveError}. Exporte o save pelo menu.</div>}
      {settings.diagnostics && <div className="fps" aria-hidden>{runtime.fps} fps · tick {view.tick}</div>}
    </div>
  );
}

const WARN_EVENTS = new Set(['memoryFlash', 'warning', 'scenarioEvent', 'actionRejected', 'markerRung', 'packCall', 'lineSensed', 'flawWarning', 'flawTriggered', 'bridgeFixed', 'farolOpened', 'loot']);

function rejectText(d: Record<string, string | number | boolean | null>): string {
  const reason = String(d['reason'] ?? '');
  if (d['button'] === 'skill2' && reason === 'rank') return 'Segunda habilidade: só depois de Despertar. Adormecidos ainda não controlam essência.';
  return REJECT_TEXT[reason] ?? 'Ação indisponível.';
}

/** Mensagens dos acontecimentos da F5 (texto sempre presente: nenhuma pista depende só de som). */
function f5Text(type: string, d: Record<string, string | number | boolean | null>): string {
  switch (type) {
    case 'markerRung': return `O marco ressoa. A vibração corre na direção de ${String(d['to'] || 'algum lugar')} — e o som chama o que caça na névoa.`;
    case 'packCall': return 'Um badalo grave na névoa: um Sineiro achou alguma coisa e chama os outros.';
    case 'lineSensed': return `Ouvir a Linha: ${d['who'] === 'criatura' ? 'uma criatura esbarrou' : 'alguém atravessou'} a ${String(d['line'] ?? 'linha').toLowerCase()}.`;
    case 'flawWarning': return `Defeito — ${String(d['text'] ?? '')}`;
    case 'flawTriggered': return `Vozes que se Apagam: você não consegue mais lembrar ${String(d['bond'] ?? 'uma voz')}.`;
    case 'memoryFlash': return String(d['text'] ?? '');
    case 'bridgeFixed': return 'A prancha cobre o vão. O caminho para a outra margem está aberto.';
    case 'farolOpened': return 'O portão do Farol se abre.';
    case 'loot': return d['fragments'] ? `A criatura se desfaz. Você absorve ${String(d['fragments'])} fragmentos de alma${d['memory'] ? ' — e uma Memória responde ao seu chamado' : ''}.` : '';
    default: return '';
  }
}

const REJECT_TEXT: Record<string, string> = {
  stamina: 'Fôlego insuficiente.',
  rank: 'O Feitiço ainda não lhe concedeu uma habilidade.',
  sem_aspecto: 'O Feitiço ainda não lhe concedeu uma habilidade.',
  recarga: 'A habilidade ainda está se recompondo.',
  essencia_bloqueada: 'Adormecidos não controlam essência: esta habilidade ainda não responde.',
  sem_passagem: 'Não há porta estreita ao alcance para riscar o sal.',
  sem_rastro: 'Nenhum rastro recente por perto. Espere alguém passar.',
  essencia: 'Essência insuficiente. Ela volta devagar enquanto você respira.',
  sem_linha: 'Ouvir a Linha precisa de uma Linha de Sal ativa.',
  sem_alvo: 'Ninguém à sua frente, ao alcance, para calar.',
};

function abilityText(d: Record<string, string | number | boolean | null>): string {
  const effect = String(d['effect'] ?? '');
  if (effect === 'salt_line') return `Linha de Sal na ${String(d['target'] ?? 'porta').toLowerCase()}. Criaturas hostis não cruzam enquanto o sal durar.`;
  if (effect === 'fresh_tracks') {
    const p = Number(d['people'] ?? 0); const c = Number(d['creatures'] ?? 0);
    return `O chão conta: ${p ? `${p} rastro(s) de gente` : 'nenhuma pessoa'}${c ? ` e ${c} de criatura` : ''} nos últimos segundos.`;
  }
  if (effect === 'swallow_sound') return `Você engole o próprio som por ${String(d['seconds'] ?? 6)} s. Não corra nem ataque.`;
  if (effect === 'hear_the_line') return `Você escuta a ${String(d['target'] ?? 'linha').toLowerCase()}: quem a cruzar será sentido. (−${String(d['cost'])} de essência)`;
  if (effect === 'old_tracks') return `Rastro Antigo: ${String(d['trails'] ?? 0)} trilha(s) dos últimos minutos aparecem no chão. (−${String(d['cost'])} de essência)`;
  if (effect === 'steal_voice') return `Você rouba a voz de ${d['target'] === 'criatura' ? 'uma criatura' : 'alguém'} por 6 s. (−${String(d['cost'])} de essência)`;
  return `${String(d['name'] ?? 'Habilidade')} usada.`;
}

const SCENARIO_TEXT: Record<string, string> = {
  patrol: 'Minuto 6 — o capitão começou a patrulhar a muralha.',
  water_critical: 'Minuto 12 — a água chegou ao nível crítico.',
  creature_attack: 'Minuto 18 — a criatura deixou a cisterna e caça pela vigília.',
  structural_failure: 'Minuto 24 — a passagem da cisterna desabou.',
};
