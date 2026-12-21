// acoes-calmo.js — "Não hoje", reentrada leve e "ver mais" da tela Hoje.
import { adia, iniciaReentrada, MOTIVOS_ADIA } from './core/calmo.js';
export const ACOES_CALMO = {
  'nao-hoje': (d, e) => { e.ui.adiandoId = e.ui.adiandoId === d.id ? null : d.id; return {}; },
  'adia': (d, e) => {
    e.ui.adiandoId = null;
    if (!adia(e.state, d.id, d.motivo, e.ctx().hoje)) return {};
    return { salva: true, msg: 'Tudo bem. ' + (d.motivo === 'cansado' ? 'Descanse; amanhã volta para a fila.' : d.motivo === 'tempo' ? 'Fica para outro dia.' : 'Anotado: "' + MOTIVOS_ADIA[d.motivo] + '".'), undo: true };
  },
  'reentrada-leve': (d, e) => { iniciaReentrada(e.state, e.ctx().hoje); return { salva: true, replan: true, msg: 'Próximos 3 dias com um bloco curto por dia.' }; },
  'reentrada-fim': (d, e) => { e.state.reentrada = null; return { salva: true, replan: true, msg: 'Plano normal de volta.' }; },
  'hoje-mais': (d, e) => { e.ui.hojeMais = !e.ui.hojeMais; return {}; }
};
/* EOF:acoes-calmo */
