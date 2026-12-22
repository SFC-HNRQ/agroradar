// cursos.js (núcleo) — estado dos cursos (quero, fazendo, feito), tempo dedicado, nível do currículo e bloco pronto para o currículo.
import { CURSOS, AREAS_CURSO } from '../data/cursos.js';
import { uid, isISO, safeUrl, fmtBR } from './util.js';

export const ESTADOS_CURSO = ['quero', 'fazendo', 'feito'];
export const ROTULO_ESTADO = { quero: 'Quero fazer', fazendo: 'Fazendo', feito: 'Concluído' };
export const NIVEIS_CV = [3, 8, 16, 28, 44];
export const NOMES_CV = ['Base', 'Em construção', 'Competitivo', 'Forte', 'Destaque', 'Referência'];

export function todosCursos(state) { return CURSOS.concat(state.customCursos || []); }
// Filtro do catálogo: área, custo, andamento e busca (sem acento, todas as palavras), da maior nota para a menor.
const semAcentoCurso = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export function filtraCursos(state, f) {
  const termos = semAcentoCurso(f.busca).split(/\s+/).filter(Boolean), nomeArea = {};
  AREAS_CURSO.forEach(a => { nomeArea[a[0]] = a[1]; });
  return todosCursos(state).filter(c => {
    if ((f.area && c.area !== f.area) || (f.custo && c.custo !== f.custo) || (f.estado && estadoDoCurso(state, c.id) !== f.estado)) return false;
    if (!termos.length) return true;
    const txt = semAcentoCurso([c.titulo, c.org, c.agrega, c.cert, nomeArea[c.area]].join(' '));
    return termos.every(t => txt.indexOf(t) >= 0);
  }).sort((x, y) => (y.fonte === 'proprio' ? 1 : 0) - (x.fonte === 'proprio' ? 1 : 0) || y.nota - x.nota); // os seus primeiro
}

export function pontosDoCurso(c) { return Math.max(1, Math.round((c.nota || 6) / 2)); }
export function estadoDoCurso(state, id) { return (state.cursos[id] && state.cursos[id].st) || ''; }

export function marcaCurso(state, id, st, hoje) {
  if (!todosCursos(state).some(c => c.id === id)) return false;
  if (!st) { delete state.cursos[id]; return true; }
  if (ESTADOS_CURSO.indexOf(st) < 0) return false;
  const atual = state.cursos[id] || {};
  state.cursos[id] = { st: st, ini: atual.ini || (st !== 'quero' ? hoje : null), fim: st === 'feito' ? hoje : null, link: atual.link || '' };
  return true;
}

export function guardaLinkCertificado(state, id, url) {
  if (!state.cursos[id]) return false;
  state.cursos[id].link = url ? safeUrl(url) : ''; return true;
}

export function registraMinutosCurso(state, id, minutos, hoje) {
  const m = Math.round(Number(minutos)); if (!(m > 0) || m > 600) return false;
  if (!todosCursos(state).some(c => c.id === id)) return false;
  state.cursoLog.push({ id: uid('cl'), date: hoje, cursoId: id, minutes: m });
  if (!state.cursos[id]) state.cursos[id] = { st: 'fazendo', ini: hoje, fim: null, link: '' };
  else if (state.cursos[id].st === 'quero') { state.cursos[id].st = 'fazendo'; state.cursos[id].ini = hoje; }
  return true;
}

export function cursosFeitos(state) { return todosCursos(state).filter(c => estadoDoCurso(state, c.id) === 'feito'); }
export function minutosNoCurso(state, id) { return state.cursoLog.filter(l => l.cursoId === id).reduce((s, l) => s + l.minutes, 0); }

export function nivelDoCurriculo(state) {
  const pontos = cursosFeitos(state).reduce((s, c) => s + pontosDoCurso(c), 0);
  let nivel = 0; NIVEIS_CV.forEach((x, i) => { if (pontos >= x) nivel = i + 1; });
  const prox = nivel < NIVEIS_CV.length ? NIVEIS_CV[nivel] : null;
  return { nivel: nivel, nome: NOMES_CV[nivel], pontos: pontos, proximo: prox, falta: prox === null ? 0 : prox - pontos };
}

export function inglesFeito(state) { return cursosFeitos(state).some(c => c.area === 'ingles'); }

// O que fazer agora: o que já está em andamento primeiro; depois nota alta, grátis e prazo "agora". Inglês sobe enquanto você não tiver nenhum item de inglês concluído.
export function proximosCursos(state, n) {
  const ing = inglesFeito(state);
  return todosCursos(state).filter(c => estadoDoCurso(state, c.id) !== 'feito' && c.id !== 'cnh').map(c => {
    const e = estadoDoCurso(state, c.id);
    const p = c.nota + (c.quando === 'agora' ? 1 : c.quando === 'ate-formar' ? 0.4 : 0) + (c.custo === 'gratis' ? 0.6 : 0) + (c.area === 'ingles' && !ing ? 1.5 : 0) + (e === 'fazendo' ? 3 : e === 'quero' ? 0.8 : 0);
    return { c: c, p: p };
  }).sort((a, b) => b.p - a.p).slice(0, n || 3).map(x => x.c);
}

export function blocoCurriculo(state) {
  const feitos = cursosFeitos(state).filter(c => state.cursos[c.id] && state.cursos[c.id].fim);
  if (!feitos.length) return '';
  const ord = feitos.slice().sort((a, b) => state.cursos[b.id].fim < state.cursos[a.id].fim ? -1 : 1);
  return 'Cursos e Certificações\n' + ord.map(c => '- ' + c.titulo + ' | ' + c.org + ' | ' + fmtBR(state.cursos[c.id].fim).slice(3)).join('\n');
}

export function validaCursoProprio(f) {
  const erros = [], titulo = String(f.titulo || '').trim(), org = String(f.org || '').trim();
  if (titulo.length < 4) erros.push('Dê um nome ao curso.');
  if (!org) erros.push('Informe quem oferece o curso.');
  if (f.url && !safeUrl(f.url)) erros.push('O link precisa começar com https://.');
  if (!AREAS_CURSO.some(a => a[0] === f.area)) erros.push('Escolha uma área.');
  return erros;
}
export function novoCursoProprio(f) {
  return { id: uid('cp'), area: f.area, titulo: String(f.titulo).trim().slice(0, 120), org: String(f.org).trim().slice(0, 80), url: f.url ? safeUrl(f.url) : '', custo: ['gratis', 'pago', 'misto'].indexOf(f.custo) >= 0 ? f.custo : 'misto',
    horas: String(f.horas || '').slice(0, 30), nota: 6, quando: 'depois', fonte: 'proprio', agrega: String(f.agrega || 'Curso adicionado por você.').slice(0, 400) };
}
export function removeCursoProprio(state, id) {
  state.customCursos = state.customCursos.filter(c => c.id !== id); delete state.cursos[id]; state.cursoLog = state.cursoLog.filter(l => l.cursoId !== id);
}
export function dataIsoValida(s) { return isISO(s); }
/* EOF:cursos */
