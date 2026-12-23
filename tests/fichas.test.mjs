import test from 'node:test';
import assert from 'node:assert/strict';
import { validaFicha, normalizaFicha, acharDuplicada, criaId, similaridade, promptFicha, vencidasParaConferir } from '../src/core/ficha.js';
import { urlBusca, rascunhosDeResposta, semRepetidos, ehRascunhoValido } from '../src/core/diarios.js';
import { CAREER_MAP } from '../src/data/map-data.js';
import { ENUMS } from '../src/data/catalog.js';
import { VAGAS } from '../src/core/vagas.js';

const nos = CAREER_MAP.nodes.map(n => n.id);
const boa = { org: 'CETESB Piracicaba', role: 'Estagiário de Engenharia', kind: 'vaga-aberta', sourceUrl: 'https://exemplo.org/vaga/1', city: 'Piracicaba', modality: 'Presencial', shift: 'Manhã', deadline: '2027-02-10', payMin: 1500, payMax: 1800, track: ENUMS.tracks[0], mapNodes: [nos[0]], checklist: ['Enviar currículo'] };

test('ficha: válida passa, erros vêm em português por campo', () => {
  assert.deepEqual(validaFicha(boa, nos), []);
  const r = validaFicha({ org: '', kind: 'x', sourceUrl: 'javascript:alert(1)', deadline: '10/02/2027', payMin: 5, payMax: 1, mapNodes: ['nao-existe'] }, nos);
  ['org', 'role', 'kind', 'sourceUrl', 'deadline', 'payMin', 'mapNodes'].forEach(k => assert.ok(r.some(x => x.includes(k)) || r.some(x => x.includes('nao-existe')), 'sem erro para ' + k));
  assert.ok(validaFicha(Object.assign({}, boa, { opensAt: '2027-03-01' }), nos).some(x => x.includes('anterior')));
  assert.ok(validaFicha(Object.assign({}, boa, { deadline: '2027-02-31' }), nos).length > 0);
  assert.deepEqual(validaFicha({ org: 'A', role: 'B', kind: 'concurso', sourceUrl: 'https://x.org/y' }, nos, { rascunho: true }), []);
});

test('ficha: normaliza como hipótese, com id único e fonte registrada', () => {
  const o = normalizaFicha(boa, VAGAS.map(x => x.id), '2026-12-20', 'manual');
  assert.equal(o.verificationStatus, 'hipotese'); assert.equal(o.status, 'No Radar'); assert.equal(o.distanceKm, 0);
  assert.match(o.id, /^2027-cetesb-piracicaba-estagiario/); assert.equal(o.checklist[0].done, false); assert.equal(o.foundAt, '2026-12-20');
  assert.notEqual(criaId(boa, [o.id], '2026-12-20'), o.id);
});

test('ficha: duplicadas por link, assinatura e texto parecido', () => {
  const a = normalizaFicha(boa, [], '2026-12-20', 'manual');
  assert.ok(acharDuplicada(boa, [], [a]));
  assert.ok(acharDuplicada(Object.assign({}, boa, { sourceUrl: 'https://outro.org/z' }), [a], []));
  assert.ok(acharDuplicada(Object.assign({}, boa, { sourceUrl: 'https://outro.org/z', deadline: '2027-03-01', role: 'Estagiário em Engenharia' }), [a], []));
  assert.equal(acharDuplicada({ org: 'Embrapa Meio Ambiente', role: 'Analista de laboratório', kind: 'concurso', sourceUrl: 'https://q.org/1' }, [a], []), null);
  assert.ok(similaridade('agua solo clima', 'agua solo clima') === 1 && similaridade('agua solo', 'fogo vento') === 0);
});

test('ficha: prompt lista os campos do app; conferir de novo usa 30 dias', () => {
  const p = promptFicha(nos, ENUMS.tracks); assert.ok(p.includes(nos[0]) && p.includes('vaga-aberta'));
  const v = vencidasParaConferir([{ verificationStatus: 'verificado', lastVerified: '2026-10-01' }, { verificationStatus: 'verificado', lastVerified: '2026-12-10' }, { verificationStatus: 'hipotese', lastVerified: null }], '2026-12-20', 30);
  assert.equal(v.length, 1);
});

test('diários: URL da busca e conversão da resposta em rascunhos', () => {
  const u = urlBusca('3538709', 'processo seletivo', { desde: '2026-12-01' });
  assert.ok(u.startsWith('https://api.queridodiario.ok.org.br/gazettes?') && u.includes('territory_ids=3538709') && u.includes('published_since=2026-12-01'));
  const r = rascunhosDeResposta({ gazettes: [{ territory_name: 'Piracicaba', date: '2026-12-18', url: 'https://x.org/a.pdf', excerpts: ['Edital de estágio'] }, { url: '' }, null] }, 'Piracicaba', 'estágio', '2026-12-20');
  assert.equal(r.length, 1); assert.ok(ehRascunhoValido(r[0])); assert.equal(r[0].foundVia, 'diario');
  assert.equal(semRepetidos(r.concat(r)).length, 1);
  assert.deepEqual(rascunhosDeResposta({}, 'X', 'y', '2026-12-20'), []);
});
