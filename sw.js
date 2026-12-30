// Guarda o app no aparelho para abrir sem internet. A versão é trocada pelo script de montagem.
const CACHE = 'marcenaria-7';
const FILES = ["./", "app.css", "app.js", "calc.js", "cena.js", "icon-180.png", "icon-192.png", "icon-512.png", "lib/OrbitControls.js", "lib/RoomEnvironment.js", "lib/barlow-latin-400-normal.woff2", "lib/barlow-latin-500-normal.woff2", "lib/barlow-latin-600-normal.woff2", "lib/barlow-semi-condensed-latin-600-normal.woff2", "lib/barlow-semi-condensed-latin-700-normal.woff2", "lib/three.min.js", "manifest.webmanifest", "nuvem.js"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => fetch(f, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(f); return c.put(f, r); })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.indexOf('marcenaria-') === 0 && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// Só os arquivos do próprio app; as chamadas ao GitHub passam direto.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
