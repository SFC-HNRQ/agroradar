// acoes-sim.js — importar questões, montar e corrigir simulados.
import { promptQuestoes, validaQuestoes, importaQuestoes, montaSimulado, corrigeSimulado } from './core/questoes.js';
import { revisoesVencidas } from './core/mastery.js';

export const ACOES_SIM = {
  'qb-prompt': (d, e) => {
    const c = e.ctx(); let lista = [];
    if (d.foco) lista = revisoesVencidas(e.state, c.hoje).map(r => c.topicsById[r.topicId]).filter(Boolean).slice(0, 8);
    else { const ids = new Set(); c.alvos.forEach(a => a.programa.forEach(x => x.topics.forEach(t => ids.add(t)))); lista = c.topics.filter(t => ids.has(t.id)).slice(0, 25); }
    if (!lista.length) lista = c.topics.slice(0, 25);
    e.copiar(promptQuestoes(lista, Number(d.n) || 10, c.alvos[0] ? c.alvos[0].titulo : ''));
    return { msg: 'Prompt copiado com ' + lista.length + ' tópicos. Cole na sua IA e traga o JSON de volta.' };
  },
  'qb-importa': (d, e) => {
    const txt = (e.campo('json-questoes') || '').trim(); e.ui.jsonQuestoes = txt; e.ui.errosQuestoes = [];
    let obj; try { obj = JSON.parse(txt); } catch (x) { e.ui.errosQuestoes = ['Isso não é um JSON válido. Copie só a lista entre [ e ].']; return {}; }
    const v = validaQuestoes(obj, e.ctx().topicsById); e.ui.errosQuestoes = v.erros;
    const r = importaQuestoes(e.state, v.ok); if (r.entrou) e.ui.jsonQuestoes = '';
    return { salva: r.entrou > 0, msg: r.entrou + ' questões importadas' + (r.repetidas ? ', ' + r.repetidas + ' repetidas ignoradas' : '') + (v.erros.length ? ', ' + v.erros.length + ' recusadas.' : '.') };
  },
  'qb-limpa': (d, e) => { e.state.qbank = []; return { salva: true, undo: true, msg: 'Banco de questões esvaziado.' }; },
  'sim-inicia': (d, e) => {
    const ids = montaSimulado(e.state, Number(d.n) || 10, null); if (!ids.length) return { msg: 'Importe questões primeiro.' };
    e.ui.sim = { ids: ids, i: 0, resp: {}, ini: Date.now(), fimEm: Date.now() + ids.length * 120000, resultado: null }; return {};
  },
  'sim-resp': (d, e) => { if (e.ui.sim && !e.ui.sim.resultado) e.ui.sim.resp[d.q] = Number(d.k); return {}; },
  'sim-vai': (d, e) => { if (e.ui.sim) e.ui.sim.i = Math.max(0, Math.min(e.ui.sim.ids.length - 1, Number(d.i) || 0)); return {}; },
  'sim-entrega': (d, e) => {
    const s = e.ui.sim; if (!s || s.resultado) return {};
    s.resultado = corrigeSimulado(e.state, s.ids, s.resp, Math.min((Date.now() - s.ini) / 1000, s.ids.length * 120), e.ctx().hoje);
    return { salva: true, msg: 'Simulado corrigido: ' + s.resultado.reg.acertos + '/' + s.resultado.reg.n + '.' };
  },
  'sim-sai': (d, e) => { e.ui.sim = null; return {}; }
};
/* EOF:acoes-sim */
