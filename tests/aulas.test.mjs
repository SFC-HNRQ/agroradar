// Aulas e treino: dados completos e com fonte, correção na hora, caderno de erros e nada contado em dobro.
import test from 'node:test';
import assert from 'node:assert/strict';
import { AULAS, QUESTOES_PRONTAS, aulaDe, achaQuestao, aulaVelha } from '../src/core/aulas.js';
import { montaMistura, questoesErradas, placarQuestoes, notaSugerida, fechaTreino, novoTreino } from '../src/core/treino.js';
import { montaSimulado, corrigeSimulado } from '../src/core/questoes.js';
import { ACOES_TREINO as T } from '../src/acoes-treino.js';
import { ACOES_ESTUDO as A } from '../src/acoes-estudo.js';
import { blocoAula, negritos, listaDeAulas } from '../src/views/aula.js';
import { viewTreino } from '../src/views/treino.js';
import { viewSessao } from '../src/views/sessao.js';
import { saneiaColecao } from '../src/core/sanea.js';
import { mescla3 } from '../src/core/merge3.js';
import { montarContexto } from '../src/core/ctx.js';
import { estadoInicial, normalizaEstado } from '../src/core/store.js';

const H = '2026-12-23', CAR = 'sig-car.car-sicar-app-e-reserva-legal';
function app(state) {
  const e = { state: state || estadoInicial(), ui: {}, armazenamento: { setItem() {}, removeItem() {} } };
  e.ctx = () => montarContexto(e.state, H); return e;
}
function responde(e, certas) { // responde o treino inteiro: as primeiras `certas` corretas, o resto erradas
  const t = e.ui.treino; for (let i = 0; i < t.ids.length; i++) { const q = achaQuestao(e.state, t.ids[i]); T['treino-resp']({ k: i < certas ? q.gabarito : (q.gabarito + 1) % 4 }, e); T['treino-prox']({}, e); }
}

test('aulas: tópicos existem, 5 a 15 questões cada, fonte https, data de conferência e textos completos', () => {
  const topicos = app().ctx().topicsById, vistos = new Set(), ids = new Set();
  assert.ok(AULAS.length >= 13);
  for (const a of AULAS) {
    assert.ok(!ids.has(a.id)); ids.add(a.id); assert.match(a.conferido, /^\d{4}-\d\d-\d\d$/); assert.ok(a.ideia.length > 40 && a.min >= 3 && a.blocos.length && a.atencao.length && a.caso.length === 2, a.id);
    for (const t of a.ids) { assert.ok(topicos[t], t); assert.ok(!vistos.has(t), 'um tópico, uma aula: ' + t); vistos.add(t); }
    for (const f of a.fontes) { assert.match(f[1], /^(https:\/\/[a-z0-9.-]*(gov\.br|leg\.br|embrapa\.br|usp\.br|inpe\.br|baciaspcj\.org\.br|mapbiomas\.org|copernicus\.eu|developers\.google\.com|r4ds\.hadley\.nz|sistemafaep\.org\.br|tjsp\.jus\.br|dronesense\.com\.br)|http:\/\/www\.leb\.esalq\.usp\.br)\//, 'fonte oficial ou de pesquisa: ' + f[1]); assert.ok(f[2]); }
    assert.ok(a.questoes.length >= 5 && a.questoes.length <= 15, a.id); if (a.tabela) for (const l of a.tabela.linhas) assert.equal(l.length, a.tabela.cab.length, a.id);
  }
});

test('questões prontas: uma certa, sem repetir alternativa, com explicação e artigo; o gabarito não tem padrão', () => {
  const pos = [0, 0, 0, 0], enun = new Set(); let longa = 0;
  for (const q of QUESTOES_PRONTAS) {
    assert.equal(q.alternativas.length, 4, q.id); assert.ok(q.alternativas[q.gabarito]); assert.equal(new Set(q.alternativas.map(x => x.toLowerCase())).size, 4, q.id);
    assert.ok(q.comentario.length > 20 && q.ref.length > 5, q.id); assert.ok(!enun.has(q.enunciado)); enun.add(q.enunciado); assert.ok(!/alternativa [a-d]\b|letra [a-d]\b/i.test(q.comentario), q.id);
    pos[q.gabarito]++; const t = q.alternativas.map(x => x.length), m = Math.max(...t); if (t[q.gabarito] === m && t.filter(x => x === m).length === 1) longa++;
  }
  const n = QUESTOES_PRONTAS.length; assert.ok(pos.every(p => p > n * 0.15 && p < n * 0.35), 'posições: ' + pos); assert.ok(longa < n * 0.4, 'a certa não pode ser sempre a mais comprida: ' + longa);
});

test('treino do tópico: a primeira resposta vale, registra uma vez e o erro vai para o caderno e para a revisão', () => {
  const e = app(); e.state.mastery[CAR] = { card: { S: 20, D: 5, reps: 2, lapses: 0, last: '2026-12-01', due: '2027-01-20' }, hits: 0, total: 0 };
  e.ui.painel = { tipo: 'topico', id: CAR }; T['treino-topico']({ id: CAR }, e); assert.equal(e.ui.treino.ids.length, 5); assert.equal(e.ui.painel, null);
  T['treino-prox']({}, e); assert.equal(e.ui.treino.i, 0, 'não passa sem responder');
  const q0 = achaQuestao(e.state, e.ui.treino.ids[0]); T['treino-resp']({ k: (q0.gabarito + 1) % 4 }, e); T['treino-resp']({ k: q0.gabarito }, e); assert.notEqual(e.ui.treino.resp[q0.id], q0.gabarito, 'não dá para trocar depois de ver');
  delete e.ui.treino.resp[q0.id]; responde(e, 3); assert.equal(e.ui.treino.fim, true);
  assert.deepEqual([e.state.quizLog.length, e.state.quizLog[0].hits, e.state.quizLog[0].total], [1, 3, 5]); assert.equal(e.state.mastery[CAR].card.due, '2026-12-24'); assert.equal(questoesErradas(e.state).length, 2);
  T['treino-refaz']({}, e); assert.equal(e.ui.treino.ids.length, 2); responde(e, 2); assert.equal(questoesErradas(e.state).length, 0);
  T['treino-sai']({}, e); assert.deepEqual(e.ui.painel, { tipo: 'topico', id: CAR }, 'volta para a folha do tópico'); assert.equal(e.state.quizLog.length, 2, 'sair depois do fim não registra de novo');
  assert.equal(e.state.studyLog.reduce((s, l) => s + l.minutes, 0), 0, 'questão não vira minuto de estudo');
});

test('sair no meio guarda só o que foi respondido; sair sem responder não guarda nada', () => {
  const e = app(); T['treino-topico']({ id: CAR }, e); assert.deepEqual(T['treino-sai']({}, e), {}); assert.equal(e.state.quizLog.length, 0);
  T['treino-topico']({ id: CAR }, e); T['treino-resp']({ k: 0 }, e); const r = T['treino-sai']({}, e); assert.equal(r.salva, true); assert.equal(e.state.quizLog[0].total, 1); assert.equal(e.ui.treino, null);
});

test('dentro da sessão: a nota do fim agenda a revisão, com sugestão vinda das questões', () => {
  const e = app(); A['sessao-ini']({ id: CAR, min: 25 }, e); e.ui.sessao.ini -= 10 * 60000;
  T['treino-topico']({ id: CAR }, e); responde(e, 5); T['treino-sai']({}, e); assert.equal(e.state.studyLog.length, 0, 'o treino não cria registro de estudo');
  A['sessao-fim']({}, e); assert.match(viewSessao(e.ctx(), e.ui, Date.now()), /5 de 5[\s\S]*class="btn sug"[^>]*data-nota="3"/);
  A['sessao-nota']({ nota: 3 }, e); assert.equal(e.state.studyLog.length, 1); assert.equal(e.state.mastery[CAR].card.reps, 1); assert.equal(e.state.mastery[CAR].total, 5);
  assert.deepEqual([notaSugerida(5, 5), notaSugerida(3, 5), notaSugerida(1, 5), notaSugerida(0, 0)], [3, 2, 1, 0]);
});

test('aula que serve a dois tópicos conta para o tópico em que você treinou', () => {
  const e = app(), a = AULAS.find(x => x.ids.length > 1), id = a.ids[1]; T['treino-topico']({ id }, e); responde(e, 5); assert.equal(e.state.mastery[id].total, 5); assert.equal(e.state.mastery[a.ids[0]], undefined);
});

test('mistura traz as erradas primeiro e as nunca vistas depois; simulado funciona sem importar nada', () => {
  const e = app(), s = e.state, er = [QUESTOES_PRONTAS[7].id, QUESTOES_PRONTAS[30].id], ce = QUESTOES_PRONTAS.slice(10, 20).map(q => q.id);
  s.qhist = {}; er.forEach(i => { s.qhist[i] = { ok: 0, d: '2026-12-20', n: 1 }; }); ce.forEach(i => { s.qhist[i] = { ok: 1, d: '2026-12-22', n: 1 }; });
  const m = montaMistura(s, 10, null, () => 0.5); assert.equal(m.length, 10); assert.equal(new Set(m).size, 10); er.forEach(i => assert.ok(m.includes(i))); ce.forEach(i => assert.ok(!m.includes(i)));
  assert.deepEqual(placarQuestoes(s, QUESTOES_PRONTAS.map(q => q.id)), { total: QUESTOES_PRONTAS.length, feitas: 12, certas: 10 });
  const ids = montaSimulado(s, 10, null); assert.equal(ids.length, 10); const resp = {}; ids.slice(0, 9).forEach(i => { resp[i] = achaQuestao(s, i).gabarito; });
  const r = corrigeSimulado(s, ids, resp, 60, H); assert.equal(r.reg.acertos, 9); assert.equal(r.detalhe[9].resp, null); assert.ok(!s.qhist[ids[9]] || s.qhist[ids[9]].d !== H, 'em branco não entra no histórico');
});

test('treino da trilha: só questões dos tópicos dela, contando aula que serve a dois tópicos', async () => {
  const { TRILHAS } = await import('../src/data/trilhas.js'), { topicosComQuestao } = await import('../src/core/aulas.js'), e = app(), agua = TRILHAS.find(t => t.id === 'agua-saneamento');
  for (const id of ['geo-agrodigital', 'concurso-ambiental-sp']) { const t = TRILHAS.find(x => x.id === id), d = e.ctx().topics.filter(x => t.nos.includes(x.node)); assert.deepEqual(d.filter(x => !aulaDe(x.id)).map(x => x.id), [], 'trilha com aula em todos os tópicos: ' + id); }
  const c = e.ctx(), com = c.topics.filter(t => agua.nos.includes(t.node) && aulaDe(t.id)).length; assert.equal(com, c.topics.filter(t => agua.nos.includes(t.node)).length, 'a trilha de recursos hídricos tem aula em todos os tópicos');
  A['trilha-segue']({ id: 'agua-saneamento' }, e); T['treino-trilha']({}, e); const dela = new Set(topicosComQuestao(e.ctx(), agua)); assert.equal(e.ui.treino.ids.length, 10); assert.ok(e.ui.treino.ids.every(id => dela.has(achaQuestao(e.state, id).topicId)));
});

test('código das aulas: aparece como texto, copia inteiro e o JavaScript do Earth Engine é válido', () => {
  const com = AULAS.filter(a => a.codigo); assert.ok(com.length >= 3); let copiado = '';
  for (const a of com) {
    assert.ok(a.codigo.titulo && a.codigo.texto.split('\n').every(l => l.length <= 74), 'linha curta para caber no celular: ' + a.id);
    const e = app(); e.copiar = t => { copiado = t; }; T['aula-copia']({ id: a.id }, e); assert.equal(copiado, a.codigo.texto);
    const h = blocoAula(e.ctx(), a.ids[0], 'ses'); assert.ok(h.includes('class="aula-cod"') && !/<code>[^]*<(?!\/code)[a-z]/.test(h.slice(h.indexOf('<code>'), h.indexOf('</code>') + 7)));
  }
  assert.doesNotThrow(() => new Function('ee', 'Map', AULAS.find(a => a.id === 'gee').codigo.texto));
});

test('telas: aula com fonte e data, negrito sem abrir HTML, questão marcada, aula velha avisa', () => {
  const e = app(), c = e.ctx(), h = blocoAula(c, CAR, 'ses'); assert.match(h, /planalto\.gov\.br/); assert.match(h, /Conferido em 23\/12\/2026/); assert.ok(!h.includes('**')); assert.equal(blocoAula(c, 'nada', 'ses'), '');
  assert.equal(negritos('**a** <img>'), '<b>a</b> &lt;img&gt;'); assert.equal((listaDeAulas(c).match(/<li>/g) || []).length, AULAS.length);
  assert.ok(aulaVelha(aulaDe(CAR), '2028-01-01') && !aulaVelha(aulaDe(CAR), H));
  T['treino-topico']({ id: CAR }, e); assert.ok(!/certa|errada/.test(viewTreino(c, e.ui, 0)), 'antes de responder, a tela não entrega a certa');
  T['treino-resp']({ k: 1 }, e); assert.match(viewTreino(c, e.ui, 0), /tr-a certa[\s\S]*tr-a errada[\s\S]*Não foi essa/);
  const s = estadoInicial(); s.qbank.push({ id: 'qx', topicId: CAR, enunciado: '<script>alert(1)</script> pergunta', alternativas: ['<b>a</b>', 'b'], gabarito: 0, conferida: false });
  const e2 = app(s); e2.ui.treino = novoTreino(['qx'], null, 't'); e2.ui.treino.resp.qx = 0; const h2 = viewTreino(e2.ctx(), e2.ui, 0); assert.ok(!h2.includes('<script>') && !h2.includes('<b>a</b>') && h2.includes('não conferida'));
});

test('histórico de questões: limpa o lixo, junta dois aparelhos e versão anterior abre', () => {
  const l = saneiaColecao('qhist', { a: { ok: 5, d: H, n: 2 }, b: 'x', c: { ok: 1, d: 'ontem' }, d: { ok: 0, d: H, n: -4 } }); assert.deepEqual(l.ok, { a: { ok: 1, d: H, n: 2 }, d: { ok: 0, d: H, n: 1 } }); assert.equal(l.descartados, 2);
  const velho = estadoInicial(); delete velho.qhist; const n = normalizaEstado(velho); assert.deepEqual(n.qhist, {});
  const cel = JSON.parse(JSON.stringify(n)), pc = JSON.parse(JSON.stringify(n)); cel.qhist['ar:car:1'] = { ok: 1, d: H, n: 1 }; pc.qhist['ar:car:2'] = { ok: 0, d: H, n: 1 };
  assert.deepEqual(Object.keys(mescla3(n, cel, pc).estado.qhist).sort(), ['ar:car:1', 'ar:car:2']);
  const s = estadoInicial(); s.qhist['q-sumiu'] = { ok: 0, d: H, n: 1 }; assert.deepEqual(questoesErradas(s), []); assert.equal(fechaTreino(s, novoTreino(['q-sumiu'], null, ''), H, false).feitas, 0);
});
/* EOF:aulas.test */
