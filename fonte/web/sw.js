// Guarda o app no aparelho para abrir sem internet. A versão é trocada pelo script de montagem.
const CACHE = 'marcenaria-__VERSAO__';
const FILES = __ARQUIVOS__;
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => fetch(f, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(f); return c.put(f, r); })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.indexOf('marcenaria-') === 0 && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// Só os arquivos do próprio app; as chamadas ao GitHub passam direto.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
