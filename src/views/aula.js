// aula.js — a aula curta de um tópico: ideia central, pontos, tabela, o que mudou, um caso para pensar e a fonte oficial.
import { esc, safeUrl, fmtBR } from '../core/util.js';
import { aulaDe, questoesDaAula, aulaVelha, AULAS } from '../core/aulas.js';
import { placarQuestoes } from '../core/treino.js';
import { estagio } from '../core/mastery.js';
import { spEstagio } from '../ui/sprites.js';
import { kBotao, kChip } from '../ui/kit.js';

export const negritos = s => esc(s).replace(/R\$ (?=\d)/g, 'R$\u00a0').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const listaAula = l => '<ul>' + l.map(x => '<li>' + negritos(x) + '</li>').join('') + '</ul>';

// Número e unidade ficam juntos na linha: "60 mm", "47 a 52", "R$ 50".
const semQuebra = s => esc(s).replace(/R\$ /g, 'R$\u00a0').replace(/(\d) (mg\/L|mm|m³?|km|anos|dias|meses)(?=$|[ ,.;)])/g, '$1\u00a0$2').replace(/^(\d+) a (\d+)$/, '$1\u00a0a\u00a0$2');
function tabelaAula(t) {
  return '<h4>' + esc(t.titulo) + '</h4><div class="aula-tb" tabindex="0" role="region" aria-label="' + esc(t.titulo) + '"><table><thead><tr>' + t.cab.map(c => '<th scope="col">' + esc(c) + '</th>').join('') + '</tr></thead><tbody>'
    + t.linhas.map(l => '<tr>' + l.map((c, i) => (i ? '<td>' : '<th scope="row">') + semQuebra(c) + (i ? '</td>' : '</th>')).join('') + '</tr>').join('') + '</tbody></table></div>';
}

function codigoAula(a) {
  return '<h4>' + esc(a.codigo.titulo) + '</h4><pre class="aula-cod" tabindex="0" role="region" aria-label="Código: ' + esc(a.codigo.titulo) + '"><code>' + esc(a.codigo.texto) + '</code></pre><p>' + kBotao('Copiar código', 'aula-copia', { id: a.id }, '') + '</p>';
}

export function corpoAula(ctx, a, onde) {
  return a.blocos.map(b => '<h4>' + esc(b[0]) + '</h4>' + listaAula(b[1])).join('') + (a.tabela ? tabelaAula(a.tabela) : '') + (a.codigo ? codigoAula(a) : '')
    + '<div class="aula-at"><h4>Fique de olho</h4>' + listaAula(a.atencao) + '</div>'
    + '<h4>Pense num caso</h4><p>' + esc(a.caso[0]) + '</p><details class="vinc" id="ac-' + onde + '-' + esc(a.id) + '"><summary>Ver a resposta</summary><div class="vinc-c"><p>' + esc(a.caso[1]) + '</p></div></details>'
    + '<h4>Direto na fonte</h4><ul class="tp-l">' + a.fontes.map(f => '<li><a href="' + esc(safeUrl(f[1])) + '" target="_blank" rel="noopener noreferrer">' + esc(f[0]) + ' ↗</a><span class="mut peq">' + esc(f[2]) + '</span></li>').join('') + '</ul>'
    + '<p class="mut peq">Conferido em ' + fmtBR(a.conferido) + '.' + (aulaVelha(a, ctx.hoje) ? ' <b>Já faz mais de um ano: confira se a norma mudou.</b>' : ' Norma muda: antes de uma prova, abra a fonte.') + '</p>';
}

export function botaoTreino(ctx, id, a, cls) {
  const p = placarQuestoes(ctx.state, questoesDaAula(a).map(q => q.id));
  const muitas = p.total > 5, rot = !p.feitas ? 'Treinar 5 questões' : muitas && p.feitas < p.total ? 'Mais 5 questões' : 'Treinar de novo';
  return kBotao(rot, 'treino-topico', { id: id }, cls) + (p.feitas ? '<span class="mut peq">' + (muitas ? p.feitas + ' de ' + p.total + ' feitas, ' + p.certas + ' certas' : 'última vez: ' + p.certas + ' de ' + p.total) + '</span>' : '');
}

// Na folha do tópico, fechada; na sessão, aberta, porque a pessoa veio para estudar.
export function blocoAula(ctx, id, onde) {
  const a = aulaDe(id); if (!a) return '';
  if (onde === 'ses') return '<section class="aula"><p class="aula-i">' + negritos(a.ideia) + '</p>' + corpoAula(ctx, a, onde) + '<p class="tp-b aula-b">' + botaoTreino(ctx, id, a, 'pri') + '</p></section>';
  return '<section class="aula"><h3>Aula curta</h3><p class="aula-i">' + negritos(a.ideia) + '</p><details class="vinc" id="au-' + esc(id) + '"><summary>Ler a aula, ' + a.min + ' min</summary><div class="vinc-c">' + corpoAula(ctx, a, onde) + '</div></details><p class="tp-b aula-b">' + botaoTreino(ctx, id, a, '') + '</p></section>';
}

export const chipAula = id => (aulaDe(id) ? kChip('aula') : '');

// Por área do mapa, na ordem em que as áreas aparecem lá.
export function listaDeAulas(ctx) {
  const linha = a => {
    const id = a.ids[0], p = placarQuestoes(ctx.state, questoesDaAula(a).map(q => q.id));
    return '<li><button type="button" data-act="painel" data-tipo="topico" data-id="' + esc(id) + '">' + spEstagio(estagio(ctx.state, id, ctx.hoje), 2) + '<span>' + esc(ctx.topicsById[id].title) + '</span><small class="mut num">' + (p.feitas ? p.certas + '/' + p.total : a.min + ' min') + '</small></button></li>';
  };
  const area = a => { const t = ctx.topicsById[a.ids[0]], n = t && ctx.nodesById[t.node]; return n ? n.cluster : ''; };
  const ordem = {}; ctx.topics.forEach((t, i) => { ordem[t.id] = i; });
  return ctx.map.clusters.map(c => { const l = AULAS.filter(a => area(a) === c.id).sort((a, b) => ordem[a.ids[0]] - ordem[b.ids[0]]); return l.length ? '<h3 class="aula-ar">' + esc(c.short) + ' <span class="mut peq">' + l.length + '</span></h3><ul class="tp-t">' + l.map(linha).join('') + '</ul>' : ''; }).join('');
}
/* EOF:aula */
