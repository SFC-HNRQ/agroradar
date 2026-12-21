import test from 'node:test';
import assert from 'node:assert/strict';
import { mescla3 } from '../src/core/merge3.js';

const base = () => ({ version: 6, lastModifiedAt: '2026-01-01', goals: [{ id: 'a', titulo: 'A', done: false }, { id: 'b', titulo: 'B', done: false }], studyLog: [{ d: '1', min: 30 }], blocked: ['x'], perfil: { nome: '', instituicao: '' }, mastery: { t1: { card: { due: 1, s: 2 } } }, capacity: { 1: 90, 2: 90 } });

test('mudanças em itens diferentes valem as duas', () => {
  const l = base(); l.goals[0].done = true;
  const r = base(); r.goals[1].titulo = 'B2';
  const { estado, conflitos } = mescla3(base(), l, r);
  assert.equal(estado.goals[0].done, true); assert.equal(estado.goals[1].titulo, 'B2'); assert.equal(conflitos, 0);
});
test('itens novos dos dois lados entram; registros sem id são unidos', () => {
  const l = base(); l.goals.push({ id: 'c', titulo: 'C' }); l.studyLog.push({ d: '2', min: 20 });
  const r = base(); r.goals.push({ id: 'd', titulo: 'D' }); r.studyLog.push({ d: '3', min: 10 });
  const { estado } = mescla3(base(), l, r);
  assert.deepEqual(estado.goals.map(g => g.id).sort(), ['a', 'b', 'c', 'd']); assert.equal(estado.studyLog.length, 3);
});
test('apagar de um lado apaga; apagar contra mudar mantém a mudança', () => {
  const l = base(); l.goals = l.goals.filter(g => g.id !== 'a'); l.blocked = [];
  const r = base(); r.goals[1].done = true;
  const { estado } = mescla3(base(), l, r);
  assert.deepEqual(estado.goals.map(g => g.id), ['b']); assert.equal(estado.goals[0].done, true); assert.deepEqual(estado.blocked, []);
  const l2 = base(); l2.goals = l2.goals.filter(g => g.id !== 'a'); const r2 = base(); r2.goals[0].done = true;
  assert.equal(mescla3(base(), l2, r2).estado.goals.find(g => g.id === 'a').done, true);
});
test('mesmo ponto mudado nos dois: vale o vencedor e conta conflito', () => {
  const l = base(); l.perfil.nome = 'Local'; const r = base(); r.perfil.nome = 'Remoto';
  assert.equal(mescla3(base(), l, r).estado.perfil.nome, 'Local');
  const x = mescla3(base(), l, r, { vencedor: 'remoto' }); assert.equal(x.estado.perfil.nome, 'Remoto'); assert.equal(x.conflitos, 1);
});
test('cartão de repetição é uma unidade: não mistura campos de dois aparelhos', () => {
  const l = base(); l.mastery.t1.card = { due: 5, s: 9 }; const r = base(); r.mastery.t1.card = { due: 7, s: 2 };
  const e = mescla3(base(), l, r, { vencedor: 'remoto' }).estado; assert.deepEqual(e.mastery.t1.card, { due: 7, s: 2 });
});
test('datas de controle ficam com a mais nova; sem base, une os dois', () => {
  const l = base(); l.lastModifiedAt = '2026-03-01'; const r = base(); r.lastModifiedAt = '2026-02-01';
  assert.equal(mescla3(base(), l, r).estado.lastModifiedAt, '2026-03-01');
  const vazio = { goals: [] }, a = { goals: [{ id: 'x' }] }, b = { goals: [{ id: 'y' }] };
  assert.deepEqual(mescla3(vazio, a, b).estado.goals.map(g => g.id).sort(), ['x', 'y']);
});
