// acoes-caixa.js — ações da Caixa de entrada (fichas novas) e do banco de oportunidades.
import { validaFicha, normalizaFicha, acharDuplicada, promptFicha } from './core/ficha.js';
import { ehRascunhoValido } from './core/diarios.js';
import { ENUMS } from './data/catalog.js';

function ids(e) { return e.ctx().opps.map(o => o.id).concat(e.state.inbox.map(o => o.id)); }

export const ACOES_CAIXA = {
  'copia-prompt-ficha': (d, e) => { e.copiar(promptFicha(e.ctx().map.nodes.map(n => n.id), ENUMS.tracks)); return { msg: 'Prompt copiado. Cole na sua IA junto com o texto do anúncio.' }; },
  'ficha-valida': (d, e) => {
    const txt = (e.campo('json-ficha') || '').trim(); e.ui.jsonFicha = txt; e.ui.errosFicha = [];
    let obj; try { obj = JSON.parse(txt); } catch (x) { e.ui.errosFicha = ['Isso não é um JSON válido. Copie só o trecho entre { e }.']; return {}; }
    const lista = Array.isArray(obj) ? obj : [obj];
    const c = e.ctx(), nos = c.map.nodes.map(n => n.id);
    let entrou = 0, substituiu = 0;
    lista.forEach((f, i) => {
      const rot = lista.length > 1 ? 'Ficha ' + (i + 1) + ': ' : '';
      if (f && f.rascunho === true) { if (!ehRascunhoValido(f)) { e.ui.errosFicha.push(rot + 'rascunho inválido (precisa de org, role, kind e sourceUrl https).'); return; } }
      const erros = validaFicha(f, nos, { rascunho: f && f.rascunho === true });
      if (erros.length) { erros.forEach(x => e.ui.errosFicha.push(rot + x)); return; }
      const dup = acharDuplicada(f, c.opps, e.state.inbox);
      if (dup && dup.onde === 'catalogo') { e.ui.errosFicha.push(rot + 'já existe no catálogo (' + dup.motivo + '): ' + dup.opp.org + '.'); return; }
      if (dup && dup.onde === 'caixa' && !dup.opp.rascunho) { e.ui.errosFicha.push(rot + 'já está na caixa (' + dup.motivo + ').'); return; }
      if (dup && dup.onde === 'caixa') { e.state.inbox = e.state.inbox.filter(x => x.id !== dup.opp.id); substituiu++; }
      e.state.inbox.push(normalizaFicha(f, ids(e), c.hoje, f.foundVia || 'manual', f.rascunho === true)); entrou++;
    });
    if (!e.ui.errosFicha.length) e.ui.jsonFicha = '';
    return { salva: true, msg: entrou ? entrou + (entrou === 1 ? ' ficha entrou' : ' fichas entraram') + ' na caixa' + (substituiu ? ' (' + substituiu + ' rascunho completado)' : '') + '. Confira no link oficial.' : undefined };
  },
  'caixa-confere': (d, e) => {
    const f = e.state.inbox.find(x => x.id === d.id); if (!f || f.rascunho) return { msg: 'Complete a ficha antes de conferir.' };
    e.state.inbox = e.state.inbox.filter(x => x.id !== d.id);
    e.state.customOpps.push(Object.assign({}, f, { verificationStatus: 'verificado', lastVerified: e.ctx().hoje }));
    return { salva: true, undo: true, msg: 'Conferida e adicionada ao catálogo.' };
  },
  'caixa-descarta': (d, e) => { e.state.inbox = e.state.inbox.filter(x => x.id !== d.id); return { salva: true, undo: true, msg: 'Ficha descartada.' }; },
  'caixa-reconferir': (d, e) => { e.state.oppOverlay[d.id] = Object.assign(e.state.oppOverlay[d.id] || {}, { lastVerified: e.ctx().hoje }); return { salva: true, msg: 'Marcada como conferida hoje.' }; },
  'portal-check': (d, e) => { e.state.mondayChecks[d.k] = !e.state.mondayChecks[d.k]; return { salva: true }; },
  'exporta-novidades': (d, e) => {
    const c = e.ctx(); const novas = e.state.customOpps.filter(o => !c.opps.some(x => x.id === o.id && x.sourceUrl === o.sourceUrl && !e.state.customOpps.includes(x)));
    e.baixar('novidades-' + c.hoje + '.json', JSON.stringify({ formato: 'agroradar-novidades', geradoEm: c.hoje, oportunidades: novas }, null, 2), 'application/json');
    return { msg: novas.length + ' oportunidades exportadas. Rode: npm run merge -- novidades-' + c.hoje + '.json' };
  }
};
/* EOF:acoes-caixa */
