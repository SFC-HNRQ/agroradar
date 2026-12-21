import test from 'node:test';
import assert from 'node:assert/strict';
import { criaSync } from '../src/ui/sync.js';
import { estadoInicial } from '../src/core/store.js';

// Gist falso na memória: o mesmo "GitHub" para dois aparelhos.
function nuvem(tokenValido) {
  const gists = {}; let n = 0; const chamadas = [];
  const resp = (status, corpo) => ({ status, ok: status < 300, json: async () => corpo, text: async () => JSON.stringify(corpo) });
  const fetch = async (url, o = {}) => {
    const u = url.replace('https://api.github.com', ''), m = o.method || 'GET'; chamadas.push(m + ' ' + u);
    if (!o.headers || o.headers.Authorization !== 'Bearer ' + tokenValido) return resp(401, {});
    if (m === 'GET' && u.startsWith('/gists?')) return resp(200, Object.values(gists));
    const id = (u.match(/^\/gists\/(\w+)/) || [])[1];
    if (m === 'GET' && id) return gists[id] ? resp(200, gists[id]) : resp(404, {});
    if (m === 'POST') { const g = { id: 'g' + (++n), files: {} }; for (const k in JSON.parse(o.body).files) g.files[k] = { content: JSON.parse(o.body).files[k].content }; gists[g.id] = g; return resp(201, g); }
    if (m === 'PATCH') { const f = JSON.parse(o.body).files; for (const k in f) gists[id].files[k] = { content: f[k].content }; return resp(200, gists[id]); }
    return resp(400, {});
  };
  return { fetch, gists, chamadas };
}
function aparelho(net, token, senha) {
  const ar = {}, kv = {}; let estado = estadoInicial(); let relogio = 1000;
  const armazem = { getItem: k => (k in ar ? ar[k] : null), setItem: (k, v) => { ar[k] = v; }, removeItem: k => { delete ar[k]; } };
  const s = criaSync({ armazem, fetch: net.fetch, estado: () => estado, aplica: novo => { estado = novo; estado.lastModifiedAt = new Date(relogio++ * 1000).toISOString(); }, antes: async () => {}, kv: { get: async k => kv[k] || null, set: async (k, v) => { kv[k] = v; } }, agora: () => relogio++ });
  if (token) s.liga(token, senha);
  return { s, get estado() { return estado; }, edita: f => { f(estado); estado.lastModifiedAt = new Date(relogio++ * 1000).toISOString(); } };
}
const TOKEN = 'ghp_' + 'a'.repeat(30), SENHA = 'senha-forte-123';

test('primeiro aparelho cria o gist cifrado; o segundo recebe os dados', async () => {
  const net = nuvem(TOKEN), A = aparelho(net, TOKEN, SENHA), B = aparelho(net, TOKEN, SENHA);
  A.edita(e => { e.goals.push({ id: 'g1', titulo: 'Meta secreta XYZ' }); });
  const r1 = await A.s.sincroniza(); assert.equal(r1.ok, true); assert.equal(r1.subiu, true);
  assert.ok(!JSON.stringify(net.gists).includes('Meta secreta XYZ'), 'o conteúdo na nuvem está cifrado');
  const r2 = await B.s.sincroniza(); assert.equal(r2.ok, true); assert.equal(r2.mudouAqui, true);
  assert.deepEqual(B.estado.goals.map(g => g.id), ['g1']);
});
test('edições em itens diferentes nos dois aparelhos convergem', async () => {
  const net = nuvem(TOKEN), A = aparelho(net, TOKEN, SENHA), B = aparelho(net, TOKEN, SENHA);
  A.edita(e => { e.goals.push({ id: 'g1', titulo: 'Um' }); }); await A.s.sincroniza(); await B.s.sincroniza();
  A.edita(e => { e.goals.push({ id: 'g2', titulo: 'Do A' }); });
  B.edita(e => { e.goals.push({ id: 'g3', titulo: 'Do B' }); e.perfil.nome = 'Hen'; });
  await A.s.sincroniza(); await B.s.sincroniza(); await A.s.sincroniza();
  const ids = x => x.estado.goals.map(g => g.id).sort();
  assert.deepEqual(ids(A), ['g1', 'g2', 'g3']); assert.deepEqual(ids(B), ['g1', 'g2', 'g3']); assert.equal(A.estado.perfil.nome, 'Hen');
});
test('apagar em um aparelho vale no outro', async () => {
  const net = nuvem(TOKEN), A = aparelho(net, TOKEN, SENHA), B = aparelho(net, TOKEN, SENHA);
  A.edita(e => { e.goals.push({ id: 'g1', titulo: 'Um' }, { id: 'g2', titulo: 'Dois' }); }); await A.s.sincroniza(); await B.s.sincroniza();
  B.edita(e => { e.goals = e.goals.filter(g => g.id !== 'g1'); }); await B.s.sincroniza(); await A.s.sincroniza();
  assert.deepEqual(A.estado.goals.map(g => g.id), ['g2']);
});
test('aparelho vazio recebe a nuvem e não apaga nada dela', async () => {
  const net = nuvem(TOKEN), A = aparelho(net, TOKEN, SENHA);
  A.edita(e => { e.goals.push({ id: 'g1', titulo: 'Um' }); }); await A.s.sincroniza();
  const B = aparelho(net, TOKEN, SENHA); await B.s.sincroniza(); await B.s.sincroniza();
  assert.deepEqual(B.estado.goals.map(g => g.id), ['g1']);
  // B perde tudo (navegador apagou) mas ainda tem a base guardada: não pode propagar a perda
  B.edita(e => { Object.assign(e, estadoInicial()); e.lastModifiedAt = null; }); await B.s.sincroniza();
  assert.deepEqual(B.estado.goals.map(g => g.id), ['g1']); await A.s.sincroniza(); assert.deepEqual(A.estado.goals.map(g => g.id), ['g1']);
});
test('senha errada, chave recusada e sem conexão dão erros claros', async () => {
  const net = nuvem(TOKEN), A = aparelho(net, TOKEN, SENHA); A.edita(e => { e.goals.push({ id: 'g1', titulo: 'Um' }); }); await A.s.sincroniza();
  const errada = aparelho(net, TOKEN, 'outra-senha-123'); assert.equal((await errada.s.sincroniza()).erro, 'senha');
  const semToken = aparelho(nuvem('outro'), TOKEN, SENHA); assert.equal((await semToken.s.sincroniza()).erro, 'token');
  const off = aparelho({ fetch: async () => { throw new Error('offline'); } }, TOKEN, SENHA); assert.equal((await off.s.sincroniza()).erro, 'rede');
  assert.throws(() => aparelho(net, 'curto', SENHA), /incompleta/); assert.throws(() => aparelho(net, TOKEN, '123'), /8 caracteres/);
});
test('sem mudança nada é enviado de novo', async () => {
  const net = nuvem(TOKEN), A = aparelho(net, TOKEN, SENHA); A.edita(e => { e.goals.push({ id: 'g1', titulo: 'Um' }); }); await A.s.sincroniza();
  const antes = net.chamadas.filter(c => c.startsWith('PATCH') || c.startsWith('POST')).length; const r = await A.s.sincroniza();
  assert.equal(r.ok, true); assert.equal(r.subiu, false); assert.equal(net.chamadas.filter(c => c.startsWith('PATCH') || c.startsWith('POST')).length, antes);
});
