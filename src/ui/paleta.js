// paleta.js — busca rápida (Ctrl+K): vai para telas, vagas, campos e tópicos. Busca difusa própria, sem biblioteca.
import { semAcento } from '../core/util.js';

// Pontua o quanto "q" aparece em "texto": início de palavra vale mais; letras em ordem (subsequência) valem menos.
export function pontua(q, texto) {
  const a = semAcento(q).trim(), b = semAcento(texto); if (!a) return 1;
  const i = b.indexOf(a); if (i >= 0) return 100 - Math.min(60, i) + (i === 0 || b[i - 1] === ' ' ? 30 : 0);
  let k = 0, ult = -1, gaps = 0; for (let j = 0; j < b.length && k < a.length; j++) { if (b[j] === a[k]) { if (ult >= 0 && j - ult > 1) gaps++; ult = j; k++; } }
  return k === a.length ? Math.max(1, 40 - gaps * 6 - (b.length - a.length) / 8) : 0;
}

const TELAS = [['hoje', 'Hoje'], ['alvos', 'Radar'], ['mapa', 'Mapa'], ['estudar', 'Estudar'], ['calendario', 'Calendário'], ['voce', 'Você']];

export function itensPaleta(ctx) {
  const it = [];
  TELAS.forEach(t => it.push({ rot: 'Ir para ' + t[1], sub: 'tela', act: 'ir', dados: { rota: t[0] } }));
  it.push({ rot: 'Quadro de oportunidades', sub: 'tela', act: 'ir', dados: { rota: 'alvos', sub: 'quadro' } });
  it.push({ rot: 'Caixa de entrada de vagas', sub: 'tela', act: 'ir', dados: { rota: 'alvos', sub: 'caixa' } });
  it.push({ rot: 'Novo evento', sub: 'ação', act: 'cal-novo', dados: { date: ctx.hoje } });
  ctx.opps.forEach(o => { if (!o.arquivada) it.push({ rot: o.org + ' — ' + o.role, sub: 'vaga · ' + o.status, act: 'painel', dados: { tipo: 'opp', id: o.id } }); });
  ctx.map.nodes.forEach(n => it.push({ rot: n.title, sub: 'campo do mapa', act: 'mapa-no', dados: { id: n.id } }));
  ctx.topics.forEach(t => it.push({ rot: t.title, sub: 'tópico · ' + t.discipline, act: 'mapa-no', dados: { id: t.node } }));
  return it;
}

export function buscaPaleta(ctx, q, limite) {
  const todos = itensPaleta(ctx);
  if (!q.trim()) return todos.slice(0, 8);
  return todos.map(x => ({ x: x, p: pontua(q, x.rot) && pontua(q, x.rot) + (x.sub === 'tela' ? 25 : 0) })).filter(r => r.p > 0).sort((a, b) => b.p - a.p).slice(0, limite || 8).map(r => r.x);
}
/* EOF:paleta */
