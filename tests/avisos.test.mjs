// Avisos: regras, preferências, modo em espera, agenda para o aparelho e o robô que manda o sinal.
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { avisosAtuais, avisosNovos, marcaVistos, prefsAvisos, agendaDeAvisos } from '../src/core/avisos.js';
import { filaDoDia, itensDaAgenda } from '../src/core/agenda.js';
import { alertasPrazo } from '../src/core/regras.js';
import { montarContexto } from '../src/core/ctx.js';
import { estadoInicial, normalizaEstado } from '../src/core/store.js';
import { mescla3 } from '../src/core/merge3.js';
import { ACOES_AVISOS, MUDANCAS_AVISOS } from '../src/acoes-avisos.js';
import { painelAvisos } from '../src/views/avisos.js';
import { paginaDeSegredos } from '../src/ui/push.js';
import { sinalDoDia, leCodigo, mandaSinal } from '../tools/avisos-lib.mjs';
const require = createRequire(import.meta.url), webpush = require('web-push'), ece = require('http_ece');

const CET = '2026-cetesb-edital-01-2026-fc-analista-ambiental-engen', H = '2027-01-10';
const vaga = (id, mais) => Object.assign({ id: id, org: 'Empresa ' + id, role: 'Estágio', kind: 'vaga-aberta', status: 'No Radar', deadline: H, mapNodes: [] }, mais);
const mk = (vagas, hoje, st0) => { const st = Object.assign(estadoInicial(), { customOpps: vagas || [] }, st0); const c = montarContexto(st, hoje || H); c.radar = {}; c.agora = new Date(2027, 0, 10, 9, 0); return c; };
const soMinhas = l => l.filter(a => /^x/.test(a.opp || ''));

test('prazo: avisa só nas antecedências escolhidas, do mais urgente para o menos', () => {
  const c = mk([vaga('x7', { deadline: '2027-01-17' }), vaga('x0', { deadlineHora: '18:00' }), vaga('x8', { deadline: '2027-01-18' }), vaga('x4', { deadline: '2027-01-14' }), vaga('xi', { status: 'Inscrito' }), vaga('xe', { espera: true })]);
  assert.deepEqual(soMinhas(avisosAtuais(c)).map(a => a.opp), ['x0', 'x4', 'x7']);
  assert.match(soMinhas(avisosAtuais(c))[0].texto, /hoje, às 18h/);
});
test('prova só avisa de vaga inscrita', () => {
  const c = mk([vaga('xa', { deadline: '2026-12-01', examDate: '2027-01-11', status: 'Inscrito' }), vaga('xb', { deadline: '2026-12-01', examDate: '2027-01-11' })]);
  assert.deepEqual(soMinhas(avisosAtuais(c)).map(a => a.tipo + a.opp), ['provaxa']);
});
test('visto some do número e volta quando a data aperta', () => {
  const v = [vaga('x5', { deadline: '2027-01-15' })], c = mk(v); marcaVistos(c.state, avisosAtuais(c).map(a => a.chave)); assert.equal(avisosNovos(c).length, 0);
  const d = mk(v, '2027-01-14', { avisosVistos: c.state.avisosVistos }); assert.deepEqual(soMinhas(avisosNovos(d)).map(a => a.opp), ['x5']);
});
test('desligar cala tudo: sino, alerta de Hoje e agenda do aparelho', () => {
  const c = mk([vaga('x0')]); let cancelou = 0; const e = { state: c.state, ui: {}, push: { desliga: () => { cancelou++; } }, ctx: () => c };
  assert.ok(alertasPrazo(c).length); MUDANCAS_AVISOS['avisos-liga']('', {}, e, { checked: false });
  assert.equal(avisosAtuais(c).length, 0); assert.equal(alertasPrazo(c).length, 0); assert.deepEqual(agendaDeAvisos(c), { ligado: false, dias: {}, proximos: [] }); assert.equal(cancelou, 1, 'cancela também no sistema');
  assert.ok(painelAvisos(c, {}, 'lista').includes('Avisos desligados')); ACOES_AVISOS['avisos-liga']({ v: '1' }, e); assert.ok(avisosAtuais(c).length);
});
test('tipos e antecedências: liga, desliga, e sempre sobra uma antecedência', () => {
  const c = mk([vaga('x0'), vaga('x7', { deadline: '2027-01-17' })]), e = { state: c.state, ui: {}, ctx: () => c };
  ACOES_AVISOS['avisos-dia']({ d: '7' }, e); assert.deepEqual(soMinhas(avisosAtuais(c)).map(a => a.opp), ['x0']);
  ACOES_AVISOS['avisos-dia']({ d: '1' }, e); assert.match(ACOES_AVISOS['avisos-dia']({ d: '0' }, e).msg, /pelo menos um/); assert.deepEqual(prefsAvisos(c.state).dias, [0]);
  MUDANCAS_AVISOS['avisos-tipo']('', { id: 'prazo' }, e, { checked: false }); assert.equal(soMinhas(avisosAtuais(c)).length, 0);
});
test('em espera: CETESB continua no radar, fora de Hoje e dos avisos, e pode voltar', () => {
  const c = mk([]), o = c.oppsById[CET]; assert.ok(o && o.espera && o.status === 'No Radar' && !o.arquivada);
  assert.ok(!filaDoDia(c, itensDaAgenda(c)).some(i => i.ref === CET)); assert.ok(!avisosAtuais(c).some(a => a.opp === CET));
  const e = { state: c.state, ui: {}, ctx: () => montarContexto(c.state, H) }; ACOES_AVISOS['opp-espera']({ id: CET }, e);
  const d = montarContexto(c.state, H); assert.equal(d.oppsById[CET].espera, false); assert.ok(filaDoDia(d, itensDaAgenda(d)).some(i => i.ref === CET)); assert.ok(avisosAtuais(d).some(a => a.opp === CET));
});
test('agenda do aparelho: um texto por dia com data, segunda-feira e próximas datas', () => {
  const c = mk([vaga('x1', { deadline: '2027-01-21' })]), a = agendaDeAvisos(c, 30);
  assert.match(JSON.stringify(a.dias['2027-01-14']), /Empresa x1/); assert.ok(a.dias['2027-01-20'] && a.dias['2027-01-21']); assert.ok(a.dias['2027-01-11'], 'segunda'); assert.ok(a.proximos.some(p => p.u === 'opp:x1')); assert.equal(a.dias['2027-01-23'], undefined);
});
test('estado: preferências sujas são limpas e se juntam entre aparelhos', () => {
  const s = normalizaEstado({ avisos: { ligado: 'sim', tipos: { prazo: false, xss: true }, dias: [99, 1, '7'] }, avisosVistos: ['a', 5] }); assert.deepEqual(s.avisos, { tipos: { prazo: false }, dias: [1] }); assert.deepEqual(s.avisosVistos, ['a']);
  const b = { avisos: { ligado: true, tipos: { prazo: true, radar: true }, dias: [7, 1] } }, l = { avisos: { ligado: true, tipos: { prazo: false, radar: true }, dias: [7, 1] } }, r = { avisos: { ligado: true, tipos: { prazo: true, radar: false }, dias: [1] } };
  assert.deepEqual(mescla3(b, l, r).estado.avisos, { ligado: true, tipos: { prazo: false, radar: false }, dias: [1] });
});
test('página de segredos: só para site do GitHub Pages', () => {
  assert.equal(paginaDeSegredos({ hostname: 'fulano.github.io', pathname: '/app/' }), 'https://github.com/fulano/app/settings/secrets/actions/new'); assert.equal(paginaDeSegredos({ hostname: 'exemplo.com', pathname: '/app/' }), '');
});

function aparelho(host) { // imita o navegador: chaves do aparelho e código gerado pelo app
  const rec = crypto.createECDH('prime256v1'); rec.generateKeys(); const auth = crypto.randomBytes(16), v = webpush.generateVAPIDKeys();
  const j = { q: v.publicKey, p: v.privateKey, e: 'https://' + (host || 'web.push.apple.com') + '/abc', k: rec.getPublicKey().toString('base64url'), a: auth.toString('base64url') };
  return { rec, auth, codigo: 'AR1.' + Buffer.from(JSON.stringify(j)).toString('base64url') };
}
test('robô: o sinal cifrado só abre no aparelho, e o registro não vaza endereço nem chave', async () => {
  const ap = aparelho(), linhas = []; let corpo = null;
  const envia = async (i, t, o) => { const d = webpush.generateRequestDetails(i, t, o); corpo = d.body; assert.match(d.headers.Authorization, /^vapid t=/); };
  const s = sinalDoDia([vaga('z', { deadline: '2027-01-11' })], H), r = await mandaSinal({ aparelhos: { AVISOS_IPHONE: ap.codigo, AVISOS_PC: '' }, sinal: s, envia: envia, log: t => linhas.push(t) });
  assert.equal(r.enviados, 1); const aberto = JSON.parse(ece.decrypt(corpo, { version: 'aes128gcm', privateKey: ap.rec, authSecret: ap.auth }).toString()); assert.match(aberto.reserva.b, /Empresa z: inscrição até 11\/01/);
  assert.ok(!/abc|AR1|apple/.test(linhas.join('\n')));
});
test('robô: quieto sem data, fala na segunda, recusa código adulterado e percebe aparelho desligado', async () => {
  assert.equal(sinalDoDia([vaga('z', { deadline: '2027-01-15' })], H), null); assert.equal(sinalDoDia([], '2027-01-11').motivo, 'segunda-feira'); assert.equal(sinalDoDia([vaga('z', { espera: true })], H), null);
  assert.equal(leCodigo(aparelho('evil.com').codigo), null); assert.equal(leCodigo('AR1.%%%'), null); assert.ok(leCodigo(aparelho('fcm.googleapis.com').codigo));
  const r = await mandaSinal({ aparelhos: { A: aparelho().codigo, B: 'lixo' }, sinal: { reserva: {} }, envia: async () => { throw Object.assign(new Error('x'), { statusCode: 410 }); }, log: () => {} }); assert.deepEqual([r.desligados, r.invalidos], [1, 1]);
});
/* EOF:avisos-test */
