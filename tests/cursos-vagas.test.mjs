import test from 'node:test';
import assert from 'node:assert/strict';
import { estadoInicial } from '../src/core/store.js';
import { marcaCurso } from '../src/core/cursos.js';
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
/* EOF:cursos-vagas-test */
