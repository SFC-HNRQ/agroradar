// quadro.js — quadro estilo Trello: uma coluna por etapa, cartões que se arrastam e regras que ajudam.
import { esc, diasTxt, diasPrazo } from '../core/util.js';
import { ENUMS } from '../data/catalog.js';
import { aderencia } from '../core/score.js';
import { kChip, kBotao } from '../ui/kit.js';
import { COLUNAS, LIMITES, colunaDe, sugestoesEncerrar } from '../core/regras.js';

function filtra(ctx, qf) {
  const hoje = ctx.hoje;
  return ctx.opps.filter(o => {
    if (!!o.arquivada !== !!qf.arquivadas) return false;
    if (qf.no && (o.mapNodes || []).indexOf(qf.no) < 0) return false;
    if (qf.tipo && o.kind !== qf.tipo) return false;
    if (qf.label && (o.labels || []).indexOf(qf.label) < 0) return false;
    if (qf.semana && !(o.deadline && diasPrazo(o, hoje) >= 0 && diasPrazo(o, hoje) <= 7)) return false;
    if (qf.semconf && o.verificationStatus === 'verificado') return false;
    return true;
  });
}

function cartao(ctx, o) {
  const chk = o.checklist || [], feitos = chk.filter(c => c.done).length;
  const ad = aderencia(o, ctx.state.weights).total;
  const d = o.deadline ? diasPrazo(o, ctx.hoje, ctx.agora) : null;
  const prazo = d == null ? '' : d < 0 ? kChip('prazo passou', 'bad') : kChip(diasTxt(d), d <= 3 ? 'bad' : d <= 7 ? 'ac' : '');
  const labels = (o.labels || []).slice(0, 2).map(l => '<span class="chip lab">' + esc(l) + '</span>').join('');
  return '<div class="cartao k-' + esc(o.kind) + '" draggable="true" data-drag="1" data-kind="card" data-id="' + esc(o.id) + '" data-act="painel" data-tipo="opp">'
    + '<div class="t">' + esc(o.org) + '</div><div class="mut peq">' + esc(o.role) + '</div>'
    + '<div class="cartao-c">' + labels + (o.espera ? kChip('em espera') : prazo) + (chk.length ? kChip(feitos + '/' + chk.length) : '') + (o.verificationStatus !== 'verificado' ? kChip('hipótese', 'warn') : '') + '<b class="num">' + ad + '</b></div></div>';
}

export function viewQuadro(ctx, ui) {
  const qf = ui.qf || {};
  const lista = filtra(ctx, qf);
  const todasLabels = Array.from(new Set(ctx.opps.reduce((a, o) => a.concat(o.labels || []), [])));
  const f = (k, v, rot, on) => '<button type="button" class="btn peq" data-act="quadro-filtro" data-k="' + k + '"' + (v != null ? ' data-v="' + esc(v) + '"' : '') + ' aria-pressed="' + !!on + '">' + esc(rot) + '</button>';
  let h = '<div class="filtros">' + (qf.no ? kChip('campo: ' + (ctx.nodesById[qf.no] || { short: qf.no }).short, 'ac') : '') + f('semana', null, 'Vence em 7 dias', qf.semana) + f('semconf', null, 'Sem conferir', qf.semconf) + f('arquivadas', null, 'Arquivadas', qf.arquivadas)
    + ENUMS.kinds.filter(k => ctx.opps.some(o => o.kind === k)).map(k => f('tipo', k, ENUMS.kindLabels[k], qf.tipo === k)).join('')
    + todasLabels.map(l => f('label', l, '#' + l, qf.label === l)).join('')
    + (Object.keys(qf).some(k => qf[k]) ? kBotao('Limpar', 'quadro-limpa', {}) : '') + '</div>';
  const sug = qf.arquivadas ? [] : sugestoesEncerrar(ctx);
  sug.slice(0, 3).forEach(o => { h += '<div class="aviso warn" style="margin-bottom:8px">O prazo de <b>' + esc(o.org) + '</b> passou há mais de 7 dias. ' + kBotao('Encerrar', 'sug-encerrar', { id: o.id }) + ' ' + kBotao('Arquivar', 'arquivar', { id: o.id }) + '</div>'; });
  h += '<div class="quadro" tabindex="0" role="region" aria-label="Quadro de vagas por etapa">' + COLUNAS.map(col => {
    const cs = lista.filter(o => colunaDe(o.status) === col).sort((a, b) => (a.deadline || '9') < (b.deadline || '9') ? -1 : 1);
    const lim = LIMITES[col], estoura = lim && cs.length > lim;
    return '<section class="coluna" data-drop="coluna" data-col="' + esc(col) + '" aria-label="' + esc(col) + '"><h3>' + esc(col) + ' <span class="mut peq' + (estoura ? ' bad-t' : '') + '">' + cs.length + (lim ? '/' + lim : '') + '</span></h3>'
      + (cs.map(o => cartao(ctx, o)).join('') || '<p class="mut peq vazia">Solte um cartão aqui</p>') + '</section>';
  }).join('') + '</div><p class="mut peq" style="margin-top:10px">Arraste os cartões entre as colunas. Mover para Preparando, Inscrito ou Aprovado dispara as regras (Você → Automações).</p>';
  return h;
}
/* EOF:quadro */
