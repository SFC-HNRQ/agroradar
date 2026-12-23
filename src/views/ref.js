// ref.js — de onde saiu cada resposta, com link para abrir o material inteiro. Usado no treino, no simulado, na prova e nas aulas.
import { esc, safeUrl, fmtBR } from '../core/util.js';
import { fonteDe, questaoProvada } from '../core/aulas.js';

// Página pública com todas as fontes, gerada a cada versão (tools/fontes-doc.mjs).
export const PAGINA_FONTES = 'https://sfc-hnrq.github.io/agroradar/fontes.html';
const linkDe = (f, texto) => '<a href="' + esc(safeUrl(f.url)) + '" target="_blank" rel="noopener noreferrer">' + esc(texto) + ' ↗</a>';

export function refDaQuestao(q) {
  if (!q.conferida) return 'Questão da sua IA, não conferida.';
  const f = q.fonte && fonteDe(q.fonte); if (!f) return esc(q.ref || '');
  const local = q.ref.slice(q.ref.indexOf(f.curto)), l = linkDe(f, local);
  if (q.base === 'conta') return 'Conta ou dedução. Base: ' + l;
  if (q.base === 'geral') return 'Conhecimento da área. Para conferir: ' + l;
  const a = q.apoio && fonteDe(q.apoio), ok = t => ' <span class="ref-ok">' + t + '</span>';
  return 'Está na fonte: ' + l + (questaoProvada(q.id) ? (a ? '. Confirmado em ' + linkDe(a, a.curto) : ok('trecho achado')) : q.lida ? ok('conferida à mão em ' + fmtBR(q.lida)) : '');
}

const SITUACAO = { bloqueada: 'O site não aceita robô: abra e confira.', navegador: 'Só abre no navegador: confira você mesmo.', quebrada: 'O link quebrou. Procure pelo título.', 'sem-resposta': 'O site não respondeu ao robô.' };
export function linhaFonte(par) {
  const f = fonteDe(par[0]); if (!f) return '';
  const nota = f.aviso || SITUACAO[f.st] || '';
  return '<li class="fo">' + linkDe(f, f.titulo) + '<span class="mut peq">' + esc(par[1]) + ' · ' + esc(f.orgao) + (nota ? '. ' + esc(nota) : '') + '</span></li>';
}
export const linkFontes = () => '<a href="' + PAGINA_FONTES + '" target="_blank" rel="noopener noreferrer">Todas as fontes do app ↗</a>';
/* EOF:ref */
