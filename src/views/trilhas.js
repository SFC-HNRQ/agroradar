// trilhas.js (tela) — trilhas de estudo desenhadas como linha de metrô: cada estação é um tópico, na ordem dos pré-requisitos.
import { esc } from '../core/util.js';
import { trilhasOrdenadas } from '../core/trilhas-calc.js';
import { kBotao, kChip } from '../ui/kit.js';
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

// No celular a linha de metrô vira uma lista vertical: cada estação é uma linha de 48 pt que dá para tocar com o polegar.
export function metroLista(ctx, r) {
  const iProx = r.proxima ? r.estacoes.indexOf(r.proxima) : -1;
  let noAnt = null, h = '<ol class="metro-v" aria-label="Estações da trilha: ' + r.firmes + ' de ' + r.estacoes.length + ' firmes">';
  r.estacoes.forEach((e, i) => {
    if (e.no !== noAnt) { const n = ctx.nodesById[e.no]; h += '<li class="campo-v">' + esc(n ? n.short : e.no) + '</li>'; noAnt = e.no; }
    h += '<li class="est-v' + (e.firme ? ' firme' : '') + (i === iProx ? ' prox' : '') + '"><button type="button" data-act="trilha-estudar" data-id="' + esc(e.id) + '"><span class="pt-v" style="--c:' + COR_ESTAGIO[e.est] + '"></span>'
      + '<span class="tt-v">' + esc(e.titulo) + '<small class="mut">' + NOMES_ESTAGIOS[e.est] + ' · ' + e.min + ' min</small></span>' + (i === iProx ? kChip('Próxima', 'ac') : '') + '</button></li>';
  });
  return h + '</ol>';
}

function cartaoTrilha(ctx, r, i, ui) {
  const tr = r.trilha, aberta = ui.metroAberto === undefined ? i === 0 : ui.metroAberto === tr.id, pct = Math.round(r.progresso * 100);
  const serve = tr.serve.map(c => '<span class="serve" style="--c:' + COR_CAT[c] + '"><i></i>' + NOME_CAT[c] + (r.porCat[c] ? ' · ' + r.porCat[c] : '') + '</span>').join('');
  let h = '<article class="trilha' + (i === 0 ? ' top' : '') + '">'
    + '<header class="trilha-h">' + spArea(tr.icone, 3) + '<div class="trilha-tt"><h3>' + esc(tr.titulo) + (i === 0 ? ' ' + kChip('mais útil agora', 'ac') : '') + '</h3><div class="serves">' + serve + '</div></div>'
    + '<div class="trilha-pct"><b>' + pct + '%</b><span class="mut peq">' + (r.faltaMin ? 'faltam ' + horasTxt(r.faltaMin) : 'trilha completa') + '</span></div></header>'
    + '<p class="trilha-p">' + esc(tr.porque) + '</p>'+ (ctx.mobile ? (aberta ? metroLista(ctx, r) : kBotao('Ver as ' + r.estacoes.length + ' estações', 'metro-abre', { id: tr.id }, 'suave')) : '<div class="metro-wrap">' + metroSvg(ctx, r) + '</div>');
  h += '<div class="trilha-pe">' + (r.proxima ? '<p><span class="mut peq">Próxima estação</span><br><b>' + esc(r.proxima.titulo) + '</b> <span class="mut peq">' + r.proxima.min + ' min</span></p>' : '<p><b>Todas as estações firmes.</b></p>')
    + '<div class="trilha-acoes">' + (r.proxima ? kBotao('Estudar agora', 'trilha-estudar', { id: r.proxima.id }, 'pri peq') + kBotao('Pôr a trilha no plano', 'trilha-plano', { id: tr.id }, 'peq') : '')
    + kBotao('Ver no mapa', 'trilha-mapa', { id: tr.id }, 'suave peq') + '</div></div>';
  if (r.cursos.length) h += '<p class="trilha-cursos"><span class="mut peq">Cursos que ajudam:</span> ' + r.cursos.map(c => { const u = safeUrl(c.url); return u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(c.titulo) + ' ↗</a>' : esc(c.titulo); }).join(' · ') + '</p>';
  return h + '</article>';
}

export function viewTrilhas(ctx, ui) {
  const lista = trilhasOrdenadas(ctx);
  const leg = '<div class="mp-leg">' + NOMES_ESTAGIOS.map((n, i) => '<span><i class="leg-est" style="background:' + COR_ESTAGIO[i] + '"></i>' + n + '</span>').join('') + '<span>✓ = firme (domínio de 60% ou mais)</span></div>';
  return '<p class="mut" style="margin-bottom:10px">Cada trilha é uma linha de metrô: as estações são tópicos, na ordem em que um depende do outro. A ordem das trilhas segue as vagas abertas agora, com peso maior para estágio.</p>' + leg
    + '<div class="trilhas">' + lista.map((r, i) => cartaoTrilha(ctx, r, i, ui)).join('') + '</div>';
}
/* EOF:trilhas */
