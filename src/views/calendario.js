// calendario.js — agenda com Dia, Semana, Mês e lista; mini-mês, camadas e avisos. Lê tudo da agenda do app.
import { esc, addDays, mondayOf, monthStart, nomeMes, fmtBR, fmtCurto, nomeDia } from '../core/util.js';
import { itensDaAgenda, conflitos, TIPOS } from '../core/agenda.js';
import { sobrecargaDoDia } from '../core/planner.js';
import { hhmm } from '../core/eventos.js';
import { kBotao, kAviso, kVazio } from '../ui/kit.js';
import { gradeHoras, itensVisiveis } from './calendario-grade.js';

export const CAMADAS = [['prazo', 'Prazos'], ['prova', 'Provas'], ['abertura', 'Aberturas'], ['estudo', 'Estudo'], ['revisao', 'Revisões'], ['evento', 'Eventos'], ['academico', 'Acadêmico'], ['meta', 'Metas'], ['marco', 'Marcos']];
const CAB = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

function celulaMes(ctx, ui, itens, d, mesRef) {
  const its = itensVisiveis(itens, d, ui);
  const s = sobrecargaDoDia(ctx.state, d), bloq = ctx.state.blocked.indexOf(d) >= 0, fora = d.slice(0, 7) !== mesRef.slice(0, 7);
  const ev = its.slice(0, 3).map(i => '<div class="ev ' + i.tipo + (i.done ? ' done' : '') + '" title="' + esc(i.titulo) + '">' + esc((i.start != null ? hhmm(i.start) + ' ' : '') + i.titulo) + '</div>').join('') + (its.length > 3 ? '<div class="mut peq">+' + (its.length - 3) + '</div>' : '');
  return '<div class="cel' + (d === ctx.hoje ? ' hoje' : '') + (fora ? ' fora' : '') + (bloq ? ' bloq' : '') + '" data-act="painel" data-tipo="dia" data-id="' + d + '" data-drop="dia" data-date="' + d + '"><div class="n"><span>' + Number(d.slice(8)) + '</span>' + (bloq ? '<span>indisponível</span>' : '') + '</div>' + ev + (s.cap ? '<div class="cap' + (s.excede ? ' ex' : '') + '"><i style="width:' + Math.min(100, Math.round(s.usado / s.cap * 100)) + '%"></i></div>' : '') + '</div>';
}

function miniMes(ctx, ui, ref) {
  const ini = mondayOf(monthStart(ref)); let g = CAB.map(c => '<span class="mm-c">' + c[0] + '</span>').join('');
  for (let k = 0; k < 42; k++) { const d = addDays(ini, k); g += '<button type="button" class="mm-d' + (d === ctx.hoje ? ' hoje' : '') + (d.slice(0, 7) !== ref.slice(0, 7) ? ' fora' : '') + (d === ref ? ' sel' : '') + '" data-act="cal-ir" data-date="' + d + '">' + Number(d.slice(8)) + '</button>'; }
  return '<div class="mini"><div class="mm-t">' + esc(nomeMes(monthStart(ref))) + '</div><div class="mm-g">' + g + '</div></div>';
}

function listaAgenda(ctx, ui, itens, ini) {
  let h = '';
  for (let k = 0; k < 30; k++) {
    const d = addDays(ini, k), its = itensVisiveis(itens, d, ui).sort((a, b) => (a.start == null ? -1 : a.start) - (b.start == null ? -1 : b.start));
    if (!its.length) continue;
    h += '<div class="ag-dia' + (d === ctx.hoje ? ' hoje' : '') + '"><div class="ag-d" data-act="cal-ir" data-date="' + d + '" data-modo="dia"><b>' + Number(d.slice(8)) + '</b><span>' + nomeDia(d).slice(0, 3) + ' · ' + fmtCurto(d) + '</span></div><div class="ag-l">'
      + its.map(i => '<div class="ag-i" data-act="abre-item" data-id="' + esc(i.id) + '" data-kind="' + esc(i.kind) + '" data-ref="' + esc(i.ref || '') + '" data-date="' + d + '"><span class="ag-h">' + (i.start != null ? hhmm(i.start) : 'dia todo') + '</span><span class="ev ' + i.tipo + (i.done ? ' done' : '') + '">' + esc(TIPOS[i.tipo] || i.tipo) + '</span> ' + esc(i.titulo) + '</div>').join('') + '</div></div>';
  }
  return h || kVazio('Nada nos próximos 30 dias', 'Crie um evento clicando num horário da semana.');
}

export function viewCalendario(ctx, ui) {
  const itens = itensDaAgenda(ctx);
  const ref = ui.calRef || ctx.hoje, modo = ui.calModo;
  let datas, titulo, ini, fim;
  if (modo === 'dia') { datas = [ref]; titulo = nomeDia(ref) + ', ' + fmtBR(ref); ini = fim = ref; }
  else if (modo === 'semana') { ini = mondayOf(ref); datas = [0, 1, 2, 3, 4, 5, 6].map(k => addDays(ini, k)); fim = datas[6]; titulo = fmtCurto(ini) + ' a ' + fmtBR(fim); }
  else if (modo === 'agenda') { ini = ref; fim = addDays(ref, 29); titulo = 'Próximos 30 dias'; }
  else { ini = mondayOf(monthStart(ref)); fim = addDays(ini, 41); titulo = nomeMes(monthStart(ref)); }
  let barra = '<div class="filtros">' + kBotao('‹', 'cal-nav', { v: '-1' }) + kBotao('Hoje', 'cal-nav', { v: '0' }) + kBotao('›', 'cal-nav', { v: '1' }) + '<b class="cal-tit">' + esc(titulo) + '</b><span style="flex:1"></span>'
    + [['dia', 'Dia'], ['semana', 'Semana'], ['mes', 'Mês'], ['agenda', 'Agenda']].map(m => kBotao(m[1], 'cal-modo', { v: m[0] }, modo === m[0] ? 'pri' : '')).join('') + kBotao('Novo evento', 'cal-novo', { date: ref }) + '</div>'
    + '<form class="filtros" data-form="rapido" style="margin-top:8px"><input class="rapido" type="text" name="texto" maxlength="120" placeholder="Criar digitando: prova 14h amanhã · aula seg 8h-10h semanal" aria-label="Criar evento digitando"><button class="btn" type="submit">Criar</button></form>';
  let aviso = ''; conflitos(ctx, itens, ini, fim).slice(0, 3).forEach(c => { aviso += kAviso(fmtCurto(c.date) + ': ' + c.msg, 'warn'); });
  let corpo;
  if (modo === 'dia' || modo === 'semana') corpo = gradeHoras(ctx, ui, datas, itens);
  else if (modo === 'agenda') corpo = '<div class="agenda">' + listaAgenda(ctx, ui, itens, ini) + '</div>';
  else { let g = CAB.map(c => '<div class="cab">' + c + '</div>').join(''); for (let k = 0; k < 42; k++) g += celulaMes(ctx, ui, itens, addDays(ini, k), monthStart(ref)); corpo = '<div class="cal">' + g + '</div>'; }
  const lado = '<div class="cal-lado">' + miniMes(ctx, ui, ref) + '<div class="camadas"><p class="mut peq">Camadas</p>' + CAMADAS.map(c => '<label class="camada t-' + c[0] + '"><input type="checkbox" data-act="camada" data-id="' + c[0] + '"' + (ui.camadas[c[0]] === false ? '' : ' checked') + '><span>' + c[1] + '</span></label>').join('') + '</div><p class="mut peq">Atalhos: n novo evento · t hoje · d dia · w semana · m mês · a agenda · ← →</p></div>';
  return '<h1 style="margin-bottom:14px">Calendário</h1>' + barra + aviso + '<div class="cal-layout">' + lado + '<div class="cal-corpo' + (ui.calAnim ? ' anim-' + ui.calAnim : '') + '">' + corpo + '</div></div>';
}
/* EOF:calendario */
