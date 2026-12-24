// hoje.js — tela inicial: o que fazer agora, em ordem, e como estou indo.
import { esc, fmtBR, fmtCurto, nomeDia, diasTxt, daysBetween, addDays, hojeSaudacao } from '../core/util.js';
import { PROFILE } from '../data/catalog.js';
import { TIPOS, itensDaAgenda, filaDoDia, conflitos, itensDoDia } from '../core/agenda.js';
import { prontidaoEdital } from '../core/score.js';
import { diasSemBackup } from '../core/store.js';
import { minutosEstudados } from '../core/mastery.js';
import { spBrotinho, spBrotinhoVivo, spBarra, spIcone } from '../ui/sprites.js';
import { viewRegas } from './jogo.js';
import { acessorioEscolhido, jogoLigado, META_REGA_MIN } from '../core/jogo.js';
import { estudoDeHoje } from '../core/trilhas-calc.js';
import { spArea } from '../ui/sprites-mapa.js';
import { cartaoBoasVindas } from './boas-vindas.js';
import { viewRevisao } from './revisao.js';
import { revisaoPendente } from '../core/revisao.js';
import { alertasPrazo } from '../core/regras.js';
import { kChip, kSecao, kBotao, kAviso, kVazio, kPct } from '../ui/kit.js';
import { ritmoDaMeta } from '../core/metas.js';
import { razoesDoItem, primeiroPasso, modoReentrada, MOTIVOS_ADIA } from '../core/calmo.js';

function rotuloItem(i) { return TIPOS[i.tipo] || i.tipo; }

function linhaFila(i, destaque) {
  const quando = i.dias !== undefined ? diasTxt(i.dias) : i.min ? i.min + ' min' : '';
  const abrir = i.kind === 'srs' || i.kind === 'bloco' ? kBotao('Estudar', 'ir', { rota: 'estudar' }, destaque ? 'pri' : '')
    : i.kind === 'opp' ? kBotao('Abrir', 'painel', { tipo: 'opp', id: i.ref }) : kBotao('Feito', 'feito', { id: i.id, kind: i.kind, ref: i.ref });
  return '<div class="linha"><div class="l-e">' + kChip(rotuloItem(i), i.tipo === 'prazo' || i.tipo === 'prova' ? 'ac' : '') + '</div><div class="l-m"><div class="t">' + esc(i.titulo) + '</div><div class="mut peq">' + esc(quando) + '</div></div><div class="l-d">' + abrir + '</div></div>';
}

function poseDoDia(ctx) {
  const h = ctx.agora.getHours();
  if (h >= 23 || h < 5) return 'sono';
  if (alertasPrazo(ctx).length) return 'atento';
  if (minutosEstudados(ctx.state, ctx.hoje, ctx.hoje) >= 25) return 'feliz';
  return '';
}

export function viewHoje(ctx, ui) {
  if (ui.revisao) return viewRevisao(ctx, ui);
  const { state, hoje } = ctx;
  const itens = itensDaAgenda(ctx);
  const fila = filaDoDia(ctx, itens);
  const nome = ((state.perfil && state.perfil.nome) || PROFILE.displayName || '').trim().split(' ')[0];
  const proxProva = ctx.alvos.filter(e => e.examDate && e.examDate >= hoje).sort((a, b) => a.examDate < b.examDate ? -1 : 1)[0];
  const sub = fmtBR(hoje) + ' · ' + nomeDia(hoje) + (proxProva ? ' · prova em ' + daysBetween(hoje, proxProva.examDate) + ' dias' : '');
  let h = '<div class="topo">' + spBrotinhoVivo(5, poseDoDia(ctx), jogoLigado(state) ? acessorioEscolhido(state) : '') + '<div><h1>' + hojeSaudacao(ctx.agora) + (nome ? ', ' + esc(nome) : '') + '</h1><a class="hoje-cal" href="#/calendario" aria-label="' + esc('Abrir o calendário. ' + sub) + '">' + spIcone('calendario', 2) + '<span>' + esc(sub) + '</span></a></div></div>';

  // Avisos: só o mais importante aparece; os outros ficam em "ver mais".
  const avisos = [];
  const dBk = diasSemBackup(state, hoje);
  if (dBk > 14) avisos.push('<div class="aviso warn aviso-l">' + esc(dBk === Infinity ? 'Você ainda não fez backup. Seus dados ficam só neste navegador.' : 'Seu último backup foi há ' + dBk + ' dias.') + ' ' + kBotao('Fazer backup agora', 'backup', {}, 'peq') + '</div>');
  if (revisaoPendente(ctx.state, ctx.hoje)) avisos.push('<div class="aviso">Revisão da semana pendente. ' + kBotao('Começar (10 min)', 'revisao-abre', {}, 'peq') + '</div>');
  alertasPrazo(ctx).slice(0, 3).forEach(a => { avisos.push(kAviso(a.o.org + ': prazo ' + (a.dias === 0 ? 'é hoje' : 'em ' + diasTxt(a.dias).replace(/^em /, '')) + '. Status atual: ' + a.o.status + '.', 'warn')); });
  (ui.avisos || []).forEach(a => { avisos.push(kAviso(a.msg, 'warn')); });
  conflitos(ctx, itens, hoje, addDays(hoje, 7)).slice(0, 3).forEach(c => { avisos.push(kAviso(fmtCurto(c.date) + ': ' + c.msg, 'warn')); });

  const re = modoReentrada(ctx);
  if (!state.boasVindas && !(state.focos || []).length) h += cartaoBoasVindas();
  const estudoNaFrente = fila[0] && (fila[0].kind === 'srs' || fila[0].kind === 'bloco');
  if (!fila.length) h += cartaoEstudo(ctx) || kVazio('Nada urgente agora', 'Você está em dia. Se quiser, explore o mapa ou um curso.', kBotao('Abrir o mapa', 'ir', { rota: 'mapa' }, 'suave') + ' ' + kBotao('Ver cursos', 'ir', { rota: 'cursos' }, 'suave'));
  else {
    if (re && !re.leve) h += cartaoReentrada(re);
    h += cartaoFoco(ctx, ui, fila[0], re);
    if (!estudoNaFrente) h += cartaoEstudo(ctx);
    if (fila.length > 1 && !(re && !re.leve)) h += '<div class="hoje-depois">' + kSecao('Depois', fila.slice(1, 3).map(i => linhaFila(i)).join('')) + '</div>';
  }
  h += '<div class="hoje-regas">' + viewRegas(ctx) + '</div>'; // o placar vem depois da ação
  if (avisos.length) h += avisos[0];
  const restoFila = fila.length > 3 ? fila.slice(3) : [];
  h += '<p class="ver-mais">' + kBotao(ui.hojeMais ? 'Ver menos' : 'Ver mais' + (avisos.length > 1 ? ' (avisos, semana, metas)' : ' (semana, metas)'), 'hoje-mais', {}, 'suave peq') + '</p>';
  if (!ui.hojeMais) return h;

  avisos.slice(1).forEach(a => { h += a; });
  if (restoFila.length) h += kSecao('Também na fila', restoFila.slice(0, 8).map(i => linhaFila(i)).join(''));
  let faixa = '';
  for (let k = 0; k < 14; k++) {
    const d = addDays(hoje, k), its = itensDoDia(itens, d).filter(i => !i.done);
    const pts = its.slice(0, 5).map(i => '<i class="' + (i.tipo === 'prazo' || i.tipo === 'prova' ? 'f' : i.tipo === 'estudo' || i.tipo === 'revisao' ? 'e' : '') + '"></i>').join('');
    faixa += '<div class="dia' + (k === 0 ? ' hoje' : '') + '" data-act="painel" data-tipo="dia" data-id="' + d + '"><span>' + nomeDia(d).slice(0, 3) + '</span><b>' + d.slice(8) + '</b><div class="pt">' + pts + '</div></div>';
  }
  h += kSecao('Próximos 14 dias', '<div class="faixa">' + faixa + '</div>', kBotao('Abrir calendário', 'ir', { rota: 'calendario' }, 'suave'));

  if (ctx.alvos.length) {
    const corpo = ctx.alvos.map(e => {
      const p = prontidaoEdital(e, state, ctx.topicsById, hoje);
      const ts = [].concat.apply([], p.disciplinas.map(d => d.topicos)), firmes = ts.filter(t => t.dominio >= 0.7).length;
      return '<div class="card"><div class="barra-l"><div style="flex:1"><div style="font-weight:500">' + esc(e.titulo) + '</div><div class="mut peq">' + (e.examDate ? 'prova ' + fmtBR(e.examDate) + ' · ' + diasTxt(daysBetween(hoje, e.examDate)) : 'sem data de prova') + '</div></div>' + spBarra(ts.length ? firmes / ts.length : 0) + '<b class="num">' + firmes + ' de ' + ts.length + '</b></div>'
        + '<p class="mut peq" style="margin-top:6px">tópicos com domínio de 70% ou mais' + (p.lacunas[0] ? ' · maior lacuna: ' + esc(ctx.topicsById[p.lacunas[0].topicId].title) : '') + '</p></div>';
    }).join('');
    h += kSecao('Prontidão', corpo);
  }

  const sem = minutosEstudados(state, addDays(hoje, -6), hoje);
  const metaSem = [0, 1, 2, 3, 4, 5, 6].reduce((s, d) => s + (state.capacity[d] || 0), 0);
  h += kSecao('Esta semana', '<div class="card barra-l"><div style="flex:1">Estudo dos últimos 7 dias<div class="mut peq">' + Math.round(sem / 6) / 10 + ' h de ' + Math.round(metaSem / 6) / 10 + ' h de capacidade</div></div>' + spBarra(metaSem ? sem / metaSem : 0) + '</div>');
  h += secaoMetas(state, hoje);
  return h;
}

function cartaoFoco(ctx, ui, i, re) {
  const raz = razoesDoItem(ctx, i);
  const abrir = i.kind === 'srs' || i.kind === 'bloco' ? (i.ref && ctx.topicsById[i.ref] && i.kind === 'bloco' ? kBotao('Começar ' + (i.min || 25) + ' min', 'sessao-ini', { id: i.ref, min: i.min || 25 }, 'pri') : kBotao('Começar', 'ir', { rota: 'estudar' }, 'pri'))
    : i.kind === 'opp' ? kBotao('Abrir', 'painel', { tipo: 'opp', id: i.ref }, 'pri') : kBotao('Feito', 'feito', { id: i.id, kind: i.kind, ref: i.ref }, 'pri');
  const motivos = ui.adiandoId === i.id ? '<div class="adia">' + Object.keys(MOTIVOS_ADIA).map(m => kBotao(MOTIVOS_ADIA[m], 'adia', { id: i.id, motivo: m }, 'suave peq')).join('') + '</div>' : '';
  return '<div class="card foco"><div class="foco-t"><span class="mut peq">' + (re && re.leve ? 'Reentrada leve até ' + fmtCurto(re.ate) + ' · ' : '') + 'Agora</span>' + kChip(rotuloItem(i), i.tipo === 'prazo' || i.tipo === 'prova' ? 'ac' : '') + ' <b>' + esc(i.titulo) + '</b>' + (i.min ? ' <span class="mut peq">' + i.min + ' min</span>' : '') + '</div>'
    + (raz.length ? '<ul class="razoes">' + raz.map(r => '<li>' + esc(r) + '</li>').join('') + '</ul>' : '')
    + '<p class="passo"><span class="mut peq">Primeiro passo (2 min):</span> ' + esc(primeiroPasso(i)) + '</p>'
    + '<div class="foco-acoes">' + abrir + kBotao('Não hoje', 'nao-hoje', { id: i.id }, 'suave') + (re && re.leve ? kBotao('Voltar ao plano normal', 'reentrada-fim', {}, 'suave peq') : '') + '</div>' + motivos + '</div>';
}

// Um passo de estudo por dia: a próxima estação da sua trilha, pronta para começar.
function cartaoEstudo(ctx) {
  const e = estudoDeHoje(ctx, []); if (!e) return '';
  const min = minutosEstudados(ctx.state, ctx.hoje, ctx.hoje), regou = min >= META_REGA_MIN;
  return '<div class="card est-hoje">' + spArea(e.trilha.trilha.icone, 3) + '<div><span class="mut peq">' + (regou ? 'Regado hoje: ' + min + ' min. Quer mais um?' : 'Estudo de hoje') + '</span><b>' + esc(e.topico.title) + '</b><span class="mut peq">Trilha ' + esc(e.trilha.trilha.titulo) + '</span><p class="tp-b">'
    + kBotao('Estudar 25 min', 'sessao-ini', { id: e.topico.id, min: 25 }, regou ? '' : 'pri') + kBotao('Ver tópico', 'painel', { tipo: 'topico', id: e.topico.id }, 'suave') + '</p></div></div>';
}

function cartaoReentrada(re) {
  return '<div class="aviso reentra"><span><b>Bem-vindo de volta.</b> Faz ' + re.dias + ' dias desde o último estudo, e tudo bem: nada ficou "atrasado", o plano recomeça de hoje. Que tal 3 dias leves, com um bloco curto por dia?</span>'
    + kBotao('Começar leve (3 dias)', 'reentrada-leve', {}, 'peq') + '</div>';
}

function secaoMetas(state, hoje) {
  const metas = state.goals.filter(g => !g.done).sort((a, b) => (a.date || '9') < (b.date || '9') ? -1 : 1);
  const cardMeta = g => { const r = ritmoDaMeta(g, hoje); return '<div class="card"><div class="barra-l"><div style="flex:1"><div style="font-weight:500">' + esc(g.titulo) + '</div><div class="mut peq">' + (g.date ? 'até ' + fmtBR(g.date) : 'sem prazo') + (r ? ' · ' + r.feito + '/' + g.qty + ' ' + esc(g.unit) : '') + '</div></div>'
    + (r ? spBarra(r.pct, 8) + kChip(r.estado, r.estado === 'atrasada' ? '' : r.estado === 'adiantada' ? 'ok' : '') + kBotao('+1', 'meta-prog', { id: g.id, n: 1 }, 'peq') + kBotao('+10', 'meta-prog', { id: g.id, n: 10 }, 'peq') : '<input type="checkbox" data-act="meta-feita" data-id="' + esc(g.id) + '" aria-label="Concluir">')
    + '<button class="btn suave peq" data-act="meta-del" data-id="' + esc(g.id) + '">Remover</button></div></div>'; };
  return kSecao('Metas', (metas.length ? metas.map(cardMeta).join('') : '<p class="mut peq">Nenhuma meta aberta.</p>')
    + '<form class="filtros" data-form="meta" style="margin-top:10px"><input type="text" name="titulo" placeholder="Nova meta (ex.: questões de hidrologia)" required maxlength="120" style="flex:1;min-width:200px"><input type="number" name="qty" min="1" placeholder="Qtd" style="width:76px" aria-label="Quantidade"><input type="text" name="unit" placeholder="unidade" maxlength="20" style="width:96px" aria-label="Unidade"><input type="date" name="date" aria-label="Prazo"><button class="btn" type="submit">Adicionar</button></form><p class="mut peq">Com quantidade e prazo, a meta vira etapas semanais no calendário. Unidade "questões" soma sozinha quando você registra questões.</p>');
}
/* EOF:hoje */
