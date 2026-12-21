import test from 'node:test';
import assert from 'node:assert/strict';
import { estadoInicial } from '../src/core/store.js';
import { CURSOS, AREAS_CURSO } from '../src/data/cursos.js';
import { marcaCurso, registraMinutosCurso, nivelDoCurriculo, proximosCursos, blocoCurriculo, validaCursoProprio, novoCursoProprio, cursosFeitos } from '../src/core/cursos.js';
import { selosDoUsuario, minutosDoDia, missoesDaSemana, horasTotais } from '../src/core/jogo.js';

test('catálogo: ids únicos, áreas válidas, notas 0 a 10, links https ou vazios, inglês é o maior grupo', () => {
  assert.equal(new Set(CURSOS.map(c => c.id)).size, CURSOS.length);
  const areas = new Set(AREAS_CURSO.map(a => a[0]));
  CURSOS.forEach(c => { assert.ok(areas.has(c.area), c.id); assert.ok(c.nota > 0 && c.nota <= 10, c.id); assert.ok(!c.url || /^https:\/\//.test(c.url), c.id); assert.ok(['gratis', 'pago', 'misto'].includes(c.custo), c.id); assert.ok(c.agrega.length > 40, c.id); });
  const cont = {}; CURSOS.forEach(c => { cont[c.area] = (cont[c.area] || 0) + 1; });
  assert.equal(Object.keys(cont).sort((a, b) => cont[b] - cont[a])[0], 'ingles');
});
test('estados: quero, fazendo, feito e remover', () => {
  const s = estadoInicial();
  assert.equal(marcaCurso(s, 'ef-set', 'quero', '2026-12-20'), true); assert.equal(s.cursos['ef-set'].st, 'quero');
  marcaCurso(s, 'ef-set', 'feito', '2026-12-21'); assert.equal(s.cursos['ef-set'].fim, '2026-12-21');
  marcaCurso(s, 'ef-set', '', '2026-12-21'); assert.equal(s.cursos['ef-set'], undefined);
  assert.equal(marcaCurso(s, 'nao-existe', 'quero', '2026-12-20'), false);
});
test('tempo no curso conta na rega e nas horas, e puxa o curso para "fazendo"', () => {
  const s = estadoInicial(); assert.equal(registraMinutosCurso(s, 'curso-r', 30, '2026-12-20'), true);
  assert.equal(s.cursos['curso-r'].st, 'fazendo'); assert.equal(minutosDoDia(s, '2026-12-20'), 30); assert.equal(horasTotais(s), 0.5);
  assert.equal(registraMinutosCurso(s, 'curso-r', -5, '2026-12-20'), false);
  assert.equal(missoesDaSemana(s, '2026-12-20').find(m => m.id === 'curso').atual, 30);
});
test('nível do currículo sobe com cursos concluídos e inglês concluído liga selos', () => {
  const s = estadoInicial(); assert.equal(nivelDoCurriculo(s).nivel, 0);
  ['ef-set', 'ana-capacitacao', 'auditor-iso14001'].forEach(id => marcaCurso(s, id, 'feito', '2026-12-20'));
  const n = nivelDoCurriculo(s); assert.ok(n.pontos >= 12 && n.nivel >= 2, JSON.stringify(n));
  const ctx = { state: s, hoje: '2026-12-20', topics: [] }, sel = selosDoUsuario(ctx);
  ['cert1', 'cert3', 'ingles'].forEach(id => assert.equal(sel.find(x => x.id === id).ganho, true, id));
});
test('sugestão: inglês primeiro enquanto não há nada concluído; curso em andamento sobe', () => {
  const s = estadoInicial(); assert.equal(proximosCursos(s, 1)[0].area, 'ingles');
  marcaCurso(s, 'curso-r', 'fazendo', '2026-12-20'); assert.equal(proximosCursos(s, 1)[0].id, 'curso-r');
});
test('bloco do currículo traz só concluídos, em texto simples', () => {
  const s = estadoInicial(); assert.equal(blocoCurriculo(s), '');
  marcaCurso(s, 'ef-set', 'feito', '2026-12-20'); const b = blocoCurriculo(s);
  assert.match(b, /^Cursos e Certificações\n- EF SET/); assert.match(b, /12\/2026/); assert.equal(cursosFeitos(s).length, 1);
});
test('curso próprio: valida link e área', () => {
  assert.ok(validaCursoProprio({ titulo: 'ab', org: '', url: 'javascript:x', area: 'zz' }).length >= 3);
  const f = { titulo: 'Curso de teste', org: 'Org', url: 'https://exemplo.com', area: 'dados', custo: 'gratis' };
  assert.deepEqual(validaCursoProprio(f), []); assert.equal(novoCursoProprio(f).url, 'https://exemplo.com/');
});
