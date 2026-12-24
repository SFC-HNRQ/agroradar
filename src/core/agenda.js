// agenda.js — junta tudo que tem data (prazos, provas, estudos, revisões, tarefas, metas) numa lista única.
import { DEFAULT_ACADEMIC_TASKS } from '../data/catalog.js';
import { addDays, daysBetween, weekday, prazoFechou } from './util.js';
import { revisoesDoDia, adiadoHoje } from './calmo.js';
import { aderencia, urgencia, prontidaoEdital } from './score.js';
import { marcosDoEdital, sobrecargaDoDia } from './planner.js';
import { ocorrencias, janelaIni, sobrepoe } from './eventos.js';
import { etapasDaMeta } from './metas.js';

export const TIPOS = {
  prazo: 'Prazo', prova: 'Prova', abertura: 'Abertura', estudo: 'Estudo', revisao: 'Revisão',
  simulado: 'Simulado', marco: 'Marco', evento: 'Evento', academico: 'Acadêmico', meta: 'Meta'
};
const FECHADAS = ['Encerrada', 'Descartada', 'Aprovado'];
const INSCRITO = ['Inscrito', 'Entrevista/Prova', 'Aprovado'];

export function itensDaAgenda(ctx) {
  const { state, hoje } = ctx;
  const itens = [];
  const add = (date, tipo, titulo, extra) => { if (date) itens.push(Object.assign({ id: tipo + '|' + date + '|' + titulo, date: date, tipo: tipo, titulo: titulo, done: false }, extra || {})); };

  for (const o of ctx.opps) {
    if (FECHADAS.indexOf(o.status) >= 0) continue;
    const nome = o.org + ' — ' + o.role, vaga = { ref: o.id, kind: 'opp', nome: o.org, sub: o.role };
    if (o.opensAt) add(o.opensAt, 'abertura', nome, vaga);
    if (o.deadline) add(o.deadline, 'prazo', nome, Object.assign({}, vaga, { done: INSCRITO.indexOf(o.status) >= 0, hip: o.verificationStatus !== 'verificado' }));
    if (o.examDate) add(o.examDate, 'prova', nome, vaga);
  }
  for (const e of ctx.editais) {
    if (e.oppId && ctx.oppsById[e.oppId]) continue;       // já aparece pela vaga
    if (e.deadline) add(e.deadline, 'prazo', e.titulo + ' (inscrição)', { ref: e.id, kind: 'edital' });
    if (e.examDate) add(e.examDate, 'prova', e.titulo, { ref: e.id, kind: 'edital' });
  }
  ctx.alvos.forEach(e => marcosDoEdital(e, hoje).forEach(m => add(m.date, 'marco', 'Faltam ' + m.antes + (m.antes === 1 ? ' dia' : ' dias') + ' para a prova: ' + e.titulo, { ref: e.id, kind: 'edital' })));
  DEFAULT_ACADEMIC_TASKS.forEach(t => add(t.deadline, 'academico', t.text, { ref: t.id, kind: 'acad', done: !!state.academicDone[t.id] }));
  state.goals.forEach(g => {
    add(g.date, 'meta', g.titulo + (g.qty ? ' (' + (g.feito || 0) + '/' + g.qty + ' ' + g.unit + ')' : ''), { ref: g.id, kind: 'meta', done: !!g.done });
    etapasDaMeta(g, hoje).forEach(et => { if (et.date !== g.date) add(et.date, 'meta', g.titulo + ' · ' + et.texto, { ref: g.id, kind: 'meta-etapa', done: (g.feito || 0) >= et.acumulado }); });
  });
  ocorrencias(state, addDays(hoje, -60), addDays(hoje, 365)).forEach(o => itens.push({ id: 'ev|' + o.id + '|' + o.date, date: o.date, tipo: 'evento', titulo: o.titulo, done: false, start: o.start, dur: o.dur, ref: o.id, kind: 'evento', serie: o.serie, aula: o.tipo === 'aula' }));
  state.plan.forEach(b => {
    const t = b.topicId && ctx.topicsById[b.topicId];
    const nome = b.kind === 'simulado' ? 'Simulado' : (t ? t.title : 'Estudo');
    itens.push({ id: b.id, date: b.date, tipo: b.kind, titulo: nome, done: b.done, min: b.min, start: b.start === undefined ? null : b.start, dur: b.min, ref: b.topicId, kind: 'bloco', edital: b.edital, fixado: !!b.fixado });
  });
  const vencidas = revisoesDoDia(ctx); // no máximo 3 por dia; o resto espera sem virar atraso
  vencidas.forEach(r => itens.push({ id: 'rev|' + r.topicId, date: hoje, tipo: 'revisao', titulo: ctx.topicsById[r.topicId].title, done: false, min: 10, ref: r.topicId, kind: 'srs', atraso: r.atraso, calOculto: true }));
  const ini = janelaIni(state, weekday(hoje));
  if (vencidas.length) itens.push({ id: 'rev-resumo|' + hoje, date: hoje, tipo: 'revisao', titulo: 'Revisões de hoje', done: false, min: 15, dur: 15, start: ini === null || ini === undefined ? null : ini, ref: null, kind: 'srs-resumo' });
  return itens.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.tipo < b.tipo ? -1 : 1);
}

export function itensDoDia(itens, data) { return itens.filter(i => i.date === data); }

export function conflitos(ctx, itens, de, ate) {
  const out = [];
  for (let d = de; d <= ate; d = addDays(d, 1)) {
    const doDia = itensDoDia(itens, d);
    const fortes = doDia.filter(i => (i.tipo === 'prazo' || i.tipo === 'prova') && !i.done && !(i.kind === 'opp' && ctx.oppsById[i.ref].espera));
    if (fortes.length > 1) out.push({ date: d, msg: fortes.length + ' prazos ou provas no mesmo dia.' });
    const comHora = doDia.filter(i => i.start != null && !i.done && !i.calOculto);
    for (let a = 0; a < comHora.length; a++) { const b = comHora.findIndex((x, j) => j > a && sobrepoe(comHora[a], x)); if (b >= 0) { out.push({ date: d, msg: '"' + comHora[a].titulo + '" se sobrepõe a "' + comHora[b].titulo + '".' }); break; } }
    const s = sobrecargaDoDia(ctx.state, d);
    if (s.excede) out.push({ date: d, msg: 'Estudo planejado (' + s.usado + ' min) passa da sua capacidade (' + s.cap + ' min).' });
    if (ctx.state.blocked.indexOf(d) >= 0 && doDia.some(i => i.tipo === 'prazo' && !i.done)) out.push({ date: d, msg: 'Prazo em um dia que você marcou como indisponível.' });
  }
  return out;
}

// Fila do dia: o que fazer agora, em ordem. Revisões vencidas primeiro, depois urgência × valor × lacuna.
export function filaDoDia(ctx, itens) {
  const { state, hoje } = ctx;
  const fila = [];
  const lacunaDe = {};
  ctx.alvos.forEach(e => { lacunaDe[e.oppId || e.id] = 1 - prontidaoEdital(e, state, ctx.topicsById, hoje).pct; });
  for (const i of itens) {
    if (i.done || adiadoHoje(state, i.id, hoje)) continue;
    if (i.kind === 'srs') fila.push(Object.assign({ prio: 100 }, i));
    else if (i.kind === 'bloco' && i.date === hoje) fila.push(Object.assign({ prio: 50 + (i.min || 0) / 100 }, i));
    else if ((i.tipo === 'prazo' || i.tipo === 'prova') && i.kind === 'opp') {
      const dias = daysBetween(hoje, i.date);
      if (dias < 0 || dias > 30) continue;
      const o = ctx.oppsById[i.ref]; if (o.espera) continue; // em espera: não disputa o "Agora"
      if (i.tipo === 'prazo' && prazoFechou(o, hoje, ctx.agora)) continue; // fechou hoje, na hora do edital
      const valor = aderencia(o, state.weights).total / 100;
      const gap = lacunaDe[o.id] !== undefined ? lacunaDe[o.id] : 1;
      fila.push(Object.assign({ prio: 80 * urgencia(dias) * (0.3 + 0.7 * valor) * (0.4 + 0.6 * gap), dias: dias }, i));
    }
    else if ((i.tipo === 'academico' || i.tipo === 'meta') && i.kind !== 'meta-etapa' && i.date >= hoje && daysBetween(hoje, i.date) <= 14)
      fila.push(Object.assign({ prio: 40 * urgencia(daysBetween(hoje, i.date)), dias: daysBetween(hoje, i.date) }, i));
  }
  return fila.sort((a, b) => b.prio - a.prio);
}

export function resumoSemana(itens, inicio) {
  const dias = [];
  for (let k = 0; k < 7; k++) { const d = addDays(inicio, k); dias.push({ date: d, itens: itensDoDia(itens, d), dow: weekday(d) }); }
  return dias;
}
/* EOF:agenda */
