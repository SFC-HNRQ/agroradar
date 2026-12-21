// acoes-quadro.js — ações do quadro estilo Trello: mover cartões, etiquetas, arquivar, filtros e regras.
import { mudaStatus, registraHistorico, novaEtiqueta, REGRAS, COLUNAS } from './core/regras.js';
import { uid } from './core/util.js';

function ov(state, id) { return (state.oppOverlay[id] = state.oppOverlay[id] || {}); }

export function moveStatus(e, id, novo) {
  const c = e.ctx(), o = c.oppsById[id]; if (!o) return {};
  if (COLUNAS.concat(['Descartada']).indexOf(novo) < 0 || o.status === novo) return { semRender: true };
  const r = mudaStatus(e.state, c, o, novo);
  return { salva: true, undo: true, replan: r.replan, msg: [novo === 'Aprovado' ? '' : 'Movida para ' + novo + '.'].concat(r.msgs).filter(Boolean).join(' ') };
}

export const ACOES_QUADRO = {
  'opp-status': (d, e) => moveStatus(e, d.id, d.v),
  'card-move': (d, e) => moveStatus(e, d.id, d.col),
  'etiqueta-del': (d, e) => { const o = ov(e.state, d.id); const o0 = e.ctx().oppsById[d.id]; o.labels = (o0.labels || []).filter(l => l !== d.l); return { salva: true }; },
  arquivar: (d, e) => { const o = ov(e.state, d.id); o.arquivada = true; registraHistorico(e.state, d.id, 'Arquivada', e.ctx().hoje); return { salva: true, undo: true, msg: 'Cartão arquivado. Dá para ver em "Arquivadas".' }; },
  desarquivar: (d, e) => { const o = ov(e.state, d.id); o.arquivada = false; registraHistorico(e.state, d.id, 'Desarquivada', e.ctx().hoje); return { salva: true }; },
  'quadro-filtro': (d, e) => { e.ui.qf = Object.assign({}, e.ui.qf); e.ui.qf[d.k] = d.k === 'tipo' || d.k === 'label' ? (e.ui.qf[d.k] === d.v ? '' : d.v) : !e.ui.qf[d.k]; return {}; },
  'quadro-limpa': (d, e) => { e.ui.qf = {}; return {}; },
  'sug-encerrar': (d, e) => { const c = e.ctx(); const ids = d.id ? [d.id] : null; let n = 0; c.opps.filter(o => ids ? ids.indexOf(o.id) >= 0 : false).forEach(o => { mudaStatus(e.state, e.ctx(), o, 'Encerrada'); n++; }); return { salva: true, undo: true, msg: n + ' encerrada.' }; },
  'meta-da-vaga': (d, e) => {
    const o = e.ctx().oppsById[d.id]; if (!o) return {};
    if (e.state.goals.some(g => g.oppId === o.id && !g.done)) return { msg: 'Já existe uma meta para esta vaga.' };
    e.state.goals.push({ id: uid('meta'), titulo: 'Candidatura: ' + o.org, date: o.deadline || null, done: false, oppId: o.id });
    return { salva: true, msg: 'Meta criada' + (o.deadline ? ' com o prazo da vaga no calendário.' : '. Sem prazo definido.') };
  }
};

export const FORMS_QUADRO = {
  etiqueta: (f, e) => {
    const l = novaEtiqueta(f.texto); if (!l) return {};
    const o0 = e.ctx().oppsById[f.id]; if (!o0) return {};
    const atual = o0.labels || []; if (atual.indexOf(l) >= 0) return { msg: 'Essa etiqueta já está no cartão.' };
    if (atual.length >= 4) return { msg: 'Máximo de 4 etiquetas por cartão.' };
    ov(e.state, f.id).labels = atual.concat([l]); return { salva: true, mantemPainel: true };
  }
};

export const MUDANCAS_QUADRO = {
  'opp-status': (v, d, e) => moveStatus(e, d.id, v),
  regra: (v, d, e, el) => { if (!REGRAS.some(r => r.id === d.id)) return {}; e.state.rules[d.id] = !!el.checked; return { salva: true, semRender: true, msg: el.checked ? 'Regra ligada.' : 'Regra desligada.' }; }
};
/* EOF:acoes-quadro */
