// calendario-grade.js — grade de horas (dia e semana) estilo Google Agenda: eventos posicionados, arrastar, linha do "agora".
import { esc, nomeDia } from '../core/util.js';
import { itensDoDia } from '../core/agenda.js';
import { hhmm } from '../core/eventos.js';
import { spBarra } from '../ui/sprites.js';
import { jogoLigado } from '../core/jogo.js';

export const H0 = 6, H1 = 23, PX = 48;
const CAMADA = { simulado: 'estudo' };
export function camadaDe(tipo) { return CAMADA[tipo] || tipo; }
// No celular o calendário abre na Agenda; no PC, na semana.
export function modoCal(ui) { return ui.calModo || (ui.mobile ? 'agenda' : 'semana'); }
const ARRASTAVEL = ['bloco', 'evento', 'meta'];

export function itensVisiveis(itens, d, ui) { return itensDoDia(itens, d).filter(i => !i.calOculto && ui.camadas[camadaDe(i.tipo)] !== false); }

function atributosItem(i) {
  const drag = ARRASTAVEL.indexOf(i.kind) >= 0 && !(i.kind === 'evento' && i.serie && false);
  return ' data-act="abre-item" data-id="' + esc(i.id) + '" data-kind="' + esc(i.kind) + '" data-ref="' + esc(i.ref || '') + '" data-date="' + i.date + '" data-ini="' + (i.start == null ? '' : i.start) + '" data-fim="' + (i.start == null ? '' : i.start + (i.dur || i.min || 30)) + '"' + (drag ? ' draggable="true" data-drag="1" data-dur="' + (i.dur || i.min || 30) + '"' : '');
}

function lanes(lista) {
  const ord = lista.slice().sort((a, b) => a.start - b.start || b.dur - a.dur);
  const out = []; let grupo = [], fim = -1;
  const fecha = () => { const n = grupo.reduce((m, x) => Math.max(m, x.lane + 1), 1); grupo.forEach(x => { x.n = n; out.push(x); }); grupo = []; };
  ord.forEach(i => {
    const ini = i.start, f = i.start + (i.dur || 30);
    if (grupo.length && ini >= fim) { fecha(); fim = -1; }
    const usadas = grupo.filter(g => g.fim > ini).map(g => g.lane);
    let lane = 0; while (usadas.indexOf(lane) >= 0) lane++;
    grupo.push({ i: i, lane: lane, fim: f }); fim = Math.max(fim, f);
  });
  if (grupo.length) fecha();
  return out;
}

// Barra de 10 blocos com o estudo planejado que já foi feito naquele dia (só aparece se há estudo planejado).
function progressoDoDia(ctx, itens, d) {
  if (!jogoLigado(ctx.state)) return '';
  const est = itensDoDia(itens, d).filter(i => i.kind === 'bloco' && (i.min || i.dur));
  const tot = est.reduce((s, i) => s + (i.min || i.dur), 0); if (!tot) return '';
  const feito = est.filter(i => i.done).reduce((s, i) => s + (i.min || i.dur), 0);
  return '<span class="g-prog" title="' + feito + ' de ' + tot + ' min de estudo">' + spBarra(feito / tot, 10) + '</span>';
}

export function gradeHoras(ctx, ui, datas, itens) {
  const colunas = datas.length, modelo = 'grid-template-columns:var(--gh,52px) repeat(' + colunas + ',minmax(0,1fr))';
  let cab = '<div class="g-cab" style="' + modelo + '"><div></div>' + datas.map(d => '<div class="g-dia' + (d === ctx.hoje ? ' hoje' : '') + '" data-act="cal-ir" data-date="' + d + '" data-modo="dia"><span>' + nomeDia(d).slice(0, 3) + '</span><b>' + Number(d.slice(8)) + '</b>' + (ui.mobile ? '' : progressoDoDia(ctx, itens, d)) + '</div>').join('') + '</div>';
  const dia = ui.mobile ? '' : '<div class="g-todo" style="' + modelo + '"><div class="g-rot">dia todo</div>' + datas.map(d => {
    const lista = itensVisiveis(itens, d, ui).filter(i => i.start == null);
    return '<div class="g-cel" data-drop="dia" data-date="' + d + '">' + lista.map(i => '<div class="ev ' + i.tipo + (i.done ? ' done' : '') + '" title="' + esc(i.titulo) + '"' + atributosItem(i) + '>' + esc(i.titulo) + '</div>').join('') + '</div>';
  }).join('') + '</div>';
  let horas = '<div class="g-hrs">'; for (let h = H0; h < H1; h++) horas += '<div style="height:' + PX + 'px"><span>' + String(h).padStart(2, '0') + 'h</span></div>'; horas += '</div>';
  const agoraMin = ctx.agora.getHours() * 60 + ctx.agora.getMinutes();
  const cols = datas.map(d => {
    const timed = itensVisiveis(itens, d, ui).filter(i => i.start != null).map(i => ({ id: i.id, start: i.start, dur: i.dur || i.min || 30, item: i }));
    const pos = lanes(timed.map(t => Object.assign(t, {}))).map(l => l);
    const blocos = pos.map(p => { const i = p.i.item, top = (Math.max(i.start, H0 * 60) - H0 * 60) / 60 * PX, h = Math.max(20, (p.i.dur) / 60 * PX - 2);
      const passado = d < ctx.hoje || (d === ctx.hoje && i.start + p.i.dur < agoraMin);
      return '<div class="evt ' + i.tipo + (i.done ? ' done' : '') + (passado ? ' passado' : '') + (i.fixado ? ' fixado' : '') + '" style="top:' + top + 'px;height:' + h + 'px;left:calc(' + (p.lane * 100 / p.n) + '% + 1px);width:calc(' + (100 / p.n) + '% - 3px)" title="' + esc(i.titulo) + '"' + atributosItem(i) + '><b>' + hhmm(i.start) + '</b> ' + esc(i.titulo) + (i.kind === 'bloco' || i.kind === 'evento' ? '<i class="rz" title="Arraste para mudar a duração"></i>' : '') + '</div>'; }).join('');
    const agora = d === ctx.hoje && agoraMin >= H0 * 60 && agoraMin < H1 * 60 ? '<div class="g-agora" style="top:' + (agoraMin - H0 * 60) / 60 * PX + 'px"></div>' : '';
    const bloq = ctx.state.blocked.indexOf(d) >= 0;
    return '<div class="g-col' + (d === ctx.hoje ? ' hoje' : '') + (bloq ? ' bloq' : '') + '" data-act="cal-slot" data-date="' + d + '" data-drop="hora" style="height:' + (H1 - H0) * PX + 'px">' + blocos + agora + '</div>';
  }).join('');
  return '<div class="grade">' + cab + dia + '<div class="g-corpo" tabindex="0" role="region" aria-label="Grade de horários" style="' + modelo + '">' + horas + cols + '</div></div>';
}
/* EOF:calendario-grade */
