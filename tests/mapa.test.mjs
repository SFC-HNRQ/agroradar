import test from 'node:test';
import assert from 'node:assert/strict';
import { estadoInicial } from '../src/core/store.js';
import { montarContexto } from '../src/core/ctx.js';
import { lacunas, rota, habilidades, tempo, demandaPorNo, minutosFaltando } from '../src/core/mapa-calc.js';
import { espalhar, nuvem, posicoesDosNos, raioDoNo } from '../src/core/layout.js';
import { registrarEstudo } from '../src/core/mastery.js';
const HOJE = '2026-12-20';
const mk = () => { const st = estadoInicial(); return { st, ctx: montarContexto(st, HOJE) }; };

test('lacunas: ordenadas, estudar um campo reduz a lacuna dele', () => {
  const { st, ctx } = mk(); const l = lacunas(ctx);
  assert.ok(l.length > 3); for (let i = 1; i < l.length; i++) assert.ok(l[i - 1].lacuna >= l[i].lacuna);
  const topo = l[0]; const ts = ctx.topics.filter(t => t.node === topo.id);
  ts.forEach(t => { for (let k = 0; k < 4; k++) registrarEstudo(st, t.id, 30, 4, HOJE, 'estudo'); });
  const depois = lacunas(montarContexto(st, HOJE)).find(x => x.id === topo.id);
  assert.ok(!depois || depois.lacuna < topo.lacuna);
});

test('rota: começa num campo base, termina no destino, custo em minutos', () => {
  const { ctx } = mk(); const dest = ctx.map.nodes.find(n => n.readiness === 'novo');
  const r = rota(ctx, dest.id);
  assert.equal(r.caminho.at(-1), dest.id); assert.equal(ctx.nodesById[r.caminho[0]].readiness, 'base');
  assert.ok(r.minutos >= 0); assert.ok(r.topicos.every(id => ctx.topicsById[id]));
  const base = ctx.map.nodes.find(n => n.readiness === 'base'); const rb = rota(ctx, base.id);
  assert.equal(rb.minutos, 0); assert.deepEqual(rb.caminho, [base.id]);
  assert.equal(rota(ctx, 'nao-existe'), null);
});

test('rota fica mais barata depois de estudar o caminho', () => {
  const { st, ctx } = mk(); const dest = ctx.map.nodes.find(n => n.readiness === 'novo'); const r = rota(ctx, dest.id);
  if (!r.topicos.length) return;
  r.topicos.forEach(id => { for (let k = 0; k < 4; k++) registrarEstudo(st, id, 30, 4, HOJE, 'estudo'); });
  assert.ok(rota(montarContexto(st, HOJE), dest.id).minutos < r.minutos);
});

test('habilidades e tempo', () => {
  const { ctx } = mk(); const h = habilidades(ctx); assert.ok(h.length >= 5); assert.ok(h[0].pontos >= h.at(-1).pontos); assert.ok(h[0].nome);
  const t = tempo(ctx); Object.values(t).forEach(x => { assert.ok(x.dias >= 0); assert.ok(['abre', 'fecha'].includes(x.tipo)); });
  const d = demandaPorNo(ctx); assert.ok(Object.values(d).some(x => x.n > 0));
  assert.ok(minutosFaltando(ctx, ctx.map.nodes[0].id) >= 0);
});

test('layout: determinístico, sem sobreposição entre pontos e campos, nuvem fecha', () => {
  const { ctx } = mk(); const p = posicoesDosNos(ctx);
  const nos = ctx.map.nodes.map(n => ({ id: n.id, x: p[n.id].x, y: p[n.id].y, r: raioDoNo(n) }));
  const grupos = {}; ctx.opps.forEach(o => (o.mapNodes || []).forEach(id => { (grupos[id] = grupos[id] || []).push('o:' + o.id + ':' + id); }));
  const a = espalhar(nos, grupos, 4), b = espalhar(nos, grupos, 4);
  assert.deepEqual(a, b);
  const ch = Object.keys(a); assert.ok(ch.length > 5);
  ch.forEach(k => nos.forEach(n => { const d = Math.hypot(a[k].x - n.x, a[k].y - n.y); assert.ok(d >= n.r + 4 - 0.5, 'ponto em cima de campo'); }));
  const nu = nuvem(nos.slice(0, 4).map(n => ({ x: n.x, y: n.y })), 30); assert.ok(nu.d.startsWith('M') && nu.d.endsWith('Z'));
  ctx.state.nodePos = { [nos[0].id]: { x: 5, y: 6 } }; assert.deepEqual(posicoesDosNos(montarContexto(ctx.state, HOJE))[nos[0].id], { x: 5, y: 6 });
});

import { pontua, buscaPaleta } from '../src/ui/paleta.js';
test('paleta: busca difusa sem acento, prefixo vale mais', () => {
  assert.ok(pontua('hidrol', 'Outorga & Hidrologia') > pontua('hdl', 'Outorga & Hidrologia'));
  assert.ok(pontua('xyzq', 'Hidrologia') === 0); assert.ok(pontua('licenc', 'Licenciamento Ambiental') > 0);
  const { ctx } = mk(); const r = buscaPaleta(ctx, 'mapa'); assert.ok(r.length >= 1 && /Mapa/.test(r[0].rot));
});
