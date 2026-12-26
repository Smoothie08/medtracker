// Permite abrir la app sin internet. Con conexión, trae siempre la versión más nueva.
const CACHE = 'burbuja-2';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'bagel.woff2', 'figtree.woff2', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k.startsWith('burbuja-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; });
    if (!saved) return net;
    // Si la red tarda más de 2 s, abre con lo guardado.
    return Promise.race([net.catch(() => saved), new Promise(r => setTimeout(() => r(saved), 2000))]);
  })());
});
