// calmo.js — Hoje calmo: uma ação com porquê, primeiro passo de 2 min, saída digna ("Não hoje") e reentrada depois de dias parados.
import { addDays, daysBetween } from './util.js';
import { revisoesVencidas, dominio } from './mastery.js';
import { aderencia } from './score.js';

export const DIAS_REENTRADA = 3;      // parado há 3 dias ou mais → reentrada leve
export const MAX_REV_DIA = 3;         // revisões vencidas mostradas por dia
export const MOTIVOS_ADIA = { cansado: 'Estou cansado', tempo: 'Sem tempo hoje', sentido: 'Não faz sentido agora' };

// Último dia com atividade real (estudo, curso, questões ou bloco concluído).
export function ultimaAtividade(state) {
  let u = null;
  const ve = d => { if (d && (!u || d > u)) u = d; };
  (state.studyLog || []).forEach(l => ve(l.date)); (state.cursoLog || []).forEach(l => ve(l.date)); (state.quizLog || []).forEach(q => ve(q.date));
  return u;
}

export function modoReentrada(ctx) {
  const u = ultimaAtividade(ctx.state);
  if (!u) return null;
  const dias = daysBetween(u, ctx.hoje);
  const leve = ctx.state.reentrada && ctx.state.reentrada.ate >= ctx.hoje;
  if (dias < DIAS_REENTRADA && !leve) return null;
  return { dias: dias, ultima: u, leve: !!leve, ate: leve ? ctx.state.reentrada.ate : null };
}
export function iniciaReentrada(state, hoje) { state.reentrada = { de: hoje, ate: addDays(hoje, DIAS_REENTRADA - 1) }; }

// Peso de cada tópico nos editais-alvo (maior peso de disciplina onde aparece).
export function pesoDosTopicos(ctx) {
  const p = {};
  ctx.alvos.forEach(e => (e.programa || []).forEach(d => d.topics.forEach(id => { p[id] = Math.max(p[id] || 0, d.peso || 1); })));
  return p;
}

// Só as revisões que cabem hoje: mais pesadas no edital primeiro; o resto espera sem virar "atraso".
export function revisoesDoDia(ctx) {
  const peso = pesoDosTopicos(ctx);
  return revisoesVencidas(ctx.state, ctx.hoje).filter(r => ctx.topicsById[r.topicId])
    .sort((a, b) => (peso[b.topicId] || 0) - (peso[a.topicId] || 0) || (a.atraso || 0) - (b.atraso || 0)).slice(0, MAX_REV_DIA);
}

export function adiadoHoje(state, id, hoje) { return (state.adiamentos || []).some(a => a.id === id && a.date === hoje); }
export function adia(state, id, motivo, hoje) {
  if (!MOTIVOS_ADIA[motivo]) return false;
  state.adiamentos = (state.adiamentos || []).filter(a => a.date >= addDays(hoje, -60)); // guarda só 60 dias
  state.adiamentos.push({ id: String(id), motivo: motivo, date: hoje });
  return true;
}

// Até 3 razões curtas para o item estar em primeiro.
export function razoesDoItem(ctx, i) {
  const out = [], t = i.ref && ctx.topicsById[i.ref];
  const alvoDoTopico = t && ctx.alvos.find(e => (e.programa || []).some(d => d.topics.indexOf(t.id) >= 0));
  if (i.kind === 'srs') out.push('A revisão venceu: rever agora segura o que você já estudou.');
  if (i.kind === 'bloco') out.push('Faz parte do plano de hoje.');
  if (t) out.push('Seu domínio neste tópico está em ' + Math.round(dominio(ctx.state, t.id, ctx.hoje) * 100) + '%.');
  if (alvoDoTopico) out.push('Cai em ' + alvoDoTopico.titulo + (alvoDoTopico.examDate && alvoDoTopico.examDate >= ctx.hoje ? ' (prova em ' + daysBetween(ctx.hoje, alvoDoTopico.examDate) + ' dias).' : '.'));
  if (i.kind === 'opp') {
    const o = ctx.oppsById[i.ref];
    if (i.dias !== undefined) out.push(i.dias === 0 ? (o && o.deadlineHora ? 'O prazo é hoje, até ' + o.deadlineHora + '.' : 'O prazo é hoje: confira a hora no edital.') : 'O prazo é em ' + i.dias + (i.dias === 1 ? ' dia.' : ' dias.'));
    if (o) { out.push('Encaixe com seu perfil: ' + aderencia(o, ctx.state.weights).total + ' de 100.'); out.push('Status atual: ' + o.status + '.'); }
  }
  if (i.tipo === 'meta') out.push('Meta com data' + (i.dias !== undefined ? ' em ' + i.dias + ' dias' : '') + '.');
  if (i.tipo === 'academico') out.push('Entrega da faculdade' + (i.dias !== undefined ? ' em ' + i.dias + ' dias' : '') + '.');
  return out.slice(0, 3);
}

export function primeiroPasso(i) {
  if (i.kind === 'srs') return 'Sem olhar o material, escreva 3 coisas que lembra do tópico. Depois confira.';
  if (i.kind === 'bloco') return 'Abra o material e leia só os títulos e o resumo da primeira seção.';
  if (i.kind === 'opp') return 'Abra o edital ou a vaga e confira só o requisito de inscrição.';
  if (i.tipo === 'meta') return 'Faça a menor parte possível: uma unidade.';
  return 'Abra o arquivo da tarefa e escreva a primeira frase.';
}
/* EOF:calmo */
