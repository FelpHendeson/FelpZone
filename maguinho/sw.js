// Crônicas do Herói das Alagoas: funciona offline depois da primeira visita.
const CACHE = 'maguinho-v66';
const CORE = ['./', './index.html', './js/erros.js', './dados/pacote.js', './js/dados.js', './js/mundo.js', './js/combate.js', './js/circulos.js', './js/monstros.js', './js/laco.js', './js/anima.js', './js/interface.js', './js/cenas.js', './js/torre.js', './js/ordens.js', './js/lugares.js', './js/classes.js', './js/arte-classes.js', './js/furtivo.js', './js/caso.js', './game.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './fonts/pixelify-latin.woff2', './fonts/pixelify-latin-ext.woff2',
  // pixel art: personagens, monstros, ataques (-atq), objetos (obj-) e chão (chao-)
  './sprites/aldeao-0.png', './sprites/aldeao-1.png', './sprites/aldeao-2.png', './sprites/aldeao-3.png', './sprites/obj-solar.png', './sprites/obj-biblioteca.png', './sprites/obj-quartel.png', './sprites/obj-forja.png', './sprites/obj-vigia.png', './sprites/obj-galinheiro.png', './sprites/obj-espantalho.png', './sprites/obj-boneco.png', './sprites/obj-armas.png', './sprites/obj-feno.png', './sprites/obj-cripta.png', './sprites/obj-covil.png', './sprites/bichos.png', './sprites/bat-atq.png', './sprites/bat.png', './sprites/chao-0.png', './sprites/chao-1.png', './sprites/chao-10.png', './sprites/chao-11.png', './sprites/chao-2.png', './sprites/chao-3.png', './sprites/chao-4.png', './sprites/chao-5.png', './sprites/chao-6.png', './sprites/chao-7.png', './sprites/chao-8.png', './sprites/chao-9.png', './sprites/classe-arqueiro.png', './sprites/classe-assassino.png', './sprites/classe-cavaleiro.png', './sprites/classe-espadachim.png', './sprites/ghost-atq.png', './sprites/ghost.png', './sprites/lich-atq.png', './sprites/lich.png', './sprites/mago-basica.png', './sprites/mago-fogo.png', './sprites/mago-gelo.png', './sprites/mago-necro.png', './sprites/mago-raio.png', './sprites/mush-atq.png', './sprites/mush.png', './sprites/obj-arvore-0.png', './sprites/obj-arvore-1.png', './sprites/obj-arvore-2.png', './sprites/obj-arvore-3.png', './sprites/obj-arvore-seca.png', './sprites/obj-barraca-0.png', './sprites/obj-barraca-1.png', './sprites/obj-barril.png', './sprites/obj-caixote.png', './sprites/obj-casa-0.png', './sprites/obj-casa-1.png', './sprites/obj-casa-2.png', './sprites/obj-cogumelo-0.png', './sprites/obj-cogumelo-1.png', './sprites/obj-cogumelo-2.png', './sprites/obj-fonte.png', './sprites/obj-guilda.png', './sprites/obj-lampiao.png', './sprites/obj-pilar.png', './sprites/obj-placa-0.png', './sprites/obj-placa-1.png', './sprites/obj-poco.png', './sprites/obj-ponte.png', './sprites/obj-quadro.png', './sprites/obj-rocha-0.png', './sprites/obj-rocha-1.png', './sprites/obj-torre.png', './sprites/obj-tumulo-0.png', './sprites/obj-tumulo-1.png', './sprites/ogre-atq.png', './sprites/ogre.png', './sprites/prefeito.png', './sprites/pylon-atq.png', './sprites/pylon.png', './sprites/skel-atq.png', './sprites/skel.png', './sprites/slime-atq.png', './sprites/slime.png', './sprites/wolf-atq.png', './sprites/wolf.png'];

// Instala tudo de uma vez, sempre do servidor (sem cópia velha do navegador).
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Abre na hora pelo que está guardado, com ou sem internet. Antes o app esperava a
// rede responder para abrir, e no celular com sinal fraco o atalho ficava preso na
// tela de abertura. Cada versão nova (CACHE) chega inteira pelo install acima.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const same = url.origin === location.origin;
  if (!same) return;
  if (url.pathname.endsWith('/sw.js')) return;
  if (url.pathname.endsWith('/editor.html')) return; // a tela de edição dos dados só funciona com internet
  if (url.pathname.startsWith('/api/')) return; // contas e saves vêm sempre do servidor: guardados aqui, ficariam velhos e passariam de uma conta para outra
  e.respondWith(
    caches.open(CACHE).then(async c => {
      const nav = req.mode === 'navigate' && /\/(index\.html)?$/.test(url.pathname);
      const hit = nav ? (await c.match('./')) || (await c.match('./index.html'))
                      : await c.match(req, { ignoreSearch: true });
      const net = () => fetch(req).then(res => {
        if (res && !nav && res.ok) c.put(req, res.clone());
        return res;
      });
      if (hit) return hit;
      return net().catch(() => nav ? c.match('./') : Response.error());
    })
  );
});
