// questoes.js — banco de questões (importado de uma IA), simulado cronometrado e correção que alimenta a revisão espaçada.
import { uid } from './util.js';
import { registrarQuestoes, registrarEstudo } from './mastery.js';
import { achaQuestao, todasQuestoes } from './aulas.js';
import { anotaQuestao } from './treino.js';

export const MAX_BANCO = 1500;

export function promptQuestoes(topicas, quantidade, programa) {
  return 'Crie ' + quantidade + ' questões de múltipla escolha no estilo de concursos públicos' + (programa ? ' (banca/edital: ' + programa + ')' : '') + ', sobre os tópicos abaixo. '
    + 'Responda SOMENTE com um JSON (lista), sem texto fora dele, neste formato: '
    + '[{"topicId":"<um id da lista>","enunciado":"...","alternativas":["...","...","...","..."],"gabarito":0,"comentario":"por que a correta está certa","banca":"opcional","ano":2024}]. '
    + '"gabarito" é a posição da alternativa correta (0 = primeira). Use 4 ou 5 alternativas, só uma correta, sem "todas as anteriores". '
    + 'Não invente números de lei nem trechos de edital; se não tiver certeza de um dado, formule a questão sobre o conceito. '
    + 'Tópicos (id: título):\n' + topicas.map(t => '- ' + t.id + ': ' + t.title).join('\n');
}

function chave(q) { return q.topicId + '|' + q.enunciado.toLowerCase().replace(/\s+/g, ' ').slice(0, 120); }

export function validaQuestoes(obj, topicsById) {
  const lista = Array.isArray(obj) ? obj : [obj], ok = [], erros = [];
  lista.forEach((q, i) => {
    const r = 'Questão ' + (i + 1) + ': ';
    if (!q || typeof q !== 'object') { erros.push(r + 'formato inválido.'); return; }
    if (!topicsById[q.topicId]) { erros.push(r + 'topicId "' + String(q.topicId).slice(0, 40) + '" não existe no app.'); return; }
    const en = String(q.enunciado || '').trim();
    if (en.length < 15 || en.length > 1500) { erros.push(r + 'enunciado vazio ou longo demais.'); return; }
    if (!Array.isArray(q.alternativas) || q.alternativas.length < 2 || q.alternativas.length > 5 || q.alternativas.some(a => typeof a !== 'string' || !a.trim() || a.length > 500)) { erros.push(r + 'precisa de 2 a 5 alternativas em texto.'); return; }
    if (!Number.isInteger(q.gabarito) || q.gabarito < 0 || q.gabarito >= q.alternativas.length) { erros.push(r + 'gabarito deve ser a posição (0, 1, 2…) de uma alternativa.'); return; }
    if (new Set(q.alternativas.map(a => a.trim().toLowerCase())).size !== q.alternativas.length) { erros.push(r + 'há alternativas repetidas.'); return; }
    ok.push({ id: uid('q'), topicId: q.topicId, enunciado: en, alternativas: q.alternativas.map(a => a.trim()), gabarito: q.gabarito,
      comentario: String(q.comentario || '').slice(0, 800), banca: String(q.banca || '').slice(0, 60), ano: Number.isInteger(q.ano) ? q.ano : null, origem: 'ia', conferida: false });
  });
  return { ok: ok, erros: erros };
}

export function importaQuestoes(state, novas) {
  const vistas = new Set(state.qbank.map(chave)); let entrou = 0, repetidas = 0;
  novas.forEach(q => {
    if (vistas.has(chave(q))) { repetidas++; return; }
    if (state.qbank.length >= MAX_BANCO) return;
    vistas.add(chave(q)); state.qbank.push(q); entrou++;
  });
  return { entrou: entrou, repetidas: repetidas };
}

export function resumoDoBanco(state, topicsById) {
  const por = {}; state.qbank.forEach(q => { por[q.topicId] = (por[q.topicId] || 0) + 1; });
  return { total: state.qbank.length, porTopico: Object.keys(por).filter(id => topicsById[id]).map(id => ({ id: id, n: por[id] })).sort((a, b) => b.n - a.n) };
}

// Sorteio com prioridade: tópicos com revisão vencida e questões que você nunca viu; `sorteio` injetável para testes.
export function montaSimulado(state, n, topicIds, sorteio) {
  const rnd = sorteio || Math.random, vistas = new Set(state.simulados.flatMap(s => s.vistas || []));
  let pool = todasQuestoes(state).filter(q => !topicIds || !topicIds.length || topicIds.indexOf(q.topicId) >= 0);
  pool = pool.map(q => ({ q: q, p: (vistas.has(q.id) ? 0 : 1) + rnd() })).sort((a, b) => b.p - a.p).slice(0, n).map(x => x.q);
  return pool.map(q => q.id);
}

// `op.prova` (simulado de edital): questão em branco não conta contra o domínio do tópico, e só os `op.maxRevisao` tópicos com mais erro entram na revisão.
export function corrigeSimulado(state, ids, respostas, segundos, hoje, op) {
  const porTopico = {}, detalhe = [], prova = op && op.prova;
  ids.forEach(id => {
    const q = achaQuestao(state, id); if (!q) return;
    const r = respostas[id], branco = r === undefined, acertou = r === q.gabarito; if (!branco) anotaQuestao(state, id, acertou, hoje);
    detalhe.push({ id: id, resp: branco ? null : r, acertou: acertou }); if (branco && prova) return;
    const t = porTopico[q.topicId] = porTopico[q.topicId] || { acertos: 0, total: 0 };
    t.total++; if (acertou) t.acertos++;
  });
  let errados = Object.keys(porTopico).filter(t => porTopico[t].acertos < porTopico[t].total);
  if (op && op.maxRevisao) errados = errados.sort((a, b) => (porTopico[b].total - porTopico[b].acertos) - (porTopico[a].total - porTopico[a].acertos)).slice(0, op.maxRevisao);
  Object.keys(porTopico).forEach(tid => registrarQuestoes(state, tid, porTopico[tid].acertos, porTopico[tid].total, hoje));
  // errou algo do tópico: a revisão espaçada volta mais cedo (uma vez por tópico e simulado, sem somar minutos de estudo)
  errados.forEach(tid => registrarEstudo(state, tid, 0, 1, hoje, 'erro'));
  const acertos = detalhe.filter(d => d.acertou).length;
  const reg = { id: uid('sim'), date: hoje, n: detalhe.length, acertos: acertos, segundos: Math.round(segundos), vistas: ids.slice(), porTopico: porTopico };
  if (prova) reg.prova = prova(detalhe);
  state.simulados.push(reg); if (state.simulados.length > 60) state.simulados.shift();
  return { reg: reg, detalhe: detalhe, errados: errados };
}
/* EOF:questoes */
