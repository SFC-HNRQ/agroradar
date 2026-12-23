// acoes-estudo.js — sessão de estudo, tópico, trilha seguida, áreas de foco e boas-vindas.
import { novaSessao, pausaSessao, maisTempo, minutosDaSessao } from './core/sessao.js';
import { registrarEstudo } from './core/mastery.js';
import { concluiBloco } from './core/planner.js';
import { alternaFoco, MAX_FOCOS, OBJETIVOS } from './core/foco.js';
import { trilhaAtiva } from './core/trilhas-calc.js';
import { sessaoValida } from './views/sessao.js';
import { capacidadeDoRitmo, RITMOS } from './views/boas-vindas.js';
import { TRILHAS } from './data/trilhas.js';

const CHAVE_SESSAO = 'agroradar_sessao'; // só deste aparelho: um cronômetro não faz sentido sincronizado
function poeSessao(e, s) {
  e.ui.sessao = s;
  try { if (s) e.armazenamento.setItem(CHAVE_SESSAO, JSON.stringify(s)); else e.armazenamento.removeItem(CHAVE_SESSAO); } catch (x) { /* sem espaço: a sessão vale só com o app aberto */ }
  return {};
}
function topicoDoUsuario(state, id) { state.topicos = state.topicos || {}; return state.topicos[id] = Object.assign({ nota: '', links: [] }, state.topicos[id]); }

export const ACOES_ESTUDO = {
  'trilha-estudar': (d, e) => { if (!e.ctx().topicsById[d.id]) return {}; e.ui.painel = { tipo: 'topico', id: d.id }; return {}; },
  'sessao-ini': (d, e) => {
    if (!e.ctx().topicsById[d.id]) return {};
    if (e.ui.sessao && e.ui.sessao.fase === 'estudo' && e.ui.sessao.topicId !== d.id && minutosDaSessao(e.ui.sessao, Date.now()) >= 1) { poeSessao(e, Object.assign({}, e.ui.sessao, { mini: false })); return { msg: 'Você já tem uma sessão aberta. Termine ou descarte antes de começar outra.' }; }
    e.ui.painel = null; e.ui.sessaoFim = null; e.ui.sessaoQuiz = null; return poeSessao(e, novaSessao(d.id, d.min, Date.now()));
  },
  'sessao-pausa': (d, e) => (e.ui.sessao ? poeSessao(e, pausaSessao(e.ui.sessao, Date.now())) : {}),
  'sessao-mini': (d, e) => (e.ui.sessao ? poeSessao(e, Object.assign({}, e.ui.sessao, { mini: true })) : {}),
  'sessao-abre': (d, e) => (e.ui.sessao ? poeSessao(e, Object.assign({}, e.ui.sessao, { mini: false })) : {}),
  'sessao-mais': (d, e) => { if (!e.ui.sessao) return {}; const s = e.ui.sessao.pausa ? pausaSessao(e.ui.sessao, Date.now()) : e.ui.sessao; return poeSessao(e, maisTempo(s, 10, Date.now())); },
  'sessao-fim': (d, e) => {
    const s = e.ui.sessao; if (!s) return {}; const agora = Date.now();
    if (!sessaoValida(minutosDaSessao(s, agora))) { poeSessao(e, null); return { msg: 'Menos de 1 minuto: não registrei nada.' }; }
    return poeSessao(e, Object.assign({}, s, { fase: 'nota', pausa: s.pausa || agora, mini: false })); // o relógio para aqui: demorar para responder não soma tempo
  },
  'sessao-nota': (d, e) => {
    const s = e.ui.sessao, nota = Number(d.nota); if (!s || !(nota >= 1 && nota <= 4)) return {};
    const c = e.ctx(), min = minutosDaSessao(s, Date.now()); registrarEstudo(e.state, s.topicId, min, nota, c.hoje, 'estudo');
    const b = e.state.plan.find(x => x.topicId === s.topicId && !x.done && x.date <= c.hoje); if (b) { b.registrado = true; concluiBloco(e.state, b, nota, c.hoje); } // o bloco do plano fica feito sem contar o tempo duas vezes
    poeSessao(e, null); e.ui.sessaoFim = { topicId: s.topicId, min: min }; return { salva: true };
  },
  'sessao-descarta': (d, e) => { poeSessao(e, null); return { msg: 'Sessão descartada. Nada foi registrado.' }; },
  'sessao-fecha': (d, e) => { e.ui.sessaoFim = null; return {}; },
  'topico-sei': (d, e) => { const c = e.ctx(); if (!c.topicsById[d.id]) return {}; registrarEstudo(e.state, d.id, 0, 4, c.hoje, 'nivel'); return { salva: true, undo: true, msg: 'Marcado como firme. Eu confirmo com você numa revisão.' }; },
  'topico-link-del': (d, e) => { const t = topicoDoUsuario(e.state, d.id); t.links = t.links.filter((x, i) => i !== Number(d.i)); return { salva: true, undo: true, msg: 'Link tirado.' }; },
  'trilha-segue': (d, e) => { const t = TRILHAS.find(x => x.id === d.id); e.state.trilhaAtiva = t ? t.id : null; e.ui.metroAberto = false; if (t) { e.ui.painel = null; e.ui.rota = 'estudar'; e.ui.estudarSub = 'trilhas'; } return { salva: true, undo: true, nav: !!t, msg: t ? 'Você segue a trilha ' + t.titulo + '.' : 'Agora o app sugere a trilha.' }; },
  'foco-area': (d, e) => {
    const c = e.ctx().map.clusters.find(x => x.id === d.id); if (!c) return {}; const r = alternaFoco(e.state, d.id);
    if (r === 'cheio') return { msg: 'Já são ' + MAX_FOCOS + ' áreas. Tire uma para focar em ' + c.short + '.' };
    return { salva: true, msg: e.ui.painel && e.ui.painel.tipo === 'bv' ? '' : r === 'entrou' ? c.short + ' em foco.' : c.short + ' saiu do foco.' };
  },
  'areas-quadro': (d, e) => { e.ui.assQuadro = !!d.v; return {}; },
  'metro-abre': (d, e) => { e.ui.metroAberto = !e.ui.metroAberto; return {}; },
  'curso-ver': (d, e) => { e.ui.estudarSub = 'cursos'; e.ui.cursoBusca = d.q || ''; e.ui.cursoMax = 0; e.ui.rota = 'estudar'; return { nav: true }; },
  'bv-passo': (d, e) => { e.ui.painel = { tipo: 'bv', id: String(d.v || '1') }; return {}; },
  'bv-obj': (d, e) => { if (!OBJETIVOS.some(o => o[0] === d.v)) return {}; const l = (e.state.objetivos || []).slice(), i = l.indexOf(d.v); if (i >= 0) l.splice(i, 1); else l.push(d.v); e.state.objetivos = l; return { salva: true }; },
  'bv-ritmo': (d, e) => { const r = RITMOS.find(x => x[0] === Number(d.v)); if (!r) return {}; e.state.capacity = capacidadeDoRitmo(r[0]); return { salva: true, replan: true }; },
  'bv-pula': (d, e) => { e.state.boasVindas = e.ctx().hoje; return { salva: true, msg: 'Tudo bem. Está em Você → Montar o app.' }; },
  'bv-fim': (d, e) => {
    e.state.boasVindas = e.ctx().hoje; e.ui.painel = null; e.ui.rota = 'hoje'; const t = trilhaAtiva(e.ctx());
    if (d.id && t) { ACOES_ESTUDO['sessao-ini']({ id: d.id, min: 25 }, e); } return { salva: true, nav: true };
  }
};
export const MUDANCAS_ESTUDO = {
  'topico-nota': (v, d, e) => { if (!e.ctx().topicsById[d.id]) return {}; const t = topicoDoUsuario(e.state, d.id); t.nota = String(v).slice(0, 4000); if (!t.nota && !t.links.length) delete e.state.topicos[d.id]; return { salva: true, semRender: true }; }
};
export const FORMS_ESTUDO = {
  'topico-link': (f, e) => {
    if (!e.ctx().topicsById[f.id]) return {}; let u = null; try { u = new URL(String(f.url).trim()); } catch (x) { u = null; }
    if (!u || u.protocol !== 'https:') return { msg: 'O endereço precisa começar com https://' };
    const t = topicoDoUsuario(e.state, f.id); if (t.links.length >= 12) return { msg: 'Já são 12 links neste tópico. Tire um antes.' };
    t.links = t.links.concat([{ t: String(f.titulo).trim().slice(0, 120) || u.hostname, u: u.href.slice(0, 500) }]); return { salva: true, msg: 'Link guardado neste tópico.' };
  }
};
/* EOF:acoes-estudo */
