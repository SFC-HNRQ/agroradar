// acoes-radar.js — ações do painel Radar → Atualizações: levar uma novidade para a Caixa, dispensar um aviso.
import { normalizaFicha } from './core/ficha.js';
import { ehRascunhoValido } from './core/diarios.js';
import { chaveDispensa, dispensaChave } from './core/radar-saude.js';

const TIPOS_DISPENSA = { venc: 'Prazo', conf: 'Conferência', link: 'Link', mud: 'Página', cand: 'Novidade', not: 'Notícia' };

export const ACOES_RADAR = {
  'radar-dispensa': (d, e) => {
    if (!TIPOS_DISPENSA[d.t]) return {};
    dispensaChave(e.state, chaveDispensa(d.t, d.id, d.ref));
    return { salva: true, undo: true, msg: 'Aviso dispensado. Ele só volta se algo mudar.' };
  },
  'radar-aceita': (d, e) => {
    const c = e.ctx(), cand = ((c.radar || {}).candidatos || []).find(x => x.sourceUrl === d.url);
    if (!cand) return { msg: 'Essa novidade não está mais no relatório.' };
    const f = Object.assign({}, cand, { rascunho: true, foundVia: 'diario' });
    if (!ehRascunhoValido(f)) return { msg: 'Essa novidade veio incompleta; abra o diário e cadastre à mão.' };
    const ids = c.opps.map(o => o.id).concat(e.state.inbox.map(o => o.id));
    e.state.inbox.push(normalizaFicha(f, ids, c.hoje, 'diario', true));
    dispensaChave(e.state, chaveDispensa('cand', cand.sourceUrl));
    return { salva: true, undo: true, msg: 'Levada para a Caixa como rascunho. Abra o diário e complete a ficha.' };
  }
};
/* EOF:acoes-radar */
