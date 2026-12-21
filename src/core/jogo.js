// jogo.js — gamificação sóbria: só conta estudo de verdade (nunca abrir o app). Tudo é calculado do histórico; nada de ranking.
import { addDays, mondayOf } from './util.js';
import { estagio } from './mastery.js';
import { cursosFeitos, inglesFeito } from './cursos.js';

export const META_REGA_MIN = 25;
export const NIVEIS_H = [1, 5, 15, 40, 100];
export const NOMES_NIVEL = ['Semente', 'Broto', 'Muda', 'Planta jovem', 'Planta firme', 'Árvore'];
export const ACESSORIOS = [
  { id: 'chapeu', nome: 'Chapéu de palha', nivel: 1 },
  { id: 'botas', nome: 'Botas de campo', nivel: 2 },
  { id: 'lupa', nome: 'Lupa de perito', nivel: 3 },
  { id: 'prancheta', nome: 'Prancheta', nivel: 4 },
  { id: 'capacete', nome: 'Capacete', nivel: 5 }
];

// Experiência e ouro: calculados do que você realmente fez (nada é dado por abrir o app). Só o ouro gasto e os itens comprados são guardados.
export const LOJA_OURO = [{ id: 'faixa', nome: 'Faixa dourada', preco: 25 }, { id: 'coroa', nome: 'Coroa', preco: 60 }];
export function xpTotal(state) {
  const soma = (a, f) => (a || []).reduce((s, x) => s + f(x), 0);
  return Math.round(soma(state.studyLog, l => l.minutes) + soma(state.cursoLog, l => l.minutes) + 2 * soma(state.quizLog, q => q.hits)
    + 100 * Object.keys(state.cursos || {}).filter(k => state.cursos[k] && (state.cursos[k].st || state.cursos[k]) === 'feito').length + 30 * (state.goals || []).filter(g => g.done).length);
}
export function nivelXp(state) {
  const xp = xpTotal(state), n = Math.floor(Math.sqrt(xp / 100)) + 1, ini = 100 * (n - 1) * (n - 1), fim = 100 * n * n;
  return { xp: xp, nivel: n, ini: ini, fim: fim, frac: (xp - ini) / (fim - ini) };
}
export function ouroGasto(state) { const g = state.game && Number(state.game.gasto); return g > 0 ? Math.floor(g) : 0; }
export function ouroDisponivel(state) { return Math.max(0, Math.floor(xpTotal(state) / 10) - ouroGasto(state)); }
export function itensComprados(state) { const c = state.game && state.game.comprados; return Array.isArray(c) ? c.filter(id => LOJA_OURO.some(i => i.id === id)) : []; }
export function compraItem(state, id) {
  const it = LOJA_OURO.find(i => i.id === id);
  if (!it) return { ok: false, msg: 'Item desconhecido.' };
  if (itensComprados(state).indexOf(id) >= 0) return { ok: false, msg: 'Você já tem este item.' };
  if (ouroDisponivel(state) < it.preco) return { ok: false, msg: 'Ouro insuficiente: faltam ' + (it.preco - ouroDisponivel(state)) + '.' };
  state.game.gasto = ouroGasto(state) + it.preco; state.game.comprados = itensComprados(state).concat(id); state.game.acessorio = id;
  return { ok: true, msg: it.nome + ' comprado.' };
}

export function minutosDoDia(state, d) {
  let s = 0; for (const l of state.studyLog) if (l.date === d) s += l.minutes;
  for (const l of state.cursoLog || []) if (l.date === d) s += l.minutes; return s;
}
export function horasTotais(state) { return (state.studyLog.reduce((s, l) => s + l.minutes, 0) + (state.cursoLog || []).reduce((s, l) => s + l.minutes, 0)) / 60; }

export function nivelDoBrotinho(state) {
  const h = horasTotais(state);
  let nivel = 0; NIVEIS_H.forEach((x, i) => { if (h >= x) nivel = i + 1; });
  const prox = nivel < NIVEIS_H.length ? NIVEIS_H[nivel] : null;
  return { nivel: nivel, nome: NOMES_NIVEL[nivel], horas: h, proximo: prox, falta: prox === null ? 0 : prox - h };
}
export function acessoriosLiberados(state) { const n = nivelDoBrotinho(state).nivel, ci = itensComprados(state); return ACESSORIOS.filter(a => a.nivel <= n).concat(LOJA_OURO.filter(i => ci.indexOf(i.id) >= 0)); }
export function acessorioEscolhido(state) {
  const id = state.game && state.game.acessorio;
  return acessoriosLiberados(state).some(a => a.id === id) ? id : '';
}

export function regasDaSemana(state, hoje) {
  const out = [];
  for (let k = 6; k >= 0; k--) { const d = addDays(hoje, -k), min = minutosDoDia(state, d); out.push({ data: d, min: min, gota: min >= META_REGA_MIN }); }
  return out;
}

// Sequência de dias regados. Um guarda-chuva por semana (segunda a domingo) perdoa um dia sem estudo. Hoje ainda sem estudo não quebra nada.
export function sequencia(state, hoje) {
  const todas = state.studyLog.concat(state.cursoLog || []);
  if (!todas.length) return { dias: 0, guardas: [] };
  const primeiro = todas.reduce((m, l) => l.date < m ? l.date : m, hoje);
  let d = minutosDoDia(state, hoje) >= META_REGA_MIN ? hoje : addDays(hoje, -1);
  let dias = 0; const usadas = new Set(), guardas = [];
  for (let i = 0; i < 400 && d >= primeiro; i++, d = addDays(d, -1)) {
    if (minutosDoDia(state, d) >= META_REGA_MIN) { dias++; continue; }
    const sem = mondayOf(d);
    if (usadas.has(sem)) break;
    usadas.add(sem); guardas.push(d);
  }
  return { dias: dias, guardas: guardas };
}

export function bandeiras(ctx) {
  const { state, topics, hoje } = ctx, por = {};
  topics.forEach(t => { (por[t.node] = por[t.node] || []).push(t); });
  const set = new Set();
  Object.keys(por).forEach(n => { if (por[n].every(t => estagio(state, t.id, hoje) >= 3)) set.add(n); });
  return set;
}
// Campos com tópicos ainda intocados e nunca abertos no mapa ficam sob névoa.
export function nevoa(ctx) {
  const { state, topics, hoje } = ctx, set = new Set(), vistos = new Set(state.exploredNodes || []);
  const tem = {};
  topics.forEach(t => { tem[t.node] = (tem[t.node] || 0) + (estagio(state, t.id, hoje) > 0 ? 1 : 0); });
  Object.keys(tem).forEach(n => { if (!tem[n] && !vistos.has(n)) set.add(n); });
  return set;
}

function semana(state, hoje) { const de = mondayOf(hoje), ate = addDays(de, 6); return { de: de, ate: ate }; }

export function missoesDaSemana(state, hoje) {
  const { de, ate } = semana(state, hoje);
  const logs = state.studyLog.filter(l => l.date >= de && l.date <= ate);
  const dias = new Set(logs.filter(l => l.minutes >= 10).map(l => l.date)).size;
  const revisoes = new Set(logs.filter(l => l.kind === 'revisao').map(l => l.topicId)).size;
  const questoes = state.quizLog.filter(q => q.date >= de && q.date <= ate).reduce((s, q) => s + q.total, 0);
  const mk = (id, titulo, atual, meta) => ({ id: id, titulo: titulo, atual: Math.min(atual, meta), meta: meta, feita: atual >= meta });
  const minCurso = (state.cursoLog || []).filter(l => l.date >= de && l.date <= ate).reduce((s, l) => s + l.minutes, 0);
  return [mk('dias', 'Estudar em 4 dias da semana', dias, 4), mk('revisoes', 'Revisar 5 tópicos diferentes', revisoes, 5), mk('questoes', 'Resolver 20 questões', questoes, 20), mk('curso', 'Avançar 60 min em um curso ou inglês', minCurso, 60)];
}

export const SELOS = [
  { id: 'primeira', nome: 'Primeira semente', dica: 'Registre seu primeiro estudo.', ok: c => c.state.studyLog.length > 0 },
  { id: 'tres', nome: 'Três dias seguidos', dica: 'Regue 3 dias em sequência.', ok: c => sequencia(c.state, c.hoje).dias >= 3 },
  { id: 'sete', nome: 'Semana inteira', dica: 'Sequência de 7 dias.', ok: c => sequencia(c.state, c.hoje).dias >= 7 },
  { id: 'h15', nome: '15 horas', dica: 'Acumule 15 h de estudo.', ok: c => horasTotais(c.state) >= 15 },
  { id: 'h40', nome: '40 horas', dica: 'Acumule 40 h de estudo.', ok: c => horasTotais(c.state) >= 40 },
  { id: 'h100', nome: '100 horas', dica: 'Acumule 100 h de estudo.', ok: c => horasTotais(c.state) >= 100 },
  { id: 'planta', nome: 'Primeira planta', dica: 'Leve um tópico ao estágio planta.', ok: c => c.topics.some(t => estagio(c.state, t.id, c.hoje) >= 3) },
  { id: 'brotos', nome: 'Dez brotos', dica: 'Tenha 10 tópicos em broto ou mais.', ok: c => c.topics.filter(t => estagio(c.state, t.id, c.hoje) >= 2).length >= 10 },
  { id: 'q50', nome: '50 questões', dica: 'Resolva 50 questões.', ok: c => c.state.quizLog.reduce((s, q) => s + q.total, 0) >= 50 },
  { id: 'bandeira', nome: 'Campo conquistado', dica: 'Todos os tópicos de um campo em planta.', ok: c => bandeiras(c).size > 0 },
  { id: 'revisor', nome: 'Revisor', dica: 'Faça 10 revisões espaçadas.', ok: c => c.state.studyLog.filter(l => l.kind === 'revisao').length >= 10 },
  { id: 'cert1', nome: 'Primeiro certificado', dica: 'Conclua um curso da aba Cursos.', ok: c => cursosFeitos(c.state).length >= 1 },
  { id: 'cert3', nome: 'Três cursos', dica: 'Conclua 3 cursos.', ok: c => cursosFeitos(c.state).length >= 3 },
  { id: 'ingles', nome: 'Inglês em dia', dica: 'Conclua um item de inglês (teste ou curso).', ok: c => inglesFeito(c.state) },
  { id: 'preciso', nome: 'Mira certa', dica: '80% de acertos com 30 questões ou mais.', ok: c => { const t = c.state.quizLog.reduce((s, q) => s + q.total, 0), a = c.state.quizLog.reduce((s, q) => s + q.hits, 0); return t >= 30 && a / t >= 0.8; } }
];
// Selo ganho fica ganho (com data), mesmo que a condição deixe de valer depois.
export function selosDoUsuario(ctx) {
  const g = (ctx.state.game && ctx.state.game.selos) || {};
  return SELOS.map(s => ({ id: s.id, nome: s.nome, dica: s.dica, ganho: !!g[s.id] || !!s.ok(ctx), data: g[s.id] || null }));
}
export function registraSelos(state, ctx) {
  if (!state.game) return [];
  const g = state.game.selos = state.game.selos || {}, novos = [];
  SELOS.forEach(s => { if (!g[s.id] && s.ok(ctx)) { g[s.id] = ctx.hoje; novos.push(s.nome); } });
  return novos;
}
export function jogoLigado(state) { return !(state.game && state.game.sobrio); }
/* EOF:jogo */
