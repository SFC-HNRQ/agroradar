// sanea.js — limpa o estado vindo de fora (disco, backup, localStorage): descarta o que não tem o formato esperado.
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const ehObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const ehTxt = (v, max) => typeof v === 'string' && v.length <= (max || 300);
const ehNum = v => typeof v === 'number' && isFinite(v);
const ehData = v => typeof v === 'string' && ISO.test(v) && !isNaN(Date.parse(v + 'T00:00:00Z'));
const ESTADOS_OK = ['quero', 'fazendo', 'feito'];

// Regras por coleção: cada função diz se o item é aceitável.
const ITENS = {
  plan: b => ehObj(b) && ehTxt(b.id) && ehData(b.date) && ehNum(b.min),
  studyLog: l => ehObj(l) && ehData(l.date) && ehTxt(l.topicId) && ehNum(l.minutes),
  quizLog: q => ehObj(q) && ehData(q.date) && ehTxt(q.topicId) && ehNum(q.hits) && ehNum(q.total),
  events: e => ehObj(e) && ehTxt(e.id) && ehData(e.date) && ehTxt(e.titulo, 400),
  goals: g => ehObj(g) && ehTxt(g.id) && ehTxt(g.titulo, 400),
  inbox: f => ehObj(f) && ehTxt(f.id),
  customOpps: f => ehObj(f) && ehTxt(f.id),
  customSpecs: f => ehObj(f) && ehTxt(f.id),
  customEditais: f => ehObj(f) && ehTxt(f.id),
  customCursos: c => ehObj(c) && ehTxt(c.id) && ehTxt(c.titulo, 400),
  cursoLog: l => ehObj(l) && ehData(l.date) && ehTxt(l.cursoId) && ehNum(l.minutes),
  adiamentos: a => ehObj(a) && ehTxt(a.id, 400) && ehData(a.date) && ehTxt(a.motivo, 20),
  simulados: s => ehObj(s) && ehData(s.date),
  qbank: q => ehObj(q) && ehTxt(q.id) && ehTxt(q.topicId) && ehTxt(q.enunciado, 3000) && Array.isArray(q.alternativas) && q.alternativas.length >= 2 && q.alternativas.length <= 6
    && q.alternativas.every(a => typeof a === 'string') && Number.isInteger(q.gabarito) && q.gabarito >= 0 && q.gabarito < q.alternativas.length
};
const LISTAS_TEXTO = ['blocked', 'targets', 'exploredNodes', 'radarDispensados', 'avisosVistos', 'focos', 'objetivos'];

// Devolve { ok: valor limpo, descartados: n } para uma coleção qualquer do estado.
export function saneiaColecao(nome, valor) {
  if (ITENS[nome]) { const l = Array.isArray(valor) ? valor : []; const ok = l.filter(ITENS[nome]); return { ok: ok, descartados: l.length - ok.length }; }
  if (nome === 'blocked') { const l = Array.isArray(valor) ? valor : []; const ok = l.filter(ehData); return { ok: ok, descartados: l.length - ok.length }; }
  if (LISTAS_TEXTO.indexOf(nome) >= 0) { const l = Array.isArray(valor) ? valor : []; const ok = l.filter(x => ehTxt(x, 200)); return { ok: ok, descartados: l.length - ok.length }; }
  if (nome === 'cursos') { // formato do app: { id: { st, ini, fim, link } }; aceita também o formato antigo { id: 'feito' }
    const o = ehObj(valor) ? valor : {}, ok = {}; let d = 0;
    Object.keys(o).forEach(k => {
      const v = o[k];
      if (k === '__proto__') { d++; return; }
      if (typeof v === 'string' && ESTADOS_OK.indexOf(v) >= 0) ok[k] = { st: v, ini: null, fim: null, link: '' };
      else if (ehObj(v) && ESTADOS_OK.indexOf(v.st) >= 0) ok[k] = { st: v.st, ini: ehData(v.ini) ? v.ini : null, fim: ehData(v.fim) ? v.fim : null, link: typeof v.link === 'string' ? v.link.slice(0, 500) : '' };
      else d++;
    });
    return { ok: ok, descartados: d };
  }
  if (nome === 'cursoLinks') { // { cursoId: [{ t, u }] }: links externos do próprio usuário por curso (só https)
    const o = ehObj(valor) ? valor : {}, ok = {}; let d = 0;
    Object.keys(o).forEach(k => {
      const l = Array.isArray(o[k]) ? o[k] : [];
      const bons = l.filter(x => ehObj(x) && ehTxt(x.t, 120) && ehTxt(x.u, 500) && /^https:\/\//.test(x.u)).slice(0, 20).map(x => ({ t: x.t, u: x.u }));
      d += l.length - bons.length;
      if (k !== '__proto__' && bons.length) ok[k] = bons; else if (k === '__proto__') d++;
    });
    return { ok: ok, descartados: d };
  }
  if (nome === 'cursoVinculos') { // { cursoId: [oppId] }: vagas que o usuário ligou ao curso
    const o = ehObj(valor) ? valor : {}, ok = {}; let d = 0;
    Object.keys(o).forEach(k => {
      const l = Array.isArray(o[k]) ? o[k] : [];
      const bons = l.filter(x => ehTxt(x, 200)).slice(0, 30);
      d += l.length - bons.length;
      if (k !== '__proto__' && bons.length) ok[k] = bons; else if (k === '__proto__') d++;
    });
    return { ok: ok, descartados: d };
  }
  if (nome === 'topicos') { // { topicId: { nota, links: [{ t, u }] } }: anotações e links do próprio usuário
    const o = ehObj(valor) ? valor : {}, ok = {}; let d = 0;
    Object.keys(o).forEach(k => {
      if (k === '__proto__' || !ehObj(o[k])) { d++; return; }
      const nota = typeof o[k].nota === 'string' ? o[k].nota.slice(0, 4000) : '', links = (Array.isArray(o[k].links) ? o[k].links : []).filter(x => ehObj(x) && ehTxt(x.t, 120) && ehTxt(x.u, 500) && /^https:\/\//.test(x.u)).slice(0, 12).map(x => ({ t: x.t, u: x.u }));
      if (nota || links.length) ok[k] = { nota: nota, links: links };
    });
    return { ok: ok, descartados: d };
  }
  if (nome === 'qhist') { // { questaoId: { ok, d, n } }: última resposta em cada questão
    const o = ehObj(valor) ? valor : {}, ok = {}; let d = 0;
    Object.keys(o).forEach(k => { const x = o[k]; if (k === '__proto__' || k.length > 120 || !ehObj(x) || !/^\d{4}-\d\d-\d\d$/.test(x.d)) { d++; return; } ok[k] = { ok: x.ok ? 1 : 0, d: x.d, n: x.n > 0 && x.n < 1e5 ? Math.round(x.n) : 1 }; });
    return { ok: ok, descartados: d };
  }
  if (nome === 'avisos') { // preferências de aviso: { ligado, tipos: { prazo, prova, estudo, radar }, dias: [7, 3, 1, 0] }
    const o = ehObj(valor) ? valor : {}, ok = {};
    if (typeof o.ligado === 'boolean') ok.ligado = o.ligado;
    if (ehObj(o.tipos)) { ok.tipos = {}; ['prazo', 'prova', 'estudo', 'radar'].forEach(t => { if (typeof o.tipos[t] === 'boolean') ok.tipos[t] = o.tipos[t]; }); }
    if (Array.isArray(o.dias)) ok.dias = [7, 3, 1, 0].filter(d => o.dias.indexOf(d) >= 0);
    return { ok: ok, descartados: 0 };
  }
  if (nome === 'mastery') {
    const o = ehObj(valor) ? valor : {}, ok = {}; let d = 0;
    Object.keys(o).forEach(k => { if (k !== '__proto__' && ehObj(o[k])) ok[k] = o[k]; else d++; });
    return { ok: ok, descartados: d };
  }
  return { ok: valor, descartados: 0 };
}
export const COLECOES_SANEADAS = Object.keys(ITENS).concat(LISTAS_TEXTO, ['cursos', 'mastery', 'cursoLinks', 'cursoVinculos', 'avisos', 'topicos', 'qhist']);
/* EOF:sanea */
