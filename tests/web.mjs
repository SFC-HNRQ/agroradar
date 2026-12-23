// tests/web.mjs — versão instalável: service worker, uso sem internet e atualização. Serve dist/web numa porta local.
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const require = createRequire(import.meta.url);
const pw = require('playwright');
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', 'dist/web');
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
const troca = {}; let demora = 0; // para simular versão nova e internet lenta
const srv = http.createServer(async (q, r) => {
  if (demora) await new Promise(ok => setTimeout(ok, demora));
  const f = path.join(raiz, q.url.split('?')[0] === '/' ? 'index.html' : q.url.split('?')[0]);
  const nome = path.basename(f); if (nome in troca) { r.writeHead(troca[nome] === null ? 500 : 200, { 'content-type': tipos[path.extname(f)] }); r.end(troca[nome] || ''); return; }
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

// Abertura imediata e aviso de versão nova
{
  const meu = JSON.parse(fs.readFileSync(path.join(raiz, 'versao.json'), 'utf8')), pagina = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
  const cartao = () => p.evaluate(() => { const e = document.getElementById('novidade'); return e.className === 'on' ? e.innerText : ''; });
  const build = () => p.evaluate(() => document.querySelector('meta[name="agroradar-build"]').content);
  const abreDeNovo = async () => { await p.goto(url); await p.waitForSelector('#app *'); await p.waitForTimeout(700); };
  ok(/^[0-9a-f]{12}$/.test(meu.build) && (await build()) === meu.build, 'a página carrega o mesmo build do versao.json');
  await abreDeNovo(); ok((await cartao()) === '', 'sem versão nova, nenhum cartão');
  demora = 2500; const t0 = Date.now(); await p.goto(url, { waitUntil: 'commit' }); await p.waitForSelector('#app nav.lado'); const ms = Date.now() - t0; demora = 0;
  ok(ms < 1500, 'internet lenta: abre da cópia guardada (' + ms + ' ms, com o site levando 2,5 s)');
  await p.waitForTimeout(3200);
  const nova = JSON.stringify({ versao: '99.0.0', build: 'aaaaaaaaaaaa', itens: ['Item <img src=x onerror=1> novo'] });
  troca['versao.json'] = nova; troca['index.html'] = pagina.slice(0, 5000);
  await abreDeNovo(); ok((await cartao()) === '' && (await p.evaluate(async () => (await (await caches.match('./index.html')).text()).length)) === pagina.length, 'página nova pela metade não substitui a cópia boa');
  troca['index.html'] = pagina.split(meu.build).join('aaaaaaaaaaaa');
  await abreDeNovo(); const txt = await cartao();
  ok(/Versão 99\.0\.0 pronta/.test(txt) && txt.includes('<img src=x') && (await p.locator('#novidade img').count()) === 0, 'versão nova: cartão com as novidades, texto escapado');
  await p.click('#novidade [data-act=nova-fecha]'); await p.evaluate(() => window.__agroradar.nova.confere()); await p.waitForTimeout(300);
  ok((await cartao()) === '', 'Depois: não insiste na mesma sessão');
  await p.evaluate(() => window.__agroradar.nova.confere(true)); await p.waitForTimeout(400);
  await Promise.all([p.waitForNavigation(), p.click('#novidade [data-act=nova-aplica]')]); await p.waitForSelector('#app *'); await p.waitForTimeout(500);
  ok((await build()) === 'aaaaaaaaaaaa' && (await p.evaluate(() => window.__agroradar.state.compact === true)), 'Atualizar agora: abre a versão nova com os dados intactos');
  troca['versao.json'] = JSON.stringify({ versao: meu.versao, build: 'bbbbbbbbbbbb', itens: meu.itens }); troca['index.html'] = pagina.split(meu.build).join('bbbbbbbbbbbb');
  await abreDeNovo(); ok(/O radar tem dados novos/.test(await cartao()), 'mesma versão com build novo: avisa só dos dados do radar');
  delete troca['versao.json']; delete troca['index.html']; await abreDeNovo(); await abreDeNovo();
  ok((await build()) === meu.build, 'volta à versão publicada');
  await p.evaluate(() => { localStorage.setItem('agroradar_versao_vista', '1.0.0'); }); await abreDeNovo();
  ok(/Você está na versão/.test(await cartao()), 'depois de atualizar, mostra o que mudou uma vez'); await p.click('#novidade [data-act=nova-fecha]');
  await abreDeNovo(); ok((await cartao()) === '', 'e não repete na próxima abertura');
}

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
