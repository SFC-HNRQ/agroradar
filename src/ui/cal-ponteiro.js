// cal-ponteiro.js — gestos do calendário com o mouse: esticar a duração, arrastar numa faixa vazia para criar, fantasma ao mover e linha do "agora" ao vivo.
import { H0, PX } from '../views/calendario-grade.js';
import { hhmm } from '../core/eventos.js';
import { todayISO } from '../core/util.js';

const PASSO_PX = 15;
const snapQuarto = min => Math.round(min / PASSO_PX) * PASSO_PX;
const minDeYGrade = y => H0 * 60 + (y / PX) * 60;

export function criaPonteiro(dep) {
  let g = null, suprime = false, fantasma = null;

  function mostraFantasma(col, ini, dur, rotulo) {
    if (!fantasma || fantasma.parentNode !== col) { limpaFantasma(); fantasma = document.createElement('div'); fantasma.className = 'fantasma'; col.appendChild(fantasma); }
    fantasma.style.top = (ini - H0 * 60) / 60 * PX + 'px'; fantasma.style.height = Math.max(12, dur / 60 * PX - 2) + 'px';
    fantasma.textContent = rotulo || hhmm(ini) + ' – ' + hhmm(ini + dur);
  }
  function limpaFantasma() { if (fantasma && fantasma.parentNode) fantasma.parentNode.removeChild(fantasma); fantasma = null; }

  document.addEventListener('pointerdown', ev => {
    if (ev.button !== 0 || ev.pointerType !== 'mouse' || !ev.target.closest) return;
    const rz = ev.target.closest('.rz');
    if (rz) {
      const evt = rz.parentElement; evt.draggable = false;
      g = { tipo: 'rz', evt: evt, topo: evt.getBoundingClientRect().top, dur0: Number(evt.dataset.fim) - Number(evt.dataset.ini), dur: null };
      evt.classList.add('rzando'); ev.preventDefault(); return;
    }
    const col = ev.target.closest('.g-col');
    if (col && ev.target === col) { const y = ev.clientY - col.getBoundingClientRect().top; g = { tipo: 'cria', col: col, ini: Math.max(H0 * 60, Math.floor(minDeYGrade(y) / PASSO_PX) * PASSO_PX), dur: 0, mexeu: false, y0: ev.clientY }; }
  });
  document.addEventListener('pointermove', ev => {
    if (!g) return;
    if (g.tipo === 'rz') {
      const dur = Math.max(PASSO_PX, snapQuarto((ev.clientY - g.topo) / PX * 60)); g.dur = dur;
      g.evt.style.height = Math.max(12, dur / 60 * PX - 2) + 'px'; g.evt.setAttribute('data-rot', dur + ' min');
    } else if (g.tipo === 'cria') {
      if (Math.abs(ev.clientY - g.y0) < 6 && !g.mexeu) return;
      g.mexeu = true; const y = ev.clientY - g.col.getBoundingClientRect().top;
      g.dur = Math.max(PASSO_PX, snapQuarto(minDeYGrade(y)) - g.ini); mostraFantasma(g.col, g.ini, g.dur);
    }
  });
  document.addEventListener('pointerup', () => {
    if (!g) return; const x = g; g = null; limpaFantasma();
    if (x.tipo === 'rz') {
      x.evt.classList.remove('rzando'); x.evt.draggable = true; x.evt.removeAttribute('data-rot'); suprime = true; setTimeout(() => { suprime = false; }, 0);
      if (x.dur && x.dur !== x.dur0) dep.executa('cal-dur', { id: x.evt.dataset.id, kind: x.evt.dataset.kind, ref: x.evt.dataset.ref, dur: String(x.dur) });
    } else if (x.mexeu) {
      suprime = true; setTimeout(() => { suprime = false; }, 0);
      dep.executa('cal-faixa', { date: x.col.dataset.date, min: String(x.ini), dur: String(Math.max(30, x.dur)) });
    }
  });
  document.addEventListener('click', ev => { if (suprime) { suprime = false; ev.stopPropagation(); ev.preventDefault(); } }, true);

  // fantasma durante o arrastar nativo (bloco/evento): mostra o horário de soltura com passo de 15 min
  document.addEventListener('dragover', ev => {
    const col = ev.target.closest && ev.target.closest('.g-col'); const arr = dep.ui.drag;
    if (!col || !arr || arr.kind === 'card') { limpaFantasma(); return; }
    const y = ev.clientY - col.getBoundingClientRect().top, ini = Math.max(H0 * 60, Math.min(23 * 60 - PASSO_PX, snapQuarto(minDeYGrade(y))));
    mostraFantasma(col, ini, Number(arr.dur) || 30);
  });
  document.addEventListener('drop', limpaFantasma, true);
  document.addEventListener('dragend', limpaFantasma);

  function tique() {
    const agora = new Date(), min = agora.getHours() * 60 + agora.getMinutes(), hoje = todayISO(agora);
    document.querySelectorAll('.g-agora').forEach(el => { el.style.top = Math.max(0, (min - H0 * 60) / 60 * PX) + 'px'; });
    document.querySelectorAll('.evt[data-ini]').forEach(el => {
      if (el.dataset.ini === '') return; const ini = Number(el.dataset.ini), fim = Number(el.dataset.fim), dia = el.dataset.date;
      el.classList.toggle('agora-ev', dia === hoje && min >= ini && min < fim);
      el.classList.toggle('passado', dia < hoje || (dia === hoje && fim < min));
    });
  }
  setInterval(tique, 30000);
  return { tique: tique };
}
/* EOF:cal-ponteiro */
