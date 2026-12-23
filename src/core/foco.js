// foco.js — o que a pessoa busca: áreas de foco (até 3), objetivos e a trilha que ela segue. Puxa trilhas, Hoje e Radar.
export const MAX_FOCOS = 3;
export const OBJETIVOS = [['estagio', 'Estágio ou trainee'], ['concurso', 'Concurso público'], ['universidade', 'Pesquisa e pós']];

// Dois aparelhos sem internet podem somar mais de 3 ao sincronizar: valem as 3 primeiras, em todo lugar.
function focosValidos(state) { return (state.focos || []).filter((x, i, l) => l.indexOf(x) === i).slice(0, MAX_FOCOS); }
export function focosDe(ctx) { const l = focosValidos(ctx.state); return ctx.map.clusters.map(c => c.id).filter(id => l.indexOf(id) >= 0); }
export function noEmFoco(ctx, nodeId) { const n = ctx.nodesById[nodeId]; return !!n && focosDe(ctx).indexOf(n.cluster) >= 0; }
export function oppEmFoco(ctx, o) { return (o.mapNodes || []).some(id => noEmFoco(ctx, id)); }

// Liga ou desliga uma área. Com 3 já escolhidas, não troca sozinho: devolve 'cheio' para a tela explicar.
export function alternaFoco(state, id) {
  const l = state.focos = focosValidos(state), i = l.indexOf(id);
  if (i >= 0) { l.splice(i, 1); return 'saiu'; }
  if (l.length >= MAX_FOCOS) return 'cheio';
  l.push(id); return 'entrou';
}

// Peso de cada categoria do radar na ordem das trilhas. Sem objetivo escolhido, estágio pesa mais (é o que vem antes da formatura).
export function pesosDeObjetivo(state) {
  const o = state.objetivos || [];
  return o.length ? { estagio: o.indexOf('estagio') >= 0 ? 1.5 : 0.4, concurso: o.indexOf('concurso') >= 0 ? 1.5 : 0.4, universidade: o.indexOf('universidade') >= 0 ? 1.5 : 0.4 } : { estagio: 1.5, concurso: 1, universidade: 0.8 };
}
/* EOF:foco */
