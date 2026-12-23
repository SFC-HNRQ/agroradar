// areas.js — resumo de cada área de concentração (ilha do mapa): domínio, horas que faltam, vagas, próximo tópico e trilhas.
import { dominio } from './mastery.js';
import { abertas, minutosFaltando } from './mapa-calc.js';
import { aderencia } from './score.js';
import { focosDe } from './foco.js';
import { trilhasOrdenadas, ordenaPorPrereq, DOMINIO_FIRME } from './trilhas-calc.js';

export function resumoDaArea(ctx, id) {
  const area = ctx.map.clusters.find(c => c.id === id); if (!area) return null;
  const nos = ctx.map.nodes.filter(n => n.cluster === id), ids = new Set(nos.map(n => n.id)), foco = focosDe(ctx).indexOf(id) >= 0;
  const campos = nos.map(n => {
    const ts = ctx.topics.filter(t => t.node === n.id), dom = ts.length ? ts.reduce((s, t) => s + dominio(ctx.state, t.id, ctx.hoje), 0) / ts.length : 0;
    return { no: n, topicos: ts, dom: dom, min: minutosFaltando(ctx, n.id) };
  });
  const todos = campos.reduce((l, c) => l.concat(c.topicos), []);
  const vagas = ctx.opps.filter(o => abertas(o) && !o.espera && (o.mapNodes || []).some(n => ids.has(n))).map(o => ({ o: o, ad: aderencia(o, ctx.state.weights).total })).sort((a, b) => b.ad - a.ad);
  const base = { base: 0, adjacente: 1, novo: 2 };
  // Próximo tópico: primeiro o campo mais perto do que a pessoa já tem, respeitando pré-requisitos.
  const ordem = ordenaPorPrereq(campos.slice().sort((a, b) => (base[a.no.readiness] || 0) - (base[b.no.readiness] || 0)).reduce((l, c) => l.concat(c.topicos), []));
  return {
    area: area, foco: foco, campos: campos, topicos: todos.length, firmes: todos.filter(t => dominio(ctx.state, t.id, ctx.hoje) >= DOMINIO_FIRME).length,
    dom: todos.length ? todos.reduce((s, t) => s + dominio(ctx.state, t.id, ctx.hoje), 0) / todos.length : 0,
    faltaMin: campos.reduce((s, c) => s + c.min, 0), vagas: vagas, proximo: ordem.find(t => dominio(ctx.state, t.id, ctx.hoje) < DOMINIO_FIRME) || null,
    trilhas: trilhasOrdenadas(ctx).filter(r => r.trilha.nos.some(n => ids.has(n)))
  };
}
// Em foco primeiro; depois, as que têm mais vagas abertas para o seu perfil.
export function areasOrdenadas(ctx) {
  return ctx.map.clusters.map(c => resumoDaArea(ctx, c.id)).sort((a, b) => (b.foco - a.foco) || b.vagas.length - a.vagas.length);
}
/* EOF:areas */
