// agenda-linha.js — a linha de um item com data (prazo, prova, estudo, evento), igual na Agenda, no resumo da semana e do mês e no painel do dia.
import { esc, addDays, daysBetween, diasTxt, nomeDia, nomeMes, monthStart, prazoFechou } from '../core/util.js';
import { TIPOS } from '../core/agenda.js';
import { hhmm } from '../core/eventos.js';

const ABRE_ALGO = ['opp', 'edital', 'evento', 'bloco'];
const MES3 = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

// `extra` entra do lado direito (ex.: o botão Feito); sem destino próprio, a linha é só leitura.
export function linhaAgenda(ctx, i, extra) {
  const o = i.kind === 'opp' ? ctx.oppsById[i.ref] : null;
  const notas = [i.aula ? 'Aula' : TIPOS[i.tipo] || i.tipo, i.start != null ? hhmm(i.start) + (i.dur ? ' às ' + hhmm(i.start + i.dur) : '') : i.min ? i.min + ' min' : '', i.hip ? 'data a confirmar' : '', o && o.espera ? 'em espera' : '', i.tipo === 'prova' && o && o.status === 'No Radar' && o.deadline && prazoFechou(o, ctx.hoje, ctx.agora) ? 'inscrição encerrada' : '', i.done ? 'feito' : ''].filter(Boolean).join(' · ');
  const miolo = '<i class="ag-m ' + i.tipo + '"></i><span class="ag-t"><b>' + esc(i.nome || i.titulo) + '</b><span class="ag-n">' + esc(notas) + '</span>' + (i.sub ? '<span class="ag-s">' + esc(i.sub) + '</span>' : '') + '</span>';
  const cls = 'ag-i' + (i.done ? ' done' : '');
  const linha = ABRE_ALGO.indexOf(i.kind) >= 0
    ? '<button type="button" class="' + cls + '" data-act="abre-item" data-id="' + esc(i.id) + '" data-kind="' + esc(i.kind) + '" data-ref="' + esc(i.ref || '') + '" data-date="' + i.date + '">' + miolo + '</button>'
    : '<div class="' + cls + '">' + miolo + '</div>';
  return extra ? '<div class="ag-x">' + linha + extra + '</div>' : linha;
}

export function porHora(a, b) { return (a.start == null ? -1 : a.start) - (b.start == null ? -1 : b.start); }

// Dias com itens, em ordem; o mês vira um título quando muda. `grupos` = [{ d, itens }].
export function diasAgenda(ctx, grupos) {
  let mes = monthStart(ctx.hoje), h = '';
  grupos.forEach(g => {
    if (monthStart(g.d) !== mes) { mes = monthStart(g.d); h += '<p class="ag-mes">' + esc(nomeMes(mes)) + '</p>'; }
    const n = daysBetween(ctx.hoje, g.d), dia = Number(g.d.slice(8));
    h += '<div class="ag-dia' + (n === 0 ? ' hoje' : n < 0 ? ' passou' : '') + '"><button type="button" class="ag-d" data-act="cal-ir" data-date="' + g.d + '" data-modo="dia"><b>' + dia + '</b><span>' + nomeDia(g.d).slice(0, 3) + ', ' + MES3[Number(g.d.slice(5, 7)) - 1] + '</span><span class="ag-f">' + diasTxt(n) + '</span></button><div class="ag-l">'
      + (g.itens.length ? g.itens.map(i => linhaAgenda(ctx, i)).join('') : '<p class="ag-0">Nada marcado para hoje.</p>') + '</div></div>';
  });
  return h;
}

// Agrupa por dia de `ini` a `ini + n - 1`; hoje aparece mesmo vazio.
export function agrupaDias(itens, ini, n, hoje) {
  const por = {}; itens.forEach(i => { (por[i.date] = por[i.date] || []).push(i); });
  const out = []; for (let k = 0; k < n; k++) { const d = addDays(ini, k); if (por[d] || d === hoje) out.push({ d: d, itens: (por[d] || []).sort(porHora) }); }
  return out;
}
/* EOF:agenda-linha */
