// Crônicas do Herói das Alagoas: funciona offline depois da primeira visita.
const CACHE = 'maguinho-v18';
const CORE = ['./', './index.html','./game.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png',
  // pixel art: personagens, monstros, ataques (-atq), objetos (obj-) e chão (chao-)
  './sprites/aldeao-0.png', './sprites/aldeao-1.png', './sprites/aldeao-2.png', './sprites/aldeao-3.png', './sprites/bat-atq.png', './sprites/bat.png', './sprites/chao-0.png', './sprites/chao-1.png', './sprites/chao-10.png', './sprites/chao-11.png', './sprites/chao-2.png', './sprites/chao-3.png', './sprites/chao-4.png', './sprites/chao-5.png', './sprites/chao-6.png', './sprites/chao-7.png', './sprites/chao-8.png', './sprites/chao-9.png', './sprites/ghost-atq.png', './sprites/ghost.png', './sprites/lich-atq.png', './sprites/lich.png', './sprites/mago-basica.png', './sprites/mago-fogo.png', './sprites/mago-gelo.png', './sprites/mago-raio.png', './sprites/mush-atq.png', './sprites/mush.png', './sprites/obj-arvore-0.png', './sprites/obj-arvore-1.png', './sprites/obj-arvore-2.png', './sprites/obj-arvore-3.png', './sprites/obj-arvore-seca.png', './sprites/obj-barraca-0.png', './sprites/obj-barraca-1.png', './sprites/obj-barril.png', './sprites/obj-caixote.png', './sprites/obj-casa-0.png', './sprites/obj-casa-1.png', './sprites/obj-casa-2.png', './sprites/obj-cogumelo-0.png', './sprites/obj-cogumelo-1.png', './sprites/obj-cogumelo-2.png', './sprites/obj-fonte.png', './sprites/obj-guilda.png', './sprites/obj-lampiao.png', './sprites/obj-pilar.png', './sprites/obj-placa-0.png', './sprites/obj-placa-1.png', './sprites/obj-poco.png', './sprites/obj-ponte.png', './sprites/obj-quadro.png', './sprites/obj-rocha-0.png', './sprites/obj-rocha-1.png', './sprites/obj-torre.png', './sprites/obj-tumulo-0.png', './sprites/obj-tumulo-1.png', './sprites/ogre-atq.png', './sprites/ogre.png', './sprites/prefeito.png', './sprites/pylon-atq.png', './sprites/pylon.png', './sprites/skel-atq.png', './sprites/skel.png', './sprites/slime-atq.png', './sprites/slime.png', './sprites/wolf-atq.png', './sprites/wolf.png'];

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
