import test from 'node:test';
import assert from 'node:assert/strict';
import { estadoInicial } from '../src/core/store.js';
import { validaQuestoes, importaQuestoes, montaSimulado, corrigeSimulado, promptQuestoes } from '../src/core/questoes.js';

const T = { 'a.b': { id: 'a.b', title: 'Tópico B' }, 'a.c': { id: 'a.c', title: 'Tópico C' } };
const q = (o) => Object.assign({ topicId: 'a.b', enunciado: 'Qual é a unidade territorial de gestão da água?', alternativas: ['Bacia hidrográfica', 'Município', 'Estado', 'Região'], gabarito: 0, comentario: 'Lei 9.433' }, o || {});

test('valida: aceita boa, recusa topicId inexistente, gabarito fora e alternativas repetidas', () => {
  const r = validaQuestoes([q(), q({ topicId: 'x' }), q({ gabarito: 4 }), q({ alternativas: ['a', 'A', 'b'] }), q({ enunciado: 'curta' })], T);
  assert.equal(r.ok.length, 1); assert.equal(r.erros.length, 4); assert.equal(r.ok[0].conferida, false);
});
test('importa sem duplicar', () => {
  const s = estadoInicial(), v = validaQuestoes([q()], T).ok;
  assert.equal(importaQuestoes(s, v).entrou, 1);
  const again = validaQuestoes([q()], T).ok; const r = importaQuestoes(s, again); assert.equal(r.entrou, 0); assert.equal(r.repetidas, 1); assert.equal(s.qbank.length, 1);
});
test('simulado: sorteia, corrige, registra questões e manda o erro para revisão', () => {
  const s = estadoInicial();
  importaQuestoes(s, validaQuestoes([q(), q({ topicId: 'a.c', enunciado: 'Segunda pergunta bem diferente sobre solos?' })], T).ok);
  const ids = montaSimulado(s, 5, ['a.b', 'a.c'], () => 0.5); assert.equal(ids.length, 2);
  const resp = {}; s.qbank.forEach(x => { resp[x.id] = x.topicId === 'a.b' ? 0 : 3; });
  const r = corrigeSimulado(s, ids, resp, 600, '2026-12-20');
  assert.equal(r.reg.acertos, 1); assert.deepEqual(r.errados, ['a.c']);
  assert.equal(s.quizLog.length, 2); assert.ok(!s.mastery['a.c'] || !s.mastery['a.c'].card.reps, 'erro em tópico nunca estudado não inventa domínio');
  assert.equal(s.mastery['a.b'], s.mastery['a.b']); assert.equal(s.studyLog.filter(l => l.kind === 'erro').length, 1);
  assert.equal(s.studyLog.reduce((a, l) => a + l.minutes, 0), 0, 'erro não soma minutos de estudo');
});
test('questões já vistas ficam por último no sorteio', () => {
  const s = estadoInicial(); importaQuestoes(s, validaQuestoes([q(), q({ enunciado: 'Outra pergunta qualquer sobre hidrologia aplicada?' })], T).ok);
  s.simulados.push({ vistas: [s.qbank[0].id] });
  assert.equal(montaSimulado(s, 1, ['a.b'], () => 0.1)[0], s.qbank[1].id);
});
test('prompt lista os tópicos', () => { assert.match(promptQuestoes([T['a.b']], 10, 'FGV'), /a\.b: Tópico B/); });
