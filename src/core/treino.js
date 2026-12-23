// treino.js — treino de questões com correção na hora: monta a lista, guarda acertos e erros por questão e avisa a revisão espaçada.
import { registrarQuestoes, registrarEstudo } from './mastery.js';
import { achaQuestao, todasQuestoes } from './aulas.js';

// Histórico por questão: { [id]: { ok, d, n } }. `ok` é o resultado da última vez.
export function anotaQuestao(state, id, acertou, hoje) {
  state.qhist = state.qhist || {}; const a = state.qhist[id];
  state.qhist[id] = { ok: acertou ? 1 : 0, d: hoje, n: (a ? a.n : 0) + 1 };
}

export function questoesErradas(state) { return Object.keys(state.qhist || {}).filter(id => !state.qhist[id].ok && achaQuestao(state, id)); }

export function placarQuestoes(state, ids) {
  const h = state.qhist || {}; return { total: ids.length, feitas: ids.filter(i => h[i]).length, certas: ids.filter(i => h[i] && h[i].ok).length };
}

// Mistura: erradas primeiro, depois as nunca vistas, depois as vistas há mais tempo. `sorteio` injetável para testes.
export function montaMistura(state, n, topicIds, sorteio) {
  const rnd = sorteio || Math.random, h = state.qhist || {}, so = topicIds && topicIds.length ? new Set(topicIds) : null;
  const p = q => (!h[q.id] ? 1 : !h[q.id].ok ? 2 : 0), escolhidas = todasQuestoes(state).filter(q => !so || so.has(q.topicId))
    .map(q => ({ id: q.id, p: p(q), d: h[q.id] ? h[q.id].d : '', r: rnd() })).sort((a, b) => b.p - a.p || (a.d < b.d ? -1 : a.d > b.d ? 1 : a.r - b.r)).slice(0, n);
  return escolhidas.map(x => ({ id: x.id, r: rnd() })).sort((a, b) => a.r - b.r).map(x => x.id); // a ordem final não entrega quais você errou
}

export function novoTreino(ids, topicId, titulo) { return { ids: ids, topicId: topicId || null, titulo: titulo, i: 0, resp: {}, fim: false }; }

export function placarTreino(state, t) {
  const feitas = t.ids.filter(id => t.resp[id] !== undefined && achaQuestao(state, id)), certas = feitas.filter(id => achaQuestao(state, id).gabarito === t.resp[id]);
  return { feitas: feitas.length, certas: certas.length, erradas: feitas.filter(id => certas.indexOf(id) < 0) };
}

// Fecha o treino e registra só o que foi respondido. Na sessão de estudo, quem agenda a revisão é a nota do fim (sem contar duas vezes).
export function fechaTreino(state, t, hoje, emSessao) {
  const por = {};
  t.ids.forEach(id => {
    const q = achaQuestao(state, id), r = t.resp[id]; if (!q || r === undefined) return;
    const tid = t.topicId || q.topicId, p = por[tid] = por[tid] || { a: 0, t: 0 }; p.t++; if (r === q.gabarito) p.a++;
    anotaQuestao(state, id, r === q.gabarito, hoje);
  });
  Object.keys(por).forEach(tid => {
    registrarQuestoes(state, tid, por[tid].a, por[tid].t, hoje);
    if (por[tid].a < por[tid].t && !emSessao) registrarEstudo(state, tid, 0, 1, hoje, 'erro');
  });
  return placarTreino(state, t);
}

// Sugestão de "Como foi?" a partir das questões. Nunca sugere "Fácil": isso é a pessoa quem sabe.
export function notaSugerida(certas, total) { if (!total) return 0; const r = certas / total; return r >= 0.8 ? 3 : r >= 0.5 ? 2 : 1; }
/* EOF:treino */
