// acoes-jogo.js — escolhas da gamificação.
import { compraItem } from './core/jogo.js';
export const ACOES_JOGO = {
  'jogo-compra': (d, e) => { const r = compraItem(e.state, d.id); return r.ok ? { salva: true, msg: r.msg } : { msg: r.msg }; },
  'jogo-acessorio': (d, e) => { e.state.game.acessorio = d.id || ''; return { salva: true }; }
};
export const MUDANCAS_JOGO = {
  'jogo-sobrio': (v, d, e, el) => { e.state.game.sobrio = !!el.checked; return { salva: true }; }
};
/* EOF:acoes-jogo */
