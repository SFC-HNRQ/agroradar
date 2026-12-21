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
ok(erros.length === 0, 'sem erros de JavaScript' + (erros.length ? ': ' + erros[0] : ''));
await b.close(); srv.close();
console.log(falhas ? falhas + ' falha(s).' : 'Web: tudo certo.'); process.exit(falhas ? 1 : 0);
