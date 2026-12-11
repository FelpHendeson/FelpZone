// Crônicas do Herói das Alagoas: funciona offline depois da primeira visita.
const CACHE = 'maguinho-v13';
const CORE = ['./', './index.html','./game.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const same = url.origin === location.origin;
  const font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!same && !font) return;
  // Página e código: busca a versão nova primeiro e só usa a guardada sem internet.
  // Imagens e fontes: usa a guardada na hora e atualiza em segundo plano.
  const fresh = same && (req.mode === 'navigate' || /\.(html|js|webmanifest)$/.test(url.pathname) || url.pathname.endsWith('/'));
  e.respondWith(
    caches.open(CACHE).then(async c => {
      const hit = await c.match(req, { ignoreSearch: same });
      const net = fetch(req, fresh ? { cache: 'no-cache' } : undefined)
        .then(res => { if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone()); return res; });
      if (fresh) return net.catch(() => hit || c.match('./index.html'));
      return hit || net.catch(() => hit);
    })
  );
});
