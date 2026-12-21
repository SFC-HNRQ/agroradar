// tools/feed-diarios.mjs — busca no Querido Diário (API pública) e grava rascunhos para colar na Caixa do app.
// Uso: npm run feed            (cidades aceitas × palavras, últimos 14 dias)
//      npm run feed -- --demo  (usa uma resposta de exemplo, sem internet)
import fs from 'node:fs';
import { urlBusca, rascunhosDeResposta, semRepetidos, CIDADES_IBGE, PALAVRAS_DIARIOS } from '../src/core/diarios.js';

const hoje = new Date().toISOString().slice(0, 10);
const desde = new Date(Date.now() - 14 * 86400000).toISOString().slice(0, 10);
const demo = process.argv.includes('--demo');
const espera = ms => new Promise(r => setTimeout(r, ms));
let rascunhos = [];

if (demo) {
  rascunhos = rascunhosDeResposta({ gazettes: [{ territory_name: 'Piracicaba', date: hoje, url: 'https://exemplo.invalid/diario.pdf', excerpts: ['Processo seletivo para estágio em engenharia agronômica'] }] }, 'Piracicaba', 'estágio', hoje);
} else {
  for (const [cidade, ibge] of Object.entries(CIDADES_IBGE)) {
    for (const palavra of PALAVRAS_DIARIOS) {
      try {
        const r = await fetch(urlBusca(ibge, palavra, { desde: desde }));
        if (!r.ok) { console.log('Falhou ' + cidade + ' / ' + palavra + ': HTTP ' + r.status); continue; }
        rascunhos = rascunhos.concat(rascunhosDeResposta(await r.json(), cidade, palavra, hoje));
      } catch (e) { console.log('Falhou ' + cidade + ' / ' + palavra + ': ' + e.message); }
      await espera(1100); // a API pede no máximo 60 consultas por minuto
    }
  }
}
rascunhos = semRepetidos(rascunhos);
const arq = 'feed-' + hoje + '.json';
fs.writeFileSync(arq, JSON.stringify(rascunhos, null, 2));
console.log(rascunhos.length + ' rascunhos gravados em ' + arq + '. No app: Alvos → Caixa → cole o conteúdo em "Nova ficha".');
