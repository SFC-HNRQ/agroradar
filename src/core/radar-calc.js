// radar.js (núcleo) — as 3 categorias do radar, ciclo anual dos programas e encaixe com a sua formatura.
import { PROFILE } from '../data/catalog.js';
import { daysBetween } from './util.js';

const KIND_CAT = { concurso: 'concurso', 'vaga-aberta': 'estagio', 'empregador-alvo': 'estagio', trainee: 'estagio', bolsa: 'universidade', 'pos-graduacao': 'universidade' };
export const NOMES_MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

export function categoriaDaOpp(o) {
  if (o.categoria === 'concurso' || o.categoria === 'estagio' || o.categoria === 'universidade') return o.categoria;
  return KIND_CAT[o.kind] || 'estagio';
}
export function subtipoUniv(o) {
  if (o.sub) return o.sub;
  if (o.kind === 'pos-graduacao') return 'pos';
  if (o.kind === 'bolsa') return /mestrado|ms\b/i.test(o.org + ' ' + o.role) ? 'pos' : 'bolsa';
  return 'estagio';
}

// Encaixe com a formatura (PROFILE.graduationIso, ex.: 2027-12-15). Devolve 'sim' | 'nao' | 'talvez'.
export function encaixeFormatura(o, formaturaIso) {
  const f = o.formatura; if (!f || (!f.de && !f.ate)) return 'talvez';
  const minha = (formaturaIso || PROFILE.graduationIso).slice(0, 7);
  if (f.de && minha < f.de) return 'nao';
  if (f.ate && minha > f.ate) return 'nao';
  return 'sim';
}

// O mês m (1–12) está dentro do ciclo [abre, fecha]? Aceita ciclo que vira o ano (nov→jan).
export function mesNoCiclo(ciclo, m) {
  if (!ciclo || !ciclo.abre) return false;
  const a = ciclo.abre, f = ciclo.fecha || ciclo.abre;
  return a <= f ? m >= a && m <= f : m >= a || m <= f;
}

// Situação de agora: 'aberta' (prazo futuro ou dentro do ciclo), 'em-breve' (ciclo abre em até 2 meses), 'fechada', 'sem-data'.
export function situacaoAgora(o, hoje) {
  if (o.deadline) { const d = daysBetween(hoje, o.deadline); if (d >= 0 && (!o.opensAt || o.opensAt <= hoje)) return 'aberta'; if (o.opensAt && o.opensAt > hoje) return 'em-breve'; }
  const m = Number(hoje.slice(5, 7));
  if (o.ciclo) {
    if (mesNoCiclo(o.ciclo, m)) return o.deadline && daysBetween(hoje, o.deadline) < 0 ? 'fechada' : 'aberta';
    if (mesNoCiclo(o.ciclo, (m % 12) + 1) || mesNoCiclo(o.ciclo, ((m + 1) % 12) + 1)) return 'em-breve';
    return 'fechada';
  }
  if (o.deadline && daysBetween(hoje, o.deadline) < 0) return 'fechada';
  return 'sem-data';
}

export const ETAPAS_CONCURSO = { 'abre-em-breve': 'Inscrições abrem em breve', aberto: 'Inscrições abertas', previsto: 'Previsto', pedido: 'Pedido de autorização', autorizado: 'Autorizado', banca: 'Banca definida', 'sem-previsao': 'Sem previsão' };
export function etapaConcurso(o, hoje) {
  if (o.opensAt && o.opensAt > hoje && (o.etapa === 'aberto' || !o.etapa)) return 'abre-em-breve';
  if (o.etapa) return o.deadline && daysBetween(hoje, o.deadline) < 0 && o.etapa === 'aberto' ? 'encerrado' : o.etapa;
  if (o.deadline) return daysBetween(hoje, o.deadline) >= 0 ? 'aberto' : 'encerrado';
  return 'sem-previsao';
}

export function contagemPorCategoria(opps) {
  const c = { concurso: 0, estagio: 0, universidade: 0 };
  opps.forEach(o => { if (!o.arquivada && o.status !== 'Descartada') c[categoriaDaOpp(o)]++; });
  return c;
}
/* EOF:radar-calc */
