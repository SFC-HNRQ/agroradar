import test from 'node:test';
import assert from 'node:assert/strict';
import { estadoInicial } from '../src/core/store.js';
import { sequencia, nivelDoBrotinho, regasDaSemana, missoesDaSemana, acessorioEscolhido, selosDoUsuario } from '../src/core/jogo.js';

const log = (s, date, minutes, kind, topicId) => s.studyLog.push({ id: date + minutes + (kind || ''), date, topicId: topicId || 't', minutes, kind: kind || 'estudo', nota: 3 });
// 2026-12-20 é domingo
test('abrir o app não conta: sem estudo, sem sequência', () => {
  const s = estadoInicial(); assert.equal(sequencia(s, '2026-12-20').dias, 0);
});
test('sequência conta dias com 25+ min e hoje sem estudo não quebra', () => {
  const s = estadoInicial(); log(s, '2026-12-18', 30); log(s, '2026-12-19', 25);
  assert.equal(sequencia(s, '2026-12-20').dias, 2);
  log(s, '2026-12-20', 40); assert.equal(sequencia(s, '2026-12-20').dias, 3);
});
test('um guarda-chuva por semana perdoa um dia', () => {
  const s = estadoInicial(); log(s, '2026-12-16', 30); log(s, '2026-12-18', 30); log(s, '2026-12-19', 30); log(s, '2026-12-20', 30);
  const q = sequencia(s, '2026-12-20'); assert.equal(q.dias, 4); assert.deepEqual(q.guardas, ['2026-12-17']);
  const t = estadoInicial(); log(t, '2026-12-14', 30); log(t, '2026-12-17', 30); log(t, '2026-12-18', 30);
  assert.equal(sequencia(t, '2026-12-18').dias, 2); // dois dias vazios na mesma semana quebram
});
test('nível do Brotinho por horas e acessório só se liberado', () => {
  const s = estadoInicial(); assert.equal(nivelDoBrotinho(s).nivel, 0);
  log(s, '2026-12-10', 120); assert.equal(nivelDoBrotinho(s).nivel, 1);
  s.game.acessorio = 'capacete'; assert.equal(acessorioEscolhido(s), '');
  s.game.acessorio = 'chapeu'; assert.equal(acessorioEscolhido(s), 'chapeu');
});
test('rega da semana e missões', () => {
  const s = estadoInicial(); log(s, '2026-12-20', 30); log(s, '2026-12-19', 10);
  const r = regasDaSemana(s, '2026-12-20'); assert.equal(r.length, 7); assert.equal(r[6].gota, true); assert.equal(r[5].gota, false);
  const m = missoesDaSemana(s, '2026-12-20'); assert.equal(m[0].atual, 2); assert.equal(m[1].feita, false);
});
test('selos: primeira semente só depois de estudar', () => {
  const s = estadoInicial(), ctx = { state: s, hoje: '2026-12-20', topics: [] };
  assert.equal(selosDoUsuario(ctx).find(x => x.id === 'primeira').ganho, false);
  log(s, '2026-12-20', 20); assert.equal(selosDoUsuario(ctx).find(x => x.id === 'primeira').ganho, true);
});

import { xpTotal, nivelXp, ouroDisponivel, compraItem, itensComprados, acessoriosLiberados } from '../src/core/jogo.js';
import { normalizaEstado } from '../src/core/store.js';
test('XP e ouro: vêm do que foi feito, compra gasta ouro, erro não dá XP', () => {
  const s = estadoInicial();
  assert.equal(xpTotal(s), 0); assert.equal(nivelXp(s).nivel, 1); assert.equal(ouroDisponivel(s), 0);
  s.studyLog.push({ id: 'a', date: '2026-12-01', topicId: 't', minutes: 250, kind: 'estudo' }, { id: 'b', date: '2026-12-01', topicId: 't', minutes: 0, kind: 'erro' });
  s.quizLog.push({ id: 'q', date: '2026-12-01', topicId: 't', hits: 5, total: 10 });
  assert.equal(xpTotal(s), 260); assert.equal(nivelXp(s).nivel, 2); assert.equal(ouroDisponivel(s), 26);
  assert.equal(compraItem(s, 'coroa').ok, false); // 60 ouro
  assert.equal(compraItem(s, 'faixa').ok, true); assert.equal(ouroDisponivel(s), 1);
  assert.equal(compraItem(s, 'faixa').ok, false); assert.deepEqual(itensComprados(s), ['faixa']);
  assert.ok(acessoriosLiberados(s).some(a => a.id === 'faixa')); assert.equal(s.game.acessorio, 'faixa');
});
test('XP: estado antigo sem gasto/comprados é completado e valores ruins são corrigidos', () => {
  const n = normalizaEstado({ oppOverlay: {}, game: { acessorio: '', sobrio: false } });
  assert.equal(n.game.gasto, 0); assert.deepEqual(n.game.comprados, []);
  const r = normalizaEstado({ oppOverlay: {}, game: { gasto: -5, comprados: 'x' } });
  assert.equal(r.game.gasto, 0); assert.deepEqual(r.game.comprados, []);
});
