// avisos.js — o que merece um aviso, quando, e com que palavras. Parte pura: a tela, o sino e a notificação do sistema leem daqui.
// Vaga "em espera" (o.espera) nunca avisa: continua no radar, só não disputa a sua atenção.
import { addDays, daysBetween, diasPrazo, weekday, prazoFechou } from './util.js';
import { revisoesDoDia } from './calmo.js';
import { resumoRadar, chaveCurta } from './radar-saude.js';

export const TIPOS_AVISO = [
  ['prazo', 'Prazos de inscrição', 'Vagas e editais do radar que ainda não estão como Inscrito'],
  ['prova', 'Provas', 'Só das vagas em que você já se inscreveu'],
  ['estudo', 'Revisões e estudo', 'Revisões do dia e o começo da semana'],
  ['radar', 'Novidades do radar', 'Notícias da sua área que o robô encontrou']
];
export const ANTECEDENCIAS = [[7, '7 dias'], [3, '3 dias'], [1, '1 dia'], [0, 'No dia']];
export const AVISOS_PADRAO = { ligado: true, tipos: { prazo: true, prova: true, estudo: true, radar: true }, dias: [7, 1, 0] };

export function prefsAvisos(state) {
  const a = (state && state.avisos) || {}, dias = Array.isArray(a.dias) ? ANTECEDENCIAS.map(x => x[0]).filter(d => a.dias.indexOf(d) >= 0) : AVISOS_PADRAO.dias;
  return { ligado: a.ligado !== false, tipos: Object.assign({}, AVISOS_PADRAO.tipos, a.tipos), dias: dias };
}

const PEDE_PRAZO = ['No Radar', 'Preparando'], PEDE_PROVA = ['Inscrito', 'Entrevista/Prova'];
export const avisaPrazo = o => !!o.deadline && !o.espera && !o.arquivada && PEDE_PRAZO.indexOf(o.status) >= 0;
export const avisaProva = o => !!o.examDate && !o.espera && !o.arquivada && PEDE_PROVA.indexOf(o.status) >= 0;

const quando = d => (d === 0 ? 'hoje' : d === 1 ? 'amanhã' : 'em ' + d + ' dias');
const nomeCurto = o => String(o.org).split(/ — | – | \(/)[0].trim().slice(0, 48);
const horaDo = (o, d) => (d <= 1 && o.deadlineHora ? ', às ' + o.deadlineHora.replace(/:00$/, 'h').replace(':', 'h') : '');

// Avisos que valem agora, do mais urgente para o menos. A chave muda a cada faixa (7 dias, 1 dia...), então o aviso "visto" volta quando aperta.
export function avisosAtuais(ctx) {
  const p = prefsAvisos(ctx.state), l = []; if (!p.ligado) return l;
  const teto = p.dias.length ? Math.max.apply(null, p.dias) : -1, faixa = d => Math.min.apply(null, p.dias.filter(x => x >= d));
  if (p.tipos.prazo) ctx.opps.filter(avisaPrazo).forEach(o => {
    const d = diasPrazo(o, ctx.hoje, ctx.agora); if (d < 0 || d > teto) return;
    l.push({ chave: 'prazo:' + o.id + ':' + o.deadline + ':' + faixa(d), tipo: 'prazo', dias: d, titulo: nomeCurto(o), texto: 'Inscrição fecha ' + quando(d) + horaDo(o, d), sub: o.role, opp: o.id });
  });
  if (p.tipos.prova) ctx.opps.filter(avisaProva).forEach(o => {
    const d = daysBetween(ctx.hoje, o.examDate); if (d < 0 || d > teto) return;
    l.push({ chave: 'prova:' + o.id + ':' + o.examDate + ':' + faixa(d), tipo: 'prova', dias: d, titulo: nomeCurto(o), texto: 'Prova ' + quando(d), sub: o.role, opp: o.id });
  });
  if (p.tipos.estudo) {
    const n = revisoesDoDia(ctx).length;
    if (n) l.push({ chave: 'estudo:' + ctx.hoje, tipo: 'estudo', dias: 0.5, titulo: n + (n === 1 ? ' revisão para hoje' : ' revisões para hoje'), texto: 'Uns ' + n * 5 + ' minutos seguram o que você já estudou', ir: { rota: 'estudar' } });
  }
  if (p.tipos.radar) {
    const ns = resumoRadar(ctx, ctx.hoje).noticias;
    if (ns.length) l.push({ chave: 'radar:' + chaveCurta(ns.map(n => n.url).sort().join('|')), tipo: 'radar', dias: 90, titulo: ns.length + (ns.length === 1 ? ' notícia da sua área' : ' notícias da sua área'), texto: ns[0].titulo, ir: { rota: 'alvos', sub: 'radar' } });
  }
  return l.sort((a, b) => a.dias - b.dias);
}
export function avisosNovos(ctx) { const v = new Set(ctx.state.avisosVistos || []); return avisosAtuais(ctx).filter(a => !v.has(a.chave)); }
export function marcaVistos(state, chaves) {
  const l = (state.avisosVistos || []).filter(c => chaves.indexOf(c) < 0).concat(chaves).slice(-300);
  const mudou = chaves.some(c => (state.avisosVistos || []).indexOf(c) < 0); if (mudou) state.avisosVistos = l;
  return mudou;
}

// Agenda dos próximos dias, já em palavras, para o service worker mostrar com o app fechado (ele não tem o app para calcular nada).
export function agendaDeAvisos(ctx, nDias) {
  const p = prefsAvisos(ctx.state), dias = {}, eventos = []; if (!p.ligado) return { ligado: false, dias: dias, proximos: [] };
  if (p.tipos.prazo) ctx.opps.filter(o => avisaPrazo(o) && !prazoFechou(o, ctx.hoje, ctx.agora)).forEach(o => eventos.push({ o: o, d: o.deadline, v: 'fecha' }));
  if (p.tipos.prova) ctx.opps.filter(o => avisaProva(o) && o.examDate >= ctx.hoje).forEach(o => eventos.push({ o: o, d: o.examDate, v: 'tem prova' }));
  eventos.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
  for (let k = 0; k <= (nDias || 90); k++) {
    const dia = addDays(ctx.hoje, k), hj = eventos.map(e => ({ e: e, n: daysBetween(dia, e.d) })).filter(x => p.dias.indexOf(x.n) >= 0);
    if (hj.length === 1) { const x = hj[0]; dias[dia] = { t: nomeCurto(x.e.o) + ' ' + x.e.v + ' ' + quando(x.n), b: String(x.e.o.role).slice(0, 90) + (x.e.v === 'fecha' ? horaDo(x.e.o, x.n) : ''), u: 'opp:' + x.e.o.id }; }
    else if (hj.length) dias[dia] = { t: hj.length + ' datas chegando', b: hj.slice(0, 4).map(x => nomeCurto(x.e.o) + ' ' + quando(x.n)).join(' · '), u: 'avisos' };
    else if (p.tipos.estudo && weekday(dia) === 1) {
      const prox = eventos.find(e => e.d >= dia);
      dias[dia] = { t: 'Semana nova', b: prox ? 'Próxima data: ' + nomeCurto(prox.o) + ' ' + quando(daysBetween(dia, prox.d)) + '. Escolha um tópico para hoje.' : 'Escolha um tópico da sua trilha para hoje.', u: 'avisos' };
    }
  }
  return { ligado: true, dias: dias, proximos: eventos.slice(0, 20).map(e => ({ d: e.d, t: nomeCurto(e.o) + ' ' + e.v, u: 'opp:' + e.o.id })) };
}
/* EOF:avisos */
