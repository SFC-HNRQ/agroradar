import test from 'node:test';
import assert from 'node:assert/strict';
import { addDays, daysBetween, mondayOf, weekday, esc, safeUrl, isISO } from '../src/core/util.js';
import { newCard, review, retrievability } from '../src/core/srs.js';
import { estadoInicial, normalizaEstado, carregar, importarJSON, exportarJSON, criarHistorico, capturar, restaurar, CHAVE_V6 } from '../src/core/store.js';
import { registrarEstudo, registrarQuestoes, estagio, dominio, revisoesVencidas } from '../src/core/mastery.js';
import { montarContexto } from '../src/core/ctx.js';
import { prontidaoEdital, validaEdital, aderencia } from '../src/core/score.js';
import { gerarPlano, replanejar } from '../src/core/planner.js';
import { itensDaAgenda, filaDoDia, conflitos } from '../src/core/agenda.js';
import { caminhoMaisCurto, pontesParaAlvo } from '../src/core/graph.js';
import { TOPICS } from '../src/data/topics.js';
import { EDITAIS } from '../src/data/editais.js';
import { CAREER_MAP } from '../src/data/map-data.js';
import { DEFAULT_OPPS } from '../src/data/catalog.js';

const HOJE = '2026-12-20';
const mem = (init) => { const m = Object.assign({}, init); return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = v; }, m }; };

test('util: datas e escape', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(daysBetween('2026-12-20', '2027-01-31'), 42);
  assert.equal(weekday('2026-12-20'), 0);
  assert.equal(mondayOf('2026-12-20'), '2026-12-14');
  assert.equal(isISO('2026-02-31'), false);
  assert.equal(esc('<a href="x">&'), '&lt;a href=&quot;x&quot;&gt;&amp;');
  assert.equal(safeUrl('javascript:alert(1)'), '');
  assert.ok(safeUrl('https://exemplo.com/x'));
});

test('srs: intervalos crescem com acertos e "errei" volta amanhã', () => {
  let c = newCard(), d = HOJE, ant = 0;
  for (let i = 0; i < 4; i++) {
    c = review(c, 3, d);
    const iv = daysBetween(d, c.due);
    assert.ok(iv >= ant, 'intervalo não pode diminuir: ' + iv + ' < ' + ant);
    ant = iv; d = c.due;
  }
  assert.ok(ant > 3);
  const errou = review(c, 1, d);
  assert.equal(daysBetween(d, errou.due), 1);
  assert.equal(errou.lapses, c.lapses + 1);
  assert.ok(retrievability(c, c.due) < 1);
});

test('srs: fácil >= bom >= difícil', () => {
  const base = review(newCard(), 3, HOJE);
  const iv = n => daysBetween(HOJE, review(base, n, base.due).due);
  assert.ok(iv(4) >= iv(3) && iv(3) >= iv(2));
});

test('store: estado inicial, migração v5, import e desfazer', () => {
  const s = estadoInicial();
  assert.equal(s.version, 6);
  const v5 = mem({ agroradar_state_v5: JSON.stringify({ mondayChecks: { a: true }, theme: 'dark', lixo: 1 }) });
  const r = carregar(v5);
  assert.ok(r.migradoDe);
  assert.equal(r.state.theme, 'dark');
  assert.deepEqual(r.state.mondayChecks, { a: true });
  assert.equal(r.state.lixo, 1); // chaves desconhecidas são preservadas (auditoria P0-2)
  assert.ok(Array.isArray(r.state.plan));
  assert.equal(importarJSON('nao json').ok, false);
  assert.equal(importarJSON('{"x":1}').ok, false);
  const ida = importarJSON(exportarJSON(s));
  assert.equal(ida.ok, true);
  const h = criarHistorico(); const e = estadoInicial();
  capturar(h, e); e.theme = 'dark';
  assert.equal(restaurar(h).theme, 'auto');
  assert.equal(restaurar(h), null);
  assert.equal(normalizaEstado({ capacity: { 1: 30 } }).capacity[2], 90);
  assert.equal(CHAVE_V6, 'agroradar_state_v6');
});

test('mastery: estágios sobem com estudo e questões', () => {
  const st = estadoInicial(); const id = TOPICS[0].id;
  assert.equal(estagio(st, id, HOJE), 0);
  registrarEstudo(st, id, 30, 3, HOJE);
  assert.ok(estagio(st, id, HOJE) >= 1);
  registrarQuestoes(st, id, 9, 10, HOJE);
  assert.ok(dominio(st, id, HOJE) > 0.5);
  assert.equal(registrarQuestoes(st, id, 5, 0, HOJE), false);
  assert.equal(revisoesVencidas(st, HOJE).length, 0);
  assert.equal(revisoesVencidas(st, addDays(HOJE, 400)).length, 1);
  assert.equal(st.studyLog.length, 1);
});

test('dados: edital modelo válido e tópicos nos nós do mapa', () => {
  const ids = new Set(CAREER_MAP.nodes.map(n => n.id));
  TOPICS.forEach(t => assert.ok(ids.has(t.node), t.id));
  const byId = Object.fromEntries(TOPICS.map(t => [t.id, t]));
  EDITAIS.forEach(e => assert.deepEqual(validaEdital(e, byId), []));
  assert.ok(validaEdital({ id: 'X y' }, byId).length > 0);
});

test('score: prontidão cresce com estudo; aderência entre 0 e 100', () => {
  const st = estadoInicial(); const ctx = montarContexto(st, HOJE);
  const e = EDITAIS[0];
  const antes = prontidaoEdital(e, st, ctx.topicsById, HOJE).pct;
  e.programa[0].topics.forEach(id => { registrarEstudo(st, id, 40, 4, HOJE); registrarQuestoes(st, id, 9, 10, HOJE); });
  const depois = prontidaoEdital(e, st, ctx.topicsById, HOJE);
  assert.ok(depois.pct > antes);
  assert.ok(depois.lacunas[0].valor >= depois.lacunas[depois.lacunas.length - 1].valor);
  DEFAULT_OPPS.forEach(o => { const a = aderencia(o, st.weights).total; assert.ok(a >= 0 && a <= 100, o.id + ' ' + a); });
  const nota = b => aderencia({ kind: 'concurso', track: 'Fiscalização & Regulação', payMax: 22000, shift: 'Integral', base: b }, st.weights).total;
  assert.ok(nota(0.1) < nota(0.7) && nota(0.7) < nota(undefined), 'conteúdo que começa do zero baixa a aderência mesmo com salário alto');
});

test('planner: respeita capacidade, dias bloqueados e últimas 72h', () => {
  const st = estadoInicial(); st.targets = [EDITAIS[0].id];
  const ctx = montarContexto(st, HOJE);
  const { blocos } = gerarPlano(ctx);
  assert.ok(blocos.length > 10);
  const prova = EDITAIS[0].examDate;
  const porDia = {};
  blocos.forEach(b => { porDia[b.date] = (porDia[b.date] || 0) + b.min; assert.ok(b.date >= HOJE && b.date < prova); });
  Object.keys(porDia).forEach(d => assert.ok(porDia[d] <= st.capacity[weekday(d)], d + ' excede'));
  blocos.filter(b => b.date >= addDays(prova, -3)).forEach(b => assert.notEqual(b.kind, 'estudo'));
  st.blocked = [addDays(HOJE, 2)];
  assert.equal(gerarPlano(montarContexto(st, HOJE)).blocos.filter(b => b.date === addDays(HOJE, 2)).length, 0);
});

test('planner: sobrecarga avisa e replanejar preserva o que foi feito', () => {
  const st = estadoInicial(); st.targets = [EDITAIS[0].id];
  st.capacity = { 0: 0, 1: 30, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
  const av = gerarPlano(montarContexto(st, HOJE)).avisos;
  assert.ok(av.some(a => a.tipo === 'sobrecarga'));
  st.capacity = { 0: 0, 1: 90, 2: 90, 3: 90, 4: 90, 5: 90, 6: 180 };
  const ctx = montarContexto(st, HOJE);
  replanejar(ctx);
  const primeiro = st.plan.find(b => b.date >= HOJE && b.kind === 'estudo');
  primeiro.done = true;
  const n = st.plan.length;
  replanejar(montarContexto(st, HOJE));
  assert.ok(st.plan.find(b => b.id === primeiro.id && b.done));
  assert.ok(Math.abs(st.plan.length - n) <= 2);
});

test('agenda: junta tudo, fila põe revisão vencida primeiro', () => {
  const st = estadoInicial(); st.targets = [EDITAIS[0].id];
  const id = TOPICS[0].id; registrarEstudo(st, id, 30, 3, addDays(HOJE, -40));
  const ctx = montarContexto(st, HOJE); replanejar(ctx);
  const itens = itensDaAgenda(ctx);
  assert.ok(itens.some(i => i.tipo === 'prova'));
  assert.ok(itens.some(i => i.tipo === 'estudo'));
  const fila = filaDoDia(ctx, itens);
  assert.equal(fila[0].kind, 'srs');
  for (let i = 1; i < fila.length; i++) assert.ok(fila[i - 1].prio >= fila[i].prio);
  assert.ok(Array.isArray(conflitos(ctx, itens, HOJE, addDays(HOJE, 30))));
});

test('graph: caminhos e pontes', () => {
  const [a, b] = [CAREER_MAP.nodes[0].id, CAREER_MAP.nodes[5].id];
  const c = caminhoMaisCurto(CAREER_MAP, a, b);
  assert.ok(c === null || (c[0] === a && c[c.length - 1] === b));
  assert.deepEqual(caminhoMaisCurto(CAREER_MAP, a, a), [a]);
  const p = pontesParaAlvo(CAREER_MAP, b);
  assert.equal(p.alvo, b);
  assert.equal(pontesParaAlvo(CAREER_MAP, 'inexistente'), null);
});

import { gerarICS } from '../src/core/ics.js';
test('ics: formato válido e escape', () => {
  const ics = gerarICS([{ id: 'a', date: '2027-01-31', tipo: 'prova', titulo: 'Prova; FGV, 1\\2' }, { id: 'b', date: '2027-02-01', tipo: 'estudo', titulo: 'x', min: 30 }], { prova: 'Prova', estudo: 'Estudo' }, new Date('2026-12-20T10:00:00Z'));
  assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\n') && ics.endsWith('END:VCALENDAR\r\n'));
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, 2);
  assert.ok(ics.includes('DTSTART;VALUE=DATE:20270131') && ics.includes('DTEND;VALUE=DATE:20270201'));
  assert.ok(ics.includes('Prova\\; FGV\\, 1\\\\2'));
  ics.split('\r\n').forEach(l => assert.ok(l.length <= 75));
});
