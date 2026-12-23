// acoes-avisos.js — sino, ajustes de aviso, notificação do aparelho e vaga em espera.
import { avisosAtuais, avisosNovos, marcaVistos, prefsAvisos, ANTECEDENCIAS } from './core/avisos.js';
import { registraHistorico } from './core/regras.js';
import { nomeDoSegredo } from './ui/push.js';

function mudaPrefs(e, patch) { e.state.avisos = Object.assign(prefsAvisos(e.state), patch); }
function ligaGeral(e, v) {
  mudaPrefs(e, { ligado: v }); if (!v) { e.ui.avisosNovos = []; e.push.desliga(); } // desligar é desligar de verdade: cancela também no sistema
  return { salva: true, undo: v, msg: v ? 'Avisos ligados.' : 'Avisos desligados.' };
}

export const ACOES_AVISOS = {
  'avisos-abre': (d, e) => {
    const c = e.ctx(); e.ui.avisosNovos = avisosNovos(c).map(a => a.chave); e.ui.painel = { tipo: 'avisos', id: d.v || 'lista' };
    const mudou = d.v !== 'ajustes' && marcaVistos(e.state, avisosAtuais(c).map(a => a.chave)); e.push.confere(); return { salva: mudou };
  },
  'avisos-aba': (d, e) => { e.ui.painel = { tipo: 'avisos', id: d.v }; return {}; },
  'avisos-liga': (d, e) => ligaGeral(e, d.v === '1'),
  'avisos-dia': (d, e) => {
    const n = Number(d.d), p = prefsAvisos(e.state), tem = p.dias.indexOf(n) >= 0;
    if (tem && p.dias.length === 1) return { msg: 'Deixe pelo menos um. Para não receber nada, desligue os avisos.' };
    mudaPrefs(e, { dias: ANTECEDENCIAS.map(a => a[0]).filter(x => (x === n ? !tem : p.dias.indexOf(x) >= 0)) }); return { salva: true };
  },
  'opp-espera': (d, e) => {
    const o = e.ctx().oppsById[d.id]; if (!o) return { semRender: true };
    const v = !o.espera; e.state.oppOverlay[o.id] = Object.assign(e.state.oppOverlay[o.id] || {}, { espera: v });
    registraHistorico(e.state, o.id, v ? 'Deixada em espera' : 'Voltou a ser prioridade', e.ctx().hoje);
    return { salva: true, undo: true, msg: v ? 'Em espera: sai de Hoje e dos avisos, mas continua no Radar.' : 'De volta: aparece em Hoje e nos avisos.' };
  },
  'push-liga': (d, e) => { e.push.liga().then(r => { if (!r.ok) e.aviso(r.msg); }); return { semRender: true }; },
  'push-desliga': (d, e) => { e.push.desliga().then(() => e.aviso('Este aparelho não recebe mais avisos com o app fechado.')); return { semRender: true }; },
  'push-copia': (d, e) => { e.copiar(e.push.info().codigo); return { semRender: true }; },
  'push-copia-nome': (d, e) => { e.copiar(nomeDoSegredo()); return { semRender: true }; },
  'push-colado': (d, e) => { e.push.colado(); return { msg: 'Pronto. O primeiro aviso chega na próxima manhã com data perto.' }; },
  'push-teste': (d, e) => { const a = avisosAtuais(e.ctx())[0]; e.push.teste(a ? a.titulo : 'AgroRadar', a ? a.texto : 'É assim que os avisos vão aparecer.').then(ok => { if (!ok) e.aviso('O aparelho não deixou mostrar o exemplo.'); }); return { semRender: true }; }
};
export const MUDANCAS_AVISOS = {
  'opp-espera': (v, d, e) => ACOES_AVISOS['opp-espera'](d, e),
  'avisos-liga': (v, d, e, el) => ligaGeral(e, el.checked),
  'avisos-tipo': (v, d, e, el) => { const p = prefsAvisos(e.state); if (!(d.id in p.tipos)) return {}; p.tipos[d.id] = el.checked; mudaPrefs(e, { tipos: p.tipos }); return { salva: true }; }
};
/* EOF:acoes-avisos */
