// Ciclo 1 da auditoria: integridade dos dados (P0-1 a P0-7)
import test from 'node:test';
import assert from 'node:assert/strict';
import { carregar, normalizaEstado, estadoInicial, importarJSON, exportarJSON, salvar, CHAVE_V6, SCHEMA } from '../src/core/store.js';
import { escolheSnaps } from '../src/core/arquivo.js';
import { criaTrava } from '../src/ui/trava.js';
import { htmlFaixa } from '../src/ui/faixa.js';

const mem = (o = {}) => ({ d: Object.assign({}, o), getItem(k) { return k in this.d ? this.d[k] : null; }, setItem(k, v) { this.d[k] = String(v); }, removeItem(k) { delete this.d[k]; } });

test('P0-1: v6 corrompida não cai em silêncio para a v5', () => {
  const m = mem({ [CHAVE_V6]: '{quebrado', agroradar_state_v5: JSON.stringify({ theme: 'escuro' }) });
  const r = carregar(m);
  assert.equal(r.problema, 'corrompido'); assert.equal(r.textoBruto, '{quebrado'); assert.equal(r.migradoDe, null);
  assert.equal(r.state.theme, 'auto');
});
test('P0-1: sem v6, a v5 ainda migra', () => {
  const r = carregar(mem({ agroradar_state_v5: JSON.stringify({ theme: 'escuro' }) }));
  assert.equal(r.problema, null); assert.ok(r.migradoDe); assert.equal(r.state.theme, 'escuro');
});
test('P0-2: schemaVersion maior vira somente leitura e chaves desconhecidas são preservadas', () => {
  const r = carregar(mem({ [CHAVE_V6]: JSON.stringify({ oppOverlay: {}, schemaVersion: SCHEMA + 5, novidade: { a: [1, 2] } }) }));
  assert.equal(r.problema, 'futuro'); assert.deepEqual(r.state.novidade, { a: [1, 2] });
  assert.equal(r.state.schemaVersion, SCHEMA + 5);
  const n = normalizaEstado(JSON.parse(JSON.stringify({ oppOverlay: {}, extra: 7, __proto__x: 1 })));
  assert.equal(n.extra, 7); assert.equal(n.schemaVersion, SCHEMA);
});
test('P0-2: __proto__ vindo do JSON não contamina', () => {
  const n = normalizaEstado(JSON.parse('{"oppOverlay":{},"__proto__":{"polui":1}}'));
  assert.equal({}.polui, undefined); assert.equal(n.polui, undefined);
});
test('P0-2/6: estado real da 6.2.1 (sem schemaVersion) abre limpo e sem perdas', () => {
  const velho = Object.assign(estadoInicial(), {
    studyLog: [{ id: 'l1', date: '2026-12-01', topicId: 't1', minutes: 25, kind: 'estudo', nota: 3 }],
    quizLog: [{ id: 'q1', date: '2026-12-02', topicId: 't1', hits: 3, total: 5 }],
    events: [{ id: 'ev1', date: '2026-12-03', titulo: 'Aula', start: '08:00', end: '09:00' }],
    goals: [{ id: 'm1', titulo: 'Meta', date: null, done: false }],
    cursos: { 'c-1': { st: 'feito', ini: '2026-12-01', fim: '2026-12-04', link: 'https://x.org/cert' } }, cursoLog: [{ id: 'cl1', date: '2026-12-04', cursoId: 'c-1', minutes: 30 }], blocked: ['2026-12-25'],
    mastery: { t1: { estagio: 2 } }, targets: ['ed1']
  });
  delete velho.schemaVersion;
  const r = carregar(mem({ [CHAVE_V6]: JSON.stringify(velho) }));
  assert.equal(r.problema, null); assert.equal(r.descartados, 0);
  for (const k of ['studyLog', 'quizLog', 'events', 'goals', 'cursoLog', 'blocked', 'targets']) assert.equal(r.state[k].length, velho[k].length, k);
  assert.deepEqual(r.state.cursos, { 'c-1': { st: 'feito', ini: '2026-12-01', fim: '2026-12-04', link: 'https://x.org/cert' } }); assert.equal(r.state.schemaVersion, SCHEMA);
});
test('P0-6: coleções com lixo são saneadas e contadas', () => {
  const r = importarJSON(JSON.stringify({ oppOverlay: {}, blocked: ['"><img src=x onerror=alert(1)>', '2026-01-02', 5], studyLog: [null, 'x', { date: 'ontem', minutes: 5, topicId: 't' }, { date: '2026-01-01', minutes: 5, topicId: 't' }],
    cursos: { a: 'feito', b: '<script>', __proto__: 'x' }, qbank: [{ id: 'q', topicId: 't', enunciado: 'texto', alternativas: ['a'], gabarito: 3 }], goals: 'nada', events: [{ id: 1 }] }));
  assert.ok(r.ok); assert.deepEqual(r.state.blocked, ['2026-01-02']); assert.equal(r.state.studyLog.length, 1);
  assert.deepEqual(r.state.cursos, { a: { st: 'feito', ini: null, fim: null, link: '' } }); assert.equal(r.state.qbank.length, 0); assert.deepEqual(r.state.goals, []); assert.deepEqual(r.state.events, []);
  assert.ok(r.descartados >= 8);
});
test('P0-4: storage que lança erro de cota faz salvar devolver false', () => {
  const cheio = { setItem() { throw new Error('QuotaExceededError'); }, getItem() { return null; } };
  assert.equal(salvar(cheio, estadoInicial()), false);
});
test('exportar e importar preserva chaves desconhecidas', () => {
  const s = estadoInicial(); s.futuroX = { ok: true };
  const r = importarJSON(exportarJSON(s)); assert.deepEqual(r.state.futuroX, { ok: true });
});
test('P0-3: trava entre abas — a segunda não assume enquanto a primeira bate', () => {
  const m = mem(); const a = criaTrava(m, () => {}), b = criaTrava(m, () => {});
  assert.equal(a.pega(), true); assert.equal(b.pega(), false); assert.equal(b.confere(), false); assert.equal(a.confere(), true);
  b.forca(); assert.equal(a.confere(), false); assert.equal(b.confere(), true);
});
test('P0-3: trava velha (aba que travou) pode ser tomada', () => {
  const m = mem({ agroradar_trava_v1: JSON.stringify({ id: 'x', t: Date.now() - 60000 }) });
  assert.equal(criaTrava(m, () => {}).pega(), true);
});
test('P0-5: escolheSnaps mantém só as últimas e troca a cópia do dia', () => {
  let l = []; for (let i = 1; i <= 10; i++) l = escolheSnaps(l, { d: '2026-12-' + String(i).padStart(2, '0'), t: 't' + i, json: '{}', rotulo: '' }, 8);
  assert.equal(l.length, 8); l = escolheSnaps(l, { d: '2026-12-10', t: 'novo', json: '{}', rotulo: '' }, 8);
  assert.equal(l.length, 8); assert.equal(l[l.length - 1].t, 'novo');
  l = escolheSnaps(l, { d: '2026-12-10', t: 'rot', json: '{}', rotulo: 'antes de apagar' }, 8); assert.equal(l.filter(x => x.d === '2026-12-10').length, 2);
});
test('faixa: cada risco tem um aviso persistente', () => {
  assert.match(htmlFaixa({ bloqueio: 'corrompido' }, 1), /ilegíveis/); assert.match(htmlFaixa({ bloqueio: 'corrompido' }, 1), /quarentena-restaurar/);
  assert.doesNotMatch(htmlFaixa({ bloqueio: 'corrompido' }, 0), /quarentena-restaurar/);
  assert.match(htmlFaixa({ bloqueio: 'futuro' }, 0), /mais nova/); assert.match(htmlFaixa({ soMemoria: true }, 0), /nada está sendo salvo/);
  assert.match(htmlFaixa({ falhaSalvar: true }, 0), /Não consegui salvar/); assert.equal(htmlFaixa({}, 0), '');
});

import { marcaCurso, estadoDoCurso } from '../src/core/cursos.js';
import { CURSOS } from '../src/data/cursos.js';
import { xpTotal } from '../src/core/jogo.js';
test('regressão 6.2.2: progresso de cursos sobrevive a salvar e abrir de novo, e conta XP', () => {
  const s = estadoInicial(), id = CURSOS[0].id;
  assert.ok(marcaCurso(s, id, 'feito', '2026-12-20'));
  const m = mem(); salvar(m, s); const r = carregar(m);
  assert.equal(estadoDoCurso(r.state, id), 'feito'); assert.equal(r.descartados, 0);
  assert.equal(xpTotal(r.state), 100);
});
