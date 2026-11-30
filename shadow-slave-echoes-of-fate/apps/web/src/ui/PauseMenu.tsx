import { useState } from 'react';
import type { GameRuntime, PauseReason } from '../runtime/GameRuntime';
import type { Settings } from '../runtime/settings';
import { exportSave } from '../runtime/storage';
import { applyUpdate, type PwaStatus } from '../runtime/pwa';
import { SettingsPanel } from './SettingsPanel';

const REASON: Record<string, string> = {
  menu: 'Jogo pausado.',
  blur: 'Pausado: a janela perdeu o foco.',
  hidden: 'Pausado: o jogo foi para segundo plano. Nada avançou enquanto você esteve fora.',
  gamepad: 'Pausado: o controle foi desconectado. Reconecte ou continue no teclado/toque.',
  contextlost: 'Pausado: o contexto gráfico foi perdido. O visual será reconstruído a partir do estado salvo.',
  sheet: 'Pausado.',
};

/** Pausa total (UX-06): retorno sempre explícito. Update do PWA só daqui, após salvar (QA-25). */
export function PauseMenu({ runtime, reason, settings, setSettings, pwa, onResume, onMenu, onImport, onTestPanel, notify }: {
  runtime: GameRuntime; reason: PauseReason; settings: Settings; setSettings: (s: Settings) => void; pwa: PwaStatus;
  onResume: () => void; onMenu: () => void; onImport: () => void; notify: (t: string) => void;
  onTestPanel: () => void;
}) {
  const [panel, setPanel] = useState<'main' | 'settings'>('main');
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="pause-title">
      <div className="panel pause">
        {panel === 'main' ? (
          <>
            <h2 id="pause-title">Pausa</h2>
            <p className="fine">{REASON[reason ?? 'menu']}</p>
            <nav className="menu-actions">
              <button data-nav autoFocus onClick={onResume}>Continuar</button>
              {runtime.isTestField && <button data-nav onClick={onTestPanel}>Painel de testes</button>}
              {!runtime.isTestField && <>
              <button data-nav onClick={async () => notify((await runtime.save('manual')) ? 'Jogo salvo neste dispositivo.' : `Falha ao salvar: ${runtime.saveError}`)}>Salvar</button>
              <button data-nav onClick={async () => { await runtime.save('manual'); const how = await exportSave(runtime.state, runtime.profile); notify(how === 'shared' ? 'Save compartilhado.' : 'Save exportado como arquivo .json.'); }}>Exportar save</button>
              <button data-nav onClick={onImport}>Importar save</button>
              </>}
              <button data-nav onClick={() => setPanel('settings')}>Configurações</button>
              {pwa.updateReady && <button data-nav onClick={async () => { await runtime.save('manual'); applyUpdate(); }}>Atualizar jogo (salva antes)</button>}
              <button data-nav onClick={onMenu}>{runtime.isTestField ? 'Sair do campo de testes' : 'Salvar e sair para o menu'}</button>
            </nav>
            <p className="fine">{runtime.isTestField ? 'Sessão temporária: autosave e progresso de campanha desativados neste campo.' : 'O navegador pode limpar dados locais. Exporte o save periodicamente para levá-lo entre PC e celular.'}</p>
            <p className="build-id">Build {__BUILD_ID__}</p>
            <p className={`net ${pwa.online ? '' : 'off'}`}>{pwa.online ? 'Online' : 'Offline'}{pwa.offlineReady ? ' · disponível offline' : ''}</p>
          </>
        ) : <SettingsPanel settings={settings} setSettings={setSettings} onBack={() => setPanel('main')} />}
      </div>
    </div>
  );
}
