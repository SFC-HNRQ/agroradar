// sw.js — deixa o AgroRadar abrir sem internet. Página: rede primeiro (3 s), cópia guardada se falhar; ícones: cópia primeiro.
const CACHE = 'agroradar-__VERSION__';
const ARQUIVOS = ['./', './index.html', './manifest.webmanifest', './icone-192.png', './icone-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.indexOf('agroradar-') === 0 && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
function redeComPrazo(req, ms) {
  return new Promise((ok, falha) => { const t = setTimeout(() => falha(new Error('demorou')), ms); fetch(req).then(r => { clearTimeout(t); ok(r); }, e => { clearTimeout(t); falha(e); }); });
}
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(redeComPrazo(r, 3000).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', cp)); } return res; }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(m => m || fetch(r)));
});
/* EOF:sw */
