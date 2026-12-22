// Radar vivo: conferência de links (com internet falsa), robots.txt, mudanças, relatório e painel de atualizações.
import test from 'node:test';
import assert from 'node:assert/strict';
import { textoVisivel, robotsPermite, decideLink, hostForaDaLista, verificaLinks, consulta } from '../tools/radar-lib.mjs';
import { estadoInicial, normalizaEstado } from '../src/core/store.js';
import { montarContexto } from '../src/core/ctx.js';
import { resumoRadar, chaveDispensa, dispensaChave, situacaoDoRelatorio } from '../src/core/radar-saude.js';
import { ACOES_RADAR } from '../src/acoes-radar.js';
import { mescla3 } from '../src/core/merge3.js';
import { buscaDiarios } from '../tools/diarios-rede.mjs';
import { viewAtualizacoes } from '../src/views/radar-painel.js';

const H = '2026-12-21';
const resp = (status, corpo, tipo) => ({ ok: status < 400, status, url: '', headers: { get: k => (k.toLowerCase() === 'content-type' ? tipo || 'text/html' : null) }, text: async () => corpo || '', body: null });

test('textoVisivel ignora scripts, estilos e etiquetas', () => {
  assert.equal(textoVisivel('<html><style>a{}</style><script>var x=1</script><body><h1>Edital  ABERTO</h1><!-- c --><p>Prazo&nbsp;até 10/01</p></body>'), 'edital aberto prazo até 10/01');
});

test('robots.txt: bloqueia só o que pede e respeita a regra mais específica', () => {
  const r = 'User-agent: *\nDisallow: /privado\nAllow: /privado/publico\n\nUser-agent: outrobot\nDisallow: /';
  assert.equal(robotsPermite(r, '/vagas'), true);
  assert.equal(robotsPermite(r, '/privado/x'), false);
  assert.equal(robotsPermite(r, '/privado/publico/a'), true);
  assert.equal(robotsPermite('User-agent: *\nDisallow: /', '/qualquer'), false);
  assert.equal(robotsPermite('User-agent: *\nDisallow:', '/qualquer'), true);
  assert.equal(robotsPermite('', '/x'), true);
});

test('LinkedIn, Gupy, Indeed e links de busca nunca são consultados', () => {
  ['https://www.linkedin.com/jobs/1', 'https://empresa.gupy.io/x', 'https://br.indeed.com/vagas', 'https://www.google.com/search?q=x'].forEach(u => assert.equal(hostForaDaLista(u), true, u));
  assert.equal(hostForaDaLista('https://www.esalq.usp.br/x'), false);
});

test('decideLink: erro isolado não alarma; duas falhas seguidas sim; 404 vale na hora; recuperou limpa', () => {
  let r = decideLink(null, { http: 200, hash: 'a' }, '2026-12-01');
  assert.equal(r.ok, true);
  r = decideLink(r, { erro: 'sem resposta' }, '2026-12-08'); assert.equal(r.ok, true); assert.equal(r.falhas, 1);
  r = decideLink(r, { erro: 'sem resposta' }, '2026-12-15'); assert.equal(r.ok, false); assert.equal(r.desde, '2026-12-15');
  r = decideLink(r, { http: 200, hash: 'a' }, H); assert.equal(r.ok, true); assert.equal(r.desde, null); assert.equal(r.falhas, 0);
  assert.equal(decideLink(r, { http: 404 }, H).ok, false);
  const gov = decideLink(decideLink(null, { erro: 'sem resposta em 20 s' }, '2026-12-08'), { erro: 'sem resposta em 20 s' }, '2026-12-15');
  assert.equal(gov.bloqueado, true, 'site que nunca respondeu ao robô não vira quebrado'); assert.notEqual(gov.ok, false);
  const some = decideLink(null, { erro: 'ENOTFOUND' }, '2026-12-08'); assert.equal(decideLink(some, { erro: 'ENOTFOUND' }, '2026-12-09').falhas, 1, 'mesma semana conta uma vez');
  assert.equal(decideLink(some, { erro: 'ENOTFOUND' }, '2026-12-15').ok, false, 'domínio que sumiu por duas semanas é quebrado');
  assert.equal(decideLink(r, { http: 403 }, H).bloqueado, true);
  assert.equal(decideLink(r, { http: 403 }, H).ok, true, 'bloqueio não apaga o que se sabia');
});

test('decideLink: mudança só na segunda observação; página que muda sempre vira "instável" e deixa de avisar', () => {
  let r = decideLink(null, { http: 200, hash: 'a' }, '2026-12-01'); assert.equal(r.mudouEm, null);
  r = decideLink(r, { http: 200, hash: 'a' }, '2026-12-08'); assert.equal(r.mudouEm, null);
  r = decideLink(r, { http: 200, hash: 'b' }, '2026-12-15'); assert.equal(r.mudouEm, '2026-12-15'); assert.equal(r.instavel, false);
  r = decideLink(r, { http: 200, hash: 'c' }, '2026-12-22'); r = decideLink(r, { http: 200, hash: 'd' }, '2026-12-29');
  assert.equal(r.instavel, true);
  r = decideLink(r, { http: 200, hash: 'd' }, '2027-01-05'); assert.equal(r.instavel, false, 'estabilizou');
});

test('consulta: tenta de novo uma vez e devolve o hash do texto, não do HTML', async () => {
  let n = 0;
  const f = async () => { n++; if (n === 1) throw new Error('queda'); return resp(200, '<p>Olá   mundo</p><script>1</script>'); };
  const a = await consulta('https://x.org/a', { fetch: f, esperaRetryMs: 0 });
  const b = await consulta('https://x.org/a', { fetch: async () => resp(200, '<div>olá mundo</div>'), esperaRetryMs: 0 });
  assert.equal(a.http, 200); assert.equal(a.hash, b.hash);
});

test('verificaLinks: quebrado, mudou, robots e bloqueio entram no relatório certo', async () => {
  const paginas = { 'https://a.org/ok': '<p>v1</p>', 'https://b.org/sumiu': null, 'https://c.org/muda': '<p>v2</p>', 'https://d.org/privado/x': '<p>x</p>', 'https://e.org/bloq': 'BLOQ' };
  const f = async (url) => {
    const u = new URL(url);
    if (u.pathname === '/robots.txt') return u.host === 'd.org' ? resp(200, 'User-agent: *\nDisallow: /privado') : resp(404);
    const corpo = paginas[url];
    if (corpo === null) return resp(404);
    if (corpo === 'BLOQ') return resp(403);
    return resp(200, corpo);
  };
  const alvos = Object.keys(paginas).map((u, i) => ({ id: 'o' + i, nome: 'Vaga ' + i, url: u }));
  const antes = { 'https://c.org/muda': { hash: 'antigo', ok: true, falhas: 0, mudancas: 0 }, 'https://b.org/sumiu': { ok: true, hash: 'x', falhas: 1, mudancas: 0 } };
  const r = await verificaLinks(alvos, antes, H, { fetch: f, esperaMs: 0, esperaRetryMs: 0 });
  assert.equal(r.resumo.quebrados, 1); assert.equal(r.resumo.mudaram, 1); assert.equal(r.resumo.bloqueados, 2); assert.equal(r.resumo.robots, 1);
  assert.deepEqual(r.avisos.map(a => a.tipo + ':' + a.id).sort(), ['mudou:o2', 'quebrado:o1']);
  assert.ok(r.estado['https://a.org/ok'].hash);
});

const ctxCom = (rel, st) => { const c = montarContexto(st || estadoInicial(), H); c.radar = rel; return c; };

test('resumoRadar: tudo calculado pela data de hoje e pelo relatório; dispensar some até mudar', () => {
  const st = estadoInicial();
  const base = montarContexto(st, H);
  const alvo = base.opps.find(o => o.status === 'No Radar' && o.sourceUrl && (!o.lastVerified || o.lastVerified < '2026-12-19'));
  const rel = { geradoEm: '2026-12-20', avisos: [{ tipo: 'quebrado', id: alvo.id, nome: 'X', url: alvo.sourceUrl, http: 404, desde: '2026-12-20' }, { tipo: 'mudou', id: alvo.id, nome: 'X', url: alvo.sourceUrl, mudouEm: '2026-12-19' }],
    candidatos: [{ org: 'Diário de Piracicaba', role: 'A conferir: estágio', kind: 'vaga-aberta', sourceUrl: 'https://diario.exemplo.org/1', city: 'Piracicaba', foundAt: H }] };
  let r = resumoRadar(ctxCom(rel, st), H);
  assert.equal(r.quebrados.length, 1); assert.equal(r.mudaram.length, 1); assert.equal(r.candidatos.length, 1);
  assert.equal(r.sit.tom, 'em-dia');
  dispensaChave(st, chaveDispensa('link', alvo.id, '2026-12-20'));
  r = resumoRadar(ctxCom(rel, st), H); assert.equal(r.quebrados.length, 0);
  rel.avisos[0].desde = '2026-12-27'; r = resumoRadar(ctxCom(rel, st), H); assert.equal(r.quebrados.length, 1, 'volta quando o problema é outro');
  st.oppOverlay[alvo.id] = { lastVerified: '2026-12-21' };
  r = resumoRadar(ctxCom(rel, st), H); assert.equal(r.mudaram.length, 0, 'conferir depois da mudança resolve o aviso');
  assert.equal(situacaoDoRelatorio({ geradoEm: '2026-12-01' }, H).tom, 'atrasado');
  assert.equal(situacaoDoRelatorio({ geradoEm: null }, H).tom, 'nunca');
});

test('prazo que passou aparece só para vaga ainda "No Radar"; Encerrar e Manter resolvem', () => {
  const st = estadoInicial(), amanha = '2026-12-22', o = montarContexto(st, amanha).oppsById['2026-spaguas-edital']; // prazo 21/12
  const noDia = hora => { const c = ctxCom({}, st); c.agora = new Date(2026, 11, 21, hora, 0); return resumoRadar(c, H).vencidas.some(x => x.id === o.id); };
  assert.equal(noDia(12), false, 'no dia do prazo, antes das 18h, ainda vale'); assert.equal(noDia(22), true, 'depois da hora do edital, já fechou');
  let r = resumoRadar(ctxCom({}, st), amanha); assert.ok(r.vencidas.some(x => x.id === o.id));
  dispensaChave(st, chaveDispensa('venc', o.id, o.deadline));
  r = resumoRadar(ctxCom({}, st), amanha); assert.ok(!r.vencidas.some(x => x.id === o.id));
  const st2 = estadoInicial(); st2.oppOverlay[o.id] = { status: 'Preparando' };
  assert.equal(resumoRadar(ctxCom({}, st2), amanha).vencidas.some(x => x.id === o.id), false, 'quem já está preparando não é cobrado');
});

test('radar-aceita leva a pista para a Caixa como rascunho e dispensa o aviso; radar-dispensa limita a 400', () => {
  const st = estadoInicial();
  const cand = { org: 'Diário Oficial de Piracicaba (2026-12-20)', role: 'A conferir: processo seletivo', kind: 'vaga-aberta', sourceUrl: 'https://diario.exemplo.org/1', city: 'Piracicaba', foundAt: H };
  const c = ctxCom({ candidatos: [cand] }, st);
  const e = { state: st, ctx: () => c };
  const r = ACOES_RADAR['radar-aceita']({ url: cand.sourceUrl }, e);
  assert.ok(r.salva); assert.equal(st.inbox.length, 1); assert.equal(st.inbox[0].rascunho, true); assert.equal(st.inbox[0].verificationStatus, 'hipotese');
  assert.equal(resumoRadar(ctxCom({ candidatos: [cand] }, st), H).candidatos.length, 0);
  assert.ok(ACOES_RADAR['radar-aceita']({ url: 'https://nao-existe.org' }, e).msg);
  for (let i = 0; i < 450; i++) ACOES_RADAR['radar-dispensa']({ t: 'link', id: 'a' + i, ref: '' }, e);
  assert.equal(st.radarDispensados.length, 400);
  assert.deepEqual(ACOES_RADAR['radar-dispensa']({ t: 'invalido', id: 'x' }, e), {});
});

test('dispensados sobrevivem a importar/normalizar e se juntam entre aparelhos sem repetir', () => {
  const a = estadoInicial(); a.radarDispensados = ['link:1'];
  assert.deepEqual(normalizaEstado(JSON.parse(JSON.stringify(a))).radarDispensados, ['link:1']);
  const b = estadoInicial(); b.radarDispensados = ['link:1', 'cand:2']; const c = estadoInicial(); c.radarDispensados = ['link:1', 'mud:3'];
  const m = mescla3(a, b, c).resultado || mescla3(a, b, c);
  const lista = (m.estado || m).radarDispensados;
  assert.deepEqual([...lista].sort(), ['cand:2', 'link:1', 'mud:3']);
});

test('painel: textos escapados, sem relatório mostra aguardando, com relatório mostra as seções', () => {
  const st = estadoInicial();
  let h = viewAtualizacoes(ctxCom({ geradoEm: null }, st), {});
  assert.match(h, /ainda não rodou/); assert.match(h, /radar-anim/); assert.match(h, /npm run radar/);
  const rel = { geradoEm: '2026-12-21', links: { verificados: 10, ok: 8, quebrados: 1, bloqueados: 1, foraDaLista: 4 }, diarios: { consultas: 28, falhas: 0 }, avisos: [],
    candidatos: [{ org: '<img src=x onerror=alert(1)>', role: 'A conferir', kind: 'vaga-aberta', sourceUrl: 'https://diario.exemplo.org/1', city: 'Piracicaba', foundAt: H }] };
  h = viewAtualizacoes(ctxCom(rel, st), {});
  assert.match(h, /Novidades nos diários oficiais \(1\)/); assert.ok(!h.includes('<img src=x'), 'HTML do relatório não pode virar marcação');
  assert.match(h, /Levar para a Caixa/); assert.match(h, /28 consultas/);
});

test('diários: se a API está fora do alcance, para cedo e diz o motivo', async () => {
  let n = 0;
  const f = async () => { n++; const e = new TypeError('fetch failed'); e.cause = { code: 'ENOTFOUND' }; throw e; };
  const r = await buscaDiarios({ fetch: f, hoje: H, esperaMs: 0 });
  assert.equal(r.parou, true); assert.equal(n, 6); assert.equal(r.amostraErro, 'ENOTFOUND'); assert.equal(r.rascunhos.length, 0);
  const ok = await buscaDiarios({ fetch: async () => ({ ok: true, status: 200, json: async () => ({ gazettes: [{ territory_name: 'Piracicaba', date: H, url: 'https://d.exemplo.org/1', excerpts: ['estágio'] }] }) }), hoje: H, esperaMs: 0, cidades: { Piracicaba: '3538709' }, palavras: ['estágio'] });
  assert.equal(ok.rascunhos.length, 1); assert.equal(ok.parou, false);
});
