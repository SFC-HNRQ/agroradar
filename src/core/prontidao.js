// prontidao.js — "onde estou e onde chego": cobertura por disciplina, ritmo real e projeção até a prova.
import { addDays, daysBetween, weekday, clamp } from './util.js';
import { prontidaoEdital } from './score.js';
import { dominio, minutosEstudados } from './mastery.js';

export function ritmoReal(state, hoje, dias) {
  const n = dias || 14; return minutosEstudados(state, addDays(hoje, -n + 1), hoje) / n;
}

// Minutos que sua capacidade semanal permite estudar entre amanhã e 3 dias antes da prova (já sem a reserva de revisões).
export function minutosPossiveis(state, hoje, fim) {
  let t = 0; for (let d = addDays(hoje, 1); d < fim; d = addDays(d, 1)) { if (state.blocked.indexOf(d) >= 0) continue; t += Math.floor((state.capacity[weekday(d)] || 0) * 0.85); }
  return t;
}

export function prontidaoDoAlvo(ed, ctx) {
  const { state, hoje, topicsById } = ctx;
  const p = prontidaoEdital(ed, state, topicsById, hoje);
  const ids = []; ed.programa.forEach(d => d.topics.forEach(t => { if (topicsById[t] && ids.indexOf(t) < 0) ids.push(t); }));
  const totalMin = ids.reduce((s, t) => s + topicsById[t].estMin, 0);
  const faltaMin = Math.round(ids.reduce((s, t) => s + topicsById[t].estMin * (1 - dominio(state, t, hoje)), 0));
  const r = { id: ed.id, titulo: ed.titulo, pct: p.pct, disciplinas: p.disciplinas, faltaMin: faltaMin, totalMin: totalMin, dias: null, projecao: null, porDia: null, ritmo: Math.round(ritmoReal(state, hoje)), possivel: null, situacao: 'sem-prova' };
  if (!ed.examDate || ed.examDate <= hoje) return r;
  const fim = addDays(ed.examDate, -3), dias = Math.max(1, daysBetween(hoje, fim));
  r.dias = daysBetween(hoje, ed.examDate); r.porDia = Math.ceil(faltaMin / dias); r.possivel = minutosPossiveis(state, hoje, fim);
  const ganho = totalMin ? (r.ritmo * dias) / totalMin : 0;
  r.projecao = clamp(p.pct + ganho, 0, 1);
  r.situacao = faltaMin <= 0 ? 'pronto' : r.possivel < faltaMin ? 'capacidade-curta' : r.ritmo * dias >= faltaMin ? 'no-ritmo' : 'acelerar';
  return r;
}

export function textoSituacao(r) {
  return { 'sem-prova': 'Sem data de prova: defina a data para ver a projeção.', pronto: 'Você já cobre todo o programa.', 'capacidade-curta': 'Sua capacidade semanal não cobre o que falta até a prova. Aumente as horas por dia em Você ou reduza o programa.', 'no-ritmo': 'No ritmo atual você cobre o programa a tempo.', acelerar: 'Faltam ' + r.porDia + ' min por dia; seu ritmo real é ' + r.ritmo + ' min por dia.' }[r.situacao];
}
/* EOF:prontidao */
