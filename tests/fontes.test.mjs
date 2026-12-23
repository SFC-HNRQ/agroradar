// Fontes: registro sem buraco, ids de questão que nunca mudam, provas coerentes e link clicável na correção.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { AULAS, QUESTOES_PRONTAS, fonteDe, questaoProvada } from '../src/core/aulas.js';
import { VAGAS, linkGenerico } from '../src/core/vagas.js';
import { FONTES } from '../src/data/fontes.js';
import { FONTES_ESTADO } from '../src/data/fontes-estado.js';
import { TRECHOS } from '../tools/fontes-trechos.mjs';
import { refDaQuestao, linhaFonte } from '../src/views/ref.js';
import { robotsPermite } from '../tools/radar-lib.mjs';
import { semEntidades, decodifica, limpa, mantem } from '../tools/fontes.mjs';

const chaves = AULAS.flatMap(a => a.questoes.map(q => a.id + ':' + q.n)), ARQ = 'tests/questoes-ids.json';

test('id de questão é para sempre: nenhum some, nenhum passa a ser outra pergunta', () => {
  const agora = Object.fromEntries(AULAS.flatMap(a => a.questoes.map(q => [a.id + ':' + q.n, createHash('sha256').update(q.p).digest('hex').slice(0, 8)])));
  assert.equal(Object.keys(agora).length, chaves.length, 'id repetido');
  if (process.env.GRAVA_IDS) fs.writeFileSync(ARQ, JSON.stringify(agora, null, 0).replace(/,/g, ',\n') + '\n');
  const antes = JSON.parse(fs.readFileSync(ARQ, 'utf8'));
  for (const k of Object.keys(antes)) assert.equal(agora[k], antes[k], 'questão ' + k + ' sumiu ou mudou de pergunta. Pergunta nova ganha número novo. Se foi só um ajuste de texto, rode: GRAVA_IDS=1 node --test tests/fontes.test.mjs');
  for (const k of Object.keys(agora)) assert.ok(antes[k], 'questão nova sem registro: ' + k + '. Rode: GRAVA_IDS=1 node --test tests/fontes.test.mjs');
});

test('trechos e provas só falam de questões e fontes que existem', () => {
  const tem = new Set(chaves); for (const k of Object.keys(TRECHOS)) assert.ok(tem.has(k), k);
  for (const k of FONTES_ESTADO.provas.concat(FONTES_ESTADO.temas)) assert.ok(tem.has(k), k);
  for (const id of Object.keys(FONTES_ESTADO.links)) assert.ok(FONTES[id], 'estado de fonte que saiu: ' + id);
  assert.ok(!FONTES_ESTADO.provas.some(k => FONTES_ESTADO.temas.includes(k)));
});

test('metade ou mais das questões tem o trecho literal conferido, e o que não tem fonte é conta', () => {
  assert.ok(FONTES_ESTADO.provas.length >= QUESTOES_PRONTAS.length * 0.5, FONTES_ESTADO.provas.length + ' de ' + QUESTOES_PRONTAS.length);
  // Nenhuma questão fica sem conferência: trecho achado, assunto achado ou leitura à mão com data.
  for (const q of QUESTOES_PRONTAS) { const k = q.id.slice(3); if (q.base !== 'conta') assert.ok(q.lida || FONTES_ESTADO.provas.includes(k) || FONTES_ESTADO.temas.includes(k), q.id + ' sem conferência: rode o robô em uma branch conferir-*'); }
  for (const q of QUESTOES_PRONTAS) { if (!q.fonte) assert.equal(q.base, 'conta', q.id); else assert.ok(fonteDe(q.fonte), q.id); assert.ok(!/Conceito de/.test(q.ref), q.id); }
});

test('a correção traz o link da fonte e diz de que tipo é a resposta', () => {
  const q = id => QUESTOES_PRONTAS.find(x => x.id === id), lei = refDaQuestao(q('ar:licenca:3'));
  assert.match(lei, /^Está na fonte: <a href="https:\/\/www\.planalto\.gov\.br\/[^"]+" target="_blank" rel="noopener noreferrer">LC 140\/2011, art\. 14, § 4º ↗<\/a>/); assert.equal(/trecho achado/.test(lei), questaoProvada('ar:licenca:3'));
  assert.match(refDaQuestao(q('ar:estat:1')), /^Conhecimento da área\. Para conferir: <a /); assert.equal(refDaQuestao(q('ar:logica:5')), 'Conta ou dedução'); assert.match(refDaQuestao({ conferida: false }), /não conferida/);
  const rebote = refDaQuestao(q('ar:remed:2')); assert.match(rebote, /CETESB, manual, cap\. 15.*Confirmado em <a [^>]+>UFSC/); assert.match(refDaQuestao(q('ar:prad:3')), /IN Ibama 14\/2024, art\. 14.*conferida à mão em 23\/12\/2026/);
  assert.match(linhaFonte(['gac-1', 'seção 1.5']), /confira/i); assert.equal(linhaFonte(['nao-existe', 'x']), '');
});

test('vaga "verificada" precisa de página específica; lista única sem id repetido', () => {
  assert.equal(new Set(VAGAS.map(v => v.id)).size, VAGAS.length); assert.ok(VAGAS.length >= 94);
  for (const v of VAGAS) if (v.verificationStatus === 'verificado') assert.ok(!linkGenerico(v) || v.fonte, v.id);
});

test('robô das fontes: acento por entidade, latin1 e robots.txt com curinga', () => {
  assert.equal(limpa(semEntidades('Interven&ccedil;&atilde;o n&ordm; 5, &sect; 2&#186;')), 'intervencao no 5 2o'); assert.equal(decodifica(Buffer.from([0x63, 0xe7, 0xe3, 0x6f]), 'text/html'), 'cção');
  const r = 'User-agent: *\nDisallow: /*busca$\nDisallow: /privado\nAllow: /privado/ok\n';
  assert.deepEqual(['/leis/9433.html', '/a/busca', '/privado/x', '/privado/ok/1'].map(c => robotsPermite(r, c)), [true, false, false, true]);
});
test('site fora do ar não apaga leitura boa; página que sumiu conta na hora', () => {
  const ok = ['ok', '2026-12-23'];
  assert.equal(mantem(ok, 'sem-resposta', '2026-12-30'), true); assert.equal(mantem(ok, 'bloqueada', '2027-01-05'), true); assert.equal(mantem(ok, 'sem-resposta', '2027-01-20'), false);
  assert.equal(mantem(ok, 'quebrada', '2026-12-30'), false); assert.equal(mantem(['bloqueada', '2026-12-23'], 'sem-resposta', '2026-12-30'), false); assert.equal(mantem(undefined, 'ok', '2026-12-30'), false);
});
/* EOF:fontes.test */
