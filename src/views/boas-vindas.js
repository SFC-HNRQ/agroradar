// boas-vindas.js — três perguntas curtas que montam o app: o que você busca, em que áreas e quanto tempo tem.
import { esc } from '../core/util.js';
import { OBJETIVOS, MAX_FOCOS, focosDe } from '../core/foco.js';
import { trilhaAtiva } from '../core/trilhas-calc.js';
import { spArea } from '../ui/sprites-mapa.js';
import { spBrotinho } from '../ui/sprites.js';
import { kBotao } from '../ui/kit.js';

export const RITMOS = [[2, 'Leve', '2 h por semana'], [5, 'Constante', '5 h por semana'], [9, 'Firme', '9 h por semana'], [14, 'Reta final', '14 h por semana']];
// Espalha as horas em 5 dias úteis mais um bloco maior no sábado, em múltiplos de 5 minutos. Domingo fica livre.
export function capacidadeDoRitmo(h) { const dia = Math.round(h * 60 / 7 / 5) * 5, sab = Math.max(0, h * 60 - dia * 5); return { 0: 0, 1: dia, 2: dia, 3: dia, 4: dia, 5: dia, 6: sab }; }
export function ritmoAtual(state) { const h = Object.keys(state.capacity).reduce((s, d) => s + (state.capacity[d] || 0), 0) / 60; const r = RITMOS.find(x => Math.abs(x[0] - h) < 0.6); return r ? r[0] : null; }

export function cartaoBoasVindas() {
  return '<div class="card bv">' + spBrotinho(3, 'feliz') + '<div><b>Monte o app para você</b><p class="mut peq">Três perguntas, um minuto. Dá para mudar depois.</p><p class="tp-b">' + kBotao('Começar', 'bv-passo', { v: 1 }, 'pri') + kBotao('Agora não', 'bv-pula', {}, 'suave') + '</p></div></div>';
}

export function painelBoasVindas(ctx, passo, cab) {
  const { state } = ctx, foc = focosDe(ctx), obj = state.objetivos || [];
  const pe = (volta, vai, rot) => '<div class="bv-pe">' + (volta ? kBotao('Voltar', 'bv-passo', { v: volta }, 'suave') : '<span></span>') + kBotao(rot || 'Continuar', vai === 'fim' ? 'bv-fim' : 'bv-passo', { v: vai }, 'pri') + '</div>';
  if (passo === '2') return cab('Quais áreas te puxam?', 'Pergunta 2 de 3 · escolha até ' + MAX_FOCOS) + '<div class="bv-g">' + ctx.map.clusters.map(c => '<button type="button" class="bv-o" data-act="foco-area" data-id="' + c.id + '" aria-pressed="' + (foc.indexOf(c.id) >= 0) + '">' + spArea(c.id, 3) + '<span>' + esc(c.short) + '</span></button>').join('') + '</div>' + pe('1', '3');
  if (passo === '3') { const r = ritmoAtual(state); return cab('Quanto tempo você tem?', 'Pergunta 3 de 3 · pode ser pouco') + '<div class="bv-v">' + RITMOS.map(x => '<button type="button" class="bv-o larga" data-act="bv-ritmo" data-v="' + x[0] + '" aria-pressed="' + (r === x[0]) + '"><b>' + x[1] + '</b><span class="mut peq">' + x[2] + '</span></button>').join('') + '</div>' + pe('2', '4', 'Ver minha trilha'); }
  if (passo === '4') { const t = trilhaAtiva(ctx); return cab('Pronto', '') + '<div class="bv-fim">' + spBrotinho(5, 'feliz') + (t && t.proxima ? '<p>Sua trilha é <b>' + esc(t.trilha.titulo) + '</b>.</p><p class="mut">' + esc(t.trilha.porque) + '</p><p>Primeira estação: <b>' + esc(t.proxima.titulo) + '</b>.</p>' + kBotao('Estudar 25 min agora', 'bv-fim', { id: t.proxima.id }, 'pri') + kBotao('Ir para Hoje', 'bv-fim', {}, 'suave') : kBotao('Ir para Hoje', 'bv-fim', {}, 'pri')) + '</div>'; }
  return cab('O que você busca agora?', 'Pergunta 1 de 3 · pode marcar mais de um') + '<div class="bv-v">' + OBJETIVOS.map(o => '<button type="button" class="bv-o larga" data-act="bv-obj" data-v="' + o[0] + '" aria-pressed="' + (obj.indexOf(o[0]) >= 0) + '"><b>' + o[1] + '</b></button>').join('') + '</div>' + pe('', '2');
}
/* EOF:boas-vindas */
