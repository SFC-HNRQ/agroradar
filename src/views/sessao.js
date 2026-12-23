// sessao.js (tela) — sessão de estudo em tela cheia: um tópico, um relógio, uma plantinha crescendo. Minimiza para uma faixa sem parar o tempo.
import { esc, daysBetween } from '../core/util.js';
import { restanteMs, relogio, crescimento, minutosDaSessao, decorridoMs, MIN_VALIDO } from '../core/sessao.js';
import { newCard, review } from '../core/srs.js';
import { trilhaAtiva } from '../core/trilhas-calc.js';
import { spEstagio } from '../ui/sprites.js';
import { kBotao } from '../ui/kit.js';
import { blocoMaterial } from './topico.js';
import { blocoAula } from './aula.js';
import { aulaDe } from '../core/aulas.js';
import { notaSugerida } from '../core/treino.js';

export const NOTAS_SESSAO = [[1, 'Não entrou'], [2, 'Difícil'], [3, 'Entendi'], [4, 'Fácil']];
const diasAteRev = n => (n <= 0 ? 'hoje' : n === 1 ? 'amanhã' : n + ' dias');

export function faixaSessao(ctx, s, agora) {
  const t = ctx.topicsById[s.topicId];
  return '<button type="button" class="ses-faixa" data-act="sessao-abre">' + spEstagio(crescimento(s, agora), 2) + '<span class="ses-ft">' + esc(t.title) + '</span><b class="ses-cron">' + (s.fase === 'nota' ? 'Como foi?' : relogio(restanteMs(s, agora))) + '</b></button>';
}

export function viewSessao(ctx, ui, agora) {
  const s = ui.sessao, t = ctx.topicsById[s.topicId], n = ctx.nodesById[t.node];
  const topo = '<header class="ses-h"><span class="mut peq">' + (n ? esc(n.short) : '') + '</span>' + kBotao('Minimizar', 'sessao-mini', {}, 'suave peq') + '</header>';
  if (s.fase === 'nota') {
    const card = (ctx.state.mastery[t.id] || {}).card || newCard(), min = minutosDaSessao(s, agora), qz = ui.sessaoQuiz && ui.sessaoQuiz.topicId === t.id ? ui.sessaoQuiz : null, sug = qz ? notaSugerida(qz.certas, qz.total) : 0;
    return '<div class="sessao" role="dialog" aria-modal="true" aria-label="Como foi o estudo">' + topo + '<div class="ses-c"><div class="ses-p">' + spEstagio(4, 9) + '</div><h2 id="ses-t">Como foi?</h2><p class="mut">' + esc(t.title) + ' · ' + min + (min === 1 ? ' minuto' : ' minutos') + (qz ? '<br>Nas questões: ' + qz.certas + ' de ' + qz.total + '. Marquei uma sugestão.' : '') + '</p>'
      + '<div class="ses-notas">' + NOTAS_SESSAO.map(x => '<button type="button" class="btn' + (sug === x[0] ? ' sug' : '') + '" data-act="sessao-nota" data-nota="' + x[0] + '"><b>' + x[1] + '</b><small>revisar ' + (daysBetween(ctx.hoje, review(card, x[0], ctx.hoje).due) <= 1 ? '' : 'em ') + diasAteRev(daysBetween(ctx.hoje, review(card, x[0], ctx.hoje).due)) + '</small></button>').join('') + '</div>'
      + '<p class="ses-b">' + kBotao('Mais 10 min', 'sessao-mais', {}, '') + kBotao('Descartar', 'sessao-descarta', {}, 'suave') + '</p></div></div>';
  }
  const parou = !!s.pausa, pct = Math.min(100, decorridoMs(s, agora) / (s.dur * 600));
  return '<div class="sessao" role="dialog" aria-modal="true" aria-label="Sessão de estudo">' + topo + '<div class="ses-c"><div class="ses-p" id="ses-planta">' + spEstagio(crescimento(s, agora), 9) + '</div>'
    + '<div class="ses-cron ses-g" role="timer">' + relogio(restanteMs(s, agora)) + '</div><div class="ses-barra"><i style="width:' + pct.toFixed(1) + '%"></i></div>'
    + '<h2 id="ses-t">' + esc(t.title) + '</h2><p class="mut">' + (aulaDe(t.id) ? 'Leia a aula aqui embaixo e depois treine as questões.' : 'Comece pequeno: leia só os títulos e o resumo. Depois siga no seu ritmo.') + '</p>'
    + '<p class="ses-b">' + kBotao(parou ? 'Continuar' : 'Pausar', 'sessao-pausa', {}, parou ? 'pri' : '') + kBotao('Terminei', 'sessao-fim', {}, parou ? '' : 'pri') + '</p></div>'
    + '<div class="ses-m">' + blocoAula(ctx, t.id, 'ses') + blocoMaterial(ctx, t, 'ses') + '</div></div>';
}

export function viewSessaoFim(ctx, ui) {
  const f = ui.sessaoFim, t = ctx.topicsById[f.topicId], m = ctx.state.mastery[t.id], d = m && m.card.due ? daysBetween(ctx.hoje, m.card.due) : null, tr = trilhaAtiva(ctx), prox = tr && tr.proxima && tr.proxima.id !== t.id ? ctx.topicsById[tr.proxima.id] : null;
  return '<div class="sessao" role="dialog" aria-modal="true" aria-label="Estudo registrado"><div class="ses-c ses-ok"><div class="ses-p">' + spEstagio(4, 9) + '</div><h2 id="ses-t">Regado: ' + f.min + ' min</h2><p class="mut">' + esc(t.title) + (d !== null ? '<br>Próxima revisão ' + (d <= 1 ? diasAteRev(d) : 'em ' + d + ' dias') + '.' : '') + '</p>'
    + (prox ? '<div class="card ses-prox"><span class="mut peq">Próxima da trilha ' + esc(tr.trilha.titulo) + '</span><b>' + esc(prox.title) + '</b><p class="ses-b">' + kBotao('Continuar 25 min', 'sessao-ini', { id: prox.id, min: 25 }, '') + '</p></div>' : '')
    + '<p class="ses-b">' + kBotao('Por hoje chega', 'sessao-fecha', {}, 'pri') + '</p></div></div>';
}
export const sessaoValida = min => min >= MIN_VALIDO;
/* EOF:sessao */
