// acoes-sim.js — importar questões, montar e corrigir simulados.
import { montaProva, notaDaProva, restanteProva, usoDaProva } from './core/prova.js';
import { promptQuestoes, validaQuestoes, importaQuestoes, montaSimulado, corrigeSimulado } from './core/questoes.js';
import { revisoesVencidas } from './core/mastery.js';

const CHAVE_PROVA = 'agroradar_prova'; // só deste aparelho, como o cronômetro da sessão
function poeProva(e, s) { try { if (s) e.armazenamento.setItem(CHAVE_PROVA, JSON.stringify(s)); else e.armazenamento.removeItem(CHAVE_PROVA); } catch (x) { /* sem espaço: a prova vale só com o app aberto */ } }
function guardaProva(e) { poeProva(e, Object.assign({}, e.ui.sim, { grade: undefined, acabou: undefined, fora: undefined })); }
function abreProva(e, p) {
  if (e.ui.sim && !e.ui.sim.resultado) { return ACOES_SIM['sim-volta']({}, e), { msg: 'Você já tinha uma prova aberta. Entregue ou descarte antes de começar outra.' }; }
  const t = Date.now(); e.ui.painel = null; e.ui.sim = Object.assign({ i: 0, resp: {}, marca: {}, ini: t, fimEm: t + p.min * 60000, pausa: null, livre: false, fora: false, resultado: null }, p); guardaProva(e); return {};
}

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
    return abreProva(e, { ids: ids, edital: null, tam: 'rapida', mapa: {}, min: ids.length * 2 });
  },
  'prova-inicia': (d, e) => {
    const ed = e.ctx().editaisById[d.id]; if (!ed || !ed.prova) return {};
    const p = montaProva(e.state, ed, d.tam); return abreProva(e, { ids: p.ids, edital: ed.id, tam: d.tam === 'rapida' ? 'rapida' : 'inteira', mapa: p.mapa, min: p.min });
  },
  'sim-resp': (d, e) => { const s = e.ui.sim; if (s && !s.resultado) { s.resp[d.q] = Number(d.k); guardaProva(e); } return {}; },
  'sim-marca': (d, e) => { const s = e.ui.sim; if (s && !s.resultado) { const id = s.ids[s.i]; if (s.marca[id]) delete s.marca[id]; else s.marca[id] = 1; guardaProva(e); } return {}; },
  'sim-vai': (d, e) => { const s = e.ui.sim; if (!s) return {}; s.i = Math.max(0, Math.min(s.ids.length - 1, Number(d.i) || 0)); s.grade = false; guardaProva(e); return { rola: '.treino .ses-h' }; },
  'sim-grade': (d, e) => { if (e.ui.sim) e.ui.sim.grade = !e.ui.sim.grade; return { rola: '.treino .ses-h' }; },
  'sim-fora': (d, e) => { // pausar e guardar: o relógio para, e a prova volta de onde estava
    const s = e.ui.sim; if (!s || s.resultado) return {}; const f = restanteProva(s, Date.now()); if (f !== null) s.pausa = f; s.fora = true; s.grade = false; s.acabou = false; guardaProva(e);
    return { msg: 'Prova guardada neste aparelho. Continue em Estudar, na aba Prática.' };
  },
  'sim-volta': (d, e) => { const s = e.ui.sim; if (!s) return {}; if (s.pausa != null) { s.fimEm = Date.now() + s.pausa; s.pausa = null; } s.fora = false; e.ui.painel = null; guardaProva(e); return {}; },
  'sim-tempo': (d, e) => { const s = e.ui.sim; if (!s || s.resultado || s.livre || s.acabou) return { semRender: true }; if (!s.edital) return ACOES_SIM['sim-entrega'](d, e); s.acabou = true; return { rola: '.treino .ses-h' }; },
  'sim-livre': (d, e) => { const s = e.ui.sim; if (s) { s.livre = true; s.acabou = false; guardaProva(e); } return {}; },
  'sim-entrega': (d, e) => {
    const s = e.ui.sim; if (!s || s.resultado) return {}; const ed = s.edital && e.ctx().editaisById[s.edital], seg = usoDaProva(s, Date.now());
    s.resultado = corrigeSimulado(e.state, s.ids, s.resp, seg, e.ctx().hoje, ed && ed.prova ? { maxRevisao: 5, prova: det => { const n = notaDaProva(ed, s.mapa, det); return { id: ed.id, tam: s.tam, nota: n.nota, passa: n.passa, blocos: n.blocos.map(b => [b.ok, b.n]) }; } } : null);
    s.semTempo = s.livre; s.grade = false; s.acabou = false; poeProva(e, null); return { salva: true, rola: '.treino .ses-h' };
  },
  'sim-sai': (d, e) => { e.ui.sim = null; poeProva(e, null); return {}; },
  'sim-estuda': (d, e) => { e.ui.sim = null; poeProva(e, null); if (e.ctx().topicsById[d.id]) e.ui.painel = { tipo: 'topico', id: d.id }; return {}; }
};
/* EOF:acoes-sim */
