// diagnostico.js — erros e tempos de tela guardados em memória; o relatório vira um texto curto para colar na conversa.
const ERROS_DIAG = [], TEMPOS_DIAG = {};
export const VERSAO_APP = '__VERSION__';

export function iniciaDiagnostico() {
  const guarda = m => { ERROS_DIAG.push({ t: new Date().toISOString().slice(11, 19), m: String(m).slice(0, 200) }); if (ERROS_DIAG.length > 20) ERROS_DIAG.shift(); };
  try {
    window.addEventListener('error', e => guarda((e.message || 'erro') + (e.filename ? ' @' + e.lineno + ':' + e.colno : '')));
    window.addEventListener('unhandledrejection', e => guarda('promessa: ' + (e.reason && e.reason.message || e.reason)));
  } catch (e) { /* sem window */ }
}
export function registraTempo(rota, ms) {
  const t = TEMPOS_DIAG[rota] || (TEMPOS_DIAG[rota] = { n: 0, ultimo: 0, max: 0, soma: 0 });
  t.n++; t.ultimo = Math.round(ms); t.max = Math.max(t.max, t.ultimo); t.soma += ms;
}
export function errosDiagnostico() { return ERROS_DIAG.slice(); }

export async function relatorioDiagnostico(state, extra) {
  let est = null;
  try { if (navigator.storage && navigator.storage.estimate) { const e = await navigator.storage.estimate(); est = { usadoKB: Math.round(e.usage / 1024), cotaMB: Math.round(e.quota / 1048576) }; } } catch (e) { est = 'indisponível'; }
  let persist = null; try { persist = navigator.storage && navigator.storage.persisted ? await navigator.storage.persisted() : null; } catch (e) { persist = null; }
  const tempos = {}; Object.keys(TEMPOS_DIAG).forEach(r => { const t = TEMPOS_DIAG[r]; tempos[r] = { ultimo: t.ultimo, max: t.max, media: Math.round(t.soma / t.n), n: t.n }; });
  const instalado = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  return JSON.stringify({
    app: 'AgroRadar ' + VERSAO_APP, quando: new Date().toISOString(), origem: location.protocol, instalado: instalado,
    tela: { largura: innerWidth, altura: innerHeight, escala: devicePixelRatio, toque: 'ontouchstart' in window },
    navegador: navigator.userAgent, armazenamento: est, persistente: persist,
    dadosKB: Math.round(JSON.stringify(state).length / 1024), temposMs: tempos, erros: ERROS_DIAG, extra: extra || {}
  }, null, 1);
}
/* EOF:diagnostico */
