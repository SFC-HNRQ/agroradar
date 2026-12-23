// topico.js — folha de um tópico: como você está, estudar, onde procurar material, suas anotações e por que ele importa.
import { esc, safeUrl, fmtBR, diasTxt, daysBetween, fmtCurto } from '../core/util.js';
import { dominio, estagio } from '../core/mastery.js';
import { abertas } from '../core/mapa-calc.js';
import { DOMINIO_FIRME } from '../core/trilhas-calc.js';
import { DURACOES } from '../core/sessao.js';
import { TRILHAS } from '../data/trilhas.js';
import { aulaDe } from '../core/aulas.js';
import { blocoAula } from './aula.js';
import { spEstagio, NOMES_ESTAGIOS } from '../ui/sprites.js';
import { kBotao, kChip, kPct } from '../ui/kit.js';

// Buscas prontas, com o contexto do campo para não cair em resultado de outra área. São buscas, não indicações.
export function buscasDoTopico(ctx, t) {
  const n = ctx.nodesById[t.node], q = t.title + ' ' + (n ? n.short.replace(/&/g, 'e') : ''), lei = /\blei\b|\bdecreto\b|\bconama\b|\bresolu/i.test(t.title), enc = encodeURIComponent;
  return [['Vídeo-aulas', 'https://www.youtube.com/results?search_query=' + enc(q + ' aula')], lei ? ['Texto da lei', 'https://www.google.com/search?q=' + enc(t.title + ' texto oficial gov.br')] : ['Apostilas', 'https://www.google.com/search?q=' + enc(q + ' apostila pdf')], ['Questões', 'https://www.google.com/search?q=' + enc(q + ' questões de concurso')]];
}

export function blocoMaterial(ctx, t, onde) {
  const m = (ctx.state.topicos || {})[t.id] || {}, links = m.links || [];
  return '<h3>' + (aulaDe(t.id) ? 'Ir além' : 'Onde estudar') + '</h3>' + (links.length ? '<ul class="tp-l">' + links.map((l, i) => '<li><a href="' + esc(safeUrl(l.u)) + '" target="_blank" rel="noopener noreferrer">' + esc(l.t) + '</a>' + kBotao('Tirar', 'topico-link-del', { id: t.id, i: i }, 'suave peq') + '</li>').join('') + '</ul>' : '')
    + '<p class="tp-b">' + buscasDoTopico(ctx, t).map(b => '<a class="btn" href="' + esc(b[1]) + '" target="_blank" rel="noopener noreferrer">' + b[0] + ' ↗</a>').join('') + '</p><p class="mut peq">São buscas prontas: confira se a fonte é boa e guarde aqui a que valer a pena.</p>'
    + '<details class="vinc" id="tl-' + onde + '-' + esc(t.id) + '"><summary>Guardar um link</summary><div class="vinc-c"><form class="tp-f" data-form="topico-link"><input type="hidden" name="id" value="' + esc(t.id) + '"><input type="text" name="titulo" placeholder="Nome (opcional)" aria-label="Nome do link" maxlength="120"><input type="url" name="url" placeholder="https://..." aria-label="Endereço" required maxlength="500"><button class="btn" type="submit">Guardar</button></form></div></details>'
    + '<h3>Minhas anotações</h3><textarea data-change="topico-nota" data-id="' + esc(t.id) + '" maxlength="4000" aria-label="Anotações deste tópico" placeholder="O que você quer lembrar daqui a um mês?">' + esc(m.nota || '') + '</textarea>';
}

export function painelTopico(ctx, id, cab) {
  const t = ctx.topicsById[id]; if (!t) return cab('Não encontrado');
  const { state, hoje } = ctx, n = ctx.nodesById[t.node], est = estagio(state, id, hoje), dom = dominio(state, id, hoje), m = state.mastery[id];
  const min = state.studyLog.filter(l => l.topicId === id).reduce((s, l) => s + l.minutes, 0), due = m && m.card.due;
  let h = cab(t.title, '<a href="#" data-act="painel" data-tipo="area" data-id="' + esc(n.cluster) + '">' + esc((ctx.map.clusters.find(c => c.id === n.cluster) || {}).short || '') + '</a> · ' + esc(n.short));
  h += '<div class="tp-s">' + spEstagio(est, 4) + '<div><b>' + NOMES_ESTAGIOS[est][0].toUpperCase() + NOMES_ESTAGIOS[est].slice(1) + '</b><span class="mut peq">' + (est ? 'domínio ' + kPct(dom) + ' · ' + min + ' min estudados' + (due ? ' · revisar ' + (due <= hoje ? 'hoje' : diasTxt(daysBetween(hoje, due))) : '') : 'uns ' + t.estMin + ' min para a primeira passada') + '</span></div></div>';
  h += '<div class="tp-ini"><span class="mut peq">Estudar agora</span><div>' + DURACOES.map(d => kBotao(d + ' min', 'sessao-ini', { id: id, min: d }, d === 25 ? 'pri' : '')).join('') + '</div></div>';
  const antes = (t.prereqs || []).map(p => ctx.topicsById[p]).filter(p => p && dominio(state, p.id, hoje) < DOMINIO_FIRME);
  if (antes.length) h += '<p class="aviso">Fica mais fácil depois de: ' + antes.map(p => '<a href="#" data-act="painel" data-tipo="topico" data-id="' + esc(p.id) + '">' + esc(p.title) + '</a>').join(', ') + '.</p>';
  h += blocoAula(ctx, id, 'pn');
  h += '<details class="vinc" id="tj-' + esc(id) + '"><summary>Já sei ou já estudei fora do app</summary><div class="vinc-c"><p>' + kBotao('Já sei este tópico', 'topico-sei', { id: id }) + '</p><p class="mut peq">Conta como firme, e o app confirma com você numa revisão mais adiante.</p><form class="tp-f" data-form="estudo"><input type="hidden" name="topic" value="' + esc(id) + '"><label class="peq">Minutos que estudei<input type="number" name="min" value="30" min="5" max="300" step="5" inputmode="numeric"></label><label class="peq">Como foi<select name="nota"><option value="3">Entendi</option><option value="2">Difícil</option><option value="4">Fácil</option><option value="1">Não entrou</option></select></label><button class="btn" type="submit">Registrar</button></form></div></details>';
  h += '<div class="tp-m">' + blocoMaterial(ctx, t, 'pn') + '</div>';
  const vagas = ctx.opps.filter(o => abertas(o) && !o.espera && (o.mapNodes || []).indexOf(t.node) >= 0), trs = TRILHAS.filter(x => x.nos.indexOf(t.node) >= 0);
  if (vagas.length) h += '<h3>Quem pede isso</h3><ul class="tp-l">' + vagas.slice().sort((a, b) => ((a.deadline || '9') < hoje ? '9' : a.deadline || '9') < ((b.deadline || '9') < hoje ? '9' : b.deadline || '9') ? -1 : 1).slice(0, 4).map(o => '<li><a href="#" data-act="painel" data-tipo="opp" data-id="' + esc(o.id) + '">' + esc(o.org) + '</a>' + (o.deadline && o.deadline >= hoje ? kChip('até ' + fmtCurto(o.deadline)) : '') + '</li>').join('') + '</ul>' + (vagas.length > 4 ? '<p class="mut peq">e mais ' + (vagas.length - 4) + ' no radar.</p>' : '');
  if (trs.length) h += '<h3>Trilhas que passam aqui</h3><ul class="tp-l">' + trs.map(x => '<li><a href="#" data-act="painel" data-tipo="trilha" data-id="' + esc(x.id) + '">' + esc(x.titulo) + '</a></li>').join('') + '</ul>';
  return h + (m && m.card.last ? '<p class="mut peq" style="margin-top:14px">Último estudo em ' + fmtBR(m.card.last) + '.</p>' : '');
}
/* EOF:topico */
