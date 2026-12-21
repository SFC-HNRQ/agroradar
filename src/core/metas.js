// metas.js — metas com quantidade e prazo: divide em etapas semanais e diz se você está no ritmo.
import { addDays, daysBetween, clamp, isISO, uid } from './util.js';

export function novaMeta(f, hoje) {
  const qty = Math.round(Number(f.qty)) || 0;
  return { id: uid('meta'), titulo: String(f.titulo).trim().slice(0, 120), date: isISO(f.date) ? f.date : null, done: false, qty: qty > 0 ? qty : null, unit: qty > 0 ? String(f.unit || 'itens').slice(0, 20) : null, feito: 0, criado: hoje };
}

export function etapasDaMeta(g, hoje) {
  if (!g.qty || !g.date || g.date <= hoje || g.done) return [];
  const dias = daysBetween(hoje, g.date), semanas = Math.max(1, Math.ceil(dias / 7)), por = Math.ceil(g.qty / semanas);
  const out = [];
  for (let k = 1; k <= semanas; k++) {
    const data = k === semanas ? g.date : addDays(hoje, 7 * k - 1);
    out.push({ k: k, de: semanas, date: data, acumulado: Math.min(g.qty, por * k), texto: 'Etapa ' + k + '/' + semanas + ': chegar a ' + Math.min(g.qty, por * k) + ' ' + g.unit });
  }
  return out;
}

export function ritmoDaMeta(g, hoje) {
  if (!g.qty) return null;
  const ini = g.criado || hoje;
  const total = g.date ? Math.max(1, daysBetween(ini, g.date)) : null;
  const esperado = total ? g.qty * clamp(daysBetween(ini, hoje) / total, 0, 1) : 0;
  const feito = g.feito || 0;
  const estado = feito >= g.qty ? 'concluída' : !total ? 'sem prazo' : feito >= esperado * 1.1 + 0.5 ? 'adiantada' : feito >= esperado * 0.9 - 0.5 ? 'no ritmo' : 'atrasada';
  return { esperado: Math.round(esperado), feito: feito, estado: estado, pct: clamp(feito / g.qty, 0, 1) };
}

export function somarProgresso(goals, unidadeRegex, n) {
  let mudou = 0;
  goals.forEach(g => { if (!g.done && g.qty && g.unit && unidadeRegex.test(g.unit)) { g.feito = Math.min(g.qty, (g.feito || 0) + n); mudou++; } });
  return mudou;
}
/* EOF:metas */
