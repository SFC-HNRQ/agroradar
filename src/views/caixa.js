// caixa.js — Caixa de entrada: varredura semanal, fichas novas aguardando conferência e vagas para conferir de novo.
import { esc, safeUrl, mondayOf, fmtBR, daysBetween } from '../core/util.js';
import { DEFAULT_MONDAY_PORTALS } from '../data/catalog.js';
import { vencidasParaConferir } from '../core/ficha.js';
import { kChip, kSecao, kBotao, kVazio } from '../ui/kit.js';

export function viewCaixa(ctx, ui) {
  const { state, hoje } = ctx;
  const seg = mondayOf(hoje);
  const feitos = DEFAULT_MONDAY_PORTALS.filter(p => state.mondayChecks[seg + '|' + p.id]).length;
  let h = '<p class="mut peq" style="margin-bottom:14px">Tudo que entra aqui é hipótese até você abrir o link oficial e conferir.</p>';
  h += kSecao('Varredura da semana', '<div class="card">' + DEFAULT_MONDAY_PORTALS.map(p => { const k = seg + '|' + p.id, u = safeUrl(p.url);
    return '<label class="check' + (state.mondayChecks[k] ? ' feito' : '') + '"><input type="checkbox" data-act="portal-check" data-k="' + esc(k) + '"' + (state.mondayChecks[k] ? ' checked' : '') + '><span>' + esc(p.label) + '</span>' + (u ? '<a class="btn peq" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">Abrir</a>' : '') + '</label>'; }).join('') + '</div>',
    '<span class="mut peq">' + feitos + '/' + DEFAULT_MONDAY_PORTALS.length + ' esta semana</span>');
  h += kSecao('Nova ficha', '<p class="mut peq" style="margin-bottom:8px">1) Copie o prompt. 2) Cole na sua IA junto com o texto do anúncio. 3) Cole aqui o JSON que ela devolver (uma ficha ou uma lista).</p><p style="margin-bottom:8px">' + kBotao('Copiar prompt de ficha', 'copia-prompt-ficha', {}) + '</p><textarea id="json-ficha" placeholder=\'{"org":"...","role":"...","kind":"..."}\'>' + esc(ui.jsonFicha || '') + '</textarea>'
    + (ui.errosFicha && ui.errosFicha.length ? '<div class="aviso bad" style="margin-top:8px"><ul class="lim">' + ui.errosFicha.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></div>' : '') + '<p style="margin-top:8px">' + kBotao('Validar e adicionar à caixa', 'ficha-valida', {}, 'pri') + '</p>');
  const caixa = state.inbox;
  h += kSecao('Aguardando conferência (' + caixa.length + ')', caixa.length ? caixa.map(f => { const u = safeUrl(f.sourceUrl);
    return '<div class="linha"><div class="l-e">' + kChip(f.rascunho ? 'rascunho' : 'ficha', f.rascunho ? 'warn' : 'ac') + '</div><div class="l-m"><div class="t">' + esc(f.org) + '</div><div class="mut peq">' + esc(f.role) + ' · via ' + esc(f.foundVia || 'manual') + (f.deadline ? ' · prazo ' + fmtBR(f.deadline) : '') + '</div></div><div class="l-d">'
      + (u ? '<a class="btn peq" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">Abrir link</a>' : '') + (f.rascunho ? '' : kBotao('Conferido', 'caixa-confere', { id: f.id }, 'peq')) + kBotao('Descartar', 'caixa-descarta', { id: f.id }, 'peq suave') + '</div></div>'; }).join('')
    : kVazio('Caixa vazia', 'Cole uma ficha acima ou importe os rascunhos do robô dos diários (npm run feed).'));
  const velhas = vencidasParaConferir(ctx.opps, hoje, 30).sort((a, b) => a.lastVerified < b.lastVerified ? -1 : 1);
  if (velhas.length) h += kSecao('Conferir de novo (' + velhas.length + ')', velhas.slice(0, 8).map(o => '<div class="linha"><div class="l-e">' + kChip(daysBetween(o.lastVerified, hoje) + ' d', 'warn') + '</div><div class="l-m"><div class="t">' + esc(o.org) + '</div><div class="mut peq">' + esc(o.role) + '</div></div><div class="l-d">' + kBotao('Abrir', 'painel', { tipo: 'opp', id: o.id }, 'peq') + kBotao('Conferi hoje', 'caixa-reconferir', { id: o.id }, 'peq') + '</div></div>').join(''));
  h += kSecao('Levar para o catálogo', '<p class="mut peq" style="margin-bottom:8px">Uma vez por mês: exporte o que você conferiu e rode no terminal <code>npm run merge -- novidades.json</code> e depois <code>npm run build</code>.</p><p>' + kBotao('Exportar novidades (.json)', 'exporta-novidades', {}) + '</p>');
  return h;
}
/* EOF:caixa */
