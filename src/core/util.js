// util.js — funções puras de apoio: segurança de HTML, datas ISO, ids.
const MS_DIA = 86400000;

export function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function safeUrl(u) {
  try { const x = new URL(String(u)); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch (e) { return ''; }
}

function p2(n) { return String(n).padStart(2, '0'); }

export function todayISO(now) {
  const d = now || new Date();
  return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
}

function toUTC(iso) { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d); }
function fromUTC(ms) { const d = new Date(ms); return d.getUTCFullYear() + '-' + p2(d.getUTCMonth() + 1) + '-' + p2(d.getUTCDate()); }

export function isISO(s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && fromUTC(toUTC(s)) === s; }
export function addDays(iso, n) { return fromUTC(toUTC(iso) + n * MS_DIA); }
export function daysBetween(a, b) { return Math.round((toUTC(b) - toUTC(a)) / MS_DIA); }
export function weekday(iso) { return new Date(toUTC(iso)).getUTCDay(); }
export function mondayOf(iso) { const w = weekday(iso); return addDays(iso, w === 0 ? -6 : 1 - w); }
export function monthStart(iso) { return iso.slice(0, 8) + '01'; }
export function daysInMonth(iso) { const [y, m] = iso.split('-').map(Number); return new Date(Date.UTC(y, m, 0)).getUTCDate(); }
export function fmtBR(iso) { return isISO(iso) ? iso.split('-').reverse().join('/') : ''; }
export function fmtCurto(iso) { return isISO(iso) ? iso.slice(8) + '/' + iso.slice(5, 7) : ''; }

const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export function nomeDia(iso) { return DIAS[weekday(iso)]; }
export function nomeMes(iso) { return MESES[Number(iso.slice(5, 7)) - 1] + ' de ' + iso.slice(0, 4); }
export function diasTxt(n) { return n === 0 ? 'hoje' : n === 1 ? 'amanhã' : n === -1 ? 'ontem' : n > 0 ? 'em ' + n + ' dias' : 'há ' + (-n) + ' dias'; }

// Prazo com hora: vagas podem ter `deadlineHora` ('18:00', hora de Brasília). Depois dela, no próprio dia, a inscrição já fechou.
export function prazoFechou(o, hoje, agora) {
  if (!o || !o.deadline) return false;
  if (o.deadline !== hoje) return o.deadline < hoje;
  const a = agora || new Date();
  return !!o.deadlineHora && todayISO(a) === hoje && p2(a.getHours()) + ':' + p2(a.getMinutes()) >= o.deadlineHora;
}
// Dias até o prazo; negativo quando já fechou (inclusive hoje, se a hora passou).
export function diasPrazo(o, hoje, agora) { const d = daysBetween(hoje, o.deadline); return d === 0 && prazoFechou(o, hoje, agora) ? -1 : d; }

export function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
export function round(v, n) { const f = Math.pow(10, n || 0); return Math.round(v * f) / f; }
let uidN = 0;
export function uid(prefix) { uidN++; return (prefix || 'id') + '-' + Date.now().toString(36) + uidN.toString(36); }
export function hojeSaudacao(now) { const h = (now || new Date()).getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; }
export function semAcento(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
/* EOF:util */
