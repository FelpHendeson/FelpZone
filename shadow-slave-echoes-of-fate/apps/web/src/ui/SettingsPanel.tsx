import { useEffect, useState } from 'react';
import { DEFAULT_BINDINGS, type Binding } from '../runtime/input';
import { DEFAULT_SETTINGS, type Settings } from '../runtime/settings';

const REMAPPABLE: { key: keyof Binding; label: string }[] = [
  { key: 'moveUp', label: 'Mover ↑' }, { key: 'moveDown', label: 'Mover ↓' }, { key: 'moveLeft', label: 'Mover ←' }, { key: 'moveRight', label: 'Mover →' },
  { key: 'attackLight', label: 'Ataque leve' }, { key: 'attackHeavy', label: 'Ataque pesado' }, { key: 'block', label: 'Bloquear' },
  { key: 'dodge', label: 'Esquivar' }, { key: 'sprint', label: 'Correr' }, { key: 'interact', label: 'Interagir' }, { key: 'skill1', label: 'Habilidade 1' },
  { key: 'pause', label: 'Pausa' }, { key: 'spell', label: 'Ficha do Feitiço' },
];

const pretty = (c: string) => c.replace(/^Key/, '').replace(/^Digit/, '').replace('Mouse0', 'Clique E').replace('Mouse2', 'Clique D').replace('ControlLeft', 'Ctrl').replace('ShiftLeft', 'Shift');

export function SettingsPanel({ settings, setSettings, onBack }: { settings: Settings; setSettings: (s: Settings) => void; onBack: () => void }) {
  const [listening, setListening] = useState<keyof Binding | null>(null);
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setSettings({ ...settings, [k]: v });
  useEffect(() => {
    if (!listening) return;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.code !== 'Escape') setSettings({ ...settings, bindings: { ...settings.bindings, [listening]: [e.code] } });
      setListening(null);
    };
    window.addEventListener('keydown', onKey, { capture: true });
    return () => window.removeEventListener('keydown', onKey, { capture: true });
  }, [listening, settings, setSettings]);
  return (
    <div className="settings">
      <h2>Configurações</h2>
      <fieldset>
        <legend>Vídeo e acessibilidade</legend>
        <label>Qualidade
          <select data-nav value={settings.quality} onChange={(e) => set('quality', e.target.value as Settings['quality'])}>
            <option value="high">Alta (luzes e partículas)</option>
            <option value="low">Baixa (sinais essenciais preservados)</option>
          </select>
        </label>
        <label className="check"><input data-nav type="checkbox" checked={settings.reducedMotion} onChange={(e) => set('reducedMotion', e.target.checked)} /> Reduzir movimento (sem tremor/flash)</label>
        <label className="check"><input data-nav type="checkbox" checked={settings.diagnostics} onChange={(e) => set('diagnostics', e.target.checked)} /> Diagnóstico (FPS e ferramentas de depuração)</label>
        <label>Tamanho do texto <input data-nav type="range" min={0.85} max={1.5} step={0.05} value={settings.textScale} onChange={(e) => set('textScale', Number(e.target.value))} /></label>
        <label>Escala do HUD/toque <input data-nav type="range" min={0.8} max={1.4} step={0.05} value={settings.hudScale} onChange={(e) => set('hudScale', Number(e.target.value))} /></label>
      </fieldset>
      <fieldset>
        <legend>Controles</legend>
        <label className="check"><input data-nav type="checkbox" checked={settings.hints} onChange={(e) => set('hints', e.target.checked)} /> Mostrar treino e dicas</label>
        <button data-nav type="button" onClick={() => { localStorage.removeItem('eof.coach.v1'); }}>Refazer treino na próxima clínica</button>
        <label className="check"><input data-nav type="checkbox" checked={settings.aimAssist} onChange={(e) => set('aimAssist', e.target.checked)} /> Mira assistida (toque/gamepad, cone limitado)</label>
        <label>Zona morta do analógico: {settings.deadzone.toFixed(2)} <input data-nav type="range" min={0.05} max={0.4} step={0.01} value={settings.deadzone} onChange={(e) => set('deadzone', Number(e.target.value))} /></label>
        <label>Controles de toque
          <select data-nav value={settings.touchControls} onChange={(e) => set('touchControls', e.target.value as Settings['touchControls'])}>
            <option value="auto">Automático</option><option value="on">Sempre</option><option value="off">Nunca</option>
          </select>
        </label>
        <label className="check"><input data-nav type="checkbox" checked={settings.leftHanded} onChange={(e) => set('leftHanded', e.target.checked)} /> Layout para canhotos (espelhar)</label>
        <details>
          <summary data-nav>Remapear teclado</summary>
          <ul className="remap">
            {REMAPPABLE.map((r) => (
              <li key={r.key}>
                <span>{r.label}</span>
                <button data-nav onClick={() => setListening(r.key)}>{listening === r.key ? 'Pressione uma tecla…' : settings.bindings[r.key].map(pretty).join(' / ')}</button>
              </li>
            ))}
          </ul>
          <button data-nav onClick={() => set('bindings', DEFAULT_BINDINGS)}>Restaurar teclas padrão</button>
        </details>
      </fieldset>
      <fieldset>
        <legend>Áudio</legend>
        <label className="check"><input data-nav type="checkbox" checked={settings.volume.muted} onChange={(e) => set('volume', { ...settings.volume, muted: e.target.checked })} /> Mudo</label>
        {(['master', 'sfx', 'ambient'] as const).map((k) => (
          <label key={k}>{k === 'master' ? 'Geral' : k === 'sfx' ? 'Efeitos' : 'Ambiente'}
            <input data-nav type="range" min={0} max={1} step={0.05} value={settings.volume[k]} onChange={(e) => set('volume', { ...settings.volume, [k]: Number(e.target.value) })} />
          </label>
        ))}
      </fieldset>
      <div className="row">
        <button data-nav onClick={() => setSettings(structuredClone(DEFAULT_SETTINGS))}>Restaurar padrões</button>
        <button data-nav autoFocus onClick={onBack}>Voltar</button>
      </div>
    </div>
  );
}
