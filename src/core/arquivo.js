// arquivo.js — cópias automáticas (uma por dia, as últimas 8) e resumo de um backup para conferir antes de restaurar.
export const CHAVE_SNAPS = 'agroradar_snaps_v1';
export const MAX_SNAPS = 8;

export function lerSnapshots(storage) {
  try { const v = JSON.parse(storage.getItem(CHAVE_SNAPS) || '[]'); return Array.isArray(v) ? v.filter(x => x && x.d && typeof x.json === 'string') : []; } catch (e) { return []; }
}

// Guarda a cópia do dia (substitui a de hoje). Se o navegador recusar por falta de espaço, tenta com menos cópias.
export function guardaSnapshot(storage, state, hoje, rotulo) {
  const json = JSON.stringify(state);
  let lista = lerSnapshots(storage).filter(x => !(x.d === hoje && !rotulo && !x.rotulo));
  lista.push({ d: hoje, t: new Date().toISOString(), json: json, rotulo: rotulo || '' });
  lista = lista.slice(-MAX_SNAPS);
  while (lista.length) {
    try { storage.setItem(CHAVE_SNAPS, JSON.stringify(lista)); return lista.length; } catch (e) { lista = lista.slice(1); }
  }
  return 0;
}

// Junta uma cópia nova à lista (a automática do dia substitui a de hoje) e mantém as últimas `max`.
export function escolheSnaps(lista, novo, max) {
  const l = lista.filter(x => !(x.d === novo.d && !novo.rotulo && !x.rotulo));
  l.push(novo); return l.slice(-max);
}

export function resumoDoEstado(s) {
  const n = a => (Array.isArray(a) ? a.length : 0);
  return {
    estudos: n(s.studyLog), questoes: n(s.quizLog), vagasProprias: n(s.customOpps) + n(s.inbox), eventos: n(s.events), metas: n(s.goals), alvos: n(s.targets),
    topicos: s.mastery ? Object.keys(s.mastery).length : 0, modificadoEm: s.lastModifiedAt || null
  };
}

export function textoResumo(r) {
  return r.estudos + ' registros de estudo · ' + r.questoes + ' de questões · ' + r.topicos + ' tópicos · ' + r.eventos + ' eventos · ' + r.metas + ' metas · ' + r.vagasProprias + ' vagas suas' + (r.modificadoEm ? ' · alterado em ' + r.modificadoEm.slice(0, 16).replace('T', ' ') : '');
}

export function textoHa(ms) {
  const s = Math.max(0, Math.round(ms / 1000));
  return s < 5 ? 'agora' : s < 60 ? 'há ' + s + ' s' : s < 3600 ? 'há ' + Math.round(s / 60) + ' min' : 'há ' + Math.round(s / 3600) + ' h';
}
/* EOF:arquivo */
