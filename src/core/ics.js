// ics.js — exporta a agenda como arquivo .ics (eventos de dia inteiro) para abrir no calendário do iPhone ou do PC.
import { addDays } from './util.js';

function escIcs(s) { return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); }
function dobra(linha) {
  let out = '', resto = linha;
  while (resto.length > 73) { out += resto.slice(0, 73) + '\r\n '; resto = resto.slice(73); }
  return out + resto;
}
function hm(min) { return String(Math.floor(min / 60)).padStart(2, '0') + String(min % 60).padStart(2, '0') + '00'; }
function compacta(iso) { return iso.replace(/-/g, ''); }
function hash(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }

export function gerarICS(itens, rotulos, agora) {
  const carimbo = (agora || new Date()).toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//AgroRadar//PT-BR//', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:AgroRadar'];
  itens.filter(i => i.tipo !== 'revisao' || i.kind !== 'srs').forEach(i => {
    const hora = i.start !== undefined && i.start !== null;
    const dur = i.dur || i.min || 30;
    L.push('BEGIN:VEVENT', 'UID:' + hash(i.id) + '-' + compacta(i.date) + '@agroradar.local', 'DTSTAMP:' + carimbo,
      hora ? 'DTSTART:' + compacta(i.date) + 'T' + hm(i.start) : 'DTSTART;VALUE=DATE:' + compacta(i.date),
      hora ? 'DTEND:' + compacta(i.date) + 'T' + hm(i.start + dur) : 'DTEND;VALUE=DATE:' + compacta(addDays(i.date, 1)),
      'SUMMARY:' + escIcs((rotulos[i.tipo] || i.tipo) + ': ' + i.titulo + (i.done ? ' (feito)' : '')));
    if (i.min && !hora) L.push('DESCRIPTION:' + escIcs(i.min + ' minutos'));
    L.push('END:VEVENT');
  });
  L.push('END:VCALENDAR');
  return L.map(dobra).join('\r\n') + '\r\n';
}

// Lê um .ics (inclusive o exportado do Google). Só entende eventos únicos e semanais; o resto vira ocorrência única.
const DIA_ICS = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 };
function dataIcs(valor, params) {
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/.exec(valor.trim()); if (!m) return null;
  if (m[4] === undefined) return { date: m[1] + '-' + m[2] + '-' + m[3], min: null };
  if (m[7]) { const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5])); const p2 = n => String(n).padStart(2, '0'); return { date: d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()), min: d.getHours() * 60 + d.getMinutes() }; }
  return { date: m[1] + '-' + m[2] + '-' + m[3], min: +m[4] * 60 + +m[5] };
}
export function lerICS(texto) {
  const linhas = String(texto).replace(/\r?\n[ \t]/g, '').split(/\r?\n/);
  const out = []; let atual = null;
  for (const ln of linhas) {
    if (ln === 'BEGIN:VEVENT') { atual = {}; continue; }
    if (ln === 'END:VEVENT') { if (atual && atual.ini) out.push(atual); atual = null; continue; }
    if (!atual) continue;
    const i = ln.indexOf(':'); if (i < 0) continue;
    const chave = ln.slice(0, i).split(';')[0].toUpperCase(), valor = ln.slice(i + 1);
    if (chave === 'SUMMARY') atual.titulo = valor.replace(/\\n/g, ' ').replace(/\\([,;\\])/g, '$1');
    else if (chave === 'DTSTART') atual.ini = dataIcs(valor);
    else if (chave === 'DTEND') atual.fim = dataIcs(valor);
    else if (chave === 'RRULE') atual.rr = valor;
  }
  const res = [];
  for (const e of out.slice(0, 500)) {
    const dias = e.rr && /FREQ=WEEKLY/.test(e.rr) ? ((/BYDAY=([A-Z,]+)/.exec(e.rr) || [])[1] || '').split(',').filter(x => x in DIA_ICS) : [];
    const dur = e.ini.min !== null && e.fim && e.fim.min !== null && e.fim.date === e.ini.date ? e.fim.min - e.ini.min : e.ini.min !== null ? 60 : null;
    const base = { titulo: e.titulo || 'Evento', start: e.ini.min, dur: dur, tipo: 'aula', origem: 'ics' };
    const ate = /UNTIL=(\d{8})/.exec(e.rr || ''); const limite = ate ? ate[1].slice(0, 4) + '-' + ate[1].slice(4, 6) + '-' + ate[1].slice(6) : null;
    if (e.rr && /FREQ=WEEKLY/.test(e.rr)) {
      const alvo = dias.length ? dias : [null];
      alvo.forEach(d => {
        let data = e.ini.date;
        if (d) { const w = new Date(Date.parse(data + 'T00:00:00Z')).getUTCDay(); data = addDays(data, (DIA_ICS[d] - w + 7) % 7); }
        res.push(Object.assign({}, base, { date: data, repete: 'semanal', ate: limite }));
      });
    } else res.push(Object.assign({}, base, { date: e.ini.date, repete: null, ate: null }));
  }
  return res;
}
/* EOF:ics */
