// aulas.js — liga tópico → aula → questão → fonte. É a única porta de entrada do conteúdo: as telas não leem os arquivos de dados direto.
import { AULAS_LEGISLACAO } from '../data/aulas/legislacao.js';
import { AULAS_AGUA } from '../data/aulas/agua.js';
import { AULAS_QUALIDADE } from '../data/aulas/qualidade.js';
import { AULAS_POLUICAO } from '../data/aulas/poluicao.js';
import { AULAS_SOLO } from '../data/aulas/solo.js';
import { AULAS_GEO } from '../data/aulas/geo.js';
import { AULAS_DADOS } from '../data/aulas/dados.js';
import { AULAS_CAMPO } from '../data/aulas/campo.js';
import { AULAS_PUBLICO } from '../data/aulas/publico.js';
import { AULAS_GERAIS } from '../data/aulas/gerais.js';
import { FONTES, NIVEL_DO_TIPO } from '../data/fontes.js';
import { FONTES_ESTADO } from '../data/fontes-estado.js';
import { daysBetween } from './util.js';

export const AULAS = AULAS_LEGISLACAO.concat(AULAS_AGUA, AULAS_QUALIDADE, AULAS_POLUICAO, AULAS_SOLO, AULAS_GEO, AULAS_DADOS, AULAS_CAMPO, AULAS_PUBLICO, AULAS_GERAIS);
export const VALE_DIAS = 365; // depois disso, a aula avisa que a lei pode ter mudado
const aulaPorTopico = {};
AULAS.forEach(a => a.ids.forEach(id => { aulaPorTopico[id] = a; }));

// Fonte pronta para a tela. `st` vem do robô: ok, bloqueada (o site não abre para robô), quebrada ou '' (ainda não testada).
export function fonteDe(id) {
  const f = FONTES[id]; if (!f) return null; const e = FONTES_ESTADO.links[id] || [];
  return { id: id, titulo: f.t, curto: f.c, orgao: f.o, tipo: f.k, nivel: NIVEL_DO_TIPO[f.k], url: f.u, aviso: f.e || '', st: e[0] || '', em: e[1] || '' };
}
const comLocal = (f, l) => f.c + (l ? ', ' + l : '');
// `v` é a segunda fonte, onde o robô confirma o que uma fonte oficial fechada diz. `m` é o dia em que o lugar citado foi lido à mão.
// base: 'fonte' (está escrito lá), 'geral' (conhecimento da área, com material para conferir) ou 'conta' (sai de cálculo ou dedução).
function rotuloRef(q) {
  const f = q.f && FONTES[q.f];
  if (q.b === 'r') return 'Conta ou dedução' + (f ? '. Base: ' + comLocal(f, q.l) : '');
  return (q.b === 'a' ? 'Conhecimento da área. Para conferir: ' : '') + comLocal(f, q.l);
}
// O id da questão vem do `n` escrito na aula, nunca da posição na lista: assim o histórico de acertos não troca de questão. tests/questoes-ids.json trava os ids.
export const QUESTOES_PRONTAS = AULAS.flatMap(a => a.questoes.map(q => ({ id: 'ar:' + a.id + ':' + q.n, topicId: a.ids[0], enunciado: q.p, alternativas: q.a, gabarito: q.c, comentario: q.x, fonte: q.f || null, apoio: q.v || null, lida: q.m || null, base: q.b === 'a' ? 'geral' : q.b === 'r' ? 'conta' : 'fonte', ref: rotuloRef(q), origem: 'agroradar', conferida: true })));
const prontaPorId = {};
QUESTOES_PRONTAS.forEach(q => { prontaPorId[q.id] = q; });
const provadas = new Set(FONTES_ESTADO.provas);
export function questaoProvada(id) { return provadas.has(id.slice(3)); } // o robô achou o trecho citado no texto da fonte

export function aulaDe(topicId) { return aulaPorTopico[topicId] || null; }
export function questoesDaAula(a) { return a ? QUESTOES_PRONTAS.filter(q => q.topicId === a.ids[0]) : []; }
// Tópicos de uma trilha que têm questão pronta (a questão mora no primeiro tópico da aula).
export function topicosComQuestao(ctx, trilha) { const l = ctx.topics.filter(t => trilha.nos.indexOf(t.node) >= 0 && aulaPorTopico[t.id]).map(t => aulaPorTopico[t.id].ids[0]); return l.filter((x, i) => l.indexOf(x) === i); }
export function achaQuestao(state, id) { return prontaPorId[id] || state.qbank.find(q => q.id === id) || null; }
export function todasQuestoes(state) { return QUESTOES_PRONTAS.concat(state.qbank); }
export function aulaVelha(a, hoje) { return daysBetween(a.conferido, hoje) > VALE_DIAS; }
/* EOF:aulas */
