// Ciclo 2 da auditoria: contratos e saídas corretas (P1)
import test from 'node:test';
import assert from 'node:assert/strict';
import { estadoInicial, criarHistorico, capturar, restaurar, MAX_DESFAZER } from '../src/core/store.js';
import { registrarEstudo, dominio, estagio } from '../src/core/mastery.js';
import { montarContexto } from '../src/core/ctx.js';
import { replanejar, agendarTopicos, sobrecargaDoDia, concluiBloco } from '../src/core/planner.js';
import { addDays } from '../src/core/util.js';
import { EDITAIS } from '../src/data/editais.js';
import { TOPICS } from '../src/data/topics.js';
import { promptFicha } from '../src/core/ficha.js';

const H = '2026-12-20';
test('P1-1: vaga própria reflete mudanças do overlay', () => {
  const st = estadoInicial(); st.customOpps.push({ id: 'minha-1', org: 'X', role: 'Y', status: 'No Radar', verificationStatus: 'verificado' });
  st.oppOverlay['minha-1'] = { status: 'Preparando' };
  assert.equal(montarContexto(st, H).oppsById['minha-1'].status, 'Preparando');
});
test('P1-2: nenhuma ação de erro aumenta o domínio', () => {
  const t = TOPICS[0].id;
  for (const [antesDias, nota] of [[null, 0], [30, 3], [30, 4], [3, 3], [1, 2], [60, 3]]) {
    const st = estadoInicial();
    if (antesDias != null) registrarEstudo(st, t, 25, nota, addDays(H, -antesDias), 'estudo');
    const d0 = dominio(st, t, H);
    registrarEstudo(st, t, 0, 1, H, 'erro');
    assert.ok(dominio(st, t, H) <= d0 + 1e-9, 'antes ' + d0 + ' depois ' + dominio(st, t, H) + ' (' + antesDias + 'd)');
  }
});
test('P1-2: "Errei" no mesmo dia não vira planta', () => {
  const st = estadoInicial(); registrarEstudo(st, TOPICS[0].id, 25, 1, H, 'estudo');
  assert.ok(dominio(st, TOPICS[0].id, H) <= 0.3); assert.ok(estagio(st, TOPICS[0].id, H) <= 1);
});
function planoCheio() {
  const st = estadoInicial(); st.targets = [EDITAIS[0].id];
  const e = EDITAIS.find(x => x.examDate && x.examDate > H) || EDITAIS[0]; st.targets = [e.id];
  const c = () => montarContexto(st, H); replanejar(c());
  const no = c().nodesById; const nodeId = TOPICS.find(t => t.node).node;
  agendarTopicos(c(), TOPICS.filter(t => t.node === nodeId).map(t => t.id), 'rota-' + nodeId);
  replanejar(c());
  return st;
}
test('P1-4: minutos planejados não passam da capacidade em nenhum dia', () => {
  const st = planoCheio();
  new Set(st.plan.map(b => b.date)).forEach(d => { const s = sobrecargaDoDia(st, d); assert.ok(s.usado <= s.cap, d + ' ' + s.usado + '/' + s.cap); });
});
test('P1-5: concluir bloco registra o estudo uma vez, mesmo reabrindo', () => {
  const st = estadoInicial(); const b = { id: 'b1', date: H, topicId: TOPICS[0].id, min: 25, kind: 'estudo', done: false }; st.plan.push(b);
  concluiBloco(st, b, 3, H); b.done = false; concluiBloco(st, b, 3, H);
  assert.equal(st.studyLog.length, 1); assert.equal(b.done, true);
});
test('P1-6: pilha de desfazer guarda vários níveis e no máximo 20', () => {
  const h = criarHistorico(), s = estadoInicial();
  for (let i = 0; i < 25; i++) { s.theme = 't' + i; capturar(h, s); }
  assert.equal(h.pilha.length, MAX_DESFAZER);
  assert.equal(restaurar(h).theme, 't24'); assert.equal(restaurar(h).theme, 't23');
});
test('P1-10: prompt da ficha pede link oficial ou rascunho', () => {
  const p = promptFicha(['a'], ['t']); assert.match(p, /rascunho/); assert.doesNotMatch(p, /se não houver, null\./);
});
