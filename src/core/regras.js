// regras.js — o "Butler" do AgroRadar: regras quando → se → então, cada uma pode ser ligada ou desligada em Você.
import { daysBetween, diasPrazo } from './util.js';
import { STATUSES } from '../data/catalog.js';

export const COLUNAS = ['No Radar', 'Preparando', 'Inscrito', 'Entrevista/Prova', 'Aprovado', 'Encerrada'];
export const LIMITES = { Preparando: 5 };
export const REGRAS = [
  { id: 'modelo', nome: 'Ao mover para Preparando, aplicar o modelo de checklist do tipo da vaga' },
  { id: 'inscrito', nome: 'Ao mover para Inscrito com data de prova, criar o alvo de estudo e o plano' },
  { id: 'alerta3', nome: 'Avisar em Hoje quando faltam 3 dias ou menos para o prazo' },
  { id: 'encerrar7', nome: 'Sugerir "Encerrada" quando o prazo passou há mais de 7 dias' },
  { id: 'aprovado', nome: 'Ao mover para Aprovado, comemorar e concluir a meta ligada à vaga' }
];
export const MODELOS = {
  concurso: ['Ler o edital inteiro e marcar o conteúdo programático', 'Pagar a taxa de inscrição e guardar o comprovante', 'Separar os documentos exigidos', 'Fazer 2 simulados antes da prova'],
  'vaga-aberta': ['Adaptar o currículo à vaga', 'Escrever carta de apresentação curta', 'Revisar o LinkedIn', 'Enviar a candidatura pelo canal oficial'],
  trainee: ['Adaptar o currículo ao programa', 'Treinar as fases do processo (testes e dinâmica)', 'Enviar a candidatura pelo canal oficial'],
  'empregador-alvo': ['Mapear quem recruta na empresa', 'Adaptar o currículo', 'Enviar candidatura espontânea'],
  bolsa: ['Contatar o orientador ou a coordenação', 'Preparar o projeto ou plano de trabalho', 'Separar os documentos exigidos'],
  'pos-graduacao': ['Ler o edital e as linhas de pesquisa', 'Escolher o orientador e enviar e-mail', 'Preparar o projeto de pesquisa', 'Separar histórico e cartas de recomendação']
};

export const ativa = (state, id) => state.rules[id] !== false;
export const colunaDe = status => (status === 'Descartada' ? 'Encerrada' : status);

export function registraHistorico(state, id, texto, hoje) {
  const o = state.oppOverlay[id] = state.oppOverlay[id] || {};
  o.history = (o.history || []).concat([{ d: hoje, t: texto }]).slice(-30);
}

export function programaDoOpp(opp, topics) {
  const nos = opp.mapNodes || [], por = {};
  topics.filter(t => nos.indexOf(t.node) >= 0).forEach(t => { (por[t.discipline] = por[t.discipline] || []).push(t.id); });
  const discs = Object.keys(por); if (!discs.length) return [];
  const base = Math.floor(100 / discs.length);
  return discs.map((d, i) => ({ disc: d, peso: base + (i === 0 ? 100 - base * discs.length : 0), topics: por[d] }));
}

export function mudaStatus(state, ctx, opp, novo) {
  const r = { msgs: [], replan: false, celebra: false };
  if (STATUSES.indexOf(novo) < 0 || novo === opp.status) return r;
  const de = opp.status, hoje = ctx.hoje;
  const ov = state.oppOverlay[opp.id] = state.oppOverlay[opp.id] || {};
  ov.status = novo; registraHistorico(state, opp.id, 'Movida de ' + de + ' para ' + novo, hoje);
  if (novo === 'Preparando' && ativa(state, 'modelo') && !ov.modeloAplicado) {
    const atual = (ov.checklist || opp.checklist || []).map(c => Object.assign({}, c));
    const tem = new Set(atual.map(c => c.text.toLowerCase()));
    const novos = (MODELOS[opp.kind] || []).filter(t => !tem.has(t.toLowerCase()));
    ov.checklist = atual.concat(novos.map(t => ({ text: t, done: false }))); ov.modeloAplicado = true;
    if (novos.length) r.msgs.push(novos.length + ' passos do modelo adicionados ao checklist.');
  }
  if (novo === 'Inscrito' && opp.examDate && ativa(state, 'inscrito')) {
    const real = ctx.editais && ctx.editais.find(e => e.prova && e.oppId === opp.id), id = real && !ctx.editaisById['opp-' + opp.id] ? real.id : 'opp-' + opp.id; // edital lido de verdade vale mais que o programa estimado
    if (!ctx.editaisById[id]) {
      const programa = programaDoOpp(opp, ctx.topics);
      if (programa.length) { state.customEditais.push({ id: id, titulo: opp.org + ' — ' + opp.role, banca: opp.banca || '', oppId: opp.id, examDate: opp.examDate, deadline: opp.deadline || null, programa: programa }); }
      else r.msgs.push('Não consegui montar o programa de estudo: a vaga não está ligada a campos com tópicos.');
    }
    if (ctx.editaisById[id] || state.customEditais.some(e => e.id === id)) { if (state.targets.indexOf(id) < 0) state.targets.push(id); r.replan = true; r.msgs.push('Alvo de estudo criado e plano gerado até a prova.'); }
  }
  if (novo === 'Aprovado' && ativa(state, 'aprovado')) {
    state.goals.forEach(g => { if (g.oppId === opp.id) g.done = true; });
    r.celebra = true; r.msgs.push('Aprovado! Parabéns.');
  }
  if (LIMITES[novo]) {
    const n = ctx.opps.filter(o => o.id !== opp.id && o.status === novo && !o.arquivada).length + 1;
    if (n > LIMITES[novo]) r.msgs.push('Atenção: ' + n + ' em "' + novo + '" (limite ' + LIMITES[novo] + '). Foque em poucas candidaturas bem feitas.');
  }
  return r;
}

export function alertasPrazo(ctx) {
  if (!ativa(ctx.state, 'alerta3') || (ctx.state.avisos || {}).ligado === false) return [];
  return ctx.opps.filter(o => o.deadline && !o.espera && ['No Radar', 'Preparando'].indexOf(o.status) >= 0 && !o.arquivada).map(o => ({ o: o, dias: diasPrazo(o, ctx.hoje, ctx.agora) })).filter(x => x.dias >= 0 && x.dias <= 3).sort((a, b) => a.dias - b.dias);
}
export function sugestoesEncerrar(ctx) {
  if (!ativa(ctx.state, 'encerrar7')) return [];
  return ctx.opps.filter(o => o.deadline && ['No Radar', 'Preparando'].indexOf(o.status) >= 0 && !o.arquivada && daysBetween(o.deadline, ctx.hoje) > 7);
}
export function novaEtiqueta(txt) { return String(txt || '').trim().toLowerCase().replace(/\s+/g, ' ').slice(0, 20); }
/* EOF:regras */
