// Sessão de estudo, áreas de foco, trilha seguida, boas-vindas e lista curta do Radar (partes puras).
import test from 'node:test';
import assert from 'node:assert/strict';
import { novaSessao, pausaSessao, maisTempo, minutosDaSessao, restanteMs, relogio, crescimento, leSessao } from '../src/core/sessao.js';
import { alternaFoco, focosDe, oppEmFoco, pesosDeObjetivo, MAX_FOCOS } from '../src/core/foco.js';
import { resumoDaArea, areasOrdenadas } from '../src/core/areas.js';
import { trilhaAtiva, trilhasOrdenadas, estudoDeHoje } from '../src/core/trilhas-calc.js';
import { capacidadeDoRitmo, ritmoAtual, RITMOS } from '../src/views/boas-vindas.js';
import { ACOES_ESTUDO as A, FORMS_ESTUDO, MUDANCAS_ESTUDO } from '../src/acoes-estudo.js';
import { viewCategoria } from '../src/views/categorias.js';
import { painelTopico, buscasDoTopico } from '../src/views/topico.js';
import { saneiaColecao } from '../src/core/sanea.js';
import { montarContexto } from '../src/core/ctx.js';
import { estadoInicial, normalizaEstado, exportarJSON, importarJSON } from '../src/core/store.js';
import { mescla3 } from '../src/core/merge3.js';

const H = '2026-12-23', MIN = 60000, T0 = Date.parse('2026-12-23T10:00:00Z');
function app(state) {
  const guarda = {}, e = { state: state || estadoInicial(), ui: {} };
  e.ctx = () => montarContexto(e.state, H);
  e.armazenamento = { setItem: (k, v) => { guarda[k] = v; }, removeItem: k => { delete guarda[k]; } }; e.guarda = guarda; return e;
}
const topico = e => e.ctx().topics[0].id;

test('sessão: pausa não conta, tempo esquecido não passa da duração, mais 10 min não dá tempo de graça', () => {
  let s = novaSessao('t', 25, T0);
  assert.equal(minutosDaSessao(s, T0 + 10 * MIN), 10); assert.equal(relogio(restanteMs(s, T0 + 10 * MIN)), '15:00');
  s = pausaSessao(s, T0 + 10 * MIN); assert.equal(minutosDaSessao(s, T0 + 60 * MIN), 10);
  s = pausaSessao(s, T0 + 60 * MIN); assert.equal(minutosDaSessao(s, T0 + 65 * MIN), 15);
  assert.equal(minutosDaSessao(s, T0 + 600 * MIN), 25); assert.equal(restanteMs(s, T0 + 600 * MIN), 0);
  const m = maisTempo(s, 10, T0 + 600 * MIN); assert.equal(minutosDaSessao(m, T0 + 600 * MIN), 25); assert.equal(relogio(restanteMs(m, T0 + 600 * MIN)), '10:00');
  assert.equal(crescimento(novaSessao('t', 25, T0), T0), 0); assert.equal(crescimento(novaSessao('t', 25, T0), T0 + 99 * MIN), 4);
  assert.equal(novaSessao('t', 'x', T0).dur, 25); assert.equal(novaSessao('t', 9999, T0).dur, 180);
});

test('sessão guardada: só volta se for válida, recente e de um tópico que existe', () => {
  const ok = JSON.stringify(novaSessao('t', 25, T0)), tem = { t: {} };
  assert.equal(leSessao(ok, T0 + MIN, tem).topicId, 't');
  for (const ruim of [null, '', '{', '[]', '"x"', JSON.stringify({ topicId: 't', dur: 1e9, ini: T0, parado: 0 }), JSON.stringify({ topicId: 't', dur: 25, ini: T0 + 9 * MIN, parado: 0 })]) assert.equal(leSessao(ruim, T0 + MIN, tem), null);
  assert.equal(leSessao(ok, T0 + 13 * 60 * MIN, tem), null); assert.equal(leSessao(ok, T0 + MIN, {}), null);
});

test('sessão no app: uma por vez, menos de 1 minuto não registra, nota fecha o bloco do plano sem contar em dobro', () => {
  const e = app(), id = topico(e), outro = e.ctx().topics[1].id;
  A['sessao-ini']({ id, min: 25 }, e); assert.ok(e.guarda.agroradar_sessao);
  assert.match(A['sessao-fim']({}, e).msg, /Menos de 1 minuto/); assert.equal(e.state.studyLog.length, 0);
  A['sessao-ini']({ id, min: 25 }, e); e.ui.sessao.ini -= 12 * MIN;
  assert.match(A['sessao-ini']({ id: outro, min: 25 }, e).msg, /já tem uma sessão/); assert.equal(e.ui.sessao.topicId, id);
  e.state.plan.push({ id: 'b1', date: H, topicId: id, min: 30, kind: 'estudo', done: false });
  A['sessao-nota']({ nota: 9 }, e); assert.ok(e.ui.sessao);
  A['sessao-fim']({}, e); A['sessao-nota']({ nota: 3 }, e);
  assert.equal(e.state.studyLog.reduce((s, l) => s + l.minutes, 0), 12); assert.equal(e.state.plan[0].done, true);
  assert.equal(e.ui.sessao, null); assert.equal(e.guarda.agroradar_sessao, undefined);
  assert.deepEqual(A['sessao-ini']({ id: 'nao-existe', min: 25 }, e), {}); assert.equal(e.ui.sessao, null);
});

test('foco: até 3 áreas, sem trocar sozinho; puxa a trilha sugerida e o Radar', () => {
  const e = app(), ids = e.ctx().map.clusters.map(c => c.id);
  assert.equal(alternaFoco(e.state, ids[0]), 'entrou'); alternaFoco(e.state, ids[1]); alternaFoco(e.state, ids[2]);
  assert.equal(alternaFoco(e.state, ids[3]), 'cheio'); assert.equal(focosDe(e.ctx()).length, MAX_FOCOS); assert.equal(alternaFoco(e.state, ids[0]), 'saiu');
  for (const c of e.ctx().map.clusters) {
    const x = app(); x.state.focos = [c.id]; const ctx = x.ctx(), t = trilhaAtiva(ctx).trilha;
    const servem = trilhasOrdenadas(ctx).some(r => r.trilha.nos.some(n => ctx.nodesById[n].cluster === c.id));
    if (servem) assert.ok(t.nos.some(n => ctx.nodesById[n].cluster === c.id), 'a trilha sugerida passa pela área em foco: ' + c.id);
    assert.equal(areasOrdenadas(ctx)[0].area.id, c.id);
  }
  assert.ok(pesosDeObjetivo({ objetivos: ['concurso'] }).concurso > pesosDeObjetivo({ objetivos: ['concurso'] }).estagio);
});

test('trilha seguida vence a sugestão e volta a ser sugerida ao deixar de seguir', () => {
  const e = app(), sug = trilhaAtiva(e.ctx()).trilha.id, outra = trilhasOrdenadas(e.ctx()).find(r => r.trilha.id !== sug).trilha.id;
  A['trilha-segue']({ id: outra }, e); assert.equal(trilhaAtiva(e.ctx()).trilha.id, outra); assert.ok(estudoDeHoje(e.ctx()));
  A['trilha-segue']({ id: '' }, e); assert.equal(trilhaAtiva(e.ctx()).trilha.id, sug);
  e.state.trilhaAtiva = 'sumiu-do-catalogo'; assert.equal(trilhaAtiva(e.ctx()).trilha.id, sug);
});

test('áreas: números batem com os dados e vaga em espera não conta', () => {
  const ctx = app().ctx();
  for (const c of ctx.map.clusters) { const r = resumoDaArea(ctx, c.id); assert.equal(r.topicos, ctx.topics.filter(t => ctx.nodesById[t.node].cluster === c.id).length); assert.ok(r.vagas.every(v => !v.o.espera)); }
  assert.equal(resumoDaArea(ctx, 'nada'), null);
});

test('boas-vindas: ritmo vira minutos por dia e é reconhecido de volta', () => {
  for (const r of RITMOS) { const s = estadoInicial(); s.capacity = capacidadeDoRitmo(r[0]); assert.equal(Object.values(s.capacity).reduce((a, b) => a + b, 0), r[0] * 60); assert.equal(ritmoAtual(s), r[0]); }
});

test('tópico: link só https, nota vazia não deixa sujeira, texto do usuário sai escapado, leitura do estado limpa o lixo', () => {
  const e = app(), id = topico(e), f = FORMS_ESTUDO['topico-link'];
  for (const u of ['http://a.com', 'javascript:alert(1)', 'nada']) assert.match(f({ id, titulo: 'x', url: u }, e).msg, /https/);
  assert.deepEqual(e.state.topicos, {});
  f({ id, titulo: '', url: 'https://exemplo.org/a' }, e); assert.equal(e.state.topicos[id].links[0].t, 'exemplo.org');
  f({ id, titulo: '<img src=x onerror=1>', url: 'https://exemplo.org/b' }, e); MUDANCAS_ESTUDO['topico-nota']('<b>oi</b>', { id }, e);
  const html = painelTopico(e.ctx(), id, (t, s) => t + (s || '')); assert.ok(!html.includes('<img') && !html.includes('<b>oi'));
  A['topico-link-del']({ id, i: 0 }, e); assert.equal(e.state.topicos[id].links.length, 1);
  A['topico-link-del']({ id, i: 0 }, e); MUDANCAS_ESTUDO['topico-nota']('', { id }, e); assert.equal(e.state.topicos[id], undefined);
  for (const b of buscasDoTopico(e.ctx(), e.ctx().topicsById[id])) assert.equal(new URL(b[1]).protocol, 'https:');
  const st = saneiaColecao('topicos', { a: { nota: 5, links: [{ t: 'x', u: 'javascript:1' }] }, b: 'lixo', c: { nota: 'ok', links: [{ t: 'y', u: 'https://y.org' }] } }).ok;
  assert.ok(!JSON.stringify(st).includes('javascript')); assert.equal(st.c.links.length, 1); assert.deepEqual(saneiaColecao('focos', [1, 'agua']).ok, ['agua']); assert.ok(Array.isArray(saneiaColecao('objetivos', null).ok));
});

test('Radar no celular: uma linha por vaga, 5 por grupo, prazo mais perto primeiro e nada some da conta', () => {
  const ctx = app().ctx(), cel = Object.assign({}, ctx, { mobile: true });
  for (const cat of ['estagio', 'concurso', 'universidade']) {
    const pc = viewCategoria(ctx, {}, cat), m = viewCategoria(cel, {}, cat), conta = (h, x) => h.split(x).length - 1;
    const todos = conta(pc, 'class="rcard"'); assert.ok(todos > 0); assert.ok(conta(m, 'class="rl"') <= todos);
    const mais = {}; for (const x of m.matchAll(/data-act="radar-mais" data-g="([^"]+)"/g)) mais[x[1]] = true;
    assert.equal(conta(viewCategoria(cel, { radarMais: mais }, cat), 'class="rl"'), todos, cat);
  }
  const e = app(); e.state.focos = ['agua']; assert.ok(e.ctx().opps.some(o => oppEmFoco(e.ctx(), o)));
});

test('dados: versão anterior abre sem perder nada; dois aparelhos somam foco, notas e links; backup leva tudo', () => {
  const velho = estadoInicial(); for (const k of ['topicos', 'focos', 'objetivos', 'trilhaAtiva', 'boasVindas']) delete velho[k];
  velho.studyLog.push({ id: 'l1', date: H, topicId: 'x', minutes: 30, kind: 'estudo', nota: 3 });
  const n = normalizaEstado(JSON.parse(JSON.stringify(velho))); assert.equal(n.studyLog.length, 1); assert.deepEqual(n.topicos, {}); assert.deepEqual(n.focos, []);
  const copia = () => JSON.parse(JSON.stringify(n)), cel = copia(), pc = copia(), ids = app().ctx().map.clusters.map(c => c.id);
  cel.focos = ids.slice(0, 3); pc.focos = ids.slice(2, 5); cel.topicos.t1 = { nota: 'do celular', links: [{ t: 'a', u: 'https://a.org' }] }; pc.topicos.t2 = { nota: 'do pc', links: [] };
  const j = normalizaEstado(mescla3(copia(), cel, pc).estado), e = app(j); assert.equal(j.topicos.t1.nota, 'do celular'); assert.equal(j.topicos.t2.nota, 'do pc');
  assert.equal(focosDe(e.ctx()).length, 3); assert.equal(alternaFoco(e.state, focosDe(e.ctx())[0]), 'saiu'); assert.equal(e.state.focos.length, 2);
  const volta = importarJSON(exportarJSON(j)), st = volta.state || volta.estado || volta; assert.equal(st.topicos.t1.links[0].u, 'https://a.org');
});
