// calendario.js — agenda com Dia, Semana, Mês e lista; mini-mês, camadas e avisos. Lê tudo da agenda do app.
import { esc, addDays, mondayOf, monthStart, nomeMes, fmtBR, fmtCurto, nomeDia } from '../core/util.js';
import { itensDaAgenda, conflitos } from '../core/agenda.js';
import { sobrecargaDoDia } from '../core/planner.js';
import { hhmm } from '../core/eventos.js';
import { kBotao, kAviso, kVazio } from '../ui/kit.js';
import { gradeHoras, itensVisiveis, camadaDe, modoCal } from './calendario-grade.js';
import { formRapido } from './painel-cal.js';
import { agrupaDias, diasAgenda, porHora } from './agenda-linha.js';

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

const FORTES = ['prazo', 'prova', 'abertura', 'marco', 'meta', 'academico'];
const visivel = ui => i => !i.calOculto && ui.camadas[camadaDe(i.tipo)] !== false;

function listaAgenda(ctx, ui, itens, ini) {
  const ver = itens.filter(visivel(ui)), fim = addDays(ini, 30);
  const grupos = agrupaDias(ver, ini, 30, ctx.hoje), cheio = grupos.some(g => g.itens.length);
  const depois = ver.filter(i => i.date >= fim && !i.done && (i.tipo === 'prazo' || i.tipo === 'prova')).slice(0, 6);
  const longe = []; depois.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : porHora(a, b)).forEach(i => { const u = longe[longe.length - 1]; if (u && u.d === i.date) u.itens.push(i); else longe.push({ d: i.date, itens: [i] }); });
  return (cheio ? diasAgenda(ctx, grupos) : kVazio('Nada nestes 30 dias', ui.mobile ? 'Toque em "Novo" para criar um evento.' : 'Crie um evento clicando num horário da semana.'))
    + (longe.length ? '<h2 class="ag-dep">Mais para a frente</h2>' + diasAgenda(ctx, longe) : '');
}

// No celular a grade é estreita: o que não tem hora vira uma lista legível e tocável, junto da semana ou do mês.
function listaDoPeriodo(ctx, ui, itens, de, ate, titulo) {
  const comeca = ctx.hoje >= de && ctx.hoje <= ate ? ctx.hoje : de; // o que já passou fica nos quadradinhos e no dia
  const ver = itens.filter(visivel(ui)).filter(i => i.date >= comeca && i.date <= ate && (FORTES.indexOf(i.tipo) >= 0 || (i.kind === 'evento' && i.start == null)));
  if (!ver.length) return '';
  const grupos = agrupaDias(ver, de, 42, '').filter(g => g.d <= ate);
  return '<div class="agenda cal-res"><h2 class="ag-dep">' + esc(titulo) + '</h2>' + diasAgenda(ctx, grupos) + '</div>';
}

export function viewCalendario(ctx, ui) {
  const itens = itensDaAgenda(ctx);
  const ref = ui.calRef || ctx.hoje, modo = modoCal(ui), cel = !!ui.mobile;
  let datas, titulo, ini, fim;
  if (modo === 'dia') { datas = [ref]; titulo = nomeDia(ref) + ', ' + fmtBR(ref); ini = fim = ref; }
  else if (modo === 'semana') { ini = mondayOf(ref); datas = [0, 1, 2, 3, 4, 5, 6].map(k => addDays(ini, k)); fim = datas[6]; titulo = fmtCurto(ini) + ' a ' + fmtBR(fim); }
  else if (modo === 'agenda') { ini = ref; fim = addDays(ref, 29); titulo = ref === ctx.hoje ? 'Próximos 30 dias' : fmtCurto(ini) + ' a ' + fmtBR(fim); }
  else { ini = mondayOf(monthStart(ref)); fim = addDays(ini, 41); titulo = nomeMes(monthStart(ref)); }
  const modos = '<div class="segs seg-grande cal-modos" role="group" aria-label="Ver por">' + [['agenda', 'Agenda'], ['dia', 'Dia'], ['semana', 'Semana'], ['mes', 'Mês']].map(m => '<button type="button" data-act="cal-modo" data-v="' + m[0] + '" aria-pressed="' + (modo === m[0]) + '">' + m[1] + '</button>').join('') + '</div>';
  const seta = (v, rot, txt) => '<button type="button" class="btn cal-seta" data-act="cal-nav" data-v="' + v + '" aria-label="' + rot + '">' + txt + '</button>';
  const barra = '<div class="cal-barra">' + modos + '<div class="cal-nav">' + seta('-1', 'Período anterior', '‹') + seta('1', 'Próximo período', '›') + '<b class="cal-tit">' + esc(titulo) + '</b>' + (cel && !ui.calRef ? '' : kBotao('Hoje', 'cal-nav', { v: '0' })) + kBotao(cel ? 'Novo' : 'Novo evento', 'cal-novo', { date: ref }, cel ? 'pri' : '') + '</div></div>' + (cel ? '' : formRapido());
  let aviso = ''; conflitos(ctx, itens, ini, fim).slice(0, 3).forEach(c => { aviso += kAviso(fmtCurto(c.date) + ': ' + c.msg, 'warn'); });
  let corpo;
  if (modo === 'dia' || modo === 'semana') corpo = (cel ? listaDoPeriodo(ctx, ui, itens, ini, fim, modo === 'dia' ? 'Neste dia' : 'Prazos e datas da semana') : '') + gradeHoras(ctx, ui, datas, itens);
  else if (modo === 'agenda') corpo = '<div class="agenda">' + listaAgenda(ctx, ui, itens, ini) + '</div>';
  else { let g = CAB.map(c => '<div class="cab">' + c + '</div>').join(''); for (let k = 0; k < 42; k++) g += celulaMes(ctx, ui, itens, addDays(ini, k), monthStart(ref)); corpo = '<div class="cal">' + g + '</div>' + (cel ? listaDoPeriodo(ctx, ui, itens, monthStart(ref), addDays(monthStart(addDays(monthStart(ref), 32)), -1), 'Prazos e datas do mês') : ''); }
  const camadas = '<div class="camadas" role="group" aria-label="O que mostrar no calendário"><p class="mut peq">Mostrar</p>' + CAMADAS.map(c => '<label class="camada t-' + c[0] + '"><input type="checkbox" data-act="camada" data-id="' + c[0] + '"' + (ui.camadas[c[0]] === false ? '' : ' checked') + '><span>' + c[1] + '</span></label>').join('') + '</div>';
  const lado = '<div class="cal-lado">' + (cel ? '' : miniMes(ctx, ui, ref)) + camadas + (cel ? '' : '<p class="mut peq">Atalhos: n novo evento · t hoje · d dia · w semana · m mês · a agenda · ← →</p>') + '</div>';
  return '<h1 style="margin-bottom:14px">Calendário</h1>' + barra + aviso + '<div class="cal-layout"><div class="cal-corpo' + (ui.calAnim ? ' anim-' + ui.calAnim : '') + '">' + corpo + '</div>' + lado + '</div>';
}
/* EOF:calendario */
