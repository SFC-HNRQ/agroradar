// mapa-svg.js — Mapa 3.0: ilhas por área com ícone, campos com anel de domínio, oportunidades por categoria (forma e cor),
// ligações escondidas até o foco, rota em linha de metrô e o Brotinho marcando "você está aqui".
import { esc, diasPrazo } from '../core/util.js';
import { estagio } from '../core/mastery.js';
import { bandeiras, nevoa, jogoLigado, acessorioEscolhido } from '../core/jogo.js';
import { dominioDoNo } from '../core/mastery.js';
import { COR_ESTAGIO, NOMES_ESTAGIOS, spBrotinho } from '../ui/sprites.js';
import { spArea, pxEm } from '../ui/sprites-mapa.js';
import { raioDoNo } from '../core/layout.js';
import { terrenoDoMapa, camadaTerreno } from './mapa-terreno.js';
import { vizinhos } from '../core/graph.js';
import { focosDe } from '../core/foco.js';

export const COR_STATUS = { 'No Radar': '#9a8f7e', 'Preparando': '#c9822b', 'Inscrito': '#4a6fa5', 'Entrevista/Prova': '#7a5aa0', 'Aprovado': '#3f7d5c', 'Encerrada': '#a29e94', 'Descartada': '#a29e94' };
export const COR_CAT = { concurso: '#7a5aa0', estagio: '#2f7d6d', universidade: '#c9822b' };
export const NOME_CAT = { concurso: 'Concursos', estagio: 'Estágios', universidade: 'Universidade' };

export const rNo = n => raioDoNo(n) + 9;
const alfa = (hex, a) => { const v = parseInt(hex.slice(1), 16); return 'rgba(' + (v >> 16) + ',' + ((v >> 8) & 255) + ',' + (v & 255) + ',' + a + ')'; };

// Forma de cada categoria: quadrado = concurso, círculo = estágio, triângulo = universidade.
export function formaCat(cat, x, y, r, attrs) {
  const a = attrs || '';
  if (cat === 'concurso') return '<rect x="' + (x - r).toFixed(1) + '" y="' + (y - r).toFixed(1) + '" width="' + (2 * r).toFixed(1) + '" height="' + (2 * r).toFixed(1) + '" rx="1.5"' + a + '/>';
  if (cat === 'universidade') return '<path d="M' + x.toFixed(1) + ' ' + (y - r * 1.15).toFixed(1) + 'L' + (x + r * 1.1).toFixed(1) + ' ' + (y + r * 0.85).toFixed(1) + 'L' + (x - r * 1.1).toFixed(1) + ' ' + (y + r * 0.85).toFixed(1) + 'Z"' + a + '/>';
  return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r.toFixed(1) + '"' + a + '/>';
}

function curva(a, b, k) { // ligação levemente curva (fica menos "teia" que reta)
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y;
  return 'M' + a.x.toFixed(1) + ' ' + a.y.toFixed(1) + 'Q' + (mx - dy * k).toFixed(1) + ' ' + (my + dx * k).toFixed(1) + ' ' + b.x.toFixed(1) + ' ' + b.y.toFixed(1);
}

// Linha de metrô: só trechos retos nos eixos e a 45 graus, como nos mapas de metrô.
export function caminhoMetro(pts) {
  let p = 'M' + pts[0].x + ' ' + pts[0].y;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], dx = b.x - a.x, dy = b.y - a.y, adx = Math.abs(dx), ady = Math.abs(dy), dg = Math.min(adx, ady);
    const m = adx >= ady ? { x: a.x + Math.sign(dx) * (adx - dg), y: a.y } : { x: a.x, y: a.y + Math.sign(dy) * (ady - dg) };
    p += 'L' + m.x.toFixed(1) + ' ' + m.y.toFixed(1) + 'L' + b.x + ' ' + b.y;
  }
  return p;
}

function lente(modo, n, d, ui) {
  const o = { apagado: false, badge: '', tom: '' };
  if (modo === 'lacunas') { const i = d.lac.findIndex(x => x.id === n.id); if (i < 0) o.apagado = true; else if (i < 6) { o.badge = String(i + 1); o.tom = 'var(--ac)'; } }
  if (modo === 'tempo') { const t = d.tempo[n.id]; if (!t) o.apagado = true; else { o.badge = t.dias + 'd'; o.tom = t.dias <= 7 ? 'var(--bad)' : t.dias <= 30 ? 'var(--ac)' : 'var(--ink2)'; } }
  if (modo === 'habilidades' && ui.mapaSkill) o.apagado = n.skills.indexOf(ui.mapaSkill) < 0;
  return o;
}

export function desenhaMapa(ctx, ui, d) {
  const { map, state, hoje } = ctx, modo = ui.mapaModo, pos = d.pos, sel = ui.mapaSel, vb = map.viewBox;
  const corCl = {}; map.clusters.forEach(c => { corCl[c.id] = c.color; });
  const lig = jogoLigado(state), flags = lig ? bandeiras(ctx) : new Set(), nev = lig && modo === 'explorar' ? nevoa(ctx) : new Set();
  const viz = new Set(sel ? vizinhos(map, sel).concat(sel) : []);
  const terreno = terrenoDoMapa(ctx, ui, pos);
  let svg = camadaTerreno(ctx, terreno, corCl, nev);

  // Rótulo de cada ilha em "pílula", com o ícone em pixel art, logo acima da costa.
  const vagasDaIlha = {}; Object.keys(d.sats).forEach(k => { const n = k[0] === 'o' && ctx.nodesById[d.dono[k]]; if (n) vagasDaIlha[n.cluster] = (vagasDaIlha[n.cluster] || 0) + 1; });
  const emFoco = focosDe(ctx);
  map.clusters.forEach(c => {
    const ilha = terreno.T.ilhas[c.id]; if (!ilha || !isFinite(ilha.topo)) return;
    const nVagas = vagasDaIlha[c.id] || 0;
    const txt = c.short + (nVagas ? ' · ' + nVagas : ''), w = txt.length * 8.4 + 44, y0 = ilha.topo + 3;
    let x0 = ilha.cx - w / 2; const vn = d.voce && ctx.nodesById[d.voce]; if (vn && vn.cluster === c.id && pos[d.voce]) x0 = Math.max(x0, pos[d.voce].x + 26); // o Brotinho não cobre o rótulo
    svg += '<g class="ilha-rot' + (emFoco.indexOf(c.id) >= 0 ? ' em-foco' : '') + (vn && vn.cluster === c.id ? ' com-voce' : '') + '" style="--c:' + c.color + '"><rect x="' + x0.toFixed(0) + '" y="' + y0.toFixed(0) + '" width="' + w.toFixed(0) + '" height="28" rx="14" fill="var(--sf)" stroke="' + alfa(c.color, 0.5) + '"/>'
      + pxEm(spArea(c.id, 2), x0 + 9, y0 + 6) + '<text x="' + (x0 + 32).toFixed(0) + '" y="' + (y0 + 19).toFixed(0) + '">' + esc(txt) + '</text></g>';
  });

  // Ligações: quase invisíveis; acendem no foco (passar o mouse) ou no campo selecionado.
  map.edges.forEach(e => {
    const a = pos[e.from], b = pos[e.to]; if (!a || !b) return;
    const on = sel && (e.from === sel || e.to === sel);
    svg += '<path class="lig' + (on ? ' on' : '') + '" data-a="' + esc(e.from) + '" data-b="' + esc(e.to) + '" d="' + curva(a, b, 0.12) + '"/>';
    if (on) { const m = { x: (a.x + b.x) / 2 - (b.y - a.y) * 0.06, y: (a.y + b.y) / 2 + (b.x - a.x) * 0.06 }; svg += '<text class="lig-rot" x="' + m.x.toFixed(0) + '" y="' + (m.y - 4).toFixed(0) + '" text-anchor="middle">' + esc(e.label || '') + '</text>'; }
  });

  // Rota até o destino: linha de metrô por cima das ligações.
  if (d.rota && d.rota.caminho.length > 1) {
    const p = caminhoMetro(d.rota.caminho.map(id => pos[id]));
    svg += '<path class="metro-f" d="' + p + '"/><path class="metro" d="' + p + '"/>';
  }

  // Campos: anel = domínio (o que você estudou + a base que já tem), número = oportunidades abertas na categoria filtrada.
  map.nodes.forEach(n => {
    const p = pos[n.id], r = rNo(n), cor = corCl[n.cluster], L = lente(modo, n, d, ui);
    const dom = dominioDoNo(state, ctx.topics, n.id, hoje), circ = 2 * Math.PI * r, nOpp = (d.nOpp[n.id] || 0);
    const apagado = L.apagado || (sel && !viz.has(n.id));
    svg += '<g class="no' + (apagado ? ' apagado' : '') + (nev.has(n.id) ? ' nevoa' : '') + (d.achados.has(n.id) ? ' achado' : '') + (n.id === sel ? ' sel' : '') + '" data-act="mapa-no" data-id="' + esc(n.id) + '" data-viz="' + esc(vizinhos(map, n.id).join(',')) + '" tabindex="0" role="button" aria-label="' + esc((nOpp ? nOpp + ' ' : '') + (L.badge ? L.badge + ' ' : '') + n.short + ' — ' + n.title + ': estudado ' + Math.round(dom * 100) + '%, ' + nOpp + ' oportunidades') + '">';
    if (d.alvos.has(n.id)) svg += '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + (r + 7) + '" class="anel-alvo"/>';
    svg += '<circle class="corpo" cx="' + p.x + '" cy="' + p.y + '" r="' + r + '" fill="' + (n.readiness === 'base' ? alfa(cor, 0.34) : n.readiness === 'adjacente' ? alfa(cor, 0.14) : 'var(--sf)') + '" stroke="' + alfa(cor, 0.3) + '" stroke-width="4"/>';
    if (dom > 0.01) svg += '<circle class="anel-dom" cx="' + p.x + '" cy="' + p.y + '" r="' + r + '" stroke="' + cor + '" stroke-dasharray="' + (circ * dom).toFixed(1) + ' ' + circ.toFixed(1) + '" transform="rotate(-90 ' + p.x + ' ' + p.y + ')"/>';
    if (nOpp) svg += '<text class="n-opp" x="' + p.x + '" y="' + (p.y + 5.5) + '" text-anchor="middle" fill="' + cor + '">' + nOpp + '</text> ';
    if (L.badge) svg += '<g class="badge"><circle cx="' + (p.x + r * 0.8) + '" cy="' + (p.y - r * 0.8) + '" r="9" fill="' + L.tom + '"/><text x="' + (p.x + r * 0.8) + '" y="' + (p.y - r * 0.8 + 3.5) + '" text-anchor="middle">' + esc(L.badge) + '</text></g> ';
    if (flags.has(n.id)) svg += '<path class="bandeira" d="M' + (p.x - r * 0.75) + ' ' + (p.y - r - 12) + 'v16M' + (p.x - r * 0.75) + ' ' + (p.y - r - 12) + 'h10l-3 4 3 4h-10"><title>Campo conquistado</title></path>';
    if (state.destino === n.id) svg += '<path class="flag-dest" d="M' + (p.x + r * 0.6) + ' ' + (p.y - r - 14) + 'v18M' + (p.x + r * 0.6) + ' ' + (p.y - r - 14) + 'h12l-3 5 3 5h-12"><title>Seu destino</title></path>';
    const w = n.short.length * 7.9 + 18;
    svg += '<rect class="rot-bg" x="' + (p.x - w / 2).toFixed(0) + '" y="' + (p.y + r + 5) + '" width="' + w.toFixed(0) + '" height="22" rx="11"/><text class="rot" x="' + p.x + '" y="' + (p.y + r + 20.5) + '" text-anchor="middle">' + esc(n.short) + '</text></g>';
  });

  // Oportunidades (forma = categoria) e tópicos (quadradinho na cor do estágio).
  Object.keys(d.sats).forEach(k => {
    const s = d.sats[k], parts = k.split(':');
    if (parts[0] === 'o') {
      const o = ctx.oppsById[parts[1]]; if (!o) return;
      const dias = o.deadline ? diasPrazo(o, hoje) : null, fora = sel && !viz.has(d.dono[k]);
      svg += '<g class="opp' + (dias !== null && dias >= 0 && dias <= 7 ? ' pulso' : '') + (fora ? ' fraco' : '') + '" data-act="painel" data-tipo="opp" data-id="' + esc(o.id) + '">' + formaCat(o.categoria, s.x, s.y, 5.5, ' fill="' + COR_CAT[o.categoria] + '"') + '<title>' + esc(o.org + ' — ' + o.role) + '</title></g>';
    } else {
      const t = ctx.topicsById[parts[1]]; if (!t) return; const e = estagio(state, t.id, hoje);
      svg += '<rect class="top" x="' + (s.x - 3).toFixed(1) + '" y="' + (s.y - 3).toFixed(1) + '" width="6" height="6" fill="' + COR_ESTAGIO[e] + '"><title>' + esc(t.title + ' — ' + NOMES_ESTAGIOS[e]) + '</title></rect>';
    }
  });

  // Você está aqui: o Brotinho em cima do ponto de partida.
  if (d.voce && pos[d.voce]) {
    const p = pos[d.voce], r = rNo(ctx.nodesById[d.voce]);
    svg += '<g class="voce" aria-label="Você está aqui">' + pxEm(spBrotinho(3, 'feliz', lig ? acessorioEscolhido(state) : ''), p.x - 18, p.y - r - 40) + '</g>';
  }
  return svg;
}

export function miniMapa(ctx, d, vb) {
  const w = 150, h = Math.round(150 * vb.h / vb.w), kx = w / vb.w, T = d.terreno && d.terreno.T;
  let s = '<svg id="mini" class="mini" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">';
  const cor = {}; ctx.map.clusters.forEach(c => { cor[c.id] = c.color; });
  if (T && !T.vazio) { s += '<g transform="scale(' + kx.toFixed(5) + ')"><rect x="' + T.caixa.x + '" y="' + T.caixa.y + '" width="' + T.caixa.w + '" height="' + T.caixa.h + '" class="mar"/><path class="terra-base" d="' + T.global.base + '"/></g>'; }
  ctx.map.nodes.forEach(n => { const p = d.pos[n.id]; s += '<circle cx="' + (p.x * kx).toFixed(1) + '" cy="' + (p.y * kx).toFixed(1) + '" r="2.6" fill="' + cor[n.cluster] + '"/>'; });
  return s + '<rect id="mini-vp" x="0" y="0" width="' + w + '" height="' + h + '" fill="none" stroke="var(--ac)" stroke-width="1.5"/></svg>';
}
/* EOF:mapa-svg */
