// acoes-treino.js — treinar questões com correção na hora (do tópico, misturadas ou só as que errou).
import { AULAS, aulaDe, questoesDaAula, achaQuestao, topicosComQuestao } from './core/aulas.js';
import { trilhaAtiva } from './core/trilhas-calc.js';
import { montaMistura, novoTreino, questoesErradas, fechaTreino } from './core/treino.js';

function abreTreino(e, ids, topicId, titulo) {
  if (!ids.length) return { msg: 'Nenhuma questão aqui ainda.' };
  const volta = e.ui.painel || (e.ui.treino && e.ui.treino.volta) || null; // ao sair, reabre a folha de onde veio
  e.ui.painel = null; e.ui.treino = Object.assign(novoTreino(ids, topicId, titulo), { volta: volta }); return {};
}
function encerraTreino(e) {
  const t = e.ui.treino, s = e.ui.sessao, emSessao = !!(s && s.topicId === t.topicId), p = fechaTreino(e.state, t, e.ctx().hoje, emSessao);
  if (emSessao && p.feitas) e.ui.sessaoQuiz = { topicId: s.topicId, certas: p.certas, total: p.feitas };
  return p;
}

export const ACOES_TREINO = {
  'aula-copia': (d, e) => { const a = AULAS.find(x => x.id === d.id); if (a && a.codigo) e.copiar(a.codigo.texto); return { semRender: true }; },
  'treino-topico': (d, e) => { const t = e.ctx().topicsById[d.id], a = aulaDe(d.id); if (!t || !a) return {}; const ids = questoesDaAula(a).map(q => q.id);
    return abreTreino(e, ids.length <= 5 ? ids : montaMistura(e.state, 5, [a.ids[0]]), d.id, t.title); }, // aula com muitas questões: 5 por vez, erradas e nunca vistas primeiro
  'treino-mistura': (d, e) => abreTreino(e, montaMistura(e.state, Number(d.n) || 10, null), null, 'Questões misturadas'),
  'treino-trilha': (d, e) => { const c = e.ctx(), t = trilhaAtiva(c); return t ? abreTreino(e, montaMistura(e.state, 10, topicosComQuestao(c, t.trilha)), null, 'Trilha ' + t.trilha.titulo) : {}; },
  'treino-erros': (d, e) => abreTreino(e, questoesErradas(e.state).slice(0, 15), null, 'O que você errou'),
  'treino-resp': (d, e) => {
    const t = e.ui.treino, id = t && t.ids[t.i], q = id && achaQuestao(e.state, id), k = Number(d.k);
    if (!q || t.fim || t.resp[id] !== undefined || !(k >= 0 && k < q.alternativas.length)) return {}; // a primeira resposta é a que vale
    t.resp[id] = k; return { rola: '.tr-r' };
  },
  'treino-prox': (d, e) => {
    const t = e.ui.treino; if (!t || t.fim || t.resp[t.ids[t.i]] === undefined) return {};
    if (t.i < t.ids.length - 1) { t.i++; return { rola: '.treino .ses-h' }; }
    encerraTreino(e); t.fim = true; return { salva: true, rola: '.treino .ses-p' };
  },
  'treino-refaz': (d, e) => { const t = e.ui.treino; if (!t || !t.fim) return {}; const ids = t.ids.filter(id => { const q = achaQuestao(e.state, id); return q && q.gabarito !== t.resp[id]; }); return abreTreino(e, ids, t.topicId, t.titulo); },
  'treino-sai': (d, e) => {
    const t = e.ui.treino; if (!t) return {}; let n = 0; if (!t.fim) n = encerraTreino(e).feitas;
    e.ui.treino = null; e.ui.painel = t.volta; return n ? { salva: true, msg: n === 1 ? 'Guardei a questão que você respondeu.' : 'Guardei as ' + n + ' que você respondeu.' } : {};
  }
};
/* EOF:acoes-treino */
