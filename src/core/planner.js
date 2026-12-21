// planner.js — planejamento reverso: da data da prova para trás, respeitando a capacidade diária.
import { addDays, daysBetween, weekday } from './util.js';
import { dominio, revisoesVencidas, registrarEstudo } from './mastery.js';
import { posicionar } from './eventos.js';

const RESERVA_REVISAO = 0.15;   // parte do tempo diário deixada para revisões do SRS
const BLOCO_MIN = 25, BLOCO_MAX = 45;
export const MARCOS = [30, 14, 7, 1];

export function marcosDoEdital(edital, hoje) {
  if (!edital.examDate) return [];
  return MARCOS.map(d => ({ date: addDays(edital.examDate, -d), antes: d, edital: edital.id }))
    .filter(m => m.date >= hoje);
}

function diasDisponiveis(state, de, ate) {
  const dias = [];
  for (let d = de; d < ate; d = addDays(d, 1)) {
    if (state.blocked.indexOf(d) >= 0) continue;
    let cap = Math.floor((state.capacity[weekday(d)] || 0) * (1 - RESERVA_REVISAO));
    if (state.reentrada && d >= state.reentrada.de && d <= state.reentrada.ate) cap = Math.min(cap, BLOCO_MIN); // reentrada: um bloco curto por dia
    if (cap >= BLOCO_MIN) dias.push({ date: d, livre: cap });
  }
  return dias;
}

// Fila de tarefas por tópico, ordenada por prioridade (peso da disciplina × lacuna), intercalando disciplinas.
function tarefasDoEdital(edital, state, topicsById, hoje) {
  const porDisc = edital.programa.map(d => {
    const ts = d.topics.filter(id => topicsById[id]).map(id => {
      const dom = dominio(state, id, hoje);
      const falta = Math.round(topicsById[id].estMin * (1 - dom));
      return { topicId: id, disc: d.disc, min: falta, prio: (d.peso / Math.max(1, d.topics.length)) * (1 - dom) };
    }).filter(t => t.min >= 10).sort((a, b) => b.prio - a.prio);
    return { disc: d.disc, peso: d.peso, ts: ts };
  }).filter(d => d.ts.length);
  const out = [];
  let resto = true;
  while (resto) {                       // rodízio: um tópico de cada disciplina por rodada
    resto = false;
    porDisc.sort((a, b) => (b.ts[0] ? b.ts[0].prio : -1) - (a.ts[0] ? a.ts[0].prio : -1));
    for (const d of porDisc) { if (d.ts.length) { out.push(d.ts.shift()); resto = true; } }
  }
  return out;
}

export function gerarPlano(ctx) {
  const { state, hoje, topicsById } = ctx;
  const avisos = [];
  const blocos = [];
  const usado = {};                      // minutos já alocados por dia (vários alvos dividem a capacidade)
  state.plan.forEach(b => { if ((b.done || b.fixado) && b.date >= hoje) usado[b.date] = (usado[b.date] || 0) + b.min; }); // blocos que o replanejamento mantém também ocupam o dia
  const alvos = ctx.alvos.filter(e => e.examDate && e.examDate > hoje).sort((a, b) => a.examDate < b.examDate ? -1 : 1);
  ctx.alvos.filter(e => !e.examDate || e.examDate <= hoje).forEach(e =>
    avisos.push({ tipo: 'sem-data', edital: e.id, msg: '"' + e.titulo + '" não tem data de prova futura; sem plano reverso.' }));

  for (const e of alvos) {
    const dias = diasDisponiveis(state, hoje, addDays(e.examDate, -3));
    const finais = [];
    for (let k = 3; k >= 1; k--) { const d = addDays(e.examDate, -k); if (d >= hoje && state.blocked.indexOf(d) < 0) finais.push(d); }
    const tarefas = tarefasDoEdital(e, state, topicsById, hoje);
    let n = 0;
    for (const dia of dias) {
      let livre = dia.livre - (usado[dia.date] || 0);
      while (livre >= BLOCO_MIN && tarefas.length) {
        const t = tarefas[0];
        const min = Math.min(BLOCO_MAX, Math.max(BLOCO_MIN, t.min), livre);
        blocos.push({ id: e.id + '|' + dia.date + '|' + t.topicId + '|' + (n++), date: dia.date, edital: e.id, topicId: t.topicId, min: min, kind: 'estudo', done: false });
        livre -= min; usado[dia.date] = (usado[dia.date] || 0) + min;
        t.min -= min;
        if (t.min < 10) tarefas.shift(); else { tarefas.push(tarefas.shift()); }
      }
    }
    if (tarefas.length) {
      const falta = tarefas.reduce((s, t) => s + t.min, 0);
      avisos.push({ tipo: 'sobrecarga', edital: e.id, minutos: falta, msg: 'Faltam ' + Math.round(falta / 60 * 10) / 10 + ' h de conteúdo para caber até a prova de "' + e.titulo + '". Aumente a capacidade em Você ou aceite cobrir só o essencial.' });
    }
    // últimos 3 dias: só revisão e simulado
    const lacunas = e.programa.flatMap(d => d.topics.map(id => ({ id: id, w: d.peso * (1 - dominio(state, id, hoje)) }))).sort((a, b) => b.w - a.w);
    finais.forEach((d, i) => {
      if (i === 0) blocos.push({ id: e.id + '|' + d + '|simulado', date: d, edital: e.id, topicId: null, min: 60, kind: 'simulado', done: false });
      else lacunas.slice((i - 1) * 2, (i - 1) * 2 + 2).forEach((l, j) =>
        blocos.push({ id: e.id + '|' + d + '|' + l.id + '|r' + j, date: d, edital: e.id, topicId: l.id, min: 30, kind: 'revisao', done: false }));
    });
    if (e.examDate && daysBetween(hoje, e.examDate) < 14 && daysBetween(hoje, e.examDate) >= 0)
      avisos.push({ tipo: 'prova-proxima', edital: e.id, msg: 'A prova de "' + e.titulo + '" é em menos de 14 dias: o plano prioriza só as maiores lacunas.' });
  }
  return { blocos: blocos, avisos: avisos };
}

// Mantém o que já passou ou foi feito; troca só o futuro pendente.
export function replanejar(ctx) {
  const { state, hoje } = ctx;
  // Plano que esquece: bloco passado não feito some (nada de "atrasado"); o tópico volta a ser planejado se ainda importa.
  const mantidos = state.plan.filter(b => b.done || (b.fixado && b.date >= hoje));
  const novo = gerarPlano(ctx);
  const idsMantidos = new Set(mantidos.map(b => b.id));
  state.plan = mantidos.concat(novo.blocos.filter(b => !idsMantidos.has(b.id)));
  posicionar(state, hoje, revisoesVencidas(state, hoje).length > 0);
  return novo.avisos;
}

// Único caminho para concluir um bloco: marca como feito e registra o estudo (uma vez só, mesmo se reabrir e concluir de novo).
export function concluiBloco(state, bloco, nota, hoje) {
  if (bloco.topicId && !bloco.registrado) { registrarEstudo(state, bloco.topicId, bloco.min, nota || 3, hoje, bloco.kind); bloco.registrado = true; }
  bloco.done = true;
  state.goals.forEach(g => { // meta "Rota" avança pelos tópicos distintos concluídos nos blocos da rota
    if (!g.rotaId || g.done) return;
    const ids = new Set(state.plan.filter(b => b.edital === 'rota-' + g.rotaId && b.done && b.topicId).map(b => b.topicId));
    g.feito = Math.min(g.qty || ids.size, ids.size);
  });
  return bloco;
}

export function blocosDoDia(state, data) { return state.plan.filter(b => b.date === data); }
export function sobrecargaDoDia(state, data) {
  const cap = state.capacity[weekday(data)] || 0;
  const usado = blocosDoDia(state, data).reduce((s, b) => s + b.min, 0);
  return { cap: cap, usado: usado, excede: usado > cap };
}

// Distribui tópicos (de uma rota do mapa) nos próximos dias de estudo, usando a folga que o plano deixou.
export function agendarTopicos(ctx, topicIds, tag) {
  const { state, hoje, topicsById } = ctx;
  const usado = {}; state.plan.forEach(b => { usado[b.date] = (usado[b.date] || 0) + b.min; });
  const dias = diasDisponiveis(state, addDays(hoje, 1), addDays(hoje, 120));
  let n = 0, criados = 0;
  for (const id of topicIds) {
    const t = topicsById[id]; if (!t) continue;
    let falta = Math.max(25, Math.round(t.estMin * (1 - dominio(state, id, hoje))));
    while (falta >= 10) {
      const dia = dias.find(d => d.livre - (usado[d.date] || 0) >= BLOCO_MIN); if (!dia) return { criados: criados, faltou: true };
      const min = Math.min(BLOCO_MAX, falta, dia.livre - (usado[dia.date] || 0));
      state.plan.push({ id: tag + '|' + dia.date + '|' + id + '|' + (n++), date: dia.date, edital: tag, topicId: id, min: min, kind: 'estudo', done: false, fixado: true, start: null });
      usado[dia.date] = (usado[dia.date] || 0) + min; falta -= min; criados++;
    }
  }
  posicionar(state, hoje, revisoesVencidas(state, hoje).length > 0);
  return { criados: criados, faltou: false };
}
/* EOF:planner */
