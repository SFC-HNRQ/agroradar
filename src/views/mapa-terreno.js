// mapa-terreno.js — o chão do Mapa: mar, águas rasas, ilhas em quadradinhos com praia e relevo, e enfeites em pixel art.
// A forma das ilhas só muda se os campos mudarem de lugar (fica guardada); o que muda com o seu uso é a cor e a névoa.
import { esc } from '../core/util.js';
import { raioDoNo } from '../core/layout.js';
import { abertas } from '../core/mapa-calc.js';
import { calculaTerreno, posicionaEnfeites } from '../core/terreno.js';
import { simbolosMapa, tamanhoDecor } from '../ui/sprites-mapa.js';

let guardado = { k: '', v: null };
export const nivelZoomMapa = k => (k < 0.85 ? 'lo' : k > 2.2 ? 'hi' : 'md'); // longe: só as ilhas; perto: tudo
const ESCALA_DECOR = 2;

function nosDoTerreno(ctx, ui, pos) {
  const abertasPorNo = {}; ctx.opps.filter(abertas).forEach(o => { const id = (o.mapNodes || [])[0]; if (id) abertasPorNo[id] = (abertasPorNo[id] || 0) + 1; });
  const topicos = {}; if (ui.mapaNivel === 'topicos') ctx.topics.forEach(t => { topicos[t.node] = (topicos[t.node] || 0) + 1; });
  return ctx.map.nodes.map(n => ({ id: n.id, cluster: n.cluster, x: pos[n.id].x, y: pos[n.id].y, r: raioDoNo(n) + 9, s: 78 + 2.2 * Math.min(16, abertasPorNo[n.id] || 0) + Math.min(14, topicos[n.id] || 0) }));
}

export function terrenoDoMapa(ctx, ui, pos) {
  const nos = nosDoTerreno(ctx, ui, pos), k = nos.map(n => n.id + ':' + Math.round(n.x) + ':' + Math.round(n.y) + ':' + Math.round(n.s)).join('|');
  if (guardado.k === k) return guardado.v;
  const T = calculaTerreno(nos);
  const caixas = nos.map(n => { const w = (ctx.nodesById[n.id].short.length * 7.9 + 18); return { x: n.x - w / 2, y: n.y + n.r + 5, w: w, h: 22 }; })
    .concat(T.cls.map(c => ({ x: T.ilhas[c].cx - 100, y: T.ilhas[c].topo - 4, w: 200, h: 44 })));
  const v = { T: T, E: posicionaEnfeites(T, nos, caixas), nos: nos };
  guardado = { k: k, v: v }; return v;
}

// Camadas de baixo para cima. `nev` = campos ainda cobertos pela névoa (modo Explorar com o jogo ligado).
export function camadaTerreno(ctx, terreno, corDoCluster, nev) {
  const T = terreno.T, E = terreno.E, g = T.global, cx = T.caixa;
  let s = '<defs>' + simbolosMapa() + '</defs><rect class="mar" x="' + (cx.x - 800) + '" y="' + (cx.y - 600) + '" width="' + (cx.w + 1600) + '" height="' + (cx.h + 1200) + '"/>';
  s += '<path class="mar-raso2" d="' + g.raso2 + '"/><path class="mar-raso1" d="' + g.raso1 + '"/>';
  s += '<path class="terra-sombra" d="' + g.base + '" transform="translate(' + T.S + ' ' + T.S + ')"/><path class="terra-base" d="' + g.base + '"/>';
  T.cls.forEach(c => {
    const cor = corDoCluster[c], ilha = T.ilhas[c];
    Object.keys(ilha.nos).forEach(id => {
      const p = T.nos[id];
      s += '<g class="terra' + (nev.has(id) ? ' terra-nv' : '') + '" data-no="' + esc(id) + '"><path class="t-terra" d="' + p.terra + '" fill="' + cor + '"/><path class="t-alto" d="' + p.alto + '" fill="' + cor + '"/><path class="t-praia" d="' + p.praia + '"/></g>';
    });
  });
  E.mar.forEach((m, i) => { const v = i === 0 ? 2 : m.v, t = tamanhoDecor('mar', v); s += '<use class="dc dc-mar" href="#dc-mar-' + v + '" x="' + (m.x - t.w) + '" y="' + (m.y - t.h) + '" width="' + t.w * ESCALA_DECOR + '" height="' + t.h * ESCALA_DECOR + '"/>'; });
  E.terra.forEach(e => { const t = tamanhoDecor(e.c, e.v); s += '<use class="dc' + (nev.has(nosDe(terreno, e)) ? ' dc-nv' : '') + '" href="#dc-' + e.c + '-' + e.v + '" x="' + (e.x - t.w).toFixed(0) + '" y="' + (e.y - t.h).toFixed(0) + '" width="' + t.w * ESCALA_DECOR + '" height="' + t.h * ESCALA_DECOR + '"/>'; });
  return s;
}
function nosDe(terreno, e) { let m = null, d = Infinity; terreno.nos.forEach(n => { if (n.cluster !== e.c) return; const q = (n.x - e.x) * (n.x - e.x) + (n.y - e.y) * (n.y - e.y); if (q < d) { d = q; m = n.id; } }); return m; }
/* EOF:mapa-terreno */
