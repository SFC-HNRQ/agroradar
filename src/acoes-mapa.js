// acoes-mapa.js — ações do Mapa 2.0: modos, destino, rota no plano, busca e reposicionamento.
import { rota } from './core/mapa-calc.js';
import { achadosDaBusca } from './views/mapa.js';
import { agendarTopicos } from './core/planner.js';
import { novaMeta } from './core/metas.js';
import { dominio } from './core/mastery.js';
import { TRILHAS } from './data/trilhas.js';
import { resumoDaTrilha } from './core/trilhas-calc.js';
import { janelaDoMapa } from './core/layout.js';

export const ACOES_MAPA = {
  // Trilhas e Assuntos moraram no Mapa; agora ficam em Estudar. O link antigo leva para lá.
  'mapa-vista': (d, e) => { e.ui.painel = null; if (d.v === 'trilhas' || d.v === 'assuntos') { e.ui.estudarSub = d.v; e.ui.rota = 'estudar'; return { nav: true }; } e.ui.mapaVista = 'mapa'; return {}; },
  'metro-abre': (d, e) => { e.ui.metroAberto = d.id; return {}; }, // celular: só uma trilha mostra as estações por vez
  'mapa-cat': (d, e) => { e.ui.mapaCat = e.ui.mapaCat === d.v ? '' : d.v; return {}; },
  'assuntos-lacunas': (d, e) => { e.ui.assLacunas = !e.ui.assLacunas; return {}; },
  'trilha-estudar': (d, e) => {
    const t = e.ctx().topicsById[d.id]; if (!t) return {};
    e.ui.estudoTopic = t.id; e.ui.rota = 'estudar'; e.ui.estudarSub = 'pratica'; e.ui.painel = null; return { nav: true, msg: 'Tópico escolhido: ' + t.title + '. Registre o estudo em "Estudo livre".' };
  },
  'trilha-mapa': (d, e) => {
    const tr = TRILHAS.find(x => x.id === d.id); if (!tr) return {};
    e.state.destino = tr.nos[tr.nos.length - 1]; e.ui.mapaVista = 'mapa'; e.ui.mapaSel = null; e.ui.rota = 'mapa';
    return { salva: true, msg: 'Destino: ' + e.ctx().nodesById[e.state.destino].short + '. A rota aparece no mapa.' };
  },
  'trilha-plano': (d, e) => {
    const tr = TRILHAS.find(x => x.id === d.id); if (!tr) return {};
    const c = e.ctx(), r = resumoDaTrilha(c, tr), ids = r.estacoes.filter(x => !x.firme).map(x => x.id);
    if (!ids.length) return { msg: 'Esta trilha já está firme.' };
    const tag = 'trilha:' + tr.id;
    e.state.plan = e.state.plan.filter(b => b.edital !== 'rota-' + tag || b.done);
    const res = agendarTopicos(c, ids, 'rota-' + tag);
    const jaTem = e.state.goals.find(g => g.rotaId === tag && !g.done);
    if (jaTem) jaTem.qty = r.estacoes.length; else { const g = novaMeta({ titulo: 'Trilha: ' + tr.titulo, qty: r.estacoes.length, unit: 'tópicos' }, c.hoje); g.rotaId = tag; g.feito = r.firmes; e.state.goals.push(g); }
    return { salva: true, msg: res.criados + ' blocos de estudo agendados para a trilha' + (res.faltou ? ' (faltou espaço para parte deles; aumente sua capacidade em Você)' : '') + '.' };
  },
  'mapa-modo': (d, e) => { e.ui.mapaModo = d.v; if (d.v !== 'habilidades') e.ui.mapaSkill = null; return {}; },
  'mapa-skill': (d, e) => { e.ui.mapaSkill = e.ui.mapaSkill === d.v ? null : d.v; return {}; },
  'mapa-destino': (d, e) => { const n = e.ctx().nodesById[d.id]; if (!n) return {}; e.state.destino = e.state.destino === d.id ? null : d.id; return { salva: true, msg: e.state.destino ? 'Destino definido: ' + n.short + '.' : 'Destino removido.', mantemPainel: true }; },
  'mapa-reorg': (d, e) => { e.state.nodePos = {}; return { salva: true, msg: 'Mapa reorganizado.' }; },
  'mapa-vagas': (d, e) => { e.ui.rota = 'alvos'; e.ui.alvosSub = 'quadro'; e.ui.qf = { no: d.id }; return { nav: true }; },
  'mapa-estudar': (d, e) => {
    const c = e.ctx(); const ts = c.topics.filter(t => t.node === d.id).sort((a, b) => dominio(e.state, a.id, c.hoje) - dominio(e.state, b.id, c.hoje));
    if (!ts.length) return { msg: 'Este campo ainda não tem tópicos cadastrados.' };
    e.ui.estudoTopic = ts[0].id; e.ui.rota = 'estudar'; e.ui.painel = null; return { nav: true, msg: 'Tópico sugerido: ' + ts[0].title };
  },
  'mapa-meta': (d, e) => { const c = e.ctx(), n = c.nodesById[d.id]; if (!n) return {}; const q = c.topics.filter(t => t.node === d.id).length; e.state.goals.push(novaMeta({ titulo: 'Dominar ' + n.short, qty: q || 0, unit: 'tópicos' }, c.hoje)); return { salva: true, msg: 'Meta criada. Defina o prazo na tela Hoje.', mantemPainel: true }; },
  'rota-plano': (d, e) => {
    const c = e.ctx(), r = rota(c, d.id); if (!r || !r.topicos.length) return { msg: 'Nada a agendar nesta rota.' };
    e.state.plan = e.state.plan.filter(b => b.edital !== 'rota-' + d.id || b.done); // clicar de novo refaz a rota, não duplica
    const res = agendarTopicos(c, r.topicos, 'rota-' + d.id);
    const jaTem = e.state.goals.find(g => g.rotaId === d.id && !g.done);
    if (jaTem) jaTem.qty = r.topicos.length; else { const g = novaMeta({ titulo: 'Rota: ' + c.nodesById[d.id].short, qty: r.topicos.length, unit: 'tópicos' }, c.hoje); g.rotaId = d.id; e.state.goals.push(g); }
    return { salva: true, msg: res.criados + ' blocos de estudo agendados' + (res.faltou ? ' (faltou espaço no plano para parte deles; aumente sua capacidade em Você)' : '') + '.' };
  },
  'mapa-busca': (d, e) => {
    e.ui.mapaBusca = d.q || ''; const c = e.ctx(), a = achadosDaBusca(c, d.q);
    const id = a.values().next().value; const n = id && c.nodesById[id];
    if (n) { const pos = (c.state.nodePos || {})[id] || n; const j = janelaDoMapa(c); Object.assign(e.ui.pz, { x: j.w / 2 - pos.x * e.ui.pz.k, y: j.h / 2 - pos.y * e.ui.pz.k }); }
    return { semRender: false };
  }
};

export const MUDANCAS_MAPA = { 'mapa-topicos': (v, d, e, el) => { e.ui.mapaNivel = el.checked ? 'topicos' : 'campos'; } };
/* EOF:acoes-mapa */
