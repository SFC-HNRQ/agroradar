// cursos-vagas.js — links externos que você guarda em cada curso, e a ligação entre cursos e vagas (manual ou sugerida pelas trilhas).
import { todosCursos, estadoDoCurso } from './cursos.js';
import { safeUrl, prazoFechou, todayISO } from './util.js';
import { TRILHAS } from '../data/trilhas.js';

export const MAX_LINKS_CURSO = 20;
export const MAX_VAGAS_CURSO = 30;

export function linksDoCurso(state, id) { return (state.cursoLinks && state.cursoLinks[id]) || []; }

export function adicionaLinkCurso(state, id, titulo, url) {
  if (!todosCursos(state).some(c => c.id === id)) return 'Curso não encontrado.';
  const t = String(titulo || '').trim(), u = safeUrl(url);
  if (t.length < 2) return 'Dê um nome ao link.';
  if (!u) return 'O link precisa começar com https://.';
  const atuais = linksDoCurso(state, id);
  if (atuais.length >= MAX_LINKS_CURSO) return 'Este curso já tem ' + MAX_LINKS_CURSO + ' links. Tire um para adicionar outro.';
  state.cursoLinks = state.cursoLinks || {};
  state.cursoLinks[id] = atuais.concat([{ t: t.slice(0, 120), u: u.slice(0, 500) }]);
  return '';
}

export function removeLinkCurso(state, id, i) {
  const atuais = linksDoCurso(state, id);
  if (!(i >= 0 && i < atuais.length)) return false;
  const novos = atuais.filter((_, k) => k !== i);
  if (novos.length) state.cursoLinks[id] = novos; else delete state.cursoLinks[id];
  return true;
}

export function vinculosDoCurso(state, id) { return (state.cursoVinculos && state.cursoVinculos[id]) || []; }

// Liga ou desliga uma vaga (por id) a um curso. Devolve false se não houver o que mudar.
export function ligaCursoVaga(state, cursoId, oppId, ligar) {
  if (!todosCursos(state).some(c => c.id === cursoId)) return false;
  const id = String(oppId || '').slice(0, 200); if (!id) return false;
  state.cursoVinculos = state.cursoVinculos || {};
  const atuais = vinculosDoCurso(state, cursoId);
  if (ligar) {
    if (atuais.indexOf(id) >= 0 || atuais.length >= MAX_VAGAS_CURSO) return false;
    state.cursoVinculos[cursoId] = atuais.concat([id]);
  } else {
    if (atuais.indexOf(id) < 0) return false;
    const novos = atuais.filter(x => x !== id);
    if (novos.length) state.cursoVinculos[cursoId] = novos; else delete state.cursoVinculos[cursoId];
  }
  return true;
}

// Quanto uma trilha combina com uma vaga: serve à categoria dela e passa pelos mesmos campos do mapa.
function afinidade(trilha, o) {
  if ((trilha.serve || []).indexOf(o.categoria) < 0) return 0;
  return 1 + 3 * (trilha.nos || []).filter(n => (o.mapNodes || []).indexOf(n) >= 0).length;
}
const FORA_DO_JOGO = ['Encerrada', 'Descartada', 'Aprovado'];

// Vagas sugeridas para um curso: as abertas mais próximas da área dele, sem repetir as já ligadas.
export function vagasSugeridasDoCurso(ctx, curso, max) {
  const ligadas = vinculosDoCurso(ctx.state, curso.id), trilhas = TRILHAS.filter(t => (t.areas || []).indexOf(curso.area) >= 0);
  return (ctx.opps || []).filter(o => !o.arquivada && FORA_DO_JOGO.indexOf(o.status) < 0 && ligadas.indexOf(o.id) < 0 && !prazoFechou(o, ctx.hoje || todayISO(), ctx.agora))
    .map(o => ({ o: o, p: trilhas.reduce((m, t) => Math.max(m, afinidade(t, o)), 0) })).filter(x => x.p > 0).sort((a, b) => b.p - a.p).slice(0, max || 3).map(x => x.o);
}

// Cursos de uma vaga: os que você ligou e os sugeridos (o melhor de cada área das trilhas mais próximas da vaga), sem concluídos.
export function cursosDaVaga(ctx, oppId, max) {
  const state = ctx.state, o = (ctx.opps || []).find(x => x.id === oppId);
  const manuais = todosCursos(state).filter(c => vinculosDoCurso(state, c.id).indexOf(oppId) >= 0);
  if (!o) return { manuais: manuais, sugeridos: [] };
  const areas = [];
  TRILHAS.map(t => ({ t: t, p: afinidade(t, o) })).filter(x => x.p > 0).sort((a, b) => b.p - a.p).forEach(x => (x.t.areas || []).forEach(a => { if (areas.indexOf(a) < 0) areas.push(a); }));
  const peso = c => c.nota + (c.quando === 'agora' ? 1 : 0) + (c.custo === 'gratis' ? 0.5 : 0);
  const filas = areas.map(a => todosCursos(state).filter(c => c.area === a && estadoDoCurso(state, c.id) !== 'feito' && manuais.indexOf(c) < 0).sort((x, y) => peso(y) - peso(x)));
  const sugeridos = [], total = max || 3;
  for (let k = 0; sugeridos.length < total && filas.some(f => f.length > k); k++) filas.forEach(f => { if (f[k] && sugeridos.length < total) sugeridos.push(f[k]); });
  return { manuais: manuais, sugeridos: sugeridos };
}
/* EOF:cursos-vagas */
