// Chão do mapa: ilhas de quadradinhos, praia, enfeites e linha de metrô.
import test from 'node:test';
import assert from 'node:assert/strict';
import { calculaTerreno, posicionaEnfeites } from '../src/core/terreno.js';
import { CAREER_MAP } from '../src/data/map-data.js';
import { caminhoMetro } from '../src/views/mapa-svg.js';
import { terrenoDoMapa, camadaTerreno, nivelZoomMapa } from '../src/views/mapa-terreno.js';
import { estadoInicial } from '../src/core/store.js';
import { montarContexto } from '../src/core/ctx.js';
import { posicoesDosNos } from '../src/core/layout.js';

const nos = CAREER_MAP.nodes.map(n => ({ id: n.id, cluster: n.cluster, x: n.x, y: n.y, r: 9 + n.size * 4 + 9, s: 78 + 2 * (n.size || 1) }));

test('terreno: mesma entrada, mesmo desenho', () => {
  const a = calculaTerreno(nos), b = calculaTerreno(nos);
  assert.equal(a.global.base, b.global.base); assert.equal(a.global.raso1, b.global.raso1);
});

test('terreno: cada campo está em terra firme da sua própria área, e o mar existe entre as ilhas', () => {
  const T = calculaTerreno(nos);
  nos.forEach(n => { const t = T.tipoEm(n.x, n.y); assert.ok(t.t !== 'mar', n.id + ' caiu no mar'); assert.equal(t.cluster, n.cluster, n.id); });
  assert.equal(T.tipoEm(T.caixa.x + 2, T.caixa.y + 2).t, 'mar');
  CAREER_MAP.clusters.forEach(c => assert.ok(T.ilhas[c.id].area > 100, 'ilha pequena demais: ' + c.id));
});

test('terreno: tem praia na borda, água rasa em volta e relevo no miolo', () => {
  const T = calculaTerreno(nos), id = nos[0].id;
  assert.ok(T.global.raso1.length > 200); assert.ok(T.global.raso2.length > 200);
  const p = T.nos[id]; assert.ok(p.terra.length > 20 && p.praia.length > 20);
  assert.ok(Object.values(T.nos).some(x => x.alto.length > 0));
});

test('terreno: os caminhos só usam faixas retas de quadradinhos', () => {
  const T = calculaTerreno(nos);
  assert.match(T.global.base, /^(M-?\d+ -?\d+h\d+v8h-\d+z)+$/);
});

test('enfeites: em terra da própria ilha, longe dos campos e sem passar do limite por ilha', () => {
  const T = calculaTerreno(nos), E = posicionaEnfeites(T, nos, [], { porIlha: 5 });
  assert.ok(E.terra.length >= CAREER_MAP.clusters.length, 'poucos enfeites: ' + E.terra.length);
  E.terra.forEach(e => {
    const t = T.tipoEm(e.x, e.y); assert.equal(t.t, 'terra'); assert.equal(t.cluster, e.c);
    nos.forEach(n => assert.ok(Math.hypot(n.x - e.x, n.y - e.y) >= n.r + 24 - 0.01, 'enfeite em cima de ' + n.id));
  });
  CAREER_MAP.clusters.forEach(c => assert.ok(E.terra.filter(e => e.c === c.id).length <= 5));
  E.mar.forEach(m => assert.equal(T.tipoEm(m.x, m.y).t, 'mar'));
});

test('enfeites respeitam as caixas de rótulo', () => {
  const T = calculaTerreno(nos), caixa = { x: T.ilhas.agua.cx - 60, y: T.ilhas.agua.cy - 60, w: 120, h: 120 };
  const E = posicionaEnfeites(T, nos, [caixa]);
  E.terra.forEach(e => assert.ok(!(e.x > caixa.x - 12 && e.x < caixa.x + caixa.w + 12 && e.y > caixa.y - 12 && e.y < caixa.y + caixa.h + 12)));
});

test('metrô: só horizontal, vertical e 45 graus, e passa por todos os campos', () => {
  const pts = [{ x: 100, y: 100 }, { x: 260, y: 130 }, { x: 240, y: 300 }, { x: 400, y: 420 }];
  const d = caminhoMetro(pts), n = d.match(/-?\d+(\.\d+)?/g).map(Number); let ok = true;
  for (let i = 2; i + 1 < n.length; i += 2) { const dx = Math.abs(n[i] - n[i - 2]), dy = Math.abs(n[i + 1] - n[i - 1]); if (!(dx < 0.2 || dy < 0.2 || Math.abs(dx - dy) < 0.2)) ok = false; }
  assert.ok(ok, d); assert.ok(d.endsWith('L400 420'));
});

test('camada do mapa: névoa marca a terra do campo e o terreno é reaproveitado', () => {
  const st = estadoInicial(), c = montarContexto(st, '2026-12-21'), ui = { mapaNivel: 'campos' }, pos = posicoesDosNos(c);
  const t1 = terrenoDoMapa(c, ui, pos), t2 = terrenoDoMapa(c, ui, pos);
  assert.equal(t1, t2, 'não recalcula quando nada mudou');
  const cor = {}; c.map.clusters.forEach(k => { cor[k.id] = k.color; });
  const h = camadaTerreno(c, t1, cor, new Set(['gestao-bacias']));
  assert.match(h, /class="terra terra-nv" data-no="gestao-bacias"/);
  assert.equal((h.match(/terra-nv/g) || []).length >= 1, true);
  assert.equal(nivelZoomMapa(0.7), 'lo'); assert.equal(nivelZoomMapa(1.2), 'md'); assert.equal(nivelZoomMapa(3), 'hi');
});

test('terreno: calcula rápido (o celular tem pouca CPU)', () => {
  calculaTerreno(nos); const t0 = performance.now(); calculaTerreno(nos); assert.ok(performance.now() - t0 < 60, (performance.now() - t0) + ' ms');
});
