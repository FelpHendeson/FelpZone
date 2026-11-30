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
      ctx.fillStyle = ch === '#' ? '#6d6874' : ch === '~' ? '#2c4a5e' : ch === '.' || ch === ',' ? '#2a2d38' : '#4c4652';
      ctx.fillRect(x * s, y * s, s, s);
    }
    // saídas: losango dourado (bloqueada: vermelho) — não depende só de cor: forma própria
    for (const ex of view.exits) {
      const cx = (ex.x + ex.w / 2) / 32 * s; const cy = (ex.y + ex.h / 2) / 32 * s;
      ctx.fillStyle = ex.blocked ? '#D47B72' : '#E9D9A8';
      ctx.beginPath(); ctx.moveTo(cx, cy - 3); ctx.lineTo(cx + 3, cy); ctx.lineTo(cx, cy + 3); ctx.lineTo(cx - 3, cy); ctx.closePath(); ctx.fill();
    }
    for (const o of view.objects) { ctx.fillStyle = '#B7A078'; ctx.fillRect(Math.floor(o.x / 32) * s, Math.floor(o.y / 32) * s, s, s); }
    // Marca do Limiar: barra azul-clara sobre a passagem; Sentir Ausência: quadrado vazado (forma, não só cor)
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
  const lastWarn = [...view.recentEvents].reverse().find((e) => e.type === 'warning' || e.type === 'scenarioEvent' || e.type === 'actionRejected' || (e.type === 'abilityUsed' && e.actorId === 'player'));
  const warnText = lastWarn?.type === 'warning' ? String(lastWarn.data?.['text'] ?? '')
    : lastWarn?.type === 'scenarioEvent' ? SCENARIO_TEXT[String(lastWarn.data?.['effect'])] ?? ''
      : lastWarn?.type === 'actionRejected' ? REJECT_TEXT[String(lastWarn.data?.['reason'])] ?? 'Ação indisponível.'
        : lastWarn?.type === 'abilityUsed' ? abilityText(lastWarn.data ?? {}) : '';
  const warnTone = lastWarn?.type === 'abilityUsed' ? 'ability' : '';
  const ab = view.ability;
  const abKey = runtime.input.lastDevice === 'gamepad' ? 'X' : runtime.input.lastDevice === 'touch' ? 'Habilidade' : 'Q';
  return (
    <div className={`hud ${settings.leftHanded ? 'left-handed' : ''}`}>
      <section className="hud-status" aria-label="Estado">
        <div className="hud-name">{view.character?.name ?? ''} <small>{view.soulRank >= 1 ? 'Adormecido' : 'Humano'}</small></div>
        <Bar id="vida" label="Vida" value={p.hp} max={p.hpMax} tone="hp" />
        <Bar id="stamina" label="Stamina" value={p.stamina} max={p.staminaMax} tone="st" />
        {p.essence !== null && <Bar id="essencia" label="Essência (controle bloqueado)" value={p.essence} max={p.essenceMax ?? 100} tone="es" />}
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
      {objOpen && (
        <section className="objectives-panel" aria-label="Objetivos">
          <h3>Objetivos</h3>
          <ul className="objectives">{view.objectives.map((o) => <li key={o}>{o}</li>)}</ul>
          <p className="map-help">Mapa: claro = você; azul = pessoas; vermelho = ameaça; dourado = objetos; losango = saída; barra/quadrado vazado azul-claro = efeito da sua habilidade. Apenas áreas conhecidas.</p>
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

const REJECT_TEXT: Record<string, string> = {
  stamina: 'Fôlego insuficiente.',
  rank: 'O Feitiço ainda não lhe concedeu uma habilidade.',
  sem_aspecto: 'O Feitiço ainda não lhe concedeu uma habilidade.',
  recarga: 'A habilidade ainda está se recompondo.',
  essencia_bloqueada: 'Adormecidos não controlam essência: esta habilidade ainda não responde.',
  sem_passagem: 'Não há porta estreita ao alcance para riscar o sal.',
  sem_rastro: 'Nenhum rastro recente por perto. Espere alguém passar.',
};

function abilityText(d: Record<string, string | number | boolean | null>): string {
  const effect = String(d['effect'] ?? '');
  if (effect === 'salt_line') return `Linha de Sal na ${String(d['target'] ?? 'porta').toLowerCase()}. Criaturas hostis não cruzam enquanto o sal durar.`;
  if (effect === 'fresh_tracks') {
    const p = Number(d['people'] ?? 0); const c = Number(d['creatures'] ?? 0);
    return `O chão conta: ${p ? `${p} rastro(s) de gente` : 'nenhuma pessoa'}${c ? ` e ${c} de criatura` : ''} nos últimos segundos.`;
  }
  if (effect === 'swallow_sound') return `Você engole o próprio som por ${String(d['seconds'] ?? 6)} s. Não corra nem ataque.`;
  return `${String(d['name'] ?? 'Habilidade')} usada.`;
}

const SCENARIO_TEXT: Record<string, string> = {
  patrol: 'Minuto 6 — o capitão começou a patrulhar a muralha.',
  water_critical: 'Minuto 12 — a água chegou ao nível crítico.',
  creature_attack: 'Minuto 18 — a criatura deixou a cisterna e caça pela vigília.',
  structural_failure: 'Minuto 24 — a passagem da cisterna desabou.',
};
