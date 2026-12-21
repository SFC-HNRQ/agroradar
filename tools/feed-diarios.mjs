// tools/feed-diarios.mjs — busca no Querido Diário (API pública) e grava rascunhos para colar na Caixa do app.
// Uso: npm run feed            (cidades aceitas × palavras, últimos 14 dias)
//      npm run feed -- --demo  (usa uma resposta de exemplo, sem internet)
import fs from 'node:fs';
import { rascunhosDeResposta, semRepetidos } from '../src/core/diarios.js';
import { buscaDiarios } from './diarios-rede.mjs';

const hoje = new Date().toISOString().slice(0, 10);
const demo = process.argv.includes('--demo');
let rascunhos = [];

if (demo) {
  rascunhos = semRepetidos(rascunhosDeResposta({ gazettes: [{ territory_name: 'Piracicaba', date: hoje, url: 'https://exemplo.invalid/diario.pdf', excerpts: ['Processo seletivo para estágio em engenharia agronômica'] }] }, 'Piracicaba', 'estágio', hoje));
} else {
  const r = await buscaDiarios({ fetch: fetch, hoje: hoje, log: console.log });
  rascunhos = r.rascunhos;
  console.log(r.consultas + ' consultas, ' + r.falhas + ' falhas' + (r.formatoInesperado ? ', ' + r.formatoInesperado + ' respostas em formato inesperado (a API pode ter mudado)' : '') + '.');
}
const arq = 'feed-' + hoje + '.json';
fs.writeFileSync(arq, JSON.stringify(rascunhos, null, 2));
console.log(rascunhos.length + ' rascunhos gravados em ' + arq + '. No app: Radar → Caixa → cole o conteúdo em "Nova ficha". (O comando semanal "npm run radar" já faz isso sozinho.)');
