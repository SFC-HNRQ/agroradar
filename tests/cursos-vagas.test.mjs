import test from 'node:test';
import assert from 'node:assert/strict';
import { estadoInicial } from '../src/core/store.js';
import { marcaCurso, filtraCursos } from '../src/core/cursos.js';
import { montarContexto } from '../src/core/ctx.js';
import { prazoFechou, diasPrazo } from '../src/core/util.js';
import { filaDoDia, itensDaAgenda } from '../src/core/agenda.js';
import { adicionaLinkCurso, removeLinkCurso, linksDoCurso, ligaCursoVaga, vinculosDoCurso, cursosDaVaga, vagasSugeridasDoCurso, MAX_LINKS_CURSO } from '../src/core/cursos-vagas.js';
import { saneiaColecao } from '../src/core/sanea.js';
import { mescla3 } from '../src/core/merge3.js';
import { CURSOS } from '../src/data/cursos.js';

test('links do curso: só https, título obrigatório, limite e remoção', () => {
  const s = estadoInicial();
  assert.match(adicionaLinkCurso(s, 'gee', 'Link mau', 'javascript:alert(1)'), /https/);
  assert.match(adicionaLinkCurso(s, 'gee', 'a', 'https://exemplo.com'), /Dê um nome/);
  assert.equal(adicionaLinkCurso(s, 'gee', 'Edital', 'https://exemplo.com/edital'), '');
  assert.equal(linksDoCurso(s, 'gee').length, 1);
  assert.match(adicionaLinkCurso(s, 'nao-existe', 'Edital', 'https://exemplo.com'), /não encontrado/);
  for (let i = 1; i < MAX_LINKS_CURSO; i++) adicionaLinkCurso(s, 'gee', 'Link ' + i, 'https://exemplo.com/' + i);
  assert.match(adicionaLinkCurso(s, 'gee', 'Mais um', 'https://exemplo.com/x'), /já tem/);
  assert.equal(removeLinkCurso(s, 'gee', 0), true); assert.equal(linksDoCurso(s, 'gee').length, MAX_LINKS_CURSO - 1);
  while (linksDoCurso(s, 'gee').length) removeLinkCurso(s, 'gee', 0); assert.equal(s.cursoLinks.gee, undefined);
});

test('vínculo curso e vaga: liga uma vez, desliga, e não liga curso inexistente', () => {
  const s = estadoInicial();
  assert.equal(ligaCursoVaga(s, 'gee', 'vaga-1', true), true);
  assert.equal(ligaCursoVaga(s, 'gee', 'vaga-1', true), false);
  assert.deepEqual(vinculosDoCurso(s, 'gee'), ['vaga-1']);
  assert.equal(ligaCursoVaga(s, 'nao-existe', 'vaga-1', true), false);
  assert.equal(ligaCursoVaga(s, 'gee', 'vaga-1', false), true); assert.equal(s.cursoVinculos.gee, undefined);
});

test('vagas do curso: sugestões vêm das trilhas da área, sem concluídos nem repetidos', () => {
  const s = estadoInicial();
  const ctx = { state: s, opps: [
    { id: 'e1', categoria: 'estagio', org: 'Org A', role: 'Estágio' },
    { id: 'c1', categoria: 'concurso', org: 'Org B', role: 'Concurso' },
    { id: 'u1', categoria: 'universidade', org: 'Org C', role: 'Pesquisa', arquivada: true }
  ] };
  const gee = CURSOS.find(c => c.id === 'gee');
  const sug = vagasSugeridasDoCurso(ctx, gee, 5).map(o => o.id);
  assert.ok(sug.indexOf('e1') >= 0, 'área geo prepara estágio');
  ligaCursoVaga(s, 'gee', 'e1', true);
  assert.equal(vagasSugeridasDoCurso(ctx, gee, 5).some(o => o.id === 'e1'), false, 'já ligada não sugere de novo');
  const d = cursosDaVaga(ctx, 'e1', 3);
  assert.equal(d.manuais[0].id, 'gee');
  marcaCurso(s, 'qgis-manual', 'feito', '2026-12-21');
  assert.equal(cursosDaVaga(ctx, 'e1', 20).sugeridos.some(c => c.id === 'qgis-manual'), false, 'concluído não é sugerido');
});

test('catálogo novo: certificado descrito, https e áreas válidas', () => {
  const novos = ['fsa-ifrs', 'cfa-sustentavel', 'gri-academy', 'arset-remoto', 'caar', 'wur-soil4life', 'e-campo', 'profagua', 'capm-pmi'];
  novos.forEach(id => { const c = CURSOS.find(x => x.id === id); assert.ok(c, id); assert.ok(c.cert && c.cert.length > 10, id + ' sem certificado'); assert.ok(c.url.startsWith('https://'), id); });
  assert.ok(CURSOS.some(c => c.area === 'solo'), 'área solo tem cursos');
});

test('sanea: links só https e vínculos só texto; mescla preserva edições em cursos diferentes', () => {
  const l = saneiaColecao('cursoLinks', { a: [{ t: 'ok', u: 'https://x.org/a' }, { t: 'mau', u: 'javascript:x' }], b: 'nada' });
  assert.deepEqual(l.ok, { a: [{ t: 'ok', u: 'https://x.org/a' }] });
  const v = saneiaColecao('cursoVinculos', { a: ['vaga-1', 7], b: 'x' });
  assert.deepEqual(v.ok, { a: ['vaga-1'] });
  const base = { cursoLinks: {}, cursoVinculos: {} };
  const local = { cursoLinks: { gee: [{ t: 'L', u: 'https://a.org' }] }, cursoVinculos: {} };
  const remoto = { cursoLinks: {}, cursoVinculos: { qgis: ['vaga-2'] } };
  const m = mescla3(base, local, remoto).estado;
  assert.deepEqual(m.cursoLinks, { gee: [{ t: 'L', u: 'https://a.org' }] });
  assert.deepEqual(m.cursoVinculos, { qgis: ['vaga-2'] });
});

test('sugestões de curso para a vaga: áreas diferentes e as mais próximas dos campos dela', () => {
  const s = estadoInicial(), ctx = montarContexto(s, '2026-12-22');
  const agua = cursosDaVaga(ctx, '2026-spaguas-edital', 3).sugeridos;
  assert.equal(agua.length, 3); assert.equal(new Set(agua.map(c => c.area)).size, 3, 'uma por área');
  assert.ok(agua.some(c => c.area === 'agua' || c.area === 'lei'), agua.map(c => c.id).join());
});

test('filtro do catálogo: busca sem acento por várias palavras, combinada com área e custo', () => {
  const s = estadoInicial(); s.customCursos.push({ id: 'cp1', area: 'dados', titulo: 'Meu curso', org: 'X', url: '', custo: 'gratis', nota: 6, quando: 'depois', fonte: 'proprio', agrega: '' });
  assert.equal(filtraCursos(s, {}).length, CURSOS.length + 1); assert.equal(filtraCursos(s, {})[0].id, 'cp1', 'os seus primeiro');
  assert.ok(filtraCursos(s, { busca: 'SAUDE solo' }).some(c => c.id === 'wur-soil4life'));
  assert.ok(filtraCursos(s, { area: 'geo', custo: 'gratis' }).every(c => c.area === 'geo' && c.custo === 'gratis'));
  assert.equal(filtraCursos(s, { busca: 'zzzz' }).length, 0);
});

test('prazo com hora: aberto antes, fechado depois, e sai da fila de Hoje', () => {
  const o = { deadline: '2026-12-21', deadlineHora: '18:00' }, h = (a, b) => new Date(2026, 11, 21, a, b);
  assert.equal(prazoFechou(o, '2026-12-21', h(17, 59)), false); assert.equal(prazoFechou(o, '2026-12-21', h(18, 0)), true);
  assert.equal(diasPrazo(o, '2026-12-21', h(12, 0)), 0); assert.equal(diasPrazo(o, '2026-12-21', h(22, 0)), -1);
  assert.equal(prazoFechou({ deadline: '2026-12-21' }, '2026-12-21', h(23, 0)), false, 'sem hora conhecida, vale o dia todo');
  assert.equal(prazoFechou(o, '2026-12-22'), true); assert.equal(prazoFechou(o, '2026-12-20'), false);
  const ctx = montarContexto(estadoInicial(), '2026-12-21'), tem = () => filaDoDia(ctx, itensDaAgenda(ctx)).some(i => i.ref === '2026-spaguas-edital' && i.tipo === 'prazo');
  ctx.agora = h(12, 0); assert.equal(tem(), true); ctx.agora = h(22, 0); assert.equal(tem(), false);
});
/* EOF:cursos-vagas-test */
