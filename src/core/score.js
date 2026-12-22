// score.js — aderência das vagas (0 a 100), prontidão por edital e urgência de prazos.
import { PROFILE } from '../data/catalog.js';
import { dominio } from './mastery.js';
import { daysBetween } from './util.js';

export function aderencia(opp, pesos) {
  const p = {};
  const alvoPay = opp.payMax || opp.payMin || 0;
  p.pay = alvoPay ? Math.min(1, alvoPay / PROFILE.targetPay) : 0.4;
  p.schedule = opp.phase === '2028' ? 0.8 : /manh|flex/i.test(opp.shift) ? 1 : /integral/i.test(opp.shift) ? 0.2 : 0.5;
  const remoto = /home|remot/i.test((opp.modality || '') + ' ' + (opp.city || ''));
  p.location = remoto ? 1 : opp.distanceKm == null ? 0.5 : opp.distanceKm <= PROFILE.maxCommuteKm ? Math.max(0.5, 1 - opp.distanceKm / (2 * PROFILE.maxCommuteKm)) : 0;
  p.track = PROFILE.preferredTracks.indexOf(opp.track) >= 0 ? 1 : 0.4;
  p.requirements = opp.requiresCREA ? (opp.phase === '2028' ? 0.7 : 0) : 1;
  // "base" (0 a 1): quanto da prova ou da rotina encosta no que você já estuda. Salário alto não esconde um conteúdo que começa do zero.
  if (opp.base != null) { p.track = Math.min(p.track, opp.base); p.requirements = Math.min(p.requirements, opp.base); }
  p.concursoLink = opp.kind === 'concurso' ? 1 : opp.kind === 'bolsa' || opp.kind === 'pos-graduacao' ? 0.6 : 0.3;
  let tw = 0, t = 0;
  for (const k of Object.keys(pesos)) { tw += pesos[k]; t += pesos[k] * (p[k] || 0); }
  return { total: tw ? Math.round(t / tw * 100) : 0, parts: p };
}

export function urgencia(dias) { return dias <= 0 ? 1 : 1 / (1 + dias / 10); }

export function prontidaoEdital(edital, state, topicsById, hoje) {
  const disciplinas = [];
  const lacunas = [];
  let soma = 0, pesoTotal = 0;
  for (const d of edital.programa) {
    const ts = d.topics.filter(id => topicsById[id]);
    const doms = ts.map(id => dominio(state, id, hoje));
    const cob = doms.length ? doms.reduce((a, b) => a + b, 0) / doms.length : 0;
    disciplinas.push({ disc: d.disc, peso: d.peso, cobertura: cob, topicos: ts.map((id, i) => ({ id: id, dominio: doms[i] })) });
    soma += d.peso * cob; pesoTotal += d.peso;
    ts.forEach((id, i) => lacunas.push({ topicId: id, valor: (d.peso / Math.max(1, ts.length)) * (1 - doms[i]) }));
  }
  lacunas.sort((a, b) => b.valor - a.valor);
  return { pct: pesoTotal ? soma / pesoTotal : 0, disciplinas: disciplinas, lacunas: lacunas };
}

export function diasAte(iso, hoje) { return daysBetween(hoje, iso); }
export function validaEdital(e, topicsById) {
  const erros = [];
  if (!e || typeof e !== 'object') return ['O JSON precisa ser um objeto.'];
  if (!e.id || !/^[a-z0-9-]+$/.test(e.id)) erros.push('Campo "id" ausente ou inválido (use letras minúsculas, números e hífens).');
  if (!e.titulo) erros.push('Campo "titulo" ausente.');
  if (!Array.isArray(e.programa) || !e.programa.length) erros.push('Campo "programa" precisa ser uma lista com ao menos uma disciplina.');
  else {
    let soma = 0;
    e.programa.forEach(d => {
      soma += Number(d.peso) || 0;
      if (!d.disc) erros.push('Há disciplina sem nome.');
      (d.topics || []).forEach(t => { if (!topicsById[t]) erros.push('Tópico inexistente: ' + t); });
    });
    if (Math.abs(soma - 100) > 0.5) erros.push('Os pesos das disciplinas somam ' + soma + ' (devem somar 100).');
  }
  return erros;
}
/* EOF:score */
