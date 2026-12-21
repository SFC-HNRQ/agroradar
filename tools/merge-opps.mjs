// tools/merge-opps.mjs — leva as fichas conferidas (exportadas pelo app) para src/data/extra-opps.js.
// Uso: npm run merge -- novidades-2026-12-20.json   (depois: npm run build)
import fs from 'node:fs';
import path from 'node:path';
import { validaFicha, acharDuplicada, normalizaFicha } from '../src/core/ficha.js';
import { DEFAULT_OPPS } from '../src/data/catalog.js';
import { EXTRA_OPPS } from '../src/data/extra-opps.js';
import { CAREER_MAP } from '../src/data/map-data.js';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const arq = process.argv[2];
if (!arq) { console.log('Uso: npm run merge -- arquivo.json'); process.exit(1); }
const bruto = JSON.parse(fs.readFileSync(arq, 'utf8'));
const lista = Array.isArray(bruto) ? bruto : bruto.oportunidades;
if (!Array.isArray(lista)) { console.log('ERRO: o arquivo não tem a lista "oportunidades".'); process.exit(1); }
const hoje = new Date().toISOString().slice(0, 10);
const nos = CAREER_MAP.nodes.map(n => n.id);
const atuais = DEFAULT_OPPS.concat(EXTRA_OPPS);
const novas = []; let recusadas = 0;
for (const f of lista) {
  const erros = validaFicha(f, nos);
  if (erros.length) { recusadas++; console.log('RECUSADA ' + (f.org || '?') + ': ' + erros.join(' | ')); continue; }
  if (acharDuplicada(f, atuais.concat(novas), [])) { recusadas++; console.log('DUPLICADA ' + f.org + ' — ' + f.role); continue; }
  const o = normalizaFicha(f, atuais.concat(novas).map(x => x.id), hoje, f.foundVia || 'manual', false);
  o.verificationStatus = f.verificationStatus === 'verificado' ? 'verificado' : 'hipotese'; o.lastVerified = f.lastVerified || null; o.status = f.status || 'No Radar';
  novas.push(o);
}
const todas = EXTRA_OPPS.concat(novas);
fs.writeFileSync(path.join(root, 'src/data/extra-opps.js'), '// extra-opps.js — oportunidades acrescentadas por tools/merge-opps.mjs (não edite à mão).\nexport const EXTRA_OPPS = ' + JSON.stringify(todas, null, 2) + ';\n/* EOF:extra-opps */\n');
console.log('OK: ' + novas.length + ' novas, ' + recusadas + ' recusadas, ' + todas.length + ' no total. Agora rode: npm run build');
