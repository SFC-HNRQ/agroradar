// mapa.js — Mapa de oportunidades: três vistas (Mapa, Trilhas, Quadro de assuntos), lentes, filtro por categoria e busca.
import { esc } from '../core/util.js';
import { posicoesDosNos, espalhar, raioDoNo } from '../core/layout.js';
import { lacunas, rota, habilidades, tempo, abertas, nosDosAlvos, dominioEfetivo } from '../core/mapa-calc.js';
import { kBotao } from '../ui/kit.js';
import { desenhaMapa, miniMapa, formaCat, COR_CAT, NOME_CAT } from './mapa-svg.js';
import { LENTES, lateral } from './mapa-modos.js';
import { viewTrilhas } from './trilhas.js';
import { viewAssuntos } from './assuntos.js';

export function achadosDaBusca(ctx, q) {
  const s = new Set(); const t = (q || '').trim().toLowerCase(); if (t.length < 2) return s;
  ctx.map.nodes.forEach(n => { if ((n.title + ' ' + n.short).toLowerCase().indexOf(t) >= 0) s.add(n.id); });
  ctx.topics.forEach(x => { if (x.title.toLowerCase().indexOf(t) >= 0) s.add(x.node); });
  ctx.opps.forEach(o => { if ((o.org + ' ' + o.role).toLowerCase().indexOf(t) >= 0) (o.mapNodes || []).forEach(id => s.add(id)); });
  return s;
}

// Onde o Brotinho fica: início da rota, se houver destino; senão, o campo em que você está mais forte.
export function campoDoVoce(ctx, r) {
  if (r && r.caminho && r.caminho.length) return r.caminho[0];
  let melhor = null, v = -1;
  ctx.map.nodes.forEach(n => { const d = dominioEfetivo(ctx, n); if (d > v) { v = d; melhor = n.id; } });
  return melhor;
}

function dadosDoMapa(ctx, ui) {
  const pos = posicoesDosNos(ctx);
  const nos = ctx.map.nodes.map(n => ({ id: n.id, x: pos[n.id].x, y: pos[n.id].y, r: raioDoNo(n) + 9 }));
  const grupos = {}, dono = {}, nOpp = {};
  ctx.opps.filter(o => abertas(o) && (!ui.mapaCat || o.categoria === ui.mapaCat)).forEach(o => (o.mapNodes || []).slice(0, 1).forEach(id => {
    const k = 'o:' + o.id + ':' + id; (grupos[id] = grupos[id] || []).push(k); dono[k] = id; nOpp[id] = (nOpp[id] || 0) + 1;
  }));
  if (ui.mapaNivel === 'topicos') ctx.topics.forEach(t => { const k = 't:' + t.id; (grupos[t.node] = grupos[t.node] || []).push(k); dono[k] = t.node; });
  const d = { pos: pos, sats: espalhar(nos, grupos, 6.5), dono: dono, nOpp: nOpp, alvos: nosDosAlvos(ctx), achados: achadosDaBusca(ctx, ui.mapaBusca), lac: [], hab: [], tempo: {}, rota: null };
  if (ui.mapaModo === 'lacunas' || ui.mapaModo === 'habilidades') d.lac = lacunas(ctx);
  if (ui.mapaModo === 'habilidades') d.hab = habilidades(ctx);
  if (ui.mapaModo === 'tempo') d.tempo = tempo(ctx);
  if (ctx.state.destino) d.rota = rota(ctx, ctx.state.destino);
  d.voce = campoDoVoce(ctx, d.rota);
  return d;
}

function legenda() {
  const f = c => '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">' + formaCat(c, 6, 6, 4.2, ' fill="' + COR_CAT[c] + '"') + '</svg>';
  return '<div class="mp-leg"><span>' + f('concurso') + ' concurso</span><span>' + f('estagio') + ' estágio</span><span>' + f('universidade') + ' universidade</span>'
    + '<span><i class="leg-base"></i> preenchido = base que você já tem</span><span><i class="leg-anel"></i> anel = o que você já estudou</span><span><b class="leg-n">3</b> = oportunidades abertas</span><span><i class="leg-alvo"></i> faz parte de um alvo</span><span><i class="leg-metro"></i> rota até o destino</span></div>';
}

function vistaMapa(ctx, ui) {
  ui.mapaModo = ui.mapaModo === 'rota' ? 'explorar' : (ui.mapaModo || 'explorar');
  const vb = ctx.map.viewBox, d = dadosDoMapa(ctx, ui);
  const lentes = LENTES.map(m => '<button type="button" class="seg' + (ui.mapaModo === m[0] ? ' on' : '') + '" data-act="mapa-modo" data-v="' + m[0] + '" title="' + esc(m[2]) + '">' + esc(m[1]) + '</button>').join('');
  const cats = [['', 'Tudo']].concat(Object.keys(NOME_CAT).map(k => [k, NOME_CAT[k]])).map(c => '<button type="button" class="chip-f' + ((ui.mapaCat || '') === c[0] ? ' on' : '') + '" data-act="mapa-cat" data-v="' + c[0] + '"' + (c[0] ? ' style="--c:' + COR_CAT[c[0]] + '"' : '') + '>' + (c[0] ? '<i></i>' : '') + esc(c[1]) + '</button>').join('');
  return '<div class="mp-barra"><div class="segs" role="group" aria-label="Lente">' + lentes + '</div><div class="chips-f" role="group" aria-label="Categoria">' + cats + '</div>'
    + '<span class="grow"></span><input type="search" id="mapa-busca" data-input="mapa-busca" placeholder="Buscar campo, tópico ou vaga" value="' + esc(ui.mapaBusca || '') + '">'
    + '<label class="peq mut"><input type="checkbox" data-change="mapa-topicos"' + (ui.mapaNivel === 'topicos' ? ' checked' : '') + '> tópicos</label></div>'
    + '<div class="mapa-layout"><div class="mapa-box"><div class="mapa-ctl">' + kBotao('+', 'zoom', { v: 'mais' }, 'peq') + kBotao('−', 'zoom', { v: 'menos' }, 'peq') + kBotao('Centralizar', 'zoom', { v: 'reset' }, 'peq') + kBotao('Reorganizar', 'mapa-reorg', {}, 'peq') + '</div>'
    + '<svg class="mapa' + (ui.mapaSel ? ' com-sel' : '') + '" id="mapa-svg" viewBox="0 0 ' + vb.w + ' ' + vb.h + '" role="group" aria-label="Mapa de campos de atuação e oportunidades"><g id="mapa-g">' + desenhaMapa(ctx, ui, d) + '</g></svg>'
    + '<div class="mini-box">' + miniMapa(ctx, d, vb) + '</div></div>'
    + '<aside class="mapa-lado">' + lateral(ctx, ui, d) + '</aside></div>' + legenda()
    + '<p class="mut peq" style="margin-top:6px">Passe o mouse num campo para acender as ligações. Clique para ver detalhes. Arraste para reposicionar (fica salvo).</p>';
}

export const VISTAS_MAPA = [['mapa', 'Mapa'], ['trilhas', 'Trilhas de estudo'], ['assuntos', 'Quadro de assuntos']];

export function viewMapa(ctx, ui) {
  const v = ui.mapaVista || 'mapa';
  const abas = '<div class="abas">' + VISTAS_MAPA.map(a => '<button type="button" data-act="mapa-vista" data-v="' + a[0] + '"' + ' aria-pressed="' + (v === a[0]) + '">' + a[1] + '</button>').join('') + '</div>';
  const corpo = v === 'trilhas' ? viewTrilhas(ctx, ui) : v === 'assuntos' ? viewAssuntos(ctx, ui) : vistaMapa(ctx, ui);
  return '<h1 style="margin-bottom:6px">Mapa de oportunidades</h1><p class="mut" style="margin-bottom:12px">Onde estão as vagas, o que você já domina e o caminho de estudo até cada área.</p>' + abas + corpo;
}
/* EOF:mapa */
