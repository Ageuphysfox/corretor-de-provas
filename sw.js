// Uso sem internet: tenta a rede (para receber atualizações) e cai para a cópia guardada.
// O prefixo "corretor-" evita mexer no cache de outros apps do mesmo endereço.
const CACHE = 'corretor-v12';
const FILES = ['./', 'manifest.webmanifest', 'cartao-resposta.pdf', 'cartao-resposta.png', 'icone-192.png', 'icone-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('corretor-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const net = fetch(e.request).then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; });
    try {
      return await Promise.race([net, new Promise((_, no) => setTimeout(no, 3000))]);
    } catch (err) {
      return (await cache.match(e.request, { ignoreSearch: true })) || net;
    }
  })());
});
