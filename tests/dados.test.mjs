import test from 'node:test';
import assert from 'node:assert/strict';
import { estadoInicial } from '../src/core/store.js';
import { guardaSnapshot, lerSnapshots, resumoDoEstado, textoResumo, textoHa, MAX_SNAPS } from '../src/core/arquivo.js';
const mem = (limite) => { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { if (limite && v.length > limite) throw new Error('cota'); m[k] = v; } }; };

test('uma cópia por dia, no máximo 8, as mais novas ficam', () => {
  const st = mem(), e = estadoInicial();
  guardaSnapshot(st, e, '2026-12-01'); guardaSnapshot(st, e, '2026-12-01'); assert.equal(lerSnapshots(st).length, 1);
  for (let d = 2; d <= 12; d++) guardaSnapshot(st, e, '2026-12-' + String(d).padStart(2, '0'));
  const l = lerSnapshots(st); assert.equal(l.length, MAX_SNAPS); assert.equal(l.at(-1).d, '2026-12-12');
});
test('cópia com rótulo não substitui a do dia', () => {
  const st = mem(), e = estadoInicial(); guardaSnapshot(st, e, '2026-12-05'); guardaSnapshot(st, e, '2026-12-05', 'antes de restaurar');
  assert.equal(lerSnapshots(st).length, 2);
});
test('sem espaço: guarda menos cópias em vez de falhar', () => {
  const e = estadoInicial(); const tam = JSON.stringify(e).length; const st = mem(tam * 3 + 400);
  for (let d = 1; d <= 6; d++) guardaSnapshot(st, e, '2026-12-0' + d);
  const l = lerSnapshots(st); assert.ok(l.length >= 1 && l.length <= 3); assert.equal(l.at(-1).d, '2026-12-06');
});
test('resumo e textos', () => {
  const e = estadoInicial(); e.studyLog.push({ date: '2026-12-01', minutes: 30 }); e.goals.push({ id: 'g' });
  const r = resumoDoEstado(e); assert.equal(r.estudos, 1); assert.equal(r.metas, 1); assert.ok(textoResumo(r).includes('1 registros de estudo'));
  assert.equal(textoHa(1000), 'agora'); assert.equal(textoHa(30000), 'há 30 s'); assert.equal(textoHa(120000), 'há 2 min');
  assert.deepEqual(lerSnapshots({ getItem: () => 'lixo{' }), []);
});
