// acoes-revisao.js — revisão semanal guiada.
import { concluiRevisao } from './core/revisao.js';

export const ACOES_REVISAO = {
  'revisao-abre': (d, e) => { e.ui.revisao = { passo: 0 }; e.ui.rota = 'hoje'; e.ui.painel = null; return { nav: true }; },
  'revisao-passo': (d, e) => { e.ui.revisao = { passo: Number(d.v) || 0 }; return {}; },
  'revisao-fecha': (d, e) => { e.ui.revisao = null; return {}; },
  'revisao-conclui': (d, e) => { concluiRevisao(e.state, e.ctx().hoje); e.ui.revisao = null; return { salva: true, replan: true, msg: 'Revisão concluída. Plano refeito.' }; }
};
/* EOF:acoes-revisao */
