// tools/diarios-rede.mjs — consulta o Querido Diário (API pública) cidade por cidade e devolve rascunhos de ficha.
import { urlBusca, rascunhosDeResposta, semRepetidos, CIDADES_IBGE, PALAVRAS_DIARIOS } from '../src/core/diarios.js';

const dorme = ms => new Promise(r => setTimeout(r, ms));

export async function buscaDiarios(cfg) {
  const c = Object.assign({ esperaMs: 1100, dias: 14, log: () => {}, cidades: CIDADES_IBGE, palavras: PALAVRAS_DIARIOS }, cfg);
  const desde = new Date(Date.parse(c.hoje + 'T00:00:00Z') - c.dias * 86400000).toISOString().slice(0, 10);
  let rascunhos = [], consultas = 0, falhas = 0, formatoInesperado = 0, seguidas = 0, amostraErro = '', parou = false;
  const causa = e => String((e && e.cause && (e.cause.code || e.cause.message)) || (e && e.message) || e).slice(0, 140);
  for (const [cidade, ibge] of Object.entries(c.cidades)) {
    for (const palavra of c.palavras) {
      if (seguidas >= 6) { parou = true; break; } // a API está fora do alcance: não adianta insistir
      consultas++;
      try {
        const r = await c.fetch(urlBusca(ibge, palavra, { desde: desde }), { signal: AbortSignal.timeout(30000) });
        if (!r.ok) { falhas++; seguidas++; amostraErro = amostraErro || 'HTTP ' + r.status; c.log('Diários: ' + cidade + ' / ' + palavra + ' → HTTP ' + r.status); }
        else {
          seguidas = 0; const json = await r.json();
          if (!json || !Array.isArray(json.gazettes)) formatoInesperado++;
          rascunhos = rascunhos.concat(rascunhosDeResposta(json, cidade, palavra, c.hoje));
        }
      } catch (e) { falhas++; seguidas++; amostraErro = amostraErro || causa(e); c.log('Diários: ' + cidade + ' / ' + palavra + ' → ' + causa(e)); }
      if (!parou) await dorme(c.esperaMs); // a API pede no máximo 60 consultas por minuto
    }
    if (parou) break;
  }
  return { rascunhos: semRepetidos(rascunhos), consultas: consultas, falhas: falhas, formatoInesperado: formatoInesperado, desde: desde, parou: parou, amostraErro: amostraErro };
}
/* EOF:diarios-rede */
