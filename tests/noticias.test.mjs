// Notícias do radar (só manchete e link) e ampliação do mapa.
import test from 'node:test';
import assert from 'node:assert/strict';
import { classificaManchete, itensDoRss, escolheNoticias, buscaNoticias } from '../tools/noticias-rede.mjs';
import { CAREER_MAP } from '../src/data/map-data.js';
import { TOPICS, DISCIPLINAS } from '../src/data/topics.js';
import { MAP_NODE_IDS } from '../src/data/catalog.js';
import { RADAR_OPPS } from '../src/data/radar.js';
import { montarContexto } from '../src/core/ctx.js';
import { estadoInicial } from '../src/core/store.js';
import { resumoRadar, chaveDispensa } from '../src/core/radar-saude.js';
import { viewAtualizacoes } from '../src/views/radar-painel.js';

const H = '2026-12-22';
const item = (t, u, d) => '<item><title><![CDATA[' + t + ']]></title><link>' + u + '</link><pubDate>' + d + '</pubDate></item>';
const RSS = '<rss><channel><title>x</title>' + item('Concurso Receita Federal: inscrições abertas para 146 vagas', 'https://site.com/a', 'Mon, 21 Dec 2026 12:00:00 GMT')
  + item('Prefeitura abre vaga para Engenheiro Agr&#244;nomo', 'https://site.com/b', 'Sun, 20 Dec 2026 12:00:00 GMT') + item('Concurso CETESB: edital de 2020', 'https://site.com/c', 'Mon, 21 Dec 2020 12:00:00 GMT')
  + item('Concurso Ibama: vagas', 'https://outro-site.com/d', 'Mon, 21 Dec 2026 12:00:00 GMT') + item('Concurso Incra: vagas', 'javascript:alert(1)', 'Mon, 21 Dec 2026 12:00:00 GMT') + '</channel></rss>';

test('manchetes: separa órgão do mapa e área, ignora ruído', () => {
  assert.equal(classificaManchete('Concurso Polícia Federal: novo edital em 2027').alvo, 'Polícia Federal');
  assert.equal(classificaManchete('Prefeitura abre vaga para Engenheiro Agrônomo').alvo, 'Sua área');
  assert.equal(classificaManchete('Gabarito do concurso da Receita Federal'), null);
  assert.equal(classificaManchete('Receita Federal apreende carga de cigarros'), null, 'sem seleção não interessa');
  assert.equal(classificaManchete('Concurso para enfermeiro em Manaus'), null);
  assert.equal(classificaManchete('Concurso Receita Federal 2027: inscrições abertas; 146 vagas!').alvo, 'Receita Federal');
  assert.equal(classificaManchete('Estágio em agronomia – Pato Branco/PR', true), null, 'estágio presencial longe não serve');
  assert.equal(classificaManchete('Estágio em agronegócio – home office', true).alvo, 'Sua área');
  assert.equal(classificaManchete('Estágio florestas – Itapeva/SP', true).peso, 4);
  assert.equal(classificaManchete('02 vagas de estágio custos pecuários – Piracicaba/SP', true).alvo, 'Região');
  assert.equal(classificaManchete('Prefeitura Itapira (SP) – Concurso 2026', true).alvo, 'Em SP');
  assert.equal(classificaManchete('Prefeitura Itapira (SP) – Concurso 2026'), null, 'em site geral, só o lugar não basta');
  assert.equal(classificaManchete('Estágio voluntário medicina veterinária – São Paulo/SP', true), null);
  assert.equal(classificaManchete('Prefeitura Tijucas (SC) – Concurso para Engenheiro Agrônomo', true).alvo, 'Sua área', 'concurso da área vale em qualquer estado');
});

test('RSS: decodifica, descarta antigo, link de outro site e link perigoso', async () => {
  const itens = itensDoRss(RSS); assert.equal(itens.length, 5); assert.equal(itens[1].titulo, 'Prefeitura abre vaga para Engenheiro Agrônomo');
  const l = escolheNoticias([{ nome: 'S', url: 'https://site.com/feed', itens: itens }], H, 10);
  assert.deepEqual(l.map(x => x.url), ['https://site.com/a', 'https://site.com/b'], 'órgão do mapa vem primeiro');
  const f = async u => ({ ok: !/ruim/.test(u), status: 500, text: async () => /robots/.test(u) ? (/fecha/.test(u) ? 'User-agent: *\nDisallow: /' : '') : RSS });
  const r = await buscaNoticias({ fetch: f, hoje: H, esperaMs: 0, fontes: [{ nome: 'S', url: 'https://site.com/feed' }, { nome: 'R', url: 'https://ruim.com/feed' }, { nome: 'F', url: 'https://fecha.com/feed' }] });
  assert.equal(r.lidas, 1); assert.equal(r.falhas.length, 2); assert.equal(r.itens.length, 2);
  const muda = async u => ({ ok: true, status: 200, url: /robots/.test(u) ? u : 'https://casa-nova.com/feed', text: async () => /robots/.test(u) ? (/casa-nova/.test(u) ? 'User-agent: *\nDisallow: /' : '') : RSS });
  const m = await buscaNoticias({ fetch: muda, hoje: H, esperaMs: 0, fontes: [{ nome: 'S', url: 'https://site.com/feed' }] });
  assert.equal(m.itens.length, 0, 'site que mudou para uma casa que não aceita robô fica de fora'); assert.ok(/casa-nova/.test(m.falhas[0]));
  const antes = [{ titulo: 'Concurso Embrapa: edital previsto', url: 'https://jornal.com/e', data: '2026-12-15', fonte: 'J' }, { titulo: 'Concurso Ibama: edital', url: 'https://jornal.com/f', data: '2026-12-01', fonte: 'J' }];
  const s = await buscaNoticias({ fetch: f, hoje: H, esperaMs: 0, antes: antes, fontes: [{ nome: 'S', url: 'https://site.com/feed' }] });
  assert.ok(s.itens.some(i => i.url === 'https://jornal.com/e'), 'achado de outro dia continua'); assert.ok(!s.itens.some(i => i.url === 'https://jornal.com/f'), 'e sai quando passa da janela');
});

test('painel: mostra a notícia escapada e some quando dispensada', () => {
  const st = estadoInicial(), c = montarContexto(st, H);
  c.radar = { geradoEm: H, noticias: { fontes: 1, lidas: 1, manchetes: 2, falhas: [], itens: [{ titulo: 'Edital <img src=x onerror=1>', url: 'https://site.com/a', data: H, fonte: 'S', alvo: 'TCU' }] } };
  const h = viewAtualizacoes(c, {}); assert.ok(h.includes('Notícias da sua área (1)')); assert.ok(!h.includes('<img src=x'));
  st.radarDispensados = [chaveDispensa('not', 'https://site.com/a')]; assert.equal(resumoRadar(c, H).noticias.length, 0);
});

test('mapa ampliado: 10 ilhas, 38 campos completos, com tópicos, ligações e vaga nos campos de Estado', () => {
  assert.equal(CAREER_MAP.clusters.length, 10); assert.equal(CAREER_MAP.nodes.length, 38); assert.deepEqual([...MAP_NODE_IDS].sort(), CAREER_MAP.nodes.map(n => n.id).sort());
  const c = montarContexto(estadoInicial(), H);
  CAREER_MAP.nodes.forEach(n => {
    ['title', 'short', 'whatYouDo', 'whatYouHave', 'rolesAndPay', 'employers', 'discoveryQuery'].forEach(k => assert.ok(n[k], n.id + ' sem ' + k));
    assert.ok(TOPICS.filter(t => t.node === n.id).length >= 4, n.id + ' sem tópicos'); assert.ok(CAREER_MAP.edges.some(e => e.from === n.id || e.to === n.id), n.id + ' isolado');
    CAREER_MAP.nodes.forEach(m => assert.ok(m === n || Math.hypot(m.x - n.x, m.y - n.y) > 90, n.id + ' em cima de ' + m.id));
  });
  TOPICS.forEach(t => assert.ok(DISCIPLINAS.includes(t.discipline), t.id + ': ' + t.discipline));
  CAREER_MAP.nodes.filter(n => n.cluster === 'estado').forEach(n => assert.ok(c.opps.some(o => (o.mapNodes || []).includes(n.id)), n.id + ' sem vaga'));
  const r = RADAR_OPPS.find(o => o.id === '2027-receita-federal'); assert.equal(r.deadline, '2027-02-04'); assert.equal(r.deadlineHora, '16:00');
});
/* EOF:noticias-test */
