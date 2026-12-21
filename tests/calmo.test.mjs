// Ciclo 3 da auditoria: Hoje calmo, plano que esquece, reentrada e selos que não somem.
import test from 'node:test';
import assert from 'node:assert/strict';
import { estadoInicial, normalizaEstado } from '../src/core/store.js';
import { registrarEstudo } from '../src/core/mastery.js';
import { montarContexto } from '../src/core/ctx.js';
import { replanejar } from '../src/core/planner.js';
import { itensDaAgenda, filaDoDia } from '../src/core/agenda.js';
import { modoReentrada, iniciaReentrada, revisoesDoDia, adia, razoesDoItem, primeiroPasso, MAX_REV_DIA } from '../src/core/calmo.js';
import { selosDoUsuario, registraSelos } from '../src/core/jogo.js';
import { addDays } from '../src/core/util.js';
import { EDITAIS } from '../src/data/editais.js';

const H0 = '2026-12-01', H = '2026-12-15';
const alvo = EDITAIS.find(e => e.examDate && e.examDate > '2027-01-15') || EDITAIS[0];
function cenario14Dias() {
  const st = estadoInicial(); st.targets = [alvo.id];
  replanejar(montarContexto(st, H0));
  // estudou 12 tópicos no começo e sumiu
  [].concat.apply([], alvo.programa.map(d => d.topics)).slice(0, 12).forEach((t, i) => registrarEstudo(st, t, 25, 3, addDays(H0, -10 + (i % 3)), 'estudo'));
  return st;
}
test('14 dias fora: reentrada, no máximo 3 revisões e nada atrasado', () => {
  const st = cenario14Dias(), c = () => montarContexto(st, H);
  replanejar(c());
  assert.ok(!st.plan.some(b => b.date < H && !b.done), 'nenhum bloco passado não feito sobrevive');
  const re = modoReentrada(c()); assert.ok(re && re.dias >= 14 && !re.leve);
  assert.ok(revisoesDoDia(c()).length <= MAX_REV_DIA);
  const fila = filaDoDia(c(), itensDaAgenda(c()));
  assert.ok(fila.filter(i => i.kind === 'srs').length <= MAX_REV_DIA);
  assert.ok(!fila.some(i => i.atrasado || i.atraso && i.prio > 100), 'nada marcado como atrasado');
  assert.ok(!itensDaAgenda(c()).some(i => /Revisões \(\d+\)/.test(i.titulo)), 'sem contador de revisões');
});
test('reentrada leve: 3 dias com um bloco curto por dia', () => {
  const st = cenario14Dias(); iniciaReentrada(st, H); replanejar(montarContexto(st, H));
  for (let k = 0; k < 3; k++) { const d = addDays(H, k); assert.ok(st.plan.filter(b => b.date === d && !b.done).reduce((s, b) => s + b.min, 0) <= 25, d); }
  assert.ok(modoReentrada(montarContexto(st, H)).leve);
});
test('"Não hoje" tira o item da fila só hoje e guarda o motivo', () => {
  const st = cenario14Dias(); replanejar(montarContexto(st, H));
  const c = () => montarContexto(st, H), f0 = filaDoDia(c(), itensDaAgenda(c()))[0];
  assert.ok(f0); assert.equal(adia(st, f0.id, 'xx', H), false); assert.equal(adia(st, f0.id, 'cansado', H), true);
  assert.ok(!filaDoDia(c(), itensDaAgenda(c())).some(i => i.id === f0.id));
  const amanha = montarContexto(st, addDays(H, 1));
  assert.equal(st.adiamentos[0].motivo, 'cansado'); assert.ok(amanha);
});
test('foco tem até 3 razões e um primeiro passo', () => {
  const st = cenario14Dias(); replanejar(montarContexto(st, H));
  const c = montarContexto(st, H); filaDoDia(c, itensDaAgenda(c)).forEach(i => { const r = razoesDoItem(c, i); assert.ok(r.length <= 3); assert.ok(primeiroPasso(i).length > 10); });
});
test('selo ganho não some quando a condição deixa de valer', () => {
  const st = estadoInicial(); registrarEstudo(st, alvo.programa[0].topics[0], 25, 3, H, 'estudo');
  const c = montarContexto(st, H), novos = registraSelos(st, c);
  assert.ok(novos.length >= 1); const id = Object.keys(st.game.selos)[0];
  st.studyLog = []; st.mastery = {};
  assert.ok(selosDoUsuario(montarContexto(st, H)).find(s => s.id === id).ganho);
});
test('estado antigo com game sem selos/adiamentos abre sem erro', () => {
  const n = normalizaEstado({ oppOverlay: {}, game: { acessorio: 'chapeu', sobrio: false }, adiamentos: [{ id: 1 }, { id: 'x', date: H, motivo: 'tempo' }], reentrada: 'lixo' });
  assert.deepEqual(n.game.selos, {}); assert.equal(n.adiamentos.length, 1); assert.equal(n.reentrada, null);
});
