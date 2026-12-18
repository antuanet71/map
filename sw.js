/* Mapa de aula · service worker
   Solo guarda en caché los archivos de la propia app para que funcione sin internet.
   No envía nada a ningún sitio y no atiende peticiones a otros dominios.
   Al abrir la app pide la página a su propio servidor (si hay conexión) para estar al día;
   si no hay conexión, usa la copia guardada. */
const CACHE = 'mapa-de-aula-f7da4a615e01';
const FILES = ['manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/favicon-32.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES).then(() => c.add(new Request('./?sw=1', { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const fromCache = req => caches.match(req, { ignoreSearch: true }).then(hit => hit || caches.match('./', { ignoreSearch: true }));
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return; // nada de otros dominios
  if (req.mode === 'navigate') {
    // la página: primero la del servidor (máx. 4 s); sin conexión, la guardada
    e.respondWith(Promise.race([
      fetch(req).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put('./', copy)); } return r; }),
      new Promise((_, no) => setTimeout(no, 4000))
    ]).catch(() => fromCache(req)));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req)));
});
