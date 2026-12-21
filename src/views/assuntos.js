// assuntos.js — Quadro de assuntos: uma coluna por área, cada tópico como cartão com a plantinha do estágio.
import { esc } from '../core/util.js';
import { estagio, dominio } from '../core/mastery.js';
import { trilhasOrdenadas } from '../core/trilhas-calc.js';
import { spEstagio, NOMES_ESTAGIOS } from '../ui/sprites.js';
import { spArea } from '../ui/sprites-mapa.js';
import { kChip } from '../ui/kit.js';

export function viewAssuntos(ctx, ui) {
  const { map, state, hoje } = ctx;
  const proximos = new Set(trilhasOrdenadas(ctx).map(r => r.proxima && r.proxima.id).filter(Boolean));
  const cont = [0, 0, 0, 0, 0];
  ctx.topics.forEach(t => { cont[estagio(state, t.id, hoje)]++; });
  let h = '<div class="horta-resumo">' + cont.map((n, i) => '<div class="hr-i">' + spEstagio(i, 3) + '<b>' + n + '</b><span>' + NOMES_ESTAGIOS[i] + '</span></div>').join('') + '</div>';
  h += '<div class="filtros"><button type="button" class="chip-f' + (ui.assLacunas ? ' on' : '') + '" data-act="assuntos-lacunas">Só o que falta firmar</button><span class="mut peq">Cartão com ponto laranja = próxima estação de uma trilha. Clique para estudar.</span></div>';
  h += '<div class="board-ass">' + map.clusters.map(c => {
    const nos = map.nodes.filter(n => n.cluster === c.id);
    const tops = ctx.topics.filter(t => nos.some(n => n.id === t.node));
    const media = tops.length ? tops.reduce((s, t) => s + dominio(state, t.id, hoje), 0) / tops.length : 0;
    let col = '<section class="col-ass" style="--c:' + c.color + '"><header>' + spArea(c.id, 2) + '<b>' + esc(c.short) + '</b><span class="mut peq">' + Math.round(media * 100) + '%</span></header><div class="col-barra"><i style="width:' + Math.round(media * 100) + '%"></i></div>';
    nos.forEach(n => {
      let ts = ctx.topics.filter(t => t.node === n.id);
      if (ui.assLacunas) ts = ts.filter(t => dominio(state, t.id, hoje) < 0.6);
      if (!ts.length) return;
      col += '<h4><a href="#" data-act="mapa-no" data-id="' + esc(n.id) + '">' + esc(n.short) + '</a></h4>';
      col += ts.map(t => {
        const e = estagio(state, t.id, hoje);
        return '<div class="tile-ass' + (proximos.has(t.id) ? ' prox' : '') + '" data-act="trilha-estudar" data-id="' + esc(t.id) + '" tabindex="0" role="button">' + spEstagio(e, 2)
          + '<div><p>' + esc(t.title) + '</p><span class="mut peq">' + t.estMin + ' min · ' + NOMES_ESTAGIOS[e] + '</span></div></div>';
      }).join('');
    });
    return col + '</section>';
  }).join('') + '</div>';
  return h;
}
/* EOF:assuntos */
