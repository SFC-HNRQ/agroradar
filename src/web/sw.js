// sw.js — o AgroRadar abre na hora a partir da cópia guardada e procura versão nova por trás, sem segurar a tela.
// versao.json é pequeno: só quando o "build" muda é que a página inteira é baixada de novo.
const CACHE = 'agroradar-__VERSION__';
const PAGINA = './index.html', SELO = './versao.json';
const ARQUIVOS = [PAGINA, SELO, './manifest.webmanifest', './icone-192.png', './icone-512.png', './apple-touch-icon.png'];
const semCopia = u => new Request(u, { cache: 'reload' }); // pula o cache do navegador: o site guarda por 10 minutos
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS.map(semCopia))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.indexOf('agroradar-') === 0 && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

async function guardada(u) { return (await (await caches.open(CACHE)).match(u)) || caches.match(u); }

// Troca a cópia só se a página nova chegou inteira e é a que o versao.json anunciou. Wi-Fi com tela de login ou publicação pela metade não estragam a cópia boa.
async function baixaSeMudou() {
  const c = await caches.open(CACHE);
  const tem = await c.match(SELO).then(r => (r ? r.json() : null)).catch(() => null);
  try {
    const r = await fetch(semCopia(SELO)); if (!r.ok) throw new Error('HTTP ' + r.status);
    const novo = await r.clone().json(); if (!novo || !novo.build) throw new Error('selo sem build');
    if (tem && tem.build === novo.build) return tem;
    const p = await fetch(semCopia(PAGINA)), texto = await p.clone().text();
    if (!p.ok || texto.indexOf('content="' + novo.build + '"') < 0) throw new Error('página nova ainda não chegou');
    await c.put(PAGINA, p); await c.put(SELO, r);
    return novo;
  } catch (e) { return Object.assign({}, tem, { falhou: true }); }
}
let andando = null;
function procura() { if (!andando) andando = baixaSeMudou().finally(() => { andando = null; }); return andando; }

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin) return;
  if (r.mode === 'navigate') {
    if (!/\/(index\.html)?$/.test(u.pathname)) return; // outros arquivos do site abrem normalmente
    e.waitUntil(procura());
    e.respondWith(guardada(PAGINA).then(m => m || fetch(r)));
    return;
  }
  e.respondWith(caches.match(r).then(m => m || fetch(r)));
});
// A página pergunta "qual é a versão mais nova?" e recebe o selo pela porta que mandou.
self.addEventListener('message', e => { const porta = e.ports && e.ports[0]; if (e.data === 'confere' && porta) e.waitUntil(procura().then(v => porta.postMessage(v))); });

// ---------- Notificação com o app fechado ----------
// O robô manda só o sinal do dia; o texto vem da agenda que o app deixou no IndexedDB deste aparelho. O sistema exige mostrar algo a cada sinal.
function leAgenda() {
  return new Promise(ok => {
    const r = indexedDB.open('agroradar-snaps');
    r.onupgradeneeded = () => { r.transaction.abort(); }; // o banco ainda não existe: não cria um pela metade
    r.onerror = () => ok(null);
    r.onsuccess = () => {
      const bd = r.result, fim = v => { bd.close(); ok(v); };
      try { const g = bd.transaction('espelho').objectStore('espelho').get('kv:avisos'); g.onsuccess = () => { try { fim(JSON.parse(g.result.json)); } catch (e) { fim(null); } }; g.onerror = () => fim(null); } catch (e) { fim(null); }
    };
  });
}
function montaAviso(agenda, hoje, reserva) {
  const doDia = agenda && agenda.ligado && agenda.dias && agenda.dias[hoje]; if (doDia) return doDia;
  const p = agenda && agenda.ligado && (agenda.proximos || []).find(x => x.d >= hoje);
  if (p) return { t: 'Nada vence hoje', b: 'A próxima data é ' + p.d.slice(8) + '/' + p.d.slice(5, 7) + ': ' + p.t + '.', u: p.u };
  return reserva && reserva.t ? reserva : { t: 'AgroRadar', b: 'Abra para ver a sua semana.', u: 'avisos' };
}
self.addEventListener('push', e => {
  let m = {}; try { m = e.data ? e.data.json() : {}; } catch (x) { m = {}; }
  const d = new Date(), hoje = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  e.waitUntil(leAgenda().then(a => { const n = montaAviso(a, hoje, m.reserva); return self.registration.showNotification(String(n.t).slice(0, 80), { body: String(n.b || '').slice(0, 240), icon: './icone-192.png', badge: './icone-192.png', tag: 'dia-' + hoje, data: { u: String(n.u || 'avisos') } }); }));
});
self.addEventListener('notificationclick', e => {
  const u = (e.notification.data && e.notification.data.u) || 'avisos'; e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    if (l.length) { l[0].postMessage({ tipo: 'abre', u: u }); return l[0].focus(); }
    return self.clients.openWindow('./?abre=' + encodeURIComponent(u));
  }));
});
/* EOF:sw */
