import test from 'node:test';
import assert from 'node:assert/strict';
import { estadoInicial } from '../src/core/store.js';
import { montarContexto } from '../src/core/ctx.js';
import { validaEvento, novoEvento, ocorrencias, ocupadoDoDia, posicionar, hhmm, minDeHHMM, janelaIni } from '../src/core/eventos.js';
import { novaMeta, etapasDaMeta, ritmoDaMeta, somarProgresso } from '../src/core/metas.js';
import { gerarICS, lerICS } from '../src/core/ics.js';
import { replanejar } from '../src/core/planner.js';
import { itensDaAgenda, conflitos } from '../src/core/agenda.js';
import { EDITAIS } from '../src/data/editais.js';
const HOJE = '2026-12-20'; // domingo

test('eventos: horário, validação e ocorrências semanais', () => {
  assert.equal(hhmm(615), '10:15'); assert.equal(minDeHHMM('9:05'), 545); assert.equal(minDeHHMM('25:00'), null);
  assert.ok(validaEvento({ titulo: '', date: 'x', ini: '10:00', fim: '09:00' }).length >= 2);
  assert.deepEqual(validaEvento({ titulo: 'Aula', date: HOJE, ini: '08:00', fim: '10:00' }), []);
  const st = estadoInicial(); st.events.push(novoEvento({ titulo: 'Hidrologia', date: '2026-12-21', ini: '08:00', fim: '10:00', repete: true, tipo: 'aula' }));
  const oc = ocorrencias(st, '2026-12-20', '2027-01-20');
  assert.deepEqual(oc.map(o => o.date), ['2026-12-21', '2026-12-28', '2027-01-04', '2027-01-11', '2027-01-18']);
  assert.deepEqual(ocupadoDoDia(st, '2026-12-28'), [[480, 600]]);
  st.events[0].ate = '2027-01-05'; assert.equal(ocorrencias(st, '2026-12-20', '2027-03-01').length, 3);
});

test('plano ganha horário, respeita a janela e desvia de aula', () => {
  const st = estadoInicial(); st.targets = [EDITAIS[0].id];
  st.events.push(novoEvento({ titulo: 'Aula', date: '2026-12-21', ini: '14:00', fim: '16:00', repete: true }));
  replanejar(montarContexto(st, HOJE));
  const seg = st.plan.filter(b => b.date === '2026-12-21');
  assert.ok(seg.length > 0);
  seg.forEach(b => { assert.ok(b.start >= 16 * 60 || b.start + b.min <= 14 * 60, 'bloco em cima da aula: ' + b.start); assert.ok(b.start === null || b.start + b.min <= 23 * 60); });
  const iniSab = st.plan.filter(b => b.date === '2026-12-26').map(b => b.start).sort((a, b) => a - b)[0];
  assert.equal(iniSab, 540);
  assert.equal(janelaIni(st, 0), null);
  st.studyWindow[1] = 1080; replanejar(montarContexto(st, HOJE));
  assert.ok(st.plan.filter(b => b.date === '2026-12-28' && !b.fixado).every(b => b.start >= 1080 || b.start === null));
});

test('bloco fixado (arrastado) sobrevive ao replanejar e os outros desviam dele', () => {
  const st = estadoInicial(); st.targets = [EDITAIS[0].id]; replanejar(montarContexto(st, HOJE));
  const b = st.plan.find(x => x.date === '2026-12-22'); b.date = '2026-12-23'; b.start = 900; b.fixado = true;
  replanejar(montarContexto(st, HOJE));
  const m = st.plan.find(x => x.id === b.id); assert.equal(m.date, '2026-12-23'); assert.equal(m.start, 900);
  st.plan.filter(x => x.date === '2026-12-23' && x.id !== b.id && x.start !== null).forEach(x => assert.ok(x.start >= 900 + b.min || x.start + x.min <= 900));
});

test('metas: etapas semanais, ritmo e progresso automático', () => {
  const g = novaMeta({ titulo: '100 questões de hidrologia', date: '2027-01-31', qty: 100, unit: 'questões' }, HOJE);
  const et = etapasDaMeta(g, HOJE);
  assert.equal(et.length, 6); assert.equal(et.at(-1).date, '2027-01-31'); assert.equal(et.at(-1).acumulado, 100);
  assert.ok(et.every((e, i) => i === 0 || e.acumulado >= et[i - 1].acumulado));
  assert.equal(ritmoDaMeta(g, HOJE).estado, 'no ritmo');
  const g2 = Object.assign({}, g, { feito: 0, criado: '2026-12-01' }); assert.equal(ritmoDaMeta(g2, HOJE).estado, 'atrasada');
  const g3 = Object.assign({}, g, { feito: 90, criado: '2026-12-01' }); assert.equal(ritmoDaMeta(g3, HOJE).estado, 'adiantada');
  assert.equal(somarProgresso([g], /quest/i, 10), 1); assert.equal(g.feito, 10);
  assert.equal(somarProgresso([g], /horas/i, 10), 0);
  assert.equal(novaMeta({ titulo: 'Ler artigo', date: '2027-01-01' }, HOJE).qty, null);
});

test('agenda: eventos, etapas de meta e conflito de horário aparecem', () => {
  const st = estadoInicial(); st.events.push(novoEvento({ titulo: 'Aula', date: '2026-12-21', ini: '08:00', fim: '10:00', repete: true }));
  st.events.push(novoEvento({ titulo: 'Reunião', date: '2026-12-21', ini: '09:00', fim: '09:30' }));
  st.goals.push(novaMeta({ titulo: 'Questões', date: '2027-01-31', qty: 60, unit: 'questões' }, HOJE));
  const ctx = montarContexto(st, HOJE); const it = itensDaAgenda(ctx);
  assert.ok(it.some(i => i.tipo === 'evento' && i.date === '2026-12-28'));
  assert.ok(it.filter(i => i.kind === 'meta-etapa').length >= 5);
  assert.ok(conflitos(ctx, it, HOJE, '2026-12-31').some(c => c.date === '2026-12-21' && c.msg.includes('sobrepõe')));
});

test('ics: exporta com hora e lê eventos únicos e semanais', () => {
  const out = gerarICS([{ id: 'a', date: '2026-12-21', tipo: 'estudo', titulo: 'Hidrologia', start: 14 * 60, dur: 45 }], { estudo: 'Estudo' }, new Date('2026-12-20T10:00:00Z'));
  assert.ok(out.includes('DTSTART:20261221T140000') && out.includes('DTEND:20261221T144500'));
  const txt = ['BEGIN:VCALENDAR', 'BEGIN:VEVENT', 'SUMMARY:Cálculo\\, turma A', 'DTSTART;TZID=America/Sao_Paulo:20260302T080000', 'DTEND;TZID=America/Sao_Paulo:20260302T100000', 'RRULE:FREQ=WEEKLY;BYDAY=MO,WE;UNTIL=20260630T000000Z', 'END:VEVENT', 'BEGIN:VEVENT', 'SUMMARY:Feriado', 'DTSTART;VALUE=DATE:20260907', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const ev = lerICS(txt);
  assert.equal(ev.length, 3);
  const mo = ev.find(e => e.date === '2026-03-02'), we = ev.find(e => e.date === '2026-03-04');
  assert.ok(mo && we); assert.equal(mo.titulo, 'Cálculo, turma A'); assert.equal(mo.start, 480); assert.equal(mo.dur, 120); assert.equal(mo.repete, 'semanal'); assert.equal(mo.ate, '2026-06-30');
  const fer = ev.find(e => e.titulo === 'Feriado'); assert.equal(fer.start, null); assert.equal(fer.repete, null);
  assert.deepEqual(lerICS('lixo'), []);
});
