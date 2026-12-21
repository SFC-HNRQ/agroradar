// Radar em 3 categorias (pesquisa de 20/12/2026) e trilhas de estudo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { estadoInicial } from '../src/core/store.js';
import { montarContexto } from '../src/core/ctx.js';
import { categoriaDaOpp, encaixeFormatura, mesNoCiclo, situacaoAgora, etapaConcurso, contagemPorCategoria, subtipoUniv } from '../src/core/radar-calc.js';
import { ordenaPorPrereq, resumoDaTrilha, trilhasOrdenadas, estacoesDaTrilha } from '../src/core/trilhas-calc.js';
import { TRILHAS } from '../src/data/trilhas.js';
import { registrarEstudo } from '../src/core/mastery.js';

const H = '2026-12-20';
const ctx = () => montarContexto(estadoInicial(), H);

test('toda oportunidade cai numa das 3 categorias, e cada categoria tem repertório', () => {
  const c = ctx(); c.opps.forEach(o => assert.ok(['concurso', 'estagio', 'universidade'].indexOf(o.categoria) >= 0, o.id));
  const n = contagemPorCategoria(c.opps);
  assert.ok(n.concurso >= 20 && n.estagio >= 30 && n.universidade >= 15, JSON.stringify(n));
});
test('categoria explícita vence o tipo (FEALQ e Cepea são da universidade)', () => {
  const c = ctx();
  assert.equal(c.oppsById['2027-fealq-agro'].categoria, 'universidade');
  assert.equal(c.oppsById['2027-cepea-estagio'].categoria, 'universidade');
  assert.equal(categoriaDaOpp({ kind: 'trainee' }), 'estagio');
  assert.equal(subtipoUniv({ kind: 'pos-graduacao' }), 'pos');
});
test('correção da CETESB: aberta até 11/01/2027 e de novo no radar', () => {
  const o = ctx().oppsById['2026-cetesb-edital-01-2026-fc-analista-ambiental-engen'];
  assert.equal(o.deadline, '2027-01-11'); assert.equal(o.status, 'No Radar'); assert.equal(etapaConcurso(o, H), 'aberto');
});
test('encaixe com a formatura de dez/2027', () => {
  assert.equal(encaixeFormatura({ formatura: { de: '2027-12', ate: '2028-12' } }, '2027-12-15'), 'sim');
  assert.equal(encaixeFormatura({ formatura: { de: '2028-06', ate: null } }, '2027-12-15'), 'nao');
  assert.equal(encaixeFormatura({ formatura: { de: null, ate: '2027-06' } }, '2027-12-15'), 'nao');
  assert.equal(encaixeFormatura({}, '2027-12-15'), 'talvez');
});
test('ciclo que vira o ano e situação de agora', () => {
  assert.ok(mesNoCiclo({ abre: 11, fecha: 1 }, 12) && mesNoCiclo({ abre: 11, fecha: 1 }, 1) && !mesNoCiclo({ abre: 11, fecha: 1 }, 6));
  assert.equal(situacaoAgora({ ciclo: { abre: 9, fecha: 10 } }, H), 'fechada');
  assert.equal(situacaoAgora({ ciclo: { abre: 2, fecha: 3 } }, H), 'em-breve');
  assert.equal(situacaoAgora({ deadline: '2026-12-23' }, H), 'aberta');
  assert.equal(situacaoAgora({ deadline: '2027-02-04', opensAt: '2027-01-05' }, H), 'em-breve');
  assert.equal(etapaConcurso({ etapa: 'aberto', opensAt: '2027-01-05', deadline: '2027-02-04' }, H), 'abre-em-breve');
});
test('trilhas: pré-requisito vem antes, progresso sobe ao estudar', () => {
  const a = { id: 'a', prereqs: ['b'] }, b = { id: 'b', prereqs: [] }, c = { id: 'c', prereqs: ['a'] };
  assert.deepEqual(ordenaPorPrereq([c, a, b]).map(x => x.id), ['b', 'a', 'c']);
  const st = estadoInicial(), tr = TRILHAS[0];
  const c0 = montarContexto(st, H), r0 = resumoDaTrilha(c0, tr);
  assert.equal(r0.progresso, 0); assert.ok(r0.proxima);
  registrarEstudo(st, r0.proxima.id, 60, 4, H, 'estudo');
  const r1 = resumoDaTrilha(montarContexto(st, H), tr);
  assert.ok(r1.progresso > 0 && r1.firmes === 1 && r1.proxima.id !== r0.proxima.id);
  TRILHAS.forEach(t => assert.ok(estacoesDaTrilha(c0, t).length >= 8, t.id));
});
test('trilhas ordenadas por relevância trazem vagas por categoria', () => {
  const l = trilhasOrdenadas(ctx());
  assert.equal(l.length, TRILHAS.length); assert.ok(l[0].relevancia >= l[l.length - 1].relevancia);
  assert.ok(l.every(r => r.porCat.estagio + r.porCat.concurso + r.porCat.universidade >= 0));
});
