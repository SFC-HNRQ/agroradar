import test from 'node:test';
import assert from 'node:assert/strict';
import { estadoInicial } from '../src/core/store.js';
import { montarContexto } from '../src/core/ctx.js';
import { registrarEstudo } from '../src/core/mastery.js';
import { prontidaoDoAlvo, ritmoReal, textoSituacao } from '../src/core/prontidao.js';
import { revisaoPendente, concluiRevisao, dadosDaRevisao } from '../src/core/revisao.js';
const HOJE = '2026-12-20';

test('revisão semanal: pendente até concluir, volta a ficar pendente após 7 dias', () => {
  const st = estadoInicial(); assert.ok(revisaoPendente(st, HOJE));
  concluiRevisao(st, HOJE); assert.ok(!revisaoPendente(st, '2026-12-26')); assert.ok(revisaoPendente(st, '2026-12-27')); assert.equal(st.revisao.total, 1);
});
test('dados da revisão reúnem caixa, quadro, metas e estudo', () => {
  const st = estadoInicial(); st.inbox.push({ id: 'a', org: 'x', rascunho: false }, { id: 'b', org: 'y', rascunho: true });
  st.goals.push({ id: 'g', titulo: 'T', date: '2027-01-30', qty: 10, unit: 'questões', feito: 0, criado: '2026-12-01', done: false });
  const d = dadosDaRevisao(montarContexto(st, HOJE));
  assert.equal(d.caixa.n, 1); assert.equal(d.caixa.rascunhos, 1); assert.equal(d.metas.lista.length, 1); assert.ok('minutos' in d.estudo);
});
test('prontidão: projeção sobe com o ritmo e a situação muda', () => {
  const st = estadoInicial(); const c0 = montarContexto(st, HOJE);
  const ed = c0.editais.find(e => e.examDate && e.examDate > HOJE && e.programa.some(d => d.topics.length));
  assert.ok(ed); st.targets.push(ed.id);
  const a = prontidaoDoAlvo(ed, montarContexto(st, HOJE)); assert.equal(a.ritmo, 0); assert.ok(a.faltaMin > 0); assert.ok(a.dias > 0);
  const ids = []; ed.programa.forEach(d => d.topics.forEach(t => ids.push(t)));
  for (let i = 0; i < 14; i++) registrarEstudo(st, ids[i % ids.length], 60, 4, '2026-12-' + String(7 + i).padStart(2, '0'), 'estudo');
  const c1 = montarContexto(st, HOJE), b = prontidaoDoAlvo(ed, c1);
  assert.ok(ritmoReal(st, HOJE) > 0); assert.ok(b.projecao > a.projecao); assert.ok(b.pct > a.pct); assert.ok(textoSituacao(b).length > 5);
});
test('prontidão sem data de prova não projeta', () => {
  const st = estadoInicial(); const c = montarContexto(st, HOJE); const ed = Object.assign({}, c.editais[0], { examDate: null });
  const r = prontidaoDoAlvo(ed, c); assert.equal(r.situacao, 'sem-prova'); assert.equal(r.projecao, null);
});
