// cursos-vagas.js — links externos que você guarda em cada curso, e a ligação entre cursos e vagas (manual ou sugerida pelas trilhas).
import { todosCursos, estadoDoCurso } from './cursos.js';
import { safeUrl } from './util.js';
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

// Categorias de vaga que as trilhas ligadas a uma área de curso preparam (ex.: área 'geo' → estágio e concurso).
function categoriasDaArea(area) {
  const cats = [];
  TRILHAS.forEach(t => { if ((t.areas || []).indexOf(area) >= 0) (t.serve || []).forEach(c => { if (cats.indexOf(c) < 0) cats.push(c); }); });
  return cats;
}

function vagasAbertas(ctx) { return (ctx.opps || []).filter(o => !o.arquivada); }

// Vagas sugeridas para um curso: as abertas cuja categoria é preparada pelas trilhas da área do curso, sem repetir as já ligadas.
export function vagasSugeridasDoCurso(ctx, curso, max) {
  const cats = categoriasDaArea(curso.area), ligadas = vinculosDoCurso(ctx.state, curso.id);
  return vagasAbertas(ctx).filter(o => cats.indexOf(o.categoria) >= 0 && ligadas.indexOf(o.id) < 0).slice(0, max || 3);
}

// Cursos de uma vaga: os que você ligou e os sugeridos (áreas das trilhas que preparam a categoria da vaga), sem concluídos.
export function cursosDaVaga(ctx, oppId, max) {
  const state = ctx.state, o = (ctx.opps || []).find(x => x.id === oppId);
  const manuais = todosCursos(state).filter(c => vinculosDoCurso(state, c.id).indexOf(oppId) >= 0);
  if (!o) return { manuais: manuais, sugeridos: [] };
  const areas = [];
  TRILHAS.forEach(t => { if ((t.serve || []).indexOf(o.categoria) >= 0) (t.areas || []).forEach(a => { if (areas.indexOf(a) < 0) areas.push(a); }); });
  const sugeridos = todosCursos(state).filter(c => areas.indexOf(c.area) >= 0 && estadoDoCurso(state, c.id) !== 'feito' && manuais.indexOf(c) < 0);
  return { manuais: manuais, sugeridos: sugeridos.slice(0, max || 3) };
}
/* EOF:cursos-vagas */
