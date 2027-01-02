/* Guarda os arquivos do app para funcionar sem internet. Não guarda as respostas do usuário. */
const CACHE = 'd21-v3';
const ARQS = ['./', 'index.html', 'app.css', 'config.js', 'dias.js', 'livro.js', 'app.js', 'manifest.webmanifest', 'icones/icone-192.png', 'icones/icone-512.png', 'icones/marca.png', 'icones/apple-touch-icon.png', 'img/capa.jpg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQS))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request, {cache: 'no-cache'}).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)).catch(() => {}); return r; }).catch(() => caches.match(e.request)));
});
