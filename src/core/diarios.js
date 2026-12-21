// diarios.js — monta a busca no Querido Diário (API pública) e converte a resposta em rascunhos de ficha.
// ATENÇÃO: os nomes dos campos da resposta foram escritos a partir da documentação; confira com uma resposta real na primeira execução.
import { semAcento } from './util.js';

export const API_DIARIOS = 'https://api.queridodiario.ok.org.br/gazettes';
// Códigos IBGE conferidos de memória; confirme em ibge.gov.br antes de confiar. Rio das Pedras e Saltinho ficam de fora até serem conferidos.
export const CIDADES_IBGE = { Piracicaba: '3538709', Limeira: '3526902', Americana: '3501608', 'Rio Claro': '3543907', Paulínia: '3536505', Campinas: '3509502', Jaguariúna: '3524709' };
export const PALAVRAS_DIARIOS = ['concurso público', 'processo seletivo', 'estágio', 'edital'];

export function urlBusca(ibge, palavra, opcoes) {
  const o = opcoes || {};
  const p = new URLSearchParams({ territory_ids: ibge, querystring: '"' + palavra + '"', excerpt_size: String(o.trecho || 300), number_of_excerpts: '1', size: String(o.tamanho || 10) });
  if (o.desde) p.set('published_since', o.desde);
  return API_DIARIOS + '?' + p.toString();
}

export function rascunhosDeResposta(json, cidade, palavra, hoje) {
  const lista = json && Array.isArray(json.gazettes) ? json.gazettes : [];
  return lista.filter(g => g && g.url).map(g => {
    const trecho = Array.isArray(g.excerpts) && g.excerpts[0] ? String(g.excerpts[0]).replace(/\s+/g, ' ').trim() : '';
    return { org: 'Diário Oficial de ' + (g.territory_name || cidade) + (g.date ? ' (' + g.date + ')' : ''), role: 'A conferir: ' + (trecho.slice(0, 160) || palavra), kind: 'vaga-aberta', sourceUrl: g.url, city: g.territory_name || cidade, foundVia: 'diario', foundAt: hoje, rascunho: true };
  });
}

export function semRepetidos(lista) {
  const vistos = new Set();
  return lista.filter(r => { if (vistos.has(r.sourceUrl)) return false; vistos.add(r.sourceUrl); return true; });
}
export function ehRascunhoValido(r) { return r && r.rascunho === true && typeof r.sourceUrl === 'string' && /^https:\/\//.test(r.sourceUrl) && semAcento(r.org).length > 0; }
/* EOF:diarios */
