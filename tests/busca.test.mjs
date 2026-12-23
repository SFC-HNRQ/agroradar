// Busca em todo o app e cartão de versão nova (partes puras).
import test from 'node:test';
import assert from 'node:assert/strict';
import { buscaPaleta, itensPaleta, htmlBusca, AJUSTES_BUSCA } from '../src/ui/paleta.js';
import { decideNovidade, htmlNovidade } from '../src/ui/novidade.js';
import { NOVIDADES } from '../src/data/novidades.js';
import { viewVoce } from '../src/views/voce.js';
import { montarContexto } from '../src/core/ctx.js';
import { estadoInicial } from '../src/core/store.js';

const H = '2026-12-23', ctx = montarContexto(estadoInicial(), H);

test('busca: vaga por cidade e palavras fora de ordem, curso, trilha e ajuste', () => {
  assert.ok(buscaPaleta(ctx, 'piracicaba estagio').every(x => x.act === 'painel'));
  assert.equal(buscaPaleta(ctx, 'receita federal')[0].dados.id, '2027-receita-federal');
  assert.ok(buscaPaleta(ctx, 'q grader').some(x => x.dados.curso));
  assert.ok(buscaPaleta(ctx, 'backup').some(x => x.dados.ancora === 'Seus dados'));
  assert.ok(buscaPaleta(ctx, 'geotecnologia e agro').some(x => /Trilha/.test(x.sub)));
});
test('busca: havendo acerto, some com os palpites por letras soltas', () => {
  const r = buscaPaleta(ctx, 'cetesb', 20); assert.ok(r.length && r.every(x => /cetesb/i.test(x.rot + ' ' + (x.mais || ''))));
});
test('busca vazia: prazos mais próximos primeiro, sem vaga vencida ou descartada', () => {
  const st = estadoInicial(), c0 = montarContexto(st, H), primeira = buscaPaleta(c0, '')[0]; assert.equal(primeira.act, 'painel'); assert.ok(c0.oppsById[primeira.dados.id].deadline >= H);
  st.oppOverlay[primeira.dados.id] = { status: 'Descartada' }; assert.notEqual(buscaPaleta(montarContexto(st, H), '')[0].dados.id, primeira.dados.id);
});
test('busca: cada ajuste aponta para um bloco que existe em Você', () => {
  const html = viewVoce(ctx, { rota: 'voce', sync: {}, snaps: [] }); AJUSTES_BUSCA.forEach(a => assert.ok(html.includes('>' + a[0] + '<') || html.includes('>' + a[0]), 'sem bloco: ' + a[0]));
});
test('busca: texto digitado é escapado e o estado guarda os itens', () => {
  const est = { q: '<img src=x>', i: 0 }, h = htmlBusca(ctx, est, true); assert.ok(!h.includes('<img src=x')); assert.ok(h.includes('Cancelar'));
  const e2 = { q: 'embrapa', i: 99 }; htmlBusca(ctx, e2, false); assert.equal(e2.i, e2.n - 1); assert.equal(e2.itens.length, e2.n);
  assert.ok(itensPaleta(ctx).every(x => x.rot && x.sub && x.act));
});
test('novidade: só avisa quando o build muda, e respeita o Depois', () => {
  assert.equal(decideNovidade({ versao: '9.0.0', build: 'a' }, 'a', ''), null); assert.equal(decideNovidade({ falhou: true }, 'a', ''), null); assert.equal(decideNovidade({ versao: '9.0.0', build: 'b' }, 'a', 'b'), null);
  assert.equal(decideNovidade({ versao: '9.0.0', build: 'b', itens: ['x'] }, 'a', '').tipo, 'pronta'); assert.equal(decideNovidade({ versao: NOVIDADES.versao, build: 'b' }, 'a', '').tipo, 'dados');
  assert.ok(!htmlNovidade({ tipo: 'pronta', versao: '<b>', itens: ['<script>'] }).includes('<script>'));
});
/* EOF:busca-test */
