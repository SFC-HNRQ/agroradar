// treino.js (tela) — uma questão por vez, em tela cheia: responde, vê na hora se acertou e por quê.
import { esc } from '../core/util.js';
import { achaQuestao, topicosComQuestao, QUESTOES_PRONTAS } from '../core/aulas.js';
import { trilhaAtiva } from '../core/trilhas-calc.js';
import { placarTreino, placarQuestoes, questoesErradas } from '../core/treino.js';
import { restanteMs, relogio } from '../core/sessao.js';
import { spEstagio, spBarra } from '../ui/sprites.js';
import { kBotao } from '../ui/kit.js';

const LETRA_TR = 'ABCDEF';

function altTreino(q, k, r) {
  const resp = r !== undefined, certa = k === q.gabarito, minha = k === r;
  const cls = !resp ? '' : certa ? ' certa' : minha ? ' errada' : ' fora', nota = !resp ? '' : certa ? (minha ? 'Você acertou' : 'Resposta certa') : minha ? 'Sua resposta' : '';
  return '<li><button type="button" class="tr-a' + cls + '" data-act="treino-resp" data-k="' + k + '"' + (resp ? ' aria-disabled="true"' : '') + '><i aria-hidden="true">' + LETRA_TR[k] + '</i><span>' + esc(q.alternativas[k]) + (nota ? '<small>' + nota + '</small>' : '') + '</span></button></li>';
}

export function viewTreino(ctx, ui, agora) {
  const t = ui.treino, s = ui.sessao, cron = s && s.fase === 'estudo' ? '<b class="ses-cron">' + relogio(restanteMs(s, agora)) + '</b>' : '';
  if (t.fim) return fimDoTreino(ctx, ui);
  const id = t.ids[t.i], q = achaQuestao(ctx.state, id);
  const topo = '<header class="ses-h"><span class="mut peq">Questão ' + (t.i + 1) + ' de ' + t.ids.length + '</span>' + cron + kBotao('Sair', 'treino-sai', {}, 'suave peq') + '</header>';
  if (!q) return '<div class="sessao treino" role="dialog" aria-modal="true" aria-label="Treino">' + topo + '<p class="mut">Esta questão não existe mais.</p></div>';
  const r = t.resp[id], resp = r !== undefined, certo = r === q.gabarito, top = ctx.topicsById[t.topicId || q.topicId];
  return '<div class="sessao treino" role="dialog" aria-modal="true" aria-label="Treino de questões">' + topo + '<div class="tr-c"><div class="ses-barra tr-barra"><i style="width:' + Math.round((t.i + (resp ? 1 : 0)) / t.ids.length * 100) + '%"></i></div>'
    + '<p class="mut peq">' + esc(top ? top.title : '') + '</p><h2 id="tr-q">' + esc(q.enunciado) + '</h2><ol class="tr-as">' + q.alternativas.map((x, k) => altTreino(q, k, r)).join('') + '</ol>'
    + '<div role="status" aria-live="polite">' + (resp ? '<div class="tr-r ' + (certo ? 'ok' : 'no') + '"><b>' + (certo ? 'Certo.' : 'Não foi essa.') + '</b> ' + esc(q.comentario || '') + (q.ref ? '<small>' + esc(q.ref) + '</small>' : '') + (q.conferida ? '' : '<small>Questão da sua IA, não conferida.</small>') + '</div>' : '') + '</div>'
    + (resp ? '<p class="tr-pe">' + kBotao(t.i < t.ids.length - 1 ? 'Próxima' : 'Ver resultado', 'treino-prox', {}, 'pri') + '</p>' : '') + '</div></div>';
}

function fimDoTreino(ctx, ui) {
  const t = ui.treino, p = placarTreino(ctx.state, t), pc = p.feitas ? p.certas / p.feitas : 0, emSessao = !!(ui.sessao && ui.sessao.topicId === t.topicId);
  return '<div class="sessao treino" role="dialog" aria-modal="true" aria-label="Resultado do treino"><div class="ses-c"><div class="ses-p">' + spEstagio(pc >= 0.8 ? 4 : pc >= 0.6 ? 3 : pc >= 0.3 ? 2 : 1, 9) + '</div><h2 id="tr-q">' + p.certas + ' de ' + p.feitas + '</h2><p class="mut">' + esc(t.titulo) + '</p>'
    + '<p class="ses-b">' + (p.erradas.length ? kBotao(p.erradas.length === 1 ? 'Refazer a que errei' : 'Refazer as ' + p.erradas.length + ' que errei', 'treino-refaz', {}, '') : '') + kBotao(emSessao ? 'Voltar ao estudo' : 'Pronto', 'treino-sai', {}, 'pri') + '</p></div>'
    + (p.erradas.length ? '<div class="ses-m"><h3>Para rever</h3><ul class="tr-e">' + p.erradas.map(id => { const q = achaQuestao(ctx.state, id); return '<li><span class="mut peq">' + esc(q.enunciado) + '</span><b>' + esc(q.alternativas[q.gabarito]) + '</b>' + (q.ref ? '<small class="mut">' + esc(q.ref) + '</small>' : '') + '</li>'; }).join('') + '</ul></div>' : '') + '</div>';
}

// Cartão da aba Prática.
export function cartaoTreinar(ctx) {
  const p = placarQuestoes(ctx.state, QUESTOES_PRONTAS.map(q => q.id)), er = questoesErradas(ctx.state).length, tr = trilhaAtiva(ctx), daTrilha = tr && topicosComQuestao(ctx, tr.trilha).length > 1;
  return '<div class="card treinar"><div class="barra-l"><div style="flex:1"><b>Treinar questões</b><div class="mut peq">' + (p.feitas ? p.feitas + ' de ' + p.total + ' feitas · ' + p.certas + ' certas na última vez' : p.total + ' questões com a resposta explicada na hora') + '</div></div>' + (ctx.mobile ? '' : spBarra(p.certas / Math.max(1, p.total), 8)) + '</div>'
    + '<p class="tp-b">' + kBotao('10 misturadas', 'treino-mistura', { n: 10 }, 'pri') + (daTrilha ? kBotao('Da minha trilha', 'treino-trilha', {}, '') : '') + (er ? kBotao('O que errei (' + er + ')', 'treino-erros', {}, '') : '') + kBotao('Simulado com tempo', 'sim-inicia', { n: 10 }, '') + '</p></div>';
}
/* EOF:treino */
