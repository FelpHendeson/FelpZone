import { useCallback, useEffect, useRef, useState } from 'react';
import { createGame, createTestField, load, type CharacterCreation, type PlayerView } from '@eof/engine';
import { GameRuntime } from '../runtime/GameRuntime';
import { loadSettings, saveSettings, type Settings } from '../runtime/settings';
import { latestSave, readImportFile, requestPersistence } from '../runtime/storage';
import { onPwa, registerPwa, type PwaStatus } from '../runtime/pwa';
import { GameCanvas } from './GameCanvas';
import { Hud } from './Hud';
import { TouchControls } from './TouchControls';
import { ModalView } from './ModalView';
import { PauseMenu } from './PauseMenu';
import { SpellSheet } from './SpellSheet';
import { Creation } from './Creation';
import { SettingsPanel } from './SettingsPanel';
import { useMenuNav } from './useMenuNav';
import { Coach } from './Coach';
import { SpellFeed } from './SpellFeed';
import { TestFieldBadge, TestFieldPanel } from './TestField';

type Screen = 'menu' | 'creation' | 'game';

export function App() {
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const [screen, setScreen] = useState<Screen>('menu');
  const [runtime, setRuntime] = useState<GameRuntime | null>(null);
  const [view, setView] = useState<PlayerView | null>(null);
  const [paused, setPaused] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [testPanel, setTestPanel] = useState(false);
  const [menuPanel, setMenuPanel] = useState<'main' | 'settings' | 'about'>('main');
  const [hasSave, setHasSave] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pwa, setPwa] = useState<PwaStatus>({ online: true, updateReady: false, offlineReady: false });
  const fileRef = useRef<HTMLInputElement>(null);
  const [veil, setVeil] = useState<number | null>(null);
  const lastPhase = useRef<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => { registerPwa(); return onPwa(setPwa); }, []);
  useEffect(() => { void requestPersistence(); }, []);
  useEffect(() => {
    latestSave('perfil-1').then((s) => setHasSave(s ? s.envelope.label : null)).catch(() => setHasSave(null));
  }, [screen]);

  useEffect(() => {
    document.documentElement.style.setProperty('--text-scale', String(settings.textScale));
    document.documentElement.style.setProperty('--hud-scale', String(settings.hudScale));
    document.documentElement.classList.toggle('reduced-motion', settings.reducedMotion);
    saveSettings(settings);
    runtime?.applySettings(settings);
  }, [settings, runtime]);

  useEffect(() => {
    if (!runtime) return;
    runtime.attach();
    const off = runtime.subscribe((v) => {
      setView(v);
      setPaused(runtime.paused && runtime.pauseReason !== null);
      // véu escuro na passagem para o Pesadelo e no retorno (curto; estático com redução de movimento)
      if (lastPhase.current && lastPhase.current !== v.phase && (v.phase === 'nightmare' || v.phase === 'awakened' || v.phase === 'dream' || v.phase === 'desperto')) setVeil(Date.now());
      lastPhase.current = v.phase;
    });
    runtime.input.onUi = (a) => {
      if (runtime.state.modal && !runtime.pauseReason) {
        if (a === 'pause' && !runtime.state.modal.sequence && runtime.state.modal.options.some((o) => o.id === 'close')) {
          runtime.command({ type: 'dialogChoice', payload: { optionId: 'close' } });
        }
        return;
      }
      if (runtime.isTestField && runtime.state.phase === 'ended') {
        setSheet(false); setTestPanel(true); runtime.pause('testField'); return;
      }
      if (a === 'pause') {
        if (runtime.pauseReason) { setSheet(false); setTestPanel(false); runtime.resume(); } else runtime.pause('menu');
      }
      if (a === 'spell' || a === 'inventory') {
        setTestPanel(false);
        setSheet((open) => {
          if (open) { runtime.resume(); return false; }
          runtime.pause('sheet');
          return true;
        });
      }
    };
    runtime.onCheckpoint = () => setNotice('Checkpoint salvo (modo Crônica).');
    return () => { off(); runtime.dispose(); };
  }, [runtime]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 2600);
    return () => clearTimeout(t);
  }, [notice]);

  useEffect(() => {
    if (runtime?.isTestField && view?.phase === 'ended') {
      setTestPanel(true);
      runtime.pause('testField');
    }
  }, [runtime, view?.phase]);

  const start = useCallback((rt: GameRuntime) => {
    rt.audio.unlock();
    setRuntime(rt);
    setScreen('game');
    setPaused(false);
    setSheet(false);
    lastPhase.current = null;
    setVeil(null);
  }, []);

  const openTestPanel = () => { if (!runtime?.isTestField) return; setSheet(false); setTestPanel(true); runtime.pause('testField'); };
  const closeTestPanel = () => { setTestPanel(false); runtime?.resume(); };
  const startTestField = () => {
    const rt = new GameRuntime(createTestField(), settings, true);
    rt.pause('testField'); start(rt); setTestPanel(true);
  };

  const newGame = () => setScreen('creation');
  const onCreate = (c: CharacterCreation, seed: number) => {
    const trajectoryId = `t-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e9).toString(36)}`;
    const rt = new GameRuntime(createGame({ seed, trajectoryId }), settings);
    const r = rt.command({ type: 'createCharacter', payload: c });
    if (!r.ok) { setNotice(r.reason ?? 'criação inválida'); return; }
    start(rt);
  };

  const continueGame = async () => {
    const s = await latestSave('perfil-1');
    if (!s) return;
    if (s.fromBackup) setNotice('Save principal corrompido: backup restaurado.');
    start(new GameRuntime(load(JSON.stringify(s.envelope.state)), settings));
  };

  const importFile = async (f: File | undefined) => {
    if (!f) return;
    if (runtime?.isTestField) { setNotice('Saia do campo de testes antes de importar uma trajetória.'); return; }
    const r = await readImportFile(f);
    if (!r.ok) { setNotice(`Arquivo rejeitado: ${r.issues.map((i) => `${i.path} ${i.message}`).join('; ')}`); return; }
    const st = r.envelope.state;
    if (st.flags['testField'] === true) { setNotice('Uma sessão de testes não pode ser importada como campanha.'); return; }
    const ok = window.confirm(`Importar "${st.character?.name ?? 'sem nome'}" — fase ${st.phase}, tick ${st.tick}, salvo em ${new Date(r.envelope.savedAt).toLocaleString()}?\nO jogo atual (se houver) será substituído; o autosave atual vira backup.`);
    if (!ok) return;
    if (runtime && screen === 'game') { runtime.replaceState(load(JSON.stringify(st))); void runtime.save('auto'); setNotice('Save importado.'); return; }
    const rt = new GameRuntime(load(JSON.stringify(st)), settings);
    void rt.save('auto');
    start(rt);
  };

  const toMenu = async () => {
    if (runtime) await runtime.save('auto');
    runtime?.dispose();
    setRuntime(null);
    setView(null);
    setScreen('menu');
    setMenuPanel('main');
    setTestPanel(false); setSheet(false); setPaused(false);
  };

  const loadCheckpoint = async () => {
    if (!runtime) return;
    const r = await runtime.restoreCheckpoint();
    if (!r.ok) setNotice(r.reason);
    else setNotice('Checkpoint restaurado.');
  };

  useMenuNav(rootRef, screen !== 'game' || paused || sheet || !!view?.modal || view?.phase === 'evaluation' || view?.phase === 'ended');

  return (
    <div className="app" ref={rootRef}>
      {screen === 'game' && runtime && (
        <>
          <GameCanvas runtime={runtime} quality={settings.quality} />
          {view && <Hud view={view} runtime={runtime} settings={settings} onPause={() => runtime.pause('menu')} onSheet={() => { runtime.pause('sheet'); setSheet(true); }} />}
          {view && !paused && !sheet && <TouchControls runtime={runtime} settings={settings} view={view} />}
          {view && !runtime.isTestField && !paused && !sheet && <Coach view={view} runtime={runtime} settings={settings} />}
          <SpellFeed runtime={runtime} />
          {view && runtime.isTestField && !testPanel && view.phase !== 'ended' && <TestFieldBadge view={view} onOpen={openTestPanel} />}
          {veil && <div className="transition-veil" aria-hidden key={veil} />}
          {view && !paused && !sheet && !(runtime.isTestField && view.phase === 'ended') && <ModalView view={view} runtime={runtime} onNewGame={toMenu} onCheckpoint={loadCheckpoint} />}
          {view && runtime.isTestField && (testPanel || view.phase === 'ended') && <TestFieldPanel runtime={runtime} view={view} onClose={closeTestPanel} onExit={toMenu} />}
          {sheet && view && <SpellSheet view={view} runtime={runtime} onClose={() => { setSheet(false); runtime.resume(); }} />}
          {paused && !sheet && !testPanel && !(runtime.isTestField && view?.phase === 'ended') && (
            <PauseMenu
              runtime={runtime}
              reason={runtime.pauseReason}
              settings={settings}
              setSettings={setSettings}
              pwa={pwa}
              onResume={() => runtime.resume()}
              onMenu={toMenu}
              onImport={() => fileRef.current?.click()}
              onTestPanel={openTestPanel}
              notify={setNotice}
            />
          )}
        </>
      )}
      {screen === 'menu' && (
        <main className="menu">
          <div className="menu-card">
            <p className="kicker">Projeto de fã não oficial</p>
            <h1>Echoes of Fate</h1>
            <p className="subtitle">A Vigília Partida</p>
            {menuPanel === 'main' && (
              <nav className="menu-actions">
                {hasSave && <button data-nav autoFocus onClick={continueGame}>Continuar<small>{hasSave}</small></button>}
                <button data-nav autoFocus={!hasSave} onClick={newGame}>Nova trajetória</button>
                <button data-nav onClick={() => fileRef.current?.click()}>Importar save</button>
                <button data-nav onClick={startTestField}>Campo de testes<small>Aspectos e combate · sessão isolada</small></button>
                <button data-nav onClick={() => setMenuPanel('settings')}>Configurações</button>
                <button data-nav onClick={() => setMenuPanel('about')}>Sobre</button>
              </nav>
            )}
            {menuPanel === 'settings' && <SettingsPanel settings={settings} setSettings={setSettings} onBack={() => setMenuPanel('main')} />}
            {menuPanel === 'about' && (
              <div className="about">
                <p>Action RPG 2D top-down de sobrevivência inspirado nos conceitos de <em>Shadow Slave</em>, de Guiltythree. Projeto de fã não oficial, sem licença presumida e sem fins comerciais. Personagens, cenário, textos, arte e sons são originais e procedurais.</p>
                <p>Controles: WASD/setas move, mouse mira, clique esquerdo ataque leve, direito pesado, Ctrl bloqueia, Espaço esquiva, Shift corre, E interage, Tab ficha, Esc pausa. Gamepad e toque suportados.</p>
                <p className="build-id">Versão {__APP_VERSION__} · build {__BUILD_ID__}</p>
                <button data-nav onClick={() => setMenuPanel('main')}>Voltar</button>
              </div>
            )}
            <p className={`net ${pwa.online ? '' : 'off'}`}>{pwa.online ? (pwa.offlineReady ? 'Disponível offline' : 'Online') : 'Offline'}</p>
          </div>
        </main>
      )}
      {screen === 'creation' && <Creation onCreate={onCreate} onBack={() => setScreen('menu')} />}
      <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => { void importFile(e.target.files?.[0]); e.target.value = ''; }} />
      {notice && <div className="toast" role="status">{notice}</div>}
    </div>
  );
}
