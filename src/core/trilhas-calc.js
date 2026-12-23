// trilhas-calc.js — estações de cada trilha (tópicos em ordem de pré-requisito), progresso, próxima estação e relevância.
import { TRILHAS } from '../data/trilhas.js';
import { dominio, estagio } from './mastery.js';
import { estadoDoCurso, todosCursos } from './cursos.js';
import { abertas } from './mapa-calc.js';
import { noEmFoco, pesosDeObjetivo } from './foco.js';

export const DOMINIO_FIRME = 0.6;

// Ordena tópicos respeitando pré-requisitos (quando estão na mesma trilha); empate = ordem dos campos.
export function ordenaPorPrereq(topicos) {
  const ids = new Set(topicos.map(t => t.id)), feito = new Set(), out = [];
  const visita = (t, pilha) => {
    if (feito.has(t.id) || pilha.has(t.id)) return; pilha.add(t.id);
    (t.prereqs || []).forEach(p => { if (ids.has(p)) visita(topicos.find(x => x.id === p), pilha); });
    feito.add(t.id); out.push(t);
  };
  topicos.forEach(t => visita(t, new Set()));
  return out;
}

export function estacoesDaTrilha(ctx, tr) {
  const vistos = new Set(), tops = [];
  tr.nos.forEach(no => ctx.topics.filter(t => t.node === no).forEach(t => { if (!vistos.has(t.id)) { vistos.add(t.id); tops.push(t); } }));
  return ordenaPorPrereq(tops).map(t => {
    const dom = dominio(ctx.state, t.id, ctx.hoje);
    return { id: t.id, titulo: t.title, no: t.node, min: t.estMin, dom: dom, est: estagio(ctx.state, t.id, ctx.hoje), firme: dom >= DOMINIO_FIRME };
  });
}

export function resumoDaTrilha(ctx, tr) {
  const est = estacoesDaTrilha(ctx, tr);
  const tot = est.reduce((s, e) => s + e.min, 0) || 1;
  const feito = est.reduce((s, e) => s + e.min * Math.min(1, e.dom / DOMINIO_FIRME), 0);
  const faltaMin = Math.round(est.reduce((s, e) => s + (e.firme ? 0 : e.min * (1 - e.dom)), 0));
  const prox = est.find(e => !e.firme) || null;
  const nos = new Set(tr.nos), porCat = { concurso: 0, estagio: 0, universidade: 0 };
  ctx.opps.filter(o => abertas(o) && !o.espera && (o.mapNodes || []).some(id => nos.has(id))).forEach(o => { porCat[o.categoria] = (porCat[o.categoria] || 0) + 1; });
  const cursos = todosCursos(ctx.state).filter(c => tr.areas.indexOf(c.area) >= 0 && estadoDoCurso(ctx.state, c.id) !== 'feito')
    .sort((a, b) => tr.areas.indexOf(a.area) - tr.areas.indexOf(b.area) || (b.nota || 0) - (a.nota || 0)).slice(0, 3);
  return { trilha: tr, estacoes: est, progresso: Math.min(1, feito / tot), faltaMin: faltaMin, proxima: prox, firmes: est.filter(e => e.firme).length, porCat: porCat, cursos: cursos };
}

// Relevância para você: a trilha que você segue, as áreas de foco, as vagas abertas nas categorias que interessam e o destino do mapa.
export function trilhasOrdenadas(ctx) {
  const pesoCat = pesosDeObjetivo(ctx.state);
  return TRILHAS.map(tr => {
    const r = resumoDaTrilha(ctx, tr);
    const vagas = tr.serve.reduce((s, c) => s + (r.porCat[c] || 0) * (pesoCat[c] || 1), 0);
    const destino = ctx.state.destino && tr.nos.indexOf(ctx.state.destino) >= 0 ? 6 : 0;
    const iniciada = r.progresso > 0 && r.progresso < 1 ? 3 : 0;
    const foco = tr.nos.filter(n => noEmFoco(ctx, n)).length / tr.nos.length * 100; // a área em foco manda; a quantidade de vagas só desempata
    r.seguida = ctx.state.trilhaAtiva === tr.id;
    r.relevancia = vagas + destino + iniciada + foco + (r.seguida ? 1000 : 0);
    return r;
  }).sort((a, b) => b.relevancia - a.relevancia);
}
// A trilha que você segue; se não escolheu (ou já terminou), a mais útil agora.
export function trilhaAtiva(ctx) { const l = trilhasOrdenadas(ctx); return l.find(r => r.seguida && r.proxima) || l.find(r => r.proxima) || l[0]; }
// O que estudar hoje: revisão vencida primeiro, depois a próxima estação da trilha.
export function estudoDeHoje(ctx, revisoes) {
  const rev = (revisoes || []).filter(r => ctx.topicsById[r.topicId])[0], tr = trilhaAtiva(ctx);
  if (rev) return { tipo: 'revisao', topico: ctx.topicsById[rev.topicId], quantas: revisoes.length, trilha: tr };
  return tr && tr.proxima ? { tipo: 'estacao', topico: ctx.topicsById[tr.proxima.id], trilha: tr } : null;
}
/* EOF:trilhas-calc */
