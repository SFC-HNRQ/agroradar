// ctx.js — monta o "contexto" que as telas e os motores leem: catálogo + edições do usuário, já mesclados.
import { DEFAULT_OPPS } from '../data/catalog.js';
import { EXTRA_OPPS } from '../data/extra-opps.js';
import { RADAR_OPPS, RADAR_PATCH } from '../data/radar.js';
import { categoriaDaOpp } from './radar-calc.js';
import { TOPICS } from '../data/topics.js';
import { RADAR_RELATORIO } from '../data/radar-relatorio.js';
import { EDITAIS } from '../data/editais.js';
import { CAREER_MAP } from '../data/map-data.js';
import { todayISO } from './util.js';

export function oppsMescladas(state) {
  const base = DEFAULT_OPPS.concat(EXTRA_OPPS).map(o => RADAR_PATCH[o.id] ? Object.assign({}, o, RADAR_PATCH[o.id]) : o).concat(RADAR_OPPS);
  return base.concat(state.customOpps).map(o => { const m = Object.assign({}, o, state.oppOverlay[o.id] || {}); m.categoria = categoriaDaOpp(m); return m; });
}

export function montarContexto(state, hoje) {
  const opps = oppsMescladas(state);
  const editais = EDITAIS.concat(state.customEditais);
  const ctx = {
    state, hoje: hoje || todayISO(), agora: new Date(), opps, radar: RADAR_RELATORIO, editais, map: CAREER_MAP, topics: TOPICS,
    oppsById: {}, editaisById: {}, topicsById: {}, nodesById: {}
  };
  opps.forEach(o => { ctx.oppsById[o.id] = o; });
  editais.forEach(e => { ctx.editaisById[e.id] = e; });
  TOPICS.forEach(t => { ctx.topicsById[t.id] = t; });
  CAREER_MAP.nodes.forEach(n => { ctx.nodesById[n.id] = n; });
  ctx.alvos = state.targets.map(id => ctx.editaisById[id]).filter(Boolean);
  return ctx;
}

export function oppsDoNo(ctx, nodeId) { return ctx.opps.filter(o => (o.mapNodes || []).indexOf(nodeId) >= 0); }
export function topicosDoNo(ctx, nodeId) { return ctx.topics.filter(t => t.node === nodeId); }
/* EOF:ctx */
