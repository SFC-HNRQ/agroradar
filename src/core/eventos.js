// eventos.js — seus compromissos (aulas, eventos) com horário e repetição semanal, e a janela de estudo.
import { addDays, weekday, isISO, uid } from './util.js';

export function hhmm(min) { const m = Math.max(0, Math.round(min)); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
export function minDeHHMM(txt) { const m = /^(\d{1,2}):(\d{2})$/.exec(String(txt || '')); if (!m) return null; const h = Number(m[1]), mi = Number(m[2]); return h < 24 && mi < 60 ? h * 60 + mi : null; }

export const JANELA_PADRAO = { 0: null, 1: 840, 2: 840, 3: 840, 4: 840, 5: 840, 6: 540 };
export function janelaIni(state, dow) { const v = state.studyWindow[dow]; return v === undefined ? JANELA_PADRAO[dow] : v; }

export function validaEvento(f) {
  const e = [];
  if (!f.titulo || !String(f.titulo).trim()) e.push('Dê um título ao evento.');
  if (!isISO(f.date)) e.push('Escolha uma data válida.');
  const ini = minDeHHMM(f.ini), fim = minDeHHMM(f.fim);
  if (!f.diaInteiro && (ini === null || fim === null)) e.push('Informe início e fim (HH:MM).');
  else if (!f.diaInteiro && fim <= ini) e.push('O fim precisa ser depois do início.');
  return e;
}

export function novoEvento(f) {
  const ini = f.diaInteiro ? null : minDeHHMM(f.ini), fim = f.diaInteiro ? null : minDeHHMM(f.fim);
  return { id: uid('ev'), titulo: String(f.titulo).trim().slice(0, 120), date: f.date, start: ini, dur: ini === null ? null : fim - ini, repete: f.repete ? 'semanal' : null, ate: isISO(f.ate) ? f.ate : null, tipo: f.tipo === 'aula' ? 'aula' : 'evento', origem: f.origem || 'manual' };
}

// Expande eventos (inclusive semanais) em ocorrências datadas dentro de [de, ate].
export function ocorrencias(state, de, ate) {
  const out = [];
  for (const ev of state.events) {
    if (ev.repete === 'semanal') {
      let d = ev.date; if (d < de) { const falta = Math.ceil((Date.parse(de) - Date.parse(d)) / 86400000 / 7) * 7; d = addDays(ev.date, falta); }
      for (; d <= ate && (!ev.ate || d <= ev.ate); d = addDays(d, 7)) out.push(Object.assign({}, ev, { date: d, serie: true }));
    } else if (ev.date >= de && ev.date <= ate) out.push(Object.assign({}, ev, { serie: false }));
  }
  return out;
}

export function ocupadoDoDia(state, data) {
  return ocorrencias(state, data, data).filter(o => o.start !== null && o.start !== undefined).map(o => [o.start, o.start + o.dur]);
}

// Posiciona o plano em horários: dentro da janela de estudo, desviando de eventos e de blocos fixados.
export function posicionar(state, hoje, temRevisao) {
  const datas = new Set(state.plan.filter(b => b.date >= hoje).map(b => b.date));
  datas.forEach(d => {
    const dow = weekday(d), ini = janelaIni(state, dow);
    const livres = state.plan.filter(b => b.date === d && !(b.fixado && b.start !== null && b.start !== undefined));
    const ocupado = ocupadoDoDia(state, d).concat(state.plan.filter(b => b.date === d && b.fixado && b.start !== null && b.start !== undefined).map(b => [b.start, b.start + b.min]));
    if (ini === null || ini === undefined) { livres.forEach(b => { b.start = null; }); return; }
    let cursor = ini + (d === hoje && temRevisao ? 15 : 0);
    livres.sort((a, b) => (a.kind === 'simulado') - (b.kind === 'simulado'));
    livres.forEach(b => {
      let mexeu = true;
      while (mexeu) { mexeu = false; for (const o of ocupado) if (cursor < o[1] && cursor + b.min > o[0]) { cursor = o[1]; mexeu = true; } }
      if (cursor + b.min > 23 * 60) { b.start = null; return; }
      b.start = cursor; cursor += b.min + 5;
    });
  });
}

export function sobrepoe(a, b) { return a.start != null && b.start != null && a.start < b.start + (b.dur || b.min || 0) && b.start < a.start + (a.dur || a.min || 0); }
/* EOF:eventos */
