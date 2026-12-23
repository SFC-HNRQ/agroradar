// actions.js — tudo que o usuário pode fazer. Cada ação muda o estado e devolve uma mensagem (ou nada).
// env: { state, ui, ctx(), hist, replan(), baixar(nome, texto, tipo), copiar(texto) }
import { DEFAULT_WEIGHTS, DEFAULT_SPECS } from './data/catalog.js';
import { EDITAIS } from './data/editais.js';
import { DISCIPLINAS, TOPICS } from './data/topics.js';
import { uid, semAcento, isISO } from './core/util.js';
import { registrarEstudo, registrarQuestoes } from './core/mastery.js';
import { concluiBloco } from './core/planner.js';
import { validaEdital } from './core/score.js';
import { exportarJSON, importarJSON, estadoInicial } from './core/store.js';
import { itensDaAgenda, TIPOS } from './core/agenda.js';
import { gerarICS } from './core/ics.js';
import { promptEdital } from './views/alvos.js';

import { ACOES_CAIXA } from './acoes-caixa.js';
import { ACOES_CAL, FORMS_CAL, MUDANCAS_CAL } from './acoes-cal.js';
import { somarProgresso } from './core/metas.js';
import { ACOES_REVISAO } from './acoes-revisao.js';
import { ACOES_JOGO, MUDANCAS_JOGO } from './acoes-jogo.js';
import { ACOES_CALMO } from './acoes-calmo.js';
import { ACOES_SIM } from './acoes-sim.js';
import { ACOES_CURSOS, FORMS_CURSOS, MUDANCAS_CURSOS } from './acoes-cursos.js';
import { ACOES_SYNC, FORMS_SYNC } from './acoes-sync.js';
import { ACOES_RADAR } from './acoes-radar.js';
import { ACOES_NOVA } from './acoes-nova.js';
import { ACOES_AVISOS, MUDANCAS_AVISOS } from './acoes-avisos.js';
import { ACOES_ESTUDO, MUDANCAS_ESTUDO, FORMS_ESTUDO } from './acoes-estudo.js';
import { ACOES_TREINO } from './acoes-treino.js';
import { ACOES_DADOS, MUDANCAS_DADOS } from './acoes-dados.js';
import { ACOES_MAPA, MUDANCAS_MAPA } from './acoes-mapa.js';
import { ACOES_QUADRO, FORMS_QUADRO, MUDANCAS_QUADRO } from './acoes-quadro.js';

// 5 abas na barra; o Calendário é uma tela própria que abre a partir de Hoje; "cursos" é só um apelido de Estudar › Cursos.
const ABAS = ['hoje', 'alvos', 'mapa', 'estudar', 'voce'];
const ROTAS = ABAS.concat(['calendario']);
const PAI = { calendario: 'hoje' };
function vaiPara(ui, r) { if (r === 'cursos') { ui.estudarSub = 'cursos'; r = 'estudar'; } ui.rota = r; return r; }
function rotaValida(r) { return ROTAS.indexOf(r) >= 0 || r === 'cursos'; }
export { ABAS, ROTAS, PAI, vaiPara, rotaValida };

function overlay(state, id, patch) { state.oppOverlay[id] = Object.assign(state.oppOverlay[id] || {}, patch); }
function alterna(lista, v) { const i = lista.indexOf(v); if (i >= 0) lista.splice(i, 1); else lista.push(v); }

export const ACOES = {
  ir: (d, e) => { vaiPara(e.ui, d.rota); if (d.sub) e.ui.alvosSub = d.sub; e.ui.painel = null; return { nav: true }; },
  painel: (d, e) => { e.ui.painel = { tipo: d.tipo, id: d.id }; },
  fechar: (d, e) => { e.ui.painel = null; },
  'alvos-sub': (d, e) => { e.ui.alvosSub = d.sub; e.ui.radarTudo = false; },
  'estudar-sub': (d, e) => { e.ui.estudarSub = d.sub; },
  'radar-mais': (d, e) => { e.ui.radarMais = Object.assign({}, e.ui.radarMais, { [d.g]: true }); return {}; },
  'radar-tudo': (d, e) => { e.ui.radarTudo = true; return {}; },

  feito: (d, e) => {
    const s = e.state;
    if (d.kind === 'bloco') { const b = s.plan.find(x => x.id === d.id); if (b) { if (b.done) b.done = false; else concluiBloco(s, b, 3, e.ctx().hoje); } }
    else if (d.kind === 'acad') s.academicDone[d.ref] = !s.academicDone[d.ref];
    else if (d.kind === 'meta') { const g = s.goals.find(x => x.id === d.ref); if (g) g.done = !g.done; }
    return { salva: true, undo: true, msg: 'Marcado.' };
  },
  'meta-feita': (d, e) => { const g = e.state.goals.find(x => x.id === d.id); if (g) g.done = true; return { salva: true, undo: true, msg: 'Meta concluída.' }; },
  'meta-del': (d, e) => { e.state.goals = e.state.goals.filter(x => x.id !== d.id); return { salva: true, undo: true, msg: 'Meta removida.' }; },

  'alvo-modelo': (d, e) => { const m = EDITAIS.find(x => x.modelo); if (m && e.state.targets.indexOf(m.id) < 0) e.state.targets.push(m.id); return { salva: true, replan: true, msg: 'Modelo adicionado aos alvos. É um edital fictício para você testar.' }; },
  'alvo-poe': (d, e) => { if (e.state.targets.indexOf(d.id) < 0) e.state.targets.push(d.id); return { salva: true, replan: true, msg: 'Alvo adicionado. Plano atualizado.' }; },
  'alvo-tira': (d, e) => { e.state.targets = e.state.targets.filter(x => x !== d.id); e.state.plan = e.state.plan.filter(b => b.edital !== d.id || b.done); return { salva: true, undo: true, replan: true, msg: 'Alvo removido.' }; },
  'copia-prompt': (d, e) => { e.copiar(promptEdital(DISCIPLINAS)); return { msg: 'Prompt copiado. Cole na sua IA junto com o texto do edital.' }; },
  'edital-importa': (d, e) => {
    const txt = (e.campo('json-edital') || '').trim(); e.ui.jsonEdital = txt; e.ui.errosEdital = [];
    let obj; try { obj = JSON.parse(txt); } catch (x) { e.ui.errosEdital = ['Isso não é um JSON válido. Copie só o trecho entre { e }.']; return {}; }
    if (obj && Array.isArray(obj.programa)) obj.programa.forEach(p => {
      if (!Array.isArray(p.topics)) p.topics = [];
      if (!p.topics.length && p.disc) p.topics = TOPICS.filter(t => semAcento(t.discipline) === semAcento(p.disc)).map(t => t.id);
    });
    const byId = {}; TOPICS.forEach(t => { byId[t.id] = t; });
    const erros = validaEdital(obj, byId);
    if (obj && e.ctx().editaisById[obj.id]) erros.push('Já existe um edital com o id "' + obj.id + '".');
    if (obj && obj.examDate && !isISO(obj.examDate)) erros.push('"examDate" precisa ser AAAA-MM-DD ou null.');
    if (erros.length) { e.ui.errosEdital = erros; return {}; }
    const vazias = obj.programa.filter(p => !p.topics.length).map(p => p.disc);
    e.state.customEditais.push({ id: obj.id, titulo: String(obj.titulo), banca: String(obj.banca || ''), oppId: null, examDate: obj.examDate || null, deadline: obj.deadline || null, programa: obj.programa.map(p => ({ disc: String(p.disc), peso: Number(p.peso), topics: p.topics })) });
    e.ui.jsonEdital = '';
    return { salva: true, msg: 'Edital importado.' + (vazias.length ? ' Sem tópicos ligados: ' + vazias.join(', ') + '.' : '') };
  },

  'opp-check': (d, e) => {
    const o = e.ctx().oppsById[d.id]; if (!o) return {}; const lista = (o.checklist || []).map(c => Object.assign({}, c));
    const i = Number(d.i); if (lista[i]) lista[i].done = !lista[i].done;
    overlay(e.state, d.id, { checklist: lista }); return { salva: true };
  },
  triagem: (d, e) => { const aberta = e.ctx().opps.filter(o => ['Encerrada', 'Descartada'].indexOf(o.status) < 0)[0]; const id = e.ui.triagemId || (aberta && aberta.id); if (!id) return {}; e.ui.triagemId = id; const t = e.state.triage[id] = e.state.triage[id] || {}; t[d.k] = d.v; return { salva: true }; },

  'mapa-no': (d, e) => { e.ui.rota = 'mapa'; e.ui.mapaSel = d.id; e.ui.painel = { tipo: 'no', id: d.id }; return { nav: true, mantemPainel: true }; },
  zoom: (d, e) => { if (e.pz) e.pz[d.v](); return { semRender: true }; },
  explorar: (d, e) => { alterna(e.state.exploredNodes, d.id); return { salva: true }; },

  revisa: (d, e) => { registrarEstudo(e.state, d.topic, 5, Number(d.nota), e.ctx().hoje, 'revisao'); return { salva: true, msg: 'Revisão registrada.' }; },
  'bloco-feito': (d, e) => {
    const b = e.state.plan.find(x => x.id === d.id); if (!b) return {};
    concluiBloco(e.state, b, Number(d.nota) || 3, e.ctx().hoje);
    return { salva: true, undo: true, msg: 'Bloco registrado.' };
  },
  trilha: (d, e) => { e.ui.trilhaAberta = e.ui.trilhaAberta === d.id ? null : d.id; },
  passo: (d, e) => {
    const s = DEFAULT_SPECS.find(x => x.id === d.id); if (!s) return {}; const ov = (e.state.specOverlay[d.id] || s.steps.map(x => !!x.done)).slice();
    ov[Number(d.i)] = !ov[Number(d.i)]; e.state.specOverlay[d.id] = ov; return { salva: true };
  },

  camada: (d, e) => { e.ui.camadas[d.id] = e.ui.camadas[d.id] === false; },
  bloqueia: (d, e) => { alterna(e.state.blocked, d.date); return { salva: true, replan: true }; },
  replanejar: (d, e) => ({ replan: true, salva: true, msg: 'Plano refeito a partir de hoje.' }),
  'pesos-padrao': (d, e) => { e.state.weights = Object.assign({}, DEFAULT_WEIGHTS); return { salva: true }; },
  compacto: (d, e) => { e.state.compact = !e.state.compact; return { salva: true }; },
  tema: (d, e) => { e.state.theme = d.v === 'claro' ? 'claro' : d.v === 'escuro' ? 'escuro' : 'auto'; return { salva: true }; },

  'backup-compartilha': (d, e) => {
    const r = e.compartilha('agroradar-backup-' + e.ctx().hoje + '.json', exportarJSON(e.state));
    if (!r) return { msg: 'Este aparelho não abre o Compartilhar com arquivo. Use "Baixar backup".' };
    r.then(ok => { if (ok) { e.state.lastBackupAt = new Date().toISOString(); e.salva(); e.redesenha(); e.aviso('Backup enviado. Guarde-o em Arquivos ou no iCloud Drive.'); } });
    return {};
  },
  backup: (d, e) => { e.state.lastBackupAt = new Date().toISOString(); e.baixar('agroradar-backup-' + e.ctx().hoje + '.json', exportarJSON(e.state), 'application/json'); return { salva: true, msg: 'Backup baixado. Guarde em um lugar seguro.' }; },
  ics: (d, e) => { const c = e.ctx(); e.baixar('agroradar-' + c.hoje + '.ics', gerarICS(itensDaAgenda(c), TIPOS), 'text/calendar'); return { msg: 'Calendário exportado.' }; },
  reset: (d, e) => { e.ui.pedeReset = true; return {}; },
  'reset-cancela': (d, e) => { e.ui.pedeReset = false; return {}; }
};

Object.assign(ACOES, ACOES_CAIXA, ACOES_CAL, ACOES_QUADRO, ACOES_MAPA, ACOES_DADOS, ACOES_REVISAO, ACOES_JOGO, ACOES_SIM, ACOES_CURSOS, ACOES_CALMO, ACOES_SYNC, ACOES_RADAR, ACOES_NOVA, ACOES_AVISOS, ACOES_ESTUDO, ACOES_TREINO);

// Mudanças de campos (select, checkbox, range, number, arquivo)
export const MUDANCAS = {
  'perfil-campo': (v, d, e) => { if (d.campo !== 'nome' && d.campo !== 'instituicao') return {}; e.state.perfil = Object.assign({ nome: '', instituicao: '' }, e.state.perfil); e.state.perfil[d.campo] = String(v).trim().slice(0, d.campo === 'nome' ? 80 : 160); return { salva: true }; },
  'filtro-tipo': (v, d, e) => { e.ui.filtroTipo = v; },
  'so-encaixa': (v, d, e, el) => { e.ui.soEncaixa = el.checked; },
  ordem: (v, d, e) => { e.ui.ordem = v; },
  'mostrar-fechadas': (v, d, e, el) => { e.ui.mostrarFechadas = el.checked; },
  'triagem-id': (v, d, e) => { e.ui.triagemId = v; },
  'opp-notas': (v, d, e) => { overlay(e.state, d.id, { notes: v.slice(0, 2000) }); return { salva: true, semRender: true }; },
  capacidade: (v, d, e) => { e.state.capacity[d.dia] = Math.max(0, Math.min(600, Math.round(Number(v) || 0))); return { salva: true, replan: true }; },
  peso: (v, d, e) => { e.state.weights[d.k] = Math.max(0, Math.min(50, Number(v) || 0)); return { salva: true }; },
};

export const FORMS = {
  'reset-confirma': (f, e) => {
    if (String(f.txt || '').trim().toLowerCase() !== 'apagar') return { msg: 'Digite a palavra "apagar" para confirmar.' };
    e.guardaCopia('antes de apagar'); e.ui.pedeReset = false;
    Object.keys(e.state).forEach(k => delete e.state[k]); Object.assign(e.state, estadoInicial());
    return { salva: true, undo: true, replan: true, msg: 'Dados apagados. Uma cópia ficou guardada em Você.' };
  },
  estudo: (f, e) => { if (!e.ctx().topicsById[f.topic]) return {}; registrarEstudo(e.state, f.topic, Number(f.min) || 25, Number(f.nota) || 3, e.ctx().hoje, 'estudo'); return { salva: true, msg: 'Estudo registrado.' }; },
  quiz: (f, e) => { const ok = registrarQuestoes(e.state, f.topic, Number(f.acertos), Number(f.total), e.ctx().hoje); if (ok) somarProgresso(e.state.goals, /quest/i, Math.round(Number(f.total))); return ok ? { salva: true, msg: 'Questões registradas.' } : { msg: 'Informe o total de questões.' }; },
  bloqueio: (f, e) => { if (!isISO(f.date)) return {}; if (e.state.blocked.indexOf(f.date) < 0) e.state.blocked.push(f.date); return { salva: true, replan: true, msg: 'Dia marcado como indisponível.' }; }
};
Object.assign(FORMS, FORMS_CAL, FORMS_QUADRO, FORMS_CURSOS, FORMS_SYNC, FORMS_ESTUDO);
Object.assign(MUDANCAS, MUDANCAS_CAL, MUDANCAS_QUADRO, MUDANCAS_MAPA, MUDANCAS_DADOS, MUDANCAS_JOGO, MUDANCAS_CURSOS, MUDANCAS_AVISOS, MUDANCAS_ESTUDO);
/* EOF:actions */
