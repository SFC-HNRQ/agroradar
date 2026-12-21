// mastery.js — domínio de cada tópico: registra estudo/questões e calcula o estágio (0 a 4) usado no mapa.
import { newCard, review, retrievability } from './srs.js';
import { clamp, uid, daysBetween } from './util.js';

export const ESTAGIOS = ['sem estudo', 'semente', 'broto', 'planta', 'árvore'];

function registro(state, id) {
  if (!state.mastery[id]) state.mastery[id] = { card: newCard(), hits: 0, total: 0 };
  return state.mastery[id];
}

export function dominio(state, topicId, hoje) {
  const m = state.mastery[topicId];
  if (!m || !m.card.reps) return 0;
  const R = retrievability(m.card, hoje);
  const acc = m.total > 0 ? m.hits / m.total : R;
  const teto = m.ultimaNota === 1 ? 0.3 : m.ultimaNota === 2 ? 0.7 : 1; // errar nunca deixa o tópico parecer dominado
  return clamp(Math.min(0.6 * R + 0.4 * acc, teto), 0, 1);
}

export function estagio(state, topicId, hoje) {
  const m = state.mastery[topicId];
  if (!m || !m.card.reps) return 0;
  const d = dominio(state, topicId, hoje);
  if (d < 0.4) return 1;
  if (d < 0.65) return 2;
  if (d < 0.85 || m.card.reps < 3) return 3;
  return 4;
}

export function registrarEstudo(state, topicId, minutos, nota, hoje, tipo) {
  const m = registro(state, topicId);
  const semCartao = tipo === 'erro' && !m.card.reps; // errar em tópico nunca estudado só registra o erro
  if (!semCartao) {
    const antes = { card: m.card, ultimaNota: m.ultimaNota }, dAntes = dominio(state, topicId, hoje);
    m.card = review(m.card, nota, hoje); m.ultimaNota = nota;
    if (tipo === 'erro' && dominio(state, topicId, hoje) > dAntes) { m.card = antes.card; m.ultimaNota = antes.ultimaNota; } // erro nunca melhora o domínio
  }
  state.studyLog.push({ id: uid('log'), date: hoje, topicId: topicId, minutes: Math.max(0, Math.round(minutos)), kind: tipo || 'estudo', nota: nota });
  return m.card;
}

export function registrarQuestoes(state, topicId, acertos, total, hoje) {
  const a = clamp(Math.round(acertos), 0, Math.max(0, Math.round(total)));
  const t = Math.max(0, Math.round(total));
  if (!t) return false;
  const m = registro(state, topicId);
  m.hits += a; m.total += t;
  state.quizLog.push({ id: uid('q'), date: hoje, topicId: topicId, hits: a, total: t });
  return true;
}

export function revisoesVencidas(state, hoje) {
  const out = [];
  for (const id of Object.keys(state.mastery)) {
    const c = state.mastery[id].card;
    if (c.reps && c.due && c.due <= hoje) out.push({ topicId: id, due: c.due, atraso: daysBetween(c.due, hoje) });
  }
  return out.sort((a, b) => a.due < b.due ? -1 : a.due > b.due ? 1 : 0);
}

export function minutosEstudados(state, de, ate) {
  return state.studyLog.filter(l => l.date >= de && l.date <= ate).reduce((s, l) => s + l.minutes, 0);
}

export function dominioDoNo(state, topics, nodeId, hoje) {
  const ts = topics.filter(t => t.node === nodeId);
  if (!ts.length) return 0;
  return ts.reduce((s, t) => s + dominio(state, t.id, hoje), 0) / ts.length;
}
/* EOF:mastery */
