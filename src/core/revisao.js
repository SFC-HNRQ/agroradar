// revisao.js — revisão semanal guiada: reúne o que olhar em cada passo e registra quando foi feita.
import { daysBetween, addDays, mondayOf } from './util.js';
import { vencidasParaConferir } from './ficha.js';
import { alertasPrazo, sugestoesEncerrar } from './regras.js';
import { ritmoDaMeta } from './metas.js';
import { minutosEstudados, revisoesVencidas } from './mastery.js';

export const PASSOS = ['Caixa de vagas', 'Quadro', 'Metas e ritmo', 'Estudo da semana', 'Plano e missões'];

export function revisaoPendente(state, hoje) {
  const u = state.revisao && state.revisao.ultima;
  return !u || daysBetween(u, hoje) >= 7;
}

export function dadosDaRevisao(ctx) {
  const { state, hoje } = ctx, ini = addDays(hoje, -6);
  const preparando = ctx.opps.filter(o => o.status === 'Preparando' && !o.arquivada);
  const metas = state.goals.filter(g => !g.done).map(g => ({ g: g, r: ritmoDaMeta(g, hoje) }));
  const planoSemana = state.plan.filter(b => b.date >= ini && b.date <= hoje && b.kind === 'estudo');
  return {
    caixa: { n: state.inbox.filter(x => !x.rascunho).length, rascunhos: state.inbox.filter(x => x.rascunho).length, velhas: vencidasParaConferir(ctx.opps, hoje, 30).length },
    quadro: { alertas: alertasPrazo(ctx), encerrar: sugestoesEncerrar(ctx), preparando: preparando },
    metas: { lista: metas, atrasadas: metas.filter(m => m.r && m.r.estado === 'atrasada').length },
    estudo: { minutos: minutosEstudados(state, ini, hoje), planejados: planoSemana.reduce((s, b) => s + b.min, 0), feitos: planoSemana.filter(b => b.done).reduce((s, b) => s + b.min, 0), blocos: planoSemana.length, blocosFeitos: planoSemana.filter(b => b.done).length, revisoes: revisoesVencidas(state, hoje).length }
  };
}

export function concluiRevisao(state, hoje) {
  state.revisao = Object.assign({}, state.revisao, { ultima: hoje, semana: mondayOf(hoje) });
  state.revisao.total = (state.revisao.total || 0) + 1;
}
/* EOF:revisao */
