// tests/web.mjs — versão instalável: service worker, uso sem internet e atualização. Serve dist/web numa porta local.
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const require = createRequire(import.meta.url);
const pw = require('playwright');
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', 'dist/web');
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
const srv = http.createServer((q, r) => {
  const f = path.join(raiz, q.url.split('?')[0] === '/' ? 'index.html' : q.url.split('?')[0]);
  if (!f.startsWith(raiz) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f));
}).listen(0);
const url = 'http://127.0.0.1:' + srv.address().port + '/';
let falhas = 0; const ok = (c, m) => { console.log((c ? 'ok    ' : 'FALHA ') + m); if (!c) falhas++; };
const b = await pw.chromium.launch(); const c = await b.newContext(); const p = await c.newPage();
// Compartilhar e selo não existem no Chromium de teste: simulados aqui para provar a ligação.
await c.addInitScript(() => {
  window.__chamadas = { share: [], selo: [] };
  navigator.canShare = d => !!(d && d.files && d.files.length);
  navigator.share = async d => { window.__chamadas.share.push(d.files[0].name + '|' + d.files[0].type + '|' + d.files[0].size); };
  navigator.setAppBadge = async n => { window.__chamadas.selo.push(n); };
  navigator.clearAppBadge = async () => { window.__chamadas.selo.push(0); };
});
const erros = []; p.on('pageerror', e => erros.push(e.message));
await p.goto(url); await p.waitForSelector('#app *');
ok(await p.evaluate(() => !!document.querySelector('link[rel=manifest]')), 'página web tem manifesto');
await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(300);
ok(await p.evaluate(async () => (await caches.keys()).some(k => k.startsWith('agroradar-')) && !!(await caches.match('./index.html'))), 'service worker guardou o app');
await c.setOffline(true);
await p.reload(); await p.waitForSelector('#app *', { timeout: 8000 }).catch(() => {});
ok(await p.evaluate(() => !!document.querySelector('#app nav.lado') && document.title.includes('AgroRadar')), 'sem internet: o app abre');
await p.evaluate(() => { window.__agroradar.executa('compacto', {}); });
ok(await p.evaluate(() => window.__agroradar.state.compact === true), 'sem internet: o app funciona e salva');
await c.setOffline(false);
await p.evaluate(() => { location.hash = '#/voce'; }); await p.waitForSelector('button[data-act=backup-compartilha]');
await p.click('button[data-act=backup-compartilha]'); await p.waitForTimeout(300);
const sh = await p.evaluate(() => window.__chamadas.share);
ok(sh.length === 1 && /^agroradar-backup-\d{4}-\d{2}-\d{2}\.json\|application\/json\|[1-9]/.test(sh[0]), 'Compartilhar recebe o arquivo .json do backup');
ok(await p.evaluate(() => window.__agroradar.state.lastBackupAt !== null), 'concluir o Compartilhar conta como backup feito');
await p.evaluate(() => { const a = window.__agroradar; a.executa('alvo-modelo', {}); location.hash = '#/hoje'; }); await p.waitForTimeout(400);
ok(await p.evaluate(() => window.__chamadas.selo.length >= 1), 'selo do ícone é atualizado com as pendências do dia');

// Sincronização entre dois aparelhos (dois contextos isolados) com um GitHub simulado
{
  const gists = {}; let nId = 0;
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
  const TOKEN = 'ghp_' + 'b'.repeat(30);
  const rota = async r => {
    const q = r.request(), u = new URL(q.url()).pathname + new URL(q.url()).search, m = q.method();
    if (m === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
    if (q.headers().authorization !== 'Bearer ' + TOKEN) return r.fulfill({ status: 401, headers: cors, body: '{}' });
    const id = (u.match(/^\/gists\/(\w+)/) || [])[1], js = b => r.fulfill({ status: 200, headers: { ...cors, 'content-type': 'application/json' }, body: JSON.stringify(b) });
    if (m === 'GET' && u.startsWith('/gists?')) return js(Object.values(gists));
    if (m === 'GET' && id) return js(gists[id]);
    if (m === 'POST') { const g = { id: 'g' + (++nId), files: {} }; const f = q.postDataJSON().files; for (const k in f) g.files[k] = { content: f[k].content }; gists[g.id] = g; return js(g); }
    if (m === 'PATCH') { const f = q.postDataJSON().files; for (const k in f) gists[id].files[k] = { content: f[k].content }; return js(gists[id]); }
    return r.fulfill({ status: 400, headers: cors, body: '{}' });
  };
  const abre = async () => { const cx = await b.newContext(); await cx.route('https://api.github.com/**', rota); const pg = await cx.newPage(); pg.on('pageerror', e => erros.push('sync: ' + e.message)); await pg.goto(url); await pg.waitForSelector('#app *'); return { cx, pg }; };
  const liga = async pg => { await pg.evaluate(() => { location.hash = '#/voce'; }); await pg.waitForSelector('form[data-form=sync-liga]'); await pg.fill('input[name=token]', TOKEN); await pg.fill('input[name=senha]', 'senha-teste-123'); await pg.fill('input[name=senha2]', 'senha-teste-123'); await pg.click('form[data-form=sync-liga] button[type=submit]'); await pg.waitForFunction(() => window.__agroradar.ui.sync && window.__agroradar.ui.sync.ultimo > 0, null, { timeout: 15000 }); };
  const A = await abre(), B = await abre();
  await A.pg.evaluate(() => { window.__agroradar.state.perfil.nome = 'Da nuvem'; window.__agroradar.executa('alvo-modelo', {}); });
  await liga(A.pg);
  ok(Object.keys(gists).length === 1 && !JSON.stringify(gists).includes('Da nuvem'), 'sincronização cria um gist e o conteúdo está cifrado');
  await liga(B.pg);
  ok(await B.pg.evaluate(() => window.__agroradar.state.perfil.nome === 'Da nuvem' && window.__agroradar.state.targets.length > 0), 'segundo aparelho recebe os dados do primeiro');
  ok(await B.pg.evaluate(() => window.__agroradar.copias().includes('antes de sincronizar')), 'antes de aceitar dados de fora, guarda uma cópia');
  await B.pg.evaluate(() => { window.__agroradar.state.destino = 'agtech-digital'; window.__agroradar.executa('compacto', {}); });
  await B.pg.evaluate(() => window.__agroradar.executa('sync-agora', {})); await B.pg.waitForTimeout(1500);
  await A.pg.evaluate(() => window.__agroradar.executa('sync-agora', {})); await A.pg.waitForTimeout(1500);
  ok(await A.pg.evaluate(() => window.__agroradar.state.destino === 'agtech-digital' && window.__agroradar.state.compact === true), 'mudança feita no segundo aparelho chega ao primeiro');
  ok(!(await A.pg.evaluate(() => JSON.stringify(window.__agroradar.state)).then(t => /ghp_b/.test(t))), 'a chave do GitHub não entra nos dados do app');
  await A.cx.close(); await B.cx.close();
}
await b.close(); srv.close();
ok(erros.length === 0, 'sem erros de JavaScript' + (erros.length ? ': ' + erros[0] : ''));
console.log(falhas ? falhas + ' falha(s).' : 'Web: tudo certo.'); process.exit(falhas ? 1 : 0);
