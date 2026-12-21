// mapa-calc.js — o "cérebro" do mapa: demanda do mercado, lacunas, rota com custo em horas, habilidades e tempo.
import { daysBetween } from './util.js';
import { dominio, dominioDoNo } from './mastery.js';
import { aderencia } from './score.js';
import { vizinhos } from './graph.js';

const FECHADAS_MAPA = ['Encerrada', 'Descartada', 'Aprovado'];
export const abertas = o => FECHADAS_MAPA.indexOf(o.status) < 0 && !o.arquivada;

export function oppsAbertasDoNo(ctx, id) { return ctx.opps.filter(o => abertas(o) && (o.mapNodes || []).indexOf(id) >= 0); }

export function nosDosAlvos(ctx) {
  const tops = new Set(); ctx.alvos.forEach(e => e.programa.forEach(d => d.topics.forEach(t => tops.add(t))));
  const nos = new Set(); ctx.topics.forEach(t => { if (tops.has(t.id)) nos.add(t.node); });
  return nos;
}

// Domínio efetivo: o que você estudou + um crédito pela base que já tem (campo "base" ou "adjacente").
export function dominioEfetivo(ctx, no) {
  const d = dominioDoNo(ctx.state, ctx.topics, no.id, ctx.hoje);
  const credito = no.readiness === 'base' ? 0.4 : no.readiness === 'adjacente' ? 0.15 : 0;
  return Math.min(1, d + (1 - d) * credito);
}

export function minutosFaltando(ctx, nodeId) {
  return Math.round(ctx.topics.filter(t => t.node === nodeId).reduce((s, t) => s + t.estMin * (1 - dominio(ctx.state, t.id, ctx.hoje)), 0));
}

export function demandaPorNo(ctx) {
  const alvos = nosDosAlvos(ctx), out = {};
  ctx.map.nodes.forEach(n => {
    const os = oppsAbertasDoNo(ctx, n.id);
    const soma = os.reduce((s, o) => s + aderencia(o, ctx.state.weights).total / 100, 0);
    out[n.id] = { n: os.length, soma: soma, alvo: alvos.has(n.id), valor: soma + (alvos.has(n.id) ? 1.5 : 0) };
  });
  return out;
}

// "Onde estudar rende mais": demanda × (1 − domínio). Quanto maior, mais vale estudar ali.
export function lacunas(ctx) {
  const dem = demandaPorNo(ctx);
  return ctx.map.nodes.map(n => {
    const dom = dominioEfetivo(ctx, n), d = dem[n.id];
    return { id: n.id, titulo: n.short, dom: dom, valor: d.valor, opps: d.n, alvo: d.alvo, lacuna: d.valor * (1 - dom), min: minutosFaltando(ctx, n.id) };
  }).filter(x => x.valor > 0).sort((a, b) => b.lacuna - a.lacuna);
}

// Rota até um campo: Dijkstra saindo de qualquer campo "base"; cada passo custa as horas que faltam estudar lá.
export function rota(ctx, destId) {
  const map = ctx.map, dest = ctx.nodesById[destId]; if (!dest) return null;
  const custo = {}; map.nodes.forEach(n => { custo[n.id] = n.readiness === 'base' ? 0 : minutosFaltando(ctx, n.id); });
  const dist = {}, prev = {}, fila = [];
  map.nodes.forEach(n => { if (n.readiness === 'base') { dist[n.id] = 0; prev[n.id] = null; fila.push(n.id); } });
  const feito = new Set();
  while (fila.length) {
    fila.sort((a, b) => dist[a] - dist[b]); const u = fila.shift(); if (feito.has(u)) continue; feito.add(u);
    if (u === destId) break;
    vizinhos(map, u).forEach(v => { const nd = dist[u] + custo[v]; if (dist[v] === undefined || nd < dist[v]) { dist[v] = nd; prev[v] = u; fila.push(v); } });
  }
  if (dist[destId] === undefined) return { destino: destId, caminho: [], minutos: 0, topicos: [], faltando: [], semCaminho: true };
  const caminho = []; let x = destId; while (x) { caminho.unshift(x); x = prev[x]; }
  const topicos = []; caminho.forEach(id => { if (ctx.nodesById[id].readiness !== 'base') ctx.topics.filter(t => t.node === id && dominio(ctx.state, t.id, ctx.hoje) < 0.6).forEach(t => topicos.push(t.id)); });
  return { destino: destId, caminho: caminho, minutos: dist[destId], topicos: topicos, faltando: dest.skills.filter(s => forcaHabilidade(ctx, s) < 0.3) };
}

// Força de uma habilidade = domínio médio (só o que você estudou) dos campos que a usam.
export function forcaHabilidade(ctx, skill) {
  const nos = ctx.map.nodes.filter(n => n.skills.indexOf(skill) >= 0); if (!nos.length) return 0;
  return nos.reduce((s, n) => s + dominioDoNo(ctx.state, ctx.topics, n.id, ctx.hoje), 0) / nos.length;
}

// Qual habilidade, se você treinar, reduz mais lacunas? Soma a lacuna dos campos que a usam (dividida entre as habilidades de cada campo).
export function habilidades(ctx) {
  const lac = {}; lacunas(ctx).forEach(l => { lac[l.id] = l.lacuna; });
  const nomes = {}; (ctx.map.skills || []).forEach(s => { nomes[s.id] = s.label; });
  const por = {};
  ctx.map.nodes.forEach(n => n.skills.forEach(sk => {
    const r = por[sk] = por[sk] || { skill: sk, nome: nomes[sk] || sk, nos: [], pontos: 0, forca: 0 };
    const l = lac[n.id] || 0; r.nos.push(n.id); r.pontos += l / n.skills.length;
  }));
  return Object.keys(por).map(k => { por[k].forca = forcaHabilidade(ctx, k); return por[k]; }).sort((a, b) => b.pontos - a.pontos);
}

// Quando cada campo "abre" ou "fecha": a data mais próxima entre as vagas ligadas a ele.
export function tempo(ctx) {
  const out = {};
  ctx.map.nodes.forEach(n => {
    let melhor = null;
    oppsAbertasDoNo(ctx, n.id).forEach(o => {
      [['abre', o.opensAt], ['fecha', o.deadline]].forEach(p => {
        if (!p[1]) return; const dias = daysBetween(ctx.hoje, p[1]); if (dias < 0) return;
        if (!melhor || dias < melhor.dias) melhor = { dias: dias, data: p[1], tipo: p[0], org: o.org, oppId: o.id };
      });
    });
    if (melhor) out[n.id] = melhor;
  });
  return out;
}
/* EOF:mapa-calc */
