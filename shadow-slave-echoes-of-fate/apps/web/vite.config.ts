import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')) as { version: string };
const gitSha = (() => { try { return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return process.env['VERCEL_GIT_COMMIT_SHA']?.slice(0, 7) ?? 'sem-git'; } })();
const BUILD_ID = `${pkg.version}+${gitSha}.${new Date().toISOString().slice(0, 10)}`;

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));

/**
 * Service worker versionado gerado no build: precache de todos os assets emitidos
 * (offline após o primeiro carregamento — XP-05). Sem dependência externa (workbox).
 */
function serviceWorkerPlugin(): Plugin {
  return {
    name: 'eof-service-worker',
    apply: 'build',
    generateBundle(_opts, bundle) {
      const files = Object.keys(bundle).filter((f) => !f.endsWith('.map'));
      const extra = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png', 'icons/icon.svg'];
      const urls = Array.from(new Set([...extra, ...files])).map((f) => (f === './' ? './' : `./${f}`));
      const version = createHash('sha256').update(files.sort().join('|')).digest('hex').slice(0, 12);
      const src = `/* Echoes of Fate — service worker gerado (${version}) */
const CACHE = 'eof-${version}';
const PRECACHE = ${JSON.stringify(urls)};
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)));
});
self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('eof-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    event.respondWith(caches.match('./index.html', { ignoreSearch: true }).then((hit) => hit || fetch(req)));
    return;
  }
  event.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  })));
});
`;
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: src });
      this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ version, build: BUILD_ID }) });
    },
  };
}

export default defineConfig({
  base: './',
  define: { __APP_VERSION__: JSON.stringify(pkg.version), __BUILD_ID__: JSON.stringify(BUILD_ID) },
  plugins: [react(), serviceWorkerPlugin()],
  resolve: {
    alias: {
      '@eof/engine': r('../../packages/engine/src/index.ts'),
      '@eof/content': r('../../packages/content/src/index.ts'),
      '@eof/visual': r('../../packages/visual/src/index.ts'),
    },
  },
  build: {
    target: 'es2020',
    sourcemap: false,
    chunkSizeWarningLimit: 2000,
    rollupOptions: {
      output: { manualChunks: (id) => (id.includes('node_modules/phaser') ? 'phaser' : id.includes('node_modules/react') ? 'react' : undefined) },
    },
  },
  server: { port: 5173, host: true },
  preview: { port: 4173, host: true },
});
