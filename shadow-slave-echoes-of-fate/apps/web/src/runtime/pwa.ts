/**
 * Registro do service worker e estado offline/atualização (doc 23 — PWA).
 * A atualização só é ativada a pedido do jogador, num menu seguro, após salvar (QA-25).
 */
export interface PwaStatus { online: boolean; updateReady: boolean; offlineReady: boolean }

type Fn = (s: PwaStatus) => void;
const listeners = new Set<Fn>();
const status: PwaStatus = { online: typeof navigator === 'undefined' ? true : navigator.onLine, updateReady: false, offlineReady: false };
let waiting: ServiceWorker | null = null;

const notify = () => { for (const l of listeners) l({ ...status }); };

export function onPwa(fn: Fn): () => void { listeners.add(fn); fn({ ...status }); return () => listeners.delete(fn); }

export function registerPwa(): void {
  window.addEventListener('online', () => { status.online = true; notify(); });
  window.addEventListener('offline', () => { status.online = false; notify(); });
  if (!('serviceWorker' in navigator) || import.meta.env.DEV) return;
  navigator.serviceWorker.register('./sw.js').then((reg) => {
    if (reg.active) { status.offlineReady = true; notify(); }
    const track = (w: ServiceWorker | null) => {
      if (!w) return;
      w.addEventListener('statechange', () => {
        if (w.state === 'installed') {
          if (navigator.serviceWorker.controller) { waiting = w; status.updateReady = true; } else status.offlineReady = true;
          notify();
        }
        if (w.state === 'activated') { status.offlineReady = true; notify(); }
      });
    };
    if (reg.waiting && navigator.serviceWorker.controller) { waiting = reg.waiting; status.updateReady = true; notify(); }
    track(reg.installing);
    reg.addEventListener('updatefound', () => track(reg.installing));
  }).catch(() => { /* sem SW (ex.: http sem localhost): jogo segue online */ });
}

/** Ativa a nova versão (chamar somente após salvar). */
export function applyUpdate(): void {
  if (!waiting) return;
  navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), { once: true });
  waiting.postMessage('SKIP_WAITING');
}
