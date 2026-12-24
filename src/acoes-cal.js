// acoes-cal.js — ações do calendário: navegar, criar, arrastar, editar eventos, metas com progresso, janela de estudo, importar .ics.
import { addDays, monthStart, isISO } from './core/util.js';
import { validaEvento, novoEvento, minDeHHMM } from './core/eventos.js';
import { novaMeta } from './core/metas.js';
import { lerICS } from './core/ics.js';
import { leRapido } from './core/rapido.js';
import { modoCal } from './views/calendario-grade.js';

const PASSO = { dia: 1, semana: 7, agenda: 30 };

export const ACOES_CAL = {
  'cal-nav': (d, e) => {
    const v = Number(d.v); e.ui.calAnim = v > 0 ? 'dir' : v < 0 ? 'esq' : 'sobe'; if (v === 0) { e.ui.calRef = null; return {}; }
    const ref = e.ui.calRef || e.ctx().hoje, modo = modoCal(e.ui);
    e.ui.calRef = modo === 'mes' ? monthStart(addDays(monthStart(ref), v > 0 ? 32 : -1)) : addDays(ref, PASSO[modo] * v);
  },
  'cal-modo': (d, e) => { e.ui.calModo = d.v; },
  'cal-ir': (d, e) => { e.ui.calRef = d.date; if (d.modo) e.ui.calModo = d.modo; e.ui.rota = 'calendario'; return { nav: true, mantemPainel: false }; },
  'cal-faixa': (d, e) => { e.ui.painel = { tipo: 'novo', id: d.date + '|' + d.min + '|' + d.dur }; },
  'cal-dur': (d, e) => {
    const dur = Math.max(15, Math.min(12 * 60, Number(d.dur) || 0)), s = e.state;
    if (d.kind === 'bloco') { const b = s.plan.find(x => x.id === d.id); if (!b) return {}; b.min = dur; b.fixado = true; return { salva: true, undo: true, msg: 'Duração do bloco: ' + dur + ' min (fixado).' }; }
    if (d.kind === 'evento') { const ev = s.events.find(x => x.id === d.ref); if (!ev || ev.start == null) return {}; ev.dur = dur; return { salva: true, replan: true, undo: true, msg: 'Duração do evento: ' + dur + ' min.' }; }
    return {};
  },
  'cal-novo': (d, e) => { e.ui.painel = { tipo: 'novo', id: d.date + '|' + (d.min || '') }; },
  'cal-slot': (d, e) => { const min = 360 + Math.floor((Number(d._y) || 0) / 24) * 30; e.ui.painel = { tipo: 'novo', id: d.date + '|' + Math.min(min, 22 * 60) }; },
  'abre-item': (d, e) => {
    const c = e.ctx();
    if (d.kind === 'opp') e.ui.painel = { tipo: 'opp', id: d.ref };
    else if (d.kind === 'edital') e.ui.painel = { tipo: 'edital', id: d.ref };
    else if (d.kind === 'evento') e.ui.painel = { tipo: 'evento', id: d.ref + '|' + d.date };
    else if (d.kind === 'bloco') e.ui.painel = { tipo: 'bloco', id: d.id };
    else e.ui.painel = { tipo: 'dia', id: d.date };
    return c ? {} : {};
  },
  'cal-move': (d, e) => {
    const min = d.min === '' || d.min === undefined ? null : Number(d.min), s = e.state;
    if (d.kind === 'bloco') { const b = s.plan.find(x => x.id === d.id); if (!b) return {}; b.date = d.date; b.start = min; b.fixado = true; return { salva: true, undo: true, msg: 'Bloco movido e fixado: o plano passa a respeitar este horário.' }; }
    if (d.kind === 'evento') {
      const ev = s.events.find(x => x.id === d.ref); if (!ev) return {};
      if (ev.repete) { if (min !== null && ev.start !== null) { ev.start = min; return { salva: true, undo: true, msg: 'Horário da série alterado.' }; } return { msg: 'Para mudar o dia de um evento repetido, abra e edite.' }; }
      ev.date = d.date; if (min !== null) { ev.start = min; if (ev.dur == null) ev.dur = 60; } else { ev.start = null; ev.dur = null; }
      return { salva: true, undo: true, msg: 'Evento movido.' };
    }
    if (d.kind === 'meta') { const g = s.goals.find(x => x.id === d.ref); if (!g) return {}; g.date = d.date; return { salva: true, undo: true, msg: 'Prazo da meta alterado.' }; }
    return {};
  },
  'evento-del': (d, e) => { e.state.events = e.state.events.filter(x => x.id !== d.id); e.ui.painel = null; return { salva: true, replan: true, undo: true, msg: 'Evento removido.' }; },
  'bloco-desfixa': (d, e) => { const b = e.state.plan.find(x => x.id === d.id); if (b) b.fixado = false; e.ui.painel = null; return { salva: true, replan: true, msg: 'Bloco liberado: o plano pode reposicioná-lo.' }; },
  'meta-prog': (d, e) => { const g = e.state.goals.find(x => x.id === d.id); if (!g) return {}; g.feito = Math.max(0, Math.min(g.qty || 1e9, (g.feito || 0) + Number(d.n))); if (g.qty && g.feito >= g.qty) g.done = true; return { salva: true }; }
};

export const FORMS_CAL = {
  rapido: (f, e) => {
    const txt = (f.texto || '').trim(); if (!txt) return {};
    const r = leRapido(txt, e.ctx().hoje);
    if (!r) { e.ui.painel = { tipo: 'novo', id: (e.ui.calRef || e.ctx().hoje) + '|' + (9 * 60) }; return { msg: 'Não achei data ou hora em "' + txt.slice(0, 40) + '". Preencha o formulário ou escreva, por exemplo, "prova 14h amanhã".' }; }
    const erros = validaEvento(r); if (erros.length) return { msg: erros[0] };
    e.state.events.push(novoEvento(r)); e.ui.painel = null; e.ui.calRef = r.date;
    return { salva: true, replan: true, undo: true, msg: 'Criado: ' + r.titulo + (r.ini ? ' às ' + r.ini : ' (dia inteiro)') + (r.repete ? ', toda semana.' : '.') };
  },
  evento: (f, e) => {
    const dados = { titulo: f.titulo, date: f.date, ini: f.ini, fim: f.fim, diaInteiro: f.diaInteiro === 'on', repete: f.repete === 'on', ate: f.ate, tipo: f.tipo };
    const erros = validaEvento(dados); if (erros.length) return { msg: erros[0] };
    e.state.events.push(novoEvento(dados)); e.ui.painel = null; e.ui.calRef = f.date;
    return { salva: true, replan: true, msg: 'Evento criado.' };
  },
  meta: (f, e) => {
    if (!(f.titulo || '').trim()) return {};
    e.state.goals.push(novaMeta(f, e.ctx().hoje)); return { salva: true, msg: 'Meta adicionada.' };
  }
};

export const MUDANCAS_CAL = {
  janela: (v, d, e) => { const m = minDeHHMM(v); e.state.studyWindow[d.dia] = v === '' ? null : m; return { salva: true, replan: true }; },
  'importa-ics': (v, d, e, el) => {
    const f = el.files && el.files[0]; if (!f) return { semRender: true };
    const leitor = new FileReader();
    leitor.onload = () => {
      const lista = lerICS(String(leitor.result)); let n = 0;
      lista.forEach(ev => { if (!isISO(ev.date) || e.state.events.some(x => x.titulo === ev.titulo && x.date === ev.date && x.start === ev.start)) return; e.state.events.push(Object.assign({ id: 'ev-' + Date.now().toString(36) + n }, ev)); n++; });
      e.importado(n);
    };
    leitor.readAsText(f); return { semRender: true };
  }
};
/* EOF:acoes-cal */
