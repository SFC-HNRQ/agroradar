// aulas.js — liga cada tópico à sua aula e junta as questões prontas com as que o usuário importou.
import { AULAS_LEIS } from '../data/aulas-leis.js';
import { AULAS_CAMPO } from '../data/aulas-campo.js';
import { AULAS_AGUA } from '../data/aulas-agua.js';
import { AULAS_DADOS } from '../data/aulas-dados.js';
import { AULAS_GESTAO } from '../data/aulas-gestao.js';
import { AULAS_GERAIS } from '../data/aulas-gerais.js';
import { daysBetween } from './util.js';

export const AULAS = AULAS_LEIS.concat(AULAS_CAMPO, AULAS_AGUA, AULAS_DADOS, AULAS_GESTAO, AULAS_GERAIS);
export const VALE_DIAS = 365; // depois disso, a aula avisa que a lei pode ter mudado
const aulaPorTopico = {};
AULAS.forEach(a => a.ids.forEach(id => { aulaPorTopico[id] = a; }));

export const QUESTOES_PRONTAS = AULAS.flatMap(a => a.questoes.map((q, i) => ({ id: 'ar:' + a.id + ':' + (i + 1), topicId: a.ids[0], enunciado: q[0], alternativas: q[1], gabarito: q[2], comentario: q[3], ref: q[4], origem: 'agroradar', conferida: true })));
const prontaPorId = {};
QUESTOES_PRONTAS.forEach(q => { prontaPorId[q.id] = q; });

export function aulaDe(topicId) { return aulaPorTopico[topicId] || null; }
export function questoesDaAula(a) { return a ? QUESTOES_PRONTAS.filter(q => q.topicId === a.ids[0]) : []; }
// Tópicos de uma trilha que têm questão pronta (a questão mora no primeiro tópico da aula).
export function topicosComQuestao(ctx, trilha) { const l = ctx.topics.filter(t => trilha.nos.indexOf(t.node) >= 0 && aulaPorTopico[t.id]).map(t => aulaPorTopico[t.id].ids[0]); return l.filter((x, i) => l.indexOf(x) === i); }
export function achaQuestao(state, id) { return prontaPorId[id] || state.qbank.find(q => q.id === id) || null; }
export function todasQuestoes(state) { return QUESTOES_PRONTAS.concat(state.qbank); }
export function aulaVelha(a, hoje) { return daysBetween(a.conferido, hoje) > VALE_DIAS; }
/* EOF:aulas */
