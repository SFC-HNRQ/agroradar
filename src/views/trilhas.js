// trilhas.js (tela) — trilhas de estudo desenhadas como linha de metrô: cada estação é um tópico, na ordem dos pré-requisitos.
import { esc } from '../core/util.js';
import { trilhasOrdenadas, trilhaAtiva } from '../core/trilhas-calc.js';
import { kBotao, kChip } from '../ui/kit.js';
import { chipAula } from './aula.js';
import { aulaDe } from '../core/aulas.js';
import { spArea } from '../ui/sprites-mapa.js';
import { COR_ESTAGIO, NOMES_ESTAGIOS, spBrotinho } from '../ui/sprites.js';
import { NOME_CAT, COR_CAT } from './mapa-svg.js';
import { horasTxt } from './mapa-modos.js';
import { safeUrl } from '../core/util.js';

// Linha de metrô em SVG: trilho cinza, trecho percorrido em verde, estações na cor do estágio, Brotinho na próxima.
export function metroSvg(ctx, r) {
  const est = r.estacoes, passo = 64, x0 = 30, W = x0 * 2 + passo * Math.max(1, est.length - 1), y = 50;
  const iProx = r.proxima ? est.indexOf(r.proxima) : est.length;
  let s = '<svg class="metro-svg" viewBox="0 0 ' + W + ' 112" style="min-width:' + Math.min(W, 900) + 'px" role="group" aria-label="Trilha com ' + est.length + ' tópicos; ' + r.firmes + ' firmes">';
  s += '<line x1="' + x0 + '" y1="' + y + '" x2="' + (W - x0) + '" y2="' + y + '" class="trilho"/>';
  if (iProx > 0) s += '<line x1="' + x0 + '" y1="' + y + '" x2="' + (x0 + passo * Math.min(iProx, est.length - 1)) + '" y2="' + y + '" class="trilho-feito"/>';
  let noAnt = null;
  est.forEach((e, i) => {
    const x = x0 + passo * i;
    if (e.no !== noAnt) { // troca de campo = "baldeação": rótulo do campo acima
      const n = ctx.nodesById[e.no];
      s += '<line x1="' + x + '" y1="' + (y - 24) + '" x2="' + x + '" y2="' + (y - 12) + '" class="baldeacao"/><text class="metro-no" x="' + (x - 4) + '" y="' + (y - 28) + '">' + esc(n ? n.short : e.no) + '</text>';
      noAnt = e.no;
    }
    const prox = i === iProx;
    s += '<g class="estacao' + (prox ? ' prox' : '') + '" data-act="trilha-estudar" data-id="' + esc(e.id) + '" tabindex="0" role="button" aria-label="' + esc((prox ? '' : (i + 1) + '. ') + e.titulo + ': ' + NOMES_ESTAGIOS[e.est]) + '">'
      + '<circle cx="' + x + '" cy="' + y + '" r="' + (prox ? 10 : 8) + '" fill="' + COR_ESTAGIO[e.est] + '"/>' + (e.firme ? '<path d="M' + (x - 4) + ' ' + y + 'l3 3 5-6" class="ok-tick"/>' : '')
      + (prox ? '' : '<text class="metro-n" x="' + x + '" y="' + (y + 24) + '" text-anchor="middle">' + (i + 1) + '</text>') + '<title>' + esc(e.titulo + ' · ' + NOMES_ESTAGIOS[e.est] + ' · ' + e.min + ' min') + '</title></g>';
    if (prox) s += spBrotinho(3, 'feliz').replace('<svg ', '<svg x="' + (x - 18) + '" y="' + (y + 13) + '" ');
  });
  return s + '</svg>';
}

// No celular a linha de metrô vira uma lista vertical: cada estação é uma linha de 48 pt. `janela` mostra só o trecho em volta da próxima estação.
export function metroLista(ctx, r, janela) {
  const iProx = r.proxima ? r.estacoes.indexOf(r.proxima) : -1, de = janela ? Math.max(0, iProx - 1) : 0, ate = janela ? de + janela : r.estacoes.length;
  let noAnt = null, h = '<ol class="metro-v" aria-label="Estações da trilha: ' + r.firmes + ' de ' + r.estacoes.length + ' firmes">';
  r.estacoes.forEach((e, i) => {
    if (i < de || i >= ate) return;
    if (e.no !== noAnt) { const n = ctx.nodesById[e.no]; h += '<li class="campo-v">' + esc(n ? n.short : e.no) + '</li>'; noAnt = e.no; }
    h += '<li class="est-v' + (e.firme ? ' firme' : '') + (i === iProx ? ' prox' : '') + '"><button type="button" data-act="trilha-estudar" data-id="' + esc(e.id) + '"><span class="pt-v" style="--c:' + COR_ESTAGIO[e.est] + '"></span>'
      + '<span class="tt-v">' + esc(e.titulo) + '<small class="mut">' + NOMES_ESTAGIOS[e.est] + ' · ' + e.min + ' min</small></span>' + (i === iProx ? kChip('Próxima', 'ac') : chipAula(e.id)) + '</button></li>';
  });
  return h + '</ol>';
}

const servesTrilha = r => r.trilha.serve.map(c => '<span class="serve" style="--c:' + COR_CAT[c] + '"><i></i>' + NOME_CAT[c] + (r.porCat[c] ? ' · ' + r.porCat[c] : '') + '</span>').join('');
const cursosTrilha = r => (r.cursos.length ? '<p class="trilha-cursos"><span class="mut peq">Cursos que ajudam:</span> ' + r.cursos.map(c => { const u = safeUrl(c.url); return u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(c.titulo) + ' ↗</a>' : esc(c.titulo); }).join(' · ') + '</p>' : '');

// A trilha que você segue: o que fazer agora vem primeiro; a linha inteira fica a um toque.
function trilhaPrincipal(ctx, r, ui) {
  const tr = r.trilha, pct = Math.round(r.progresso * 100), toda = !!ui.metroAberto;
  let h = '<article class="trilha top"><header class="trilha-h">' + spArea(tr.icone, 3) + '<div class="trilha-tt"><span class="mut peq">' + (r.seguida ? 'Sua trilha' : 'Sugerida para você') + '</span><h2>' + esc(tr.titulo) + '</h2></div>'
    + '<div class="trilha-pct"><b>' + pct + '%</b><span class="mut peq">' + (r.faltaMin ? 'faltam ' + horasTxt(r.faltaMin) : 'completa') + '</span></div></header>';
  if (r.proxima) h += '<div class="trilha-agora"><span class="mut peq">Próxima estação · ' + (r.firmes + 1) + ' de ' + r.estacoes.length + (aulaDe(r.proxima.id) ? ' · com aula e questões' : '') + '</span><b>' + esc(r.proxima.titulo) + '</b><div class="trilha-acoes">' + kBotao('Estudar 25 min', 'sessao-ini', { id: r.proxima.id, min: 25 }, 'pri') + kBotao('Ver tópico', 'trilha-estudar', { id: r.proxima.id }, '') + '</div></div>';
  else h += '<p><b>Todas as estações firmes.</b> Escolha outra trilha abaixo.</p>';
  h += ctx.mobile ? metroLista(ctx, r, toda ? 0 : 4) + '<p>' + kBotao(toda ? 'Mostrar menos' : 'Ver as ' + r.estacoes.length + ' estações', 'metro-abre', {}, 'suave') + '</p>' : '<div class="metro-wrap">' + metroSvg(ctx, r) + '</div>';
  return h + '<details class="vinc" id="tr-mais"><summary>Mais desta trilha</summary><div class="vinc-c"><p>' + esc(tr.porque) + '</p><div class="serves">' + servesTrilha(r) + '</div>' + cursosTrilha(r) + '<div class="trilha-acoes">' + (r.proxima ? kBotao('Pôr no plano da semana', 'trilha-plano', { id: tr.id }) : '') + kBotao('Ver no mapa', 'trilha-mapa', { id: tr.id }, 'suave') + (r.seguida ? kBotao('Deixar de seguir', 'trilha-segue', { id: '' }, 'suave') : kBotao('Seguir esta trilha', 'trilha-segue', { id: tr.id })) + '</div></div></details></article>';
}

function linhaTrilha(r) {
  const n = r.trilha.serve.reduce((s, c) => s + (r.porCat[c] || 0), 0);
  const nAulas = r.estacoes.filter(e => aulaDe(e.id)).length;
  return '<li><button type="button" class="tr-l" data-act="painel" data-tipo="trilha" data-id="' + esc(r.trilha.id) + '">' + spArea(r.trilha.icone, 2) + '<span class="tr-t"><b>' + esc(r.trilha.titulo) + '</b><span class="mut peq">' + r.firmes + ' de ' + r.estacoes.length + ' · ' + (r.faltaMin ? horasTxt(r.faltaMin) : 'completa') + ' · ' + n + (n === 1 ? ' vaga' : ' vagas') + (nAulas ? ' · ' + nAulas + (nAulas === 1 ? ' aula' : ' aulas') : '') + '</span></span><span class="tr-p num">' + Math.round(r.progresso * 100) + '%</span></button></li>';
}

export function painelTrilha(ctx, id, cab) {
  const r = trilhasOrdenadas(ctx).find(x => x.trilha.id === id); if (!r) return cab('Não encontrada');
  return cab(r.trilha.titulo, esc(r.trilha.porque)) + '<div class="serves">' + servesTrilha(r) + '</div><p class="tp-b" style="margin:12px 0">' + (r.seguida ? kChip('Você segue esta trilha', 'ok') : kBotao('Seguir esta trilha', 'trilha-segue', { id: id }, 'pri')) + (r.proxima ? kBotao('Pôr no plano', 'trilha-plano', { id: id }) : '') + '</p>' + metroLista(ctx, r, 0) + cursosTrilha(r) + legendaEstagios();
}
const legendaEstagios = () => '<div class="mp-leg">' + NOMES_ESTAGIOS.map((n, i) => '<span><i class="leg-est" style="background:' + COR_ESTAGIO[i] + '"></i>' + n + '</span>').join('') + '<span>✓ = firme (domínio de 60% ou mais)</span></div>';

export function viewTrilhas(ctx, ui) {
  const ativa = trilhaAtiva(ctx), outras = trilhasOrdenadas(ctx).filter(r => r.trilha.id !== ativa.trilha.id);
  return '<div class="trilhas">' + trilhaPrincipal(ctx, ativa, ui) + '</div><section class="sec"><header class="sec-h"><h2>Outras trilhas</h2></header><ul class="tr-ls">' + outras.map(linhaTrilha).join('') + '</ul></section>';
}
/* EOF:trilhas */
