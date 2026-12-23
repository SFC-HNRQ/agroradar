// Simulado de edital: divisão das questões, sorteio, nota da banca, tempo com pausa e prova guardada no aparelho.
import test from 'node:test';
import assert from 'node:assert/strict';
import { EDITAIS } from '../src/data/editais.js';
import { QUESTOES_PRONTAS, achaQuestao, aulaDe, fonteDe } from '../src/core/aulas.js';
import { planoDaProva, montaProva, notaDaProva, leProva, restanteProva, usoDaProva, relogioProva, duracaoCurta } from '../src/core/prova.js';
import { ACOES_SIM as A } from '../src/acoes-sim.js';
import { viewSimulado } from '../src/views/simulado.js';
import { secaoProvas, blocoProva } from '../src/views/prova.js';
import { montarContexto } from '../src/core/ctx.js';
import { estadoInicial, normalizaEstado } from '../src/core/store.js';

const H = '2026-12-23', REAIS = EDITAIS.filter(e => e.prova);
function app() {
  const disco = {}, e = { state: estadoInicial(), ui: {}, disco: disco, armazenamento: { setItem(k, v) { disco[k] = v; }, removeItem(k) { delete disco[k]; } } };
  e.ctx = () => montarContexto(e.state, H); return e;
}
const soma = l => l.reduce((a, b) => a + b, 0);

test('editais reais: contas fecham, tópicos têm aula e fonte com data', () => {
  assert.ok(REAIS.length >= 2);
  for (const e of REAIS) {
    assert.equal(soma(e.programa.map(m => m.n)), e.prova.questoes, e.id); assert.equal(soma(e.prova.blocos.map(b => b.n)), e.prova.questoes);
    e.prova.blocos.forEach(b => assert.equal(soma(e.programa.filter(m => m.bloco === b.id).map(m => m.n)), b.n, e.id + ' ' + b.nome));
    e.programa.forEach(m => m.topics.forEach(t => assert.ok(aulaDe(t), 'sem questão pronta: ' + t)));
    assert.ok(fonteDe(e.fonte), e.fonte); assert.match(e.conferido, /^\d{4}-\d\d-\d\d$/); assert.ok(e.prova.fora.length && e.prova.divisao);
    assert.ok(app().ctx().oppsById[e.oppId], 'a vaga do edital existe: ' + e.oppId);
  }
});

test('divisão: inteira segue o edital; rápida tem 20 questões e guarda a proporção e o tempo', () => {
  const sp = REAIS.find(e => e.curto === 'SP Águas'), r = planoDaProva(sp, 'rapida'), i = planoDaProva(sp, 'inteira');
  assert.deepEqual(i.mods, sp.programa.map(m => m.n)); assert.equal(i.min, 240); assert.equal(soma(r.mods), 20); assert.equal(r.min, 69); assert.ok(r.mods.every(x => x >= 1));
  assert.equal(duracaoCurta(69), '1h09'); assert.equal(duracaoCurta(240), '4h'); assert.equal(relogioProva(14399000), '3:59:59'); assert.equal(relogioProva(61000), '01:01');
});

test('sorteio: sem repetir, cada questão na sua matéria, e a segunda prova traz o que não caiu', () => {
  for (const e of REAIS) for (const tam of ['rapida', 'inteira']) {
    const s = estadoInicial(), p = montaProva(s, e, tam), pl = planoDaProva(e, tam);
    assert.equal(p.ids.length, pl.n, e.id + ' ' + tam); assert.equal(new Set(p.ids).size, pl.n);
    e.programa.forEach((m, k) => { const l = p.ids.filter(id => p.mapa[id] === k); assert.equal(l.length, pl.mods[k]); const ok = new Set(m.topics.map(t => aulaDe(t).ids[0])); l.forEach(id => assert.ok(ok.has(achaQuestao(s, id).topicId))); });
    if (tam === 'rapida') { s.simulados.push({ date: H, vistas: p.ids }); const q = montaProva(s, e, tam); assert.equal(q.ids.filter(id => p.ids.includes(id)).length, 0, 'segunda rápida não repete'); }
  }
});

test('nota: mínimo por bloco na SP Águas e média com peso na CETESB', () => {
  const sp = REAIS.find(e => e.curto === 'SP Águas'), ce = REAIS.find(e => e.curto === 'CETESB');
  const nota = (ed, certas) => { const p = montaProva(estadoInicial(), ed, 'inteira'), n = {}; return notaDaProva(ed, p.mapa, p.ids.map(id => { const b = ed.programa[p.mapa[id]].bloco; n[b] = (n[b] || 0) + 1; return { id: id, acertou: n[b] <= certas[b] }; })); };
  assert.equal(nota(sp, { g: 8, e: 20 }).passa, true); assert.equal(nota(sp, { g: 7, e: 50 }).passa, false); assert.equal(nota(sp, { g: 20, e: 19 }).passa, false);
  const a = nota(ce, { g: 30, e: 7 }); assert.equal(a.nota, 4.89); assert.equal(a.passa, false); const b = nota(ce, { g: 0, e: 23 }); assert.equal(b.nota, 5.11); assert.equal(b.passa, true);
  // rápida: a projeção arredonda para baixo e não promete o que não há
  const p = montaProva(estadoInicial(), sp, 'rapida'), g = p.ids.filter(id => sp.programa[p.mapa[id]].bloco === 'g'); const r = notaDaProva(sp, p.mapa, p.ids.map(id => ({ id: id, acertou: id === g[0] }))); assert.equal(r.blocos[0].proj, Math.floor(20 / g.length)); assert.equal(r.passa, false);
});

test('prova: responde, marca, pausa sem perder tempo, volta de outra abertura e entrega', () => {
  const e = app(), id = REAIS[0].id; A['prova-inicia']({ id: id, tam: 'rapida' }, e); const s = e.ui.sim, q0 = achaQuestao(e.state, s.ids[0]);
  A['sim-resp']({ q: s.ids[0], k: q0.gabarito }, e); A['sim-marca']({}, e); A['sim-vai']({ i: 1 }, e); assert.ok(e.disco.agroradar_prova); assert.ok(!JSON.stringify(e.state).includes('fimEm'), 'a prova aberta não entra nos dados sincronizados');
  s.fimEm -= 600000; A['sim-fora']({}, e); assert.ok(e.ui.sim.fora); const falta = restanteProva(e.ui.sim, Date.now() + 3600000); assert.ok(Math.abs(falta - 59 * 60000) < 2000, 'pausada não gasta tempo');
  const volta = leProva(e.disco.agroradar_prova, Date.now() + 1, e.state); assert.equal(volta.i, 1); assert.equal(volta.resp[s.ids[0]], q0.gabarito); assert.equal(volta.marca[s.ids[0]], 1); assert.equal(volta.fora, true);
  e.ui.sim = volta; assert.match(secaoProvas(e.ctx(), e.ui), /pausado[^]*1 de 20 respondidas/); A['sim-volta']({}, e); assert.ok(Math.abs(usoDaProva(e.ui.sim, Date.now()) - 600) < 3);
  assert.match(A['prova-inicia']({ id: id, tam: 'inteira' }, e).msg, /já tinha uma prova/);
  const m0 = JSON.stringify(e.state.mastery); A['sim-entrega']({}, e); const r = e.ui.sim.resultado; assert.equal(r.reg.acertos, 1); assert.equal(r.reg.n, 20); assert.equal(r.reg.prova.id, id); assert.equal(e.disco.agroradar_prova, undefined);
  assert.equal(r.errados.length, 0, 'em branco não vira revisão'); assert.equal(e.state.quizLog.length, 1); assert.equal(Object.keys(e.state.qhist).length, 1); assert.ok(m0 !== undefined);
  const n = normalizaEstado(JSON.parse(JSON.stringify(e.state))); assert.equal(n.simulados[0].prova.id, id, 'o registro sobrevive à limpeza dos dados');
});

test('tempo acabou: avisa e deixa escolher; erro em muitos tópicos manda só 5 para a revisão', () => {
  const e = app(), id = REAIS[0].id; A['prova-inicia']({ id: id, tam: 'inteira' }, e); const s = e.ui.sim; s.ids.forEach(x => { s.resp[x] = (achaQuestao(e.state, x).gabarito + 1) % 4; });
  s.fimEm = Date.now() - 1; A['sim-tempo']({}, e); assert.ok(s.acabou && !s.resultado); assert.match(viewSimulado(e.ctx(), e.ui), /O tempo acabou/); A['sim-livre']({}, e); assert.match(viewSimulado(e.ctx(), e.ui), /sem relógio/);
  A['sim-entrega']({}, e); assert.equal(s.resultado.errados.length, 5); assert.equal(e.state.studyLog.filter(l => l.kind === 'erro').length, 5);
  const h = viewSimulado(e.ctx(), e.ui); assert.match(h, /abaixo do mínimo/); assert.match(h, /terminada sem relógio/); assert.match(h, /Estude primeiro/); assert.match(h, /as 70 questões perdidas/);
  const top = /data-act="sim-estuda" data-id="([^"]+)"/.exec(h)[1]; A['sim-estuda']({ id: top }, e); assert.equal(e.ui.sim, null); assert.deepEqual(e.ui.painel, { tipo: 'topico', id: top });
});

test('prova guardada: ignora lixo, versão velha e questão que não existe mais', () => {
  const s = estadoInicial(), q = QUESTOES_PRONTAS[0].id, ok = { ids: [q], resp: { [q]: 1, x: 2 }, ini: 1000, fimEm: 5000, min: 5 };
  assert.equal(leProva('{', 2000, s), null); assert.equal(leProva('[]', 2000, s), null); assert.equal(leProva(JSON.stringify(Object.assign({}, ok, { ids: ['nada'] })), 2000, s), null); assert.equal(leProva(JSON.stringify(ok), 1000 + 15 * 86400000, s), null);
  const r = leProva(JSON.stringify(ok), 2000, s); assert.deepEqual(r.resp, { [q]: 1 }); assert.equal(r.fora, false);
});

test('folha do edital mostra como é a prova, o que falta e a fonte', () => {
  const e = app(); for (const ed of REAIS) { const h = blocoProva(e.ctx(), ed); assert.match(h, /Como é a prova/); assert.match(h, /Ainda sem questões de/); assert.ok(h.includes(fonteDe(ed.fonte).titulo)); assert.match(h, /conferido em 23\/12\/2026/); }
  assert.equal(blocoProva(e.ctx(), EDITAIS[0]), '');
});
/* EOF:prova.test */
