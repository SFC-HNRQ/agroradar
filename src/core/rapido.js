// rapido.js — "criar evento digitando": entende frases como "prova 14h amanhã" ou "aula seg 8h-10h semanal".
import { addDays, weekday, isISO, semAcento } from './util.js';

const DIAS_RAPIDO = [['dom', 0], ['seg', 1], ['ter', 2], ['qua', 3], ['qui', 4], ['sex', 5], ['sab', 6]];
const p2Rapido = n => String(n).padStart(2, '0');
const hmRapido = (h, m) => p2Rapido(h) + ':' + p2Rapido(m || 0);

function proximoDiaRapido(hoje, dow) { let d = hoje; for (let i = 0; i < 7 && weekday(d) !== dow; i++) d = addDays(d, 1); return d; }

export function leRapido(texto, hoje) {
  let t = ' ' + semAcento(String(texto || '')).replace(/\s+/g, ' ') + ' ';
  const original = String(texto || '');
  let date = null, ini = null, fim = null, repete = false;
  const tira = re => { const m = re.exec(t); if (m) t = t.replace(re, ' '); return m; };

  if (tira(/\b(toda semana|semanal(mente)?|todas as semanas)\b/)) repete = true;
  let m;
  if ((m = tira(/\b(\d{1,2})(?:h|:)(\d{2})?\s*(?:-|as|a|ate)\s*(\d{1,2})(?:h|:)?(\d{2})?(?:h)?\b/))) { ini = Number(m[1]) * 60 + Number(m[2] || 0); fim = Number(m[3]) * 60 + Number(m[4] || 0); }
  else if ((m = tira(/\b(\d{1,2})(?:h(\d{2})?|:(\d{2}))\b/))) { ini = Number(m[1]) * 60 + Number(m[2] || m[3] || 0); fim = ini + 60; }
  if (ini !== null && (ini >= 1440 || fim > 1440 || fim <= ini)) return null;

  if ((m = tira(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?\b/))) {
    const ano = m[3] || hoje.slice(0, 4); date = ano + '-' + p2Rapido(m[2]) + '-' + p2Rapido(m[1]);
    if (!m[3] && date < hoje) date = (Number(ano) + 1) + date.slice(4);
    if (!isISO(date)) return null;
  } else if (tira(/\bdepois de amanha\b/)) date = addDays(hoje, 2);
  else if (tira(/\bamanha\b/)) date = addDays(hoje, 1);
  else if (tira(/\bhoje\b/)) date = hoje;
  else if ((m = tira(/\bdia (\d{1,2})\b/))) {
    const dia = Number(m[1]); let d = hoje.slice(0, 8) + p2Rapido(dia);
    if (d < hoje) { const prox = addDays(hoje.slice(0, 8) + '01', 32); d = prox.slice(0, 8) + p2Rapido(dia); }
    if (!isISO(d)) return null; date = d;
  } else {
    for (const [nome, dow] of DIAS_RAPIDO) {
      const re = new RegExp('\\b' + nome + '(?:unda|a|ta|rta|inta|to|ado|ingo)?(?:-feira)?\\b');
      if (tira(re)) { date = proximoDiaRapido(hoje, dow); break; }
    }
  }
  if (!date && ini !== null) date = hoje;
  if (!date) return null;

  // título: o que sobrou do texto original, sem as palavras de data e hora reconhecidas
  let tit = original;
  const W = src => new RegExp('(?<![\\p{L}\\d])(?:' + src + ')(?![\\p{L}\\d])', 'giu');
  ['toda semana|semanal(?:mente)?|todas as semanas', '\\d{1,2}(?:h|:)\\d{0,2}\\s*(?:-|às|as|a|até|ate)\\s*\\d{1,2}(?:h|:)?\\d{0,2}h?', '\\d{1,2}(?:h\\d{0,2}|:\\d{2})',
    '\\d{1,2}/\\d{1,2}(?:/\\d{4})?', 'depois de amanh[ãa]', 'amanh[ãa]', 'hoje', 'dia \\d{1,2}',
    '(?:dom|seg|ter|qua|qui|sex|s[áa]b)(?:undas?|ta|rta|inta|to|ado|ingo|[aá])?(?:-feira)?s?'].forEach(src => { tit = tit.replace(W(src), ' '); });
  tit = tit.replace(/\b(na|no|em|as|às|de|da|do)\s*$/i, '').replace(/\s+/g, ' ').trim();
  if (!tit) return null;
  tit = tit[0].toUpperCase() + tit.slice(1);
  return { titulo: tit, date: date, ini: ini === null ? '' : hmRapido(Math.floor(ini / 60), ini % 60), fim: fim === null ? '' : hmRapido(Math.floor(fim / 60), fim % 60), diaInteiro: ini === null, repete: repete, ate: '', tipo: /^aula/i.test(tit) ? 'aula' : 'evento' };
}
/* EOF:rapido */
