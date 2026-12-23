import test from 'node:test';
import assert from 'node:assert/strict';
import { estadoInicial } from '../src/core/store.js';
import { montarContexto } from '../src/core/ctx.js';
import { mudaStatus, alertasPrazo, sugestoesEncerrar, programaDoOpp, MODELOS, novaEtiqueta, colunaDe } from '../src/core/regras.js';
import { replanejar } from '../src/core/planner.js';
const HOJE = '2026-12-20';
const ctxDe = st => montarContexto(st, HOJE);

test('regra 1: Preparando aplica o modelo uma vez, sem duplicar', () => {
  const st = estadoInicial(); let c = ctxDe(st); const o = c.opps.find(x => x.kind === 'concurso');
  const r = mudaStatus(st, c, o, 'Preparando');
  c = ctxDe(st); const o2 = c.oppsById[o.id];
  assert.equal(o2.status, 'Preparando'); assert.ok(o2.checklist.length >= (o.checklist || []).length + 3);
  assert.ok(o2.history.at(-1).t.includes('Preparando')); assert.ok(r.msgs.length >= 1);
  mudaStatus(st, c, o2, 'No Radar'); mudaStatus(st, ctxDe(st), ctxDe(st).oppsById[o.id], 'Preparando');
  assert.equal(ctxDe(st).oppsById[o.id].checklist.length, o2.checklist.length);
  st.rules.modelo = false; const outro = c.opps.find(x => x.kind === 'bolsa' && x.status === 'No Radar');
  mudaStatus(st, ctxDe(st), outro, 'Preparando'); assert.equal(ctxDe(st).oppsById[outro.id].checklist.length, (outro.checklist || []).length);
});

test('regra 2: Inscrito com prova cria o alvo e o plano', () => {
  const st = estadoInicial(); const c = ctxDe(st);
  const comEdital = new Set(c.editais.filter(e => e.prova).map(e => e.oppId)), o = c.opps.find(x => x.examDate && x.examDate > HOJE && !comEdital.has(x.id) && programaDoOpp(x, c.topics).length);
  assert.ok(o, 'precisa existir uma vaga com prova futura e tópicos');
  const r = mudaStatus(st, c, o, 'Inscrito'); assert.ok(r.replan);
  assert.ok(st.targets.includes('opp-' + o.id));
  const ed = st.customEditais.find(e => e.id === 'opp-' + o.id); assert.equal(ed.programa.reduce((s, d) => s + d.peso, 0), 100);
  const cx = ctxDe(st); replanejar(cx); assert.ok(st.plan.length > 0);
  // com edital lido de verdade, o alvo é ele, e nenhum programa estimado é criado
  const s2 = estadoInicial(), c2 = ctxDe(s2), real = c2.editais.find(e => e.prova && c2.oppsById[e.oppId]); mudaStatus(s2, c2, c2.oppsById[real.oppId], 'Inscrito');
  assert.deepEqual(s2.targets, [real.id]); assert.equal(s2.customEditais.length, 0);
});

test('regra 3 e 4: alerta de 3 dias e sugestão de encerrar; desligáveis', () => {
  const st = estadoInicial(); st.customOpps.push({ id: 'x1', org: 'A', role: 'B', kind: 'concurso', status: 'No Radar', deadline: '2026-12-22', mapNodes: [] }, { id: 'x2', org: 'C', role: 'D', kind: 'concurso', status: 'Preparando', deadline: '2026-12-01', mapNodes: [] }, { id: 'x3', org: 'E', role: 'F', kind: 'bolsa', status: 'Inscrito', deadline: '2026-12-01', mapNodes: [] });
  const c = ctxDe(st);
  assert.ok(alertasPrazo(c).some(a => a.o.id === 'x1' && a.dias === 2));
  const enc = sugestoesEncerrar(c).map(o => o.id); assert.ok(enc.includes('x2') && !enc.includes('x3'));
  st.rules.alerta3 = false; st.rules.encerrar7 = false; const c2 = ctxDe(st);
  assert.equal(alertasPrazo(c2).length, 0); assert.equal(sugestoesEncerrar(c2).length, 0);
});

test('regra 5 e limite: aprovado conclui meta ligada; sexto em Preparando avisa', () => {
  const st = estadoInicial(); st.customOpps.push({ id: 'y', org: 'Y', role: 'Z', kind: 'vaga-aberta', status: 'Inscrito', mapNodes: [] }); st.goals.push({ id: 'g1', titulo: 'Candidatura Y', oppId: 'y', done: false });
  const r = mudaStatus(st, ctxDe(st), ctxDe(st).oppsById.y, 'Aprovado'); assert.ok(r.celebra); assert.equal(st.goals[0].done, true);
  const st2 = estadoInicial(); const c = ctxDe(st2); const abertas = c.opps.filter(o => o.status === 'No Radar').slice(0, 6);
  let ultimo; abertas.forEach(o => { ultimo = mudaStatus(st2, ctxDe(st2), ctxDe(st2).oppsById[o.id], 'Preparando'); });
  assert.ok(ultimo.msgs.some(m => m.includes('limite 5')));
});

test('utilidades: etiqueta, coluna e modelos por tipo', () => {
  assert.equal(novaEtiqueta('  Remoto   Total '), 'remoto total'); assert.equal(colunaDe('Descartada'), 'Encerrada');
  ['concurso', 'vaga-aberta', 'bolsa'].forEach(k => assert.ok(MODELOS[k].length >= 3));
});
