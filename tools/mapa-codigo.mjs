// tools/mapa-codigo.mjs — escreve docs/MAPA.md: cada módulo, o que exporta, quem o importa e quantas linhas tem.
// Objetivo: uma sessão nova lê este arquivo em vez de abrir os ~80 módulos.
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const arquivos = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? arquivos(path.join(d, e.name)) : e.name.endsWith('.js') ? [path.join(d, e.name)] : []);
const mods = arquivos(path.join(root, 'src')).sort();
const rel = f => path.relative(path.join(root, 'src'), f);
const info = {}, usadoPor = {};
for (const f of mods) {
  const s = fs.readFileSync(f, 'utf8');
  const exp = [...s.matchAll(/^export\s+(?:async\s+)?(?:function|const|let|class)\s+([A-Za-z_$][\w$]*)/gm)].map(m => m[1]);
  const imp = [...s.matchAll(/from\s+['"](\.[^'"]+)['"]/g)].map(m => rel(path.resolve(path.dirname(f), m[1])));
  const cab = (s.split('\n')[0].match(/^\/\/\s*(.*)/) || [, ''])[1].replace(/^[\w.-]+\.js\s*(\([^)]*\))?\s*[—-]\s*/, '');
  info[rel(f)] = { linhas: s.split('\n').length, exp, imp, cab };
  imp.forEach(i => { (usadoPor[i] = usadoPor[i] || []).push(rel(f)); });
}
const grupos = { core: 'Núcleo puro (sem DOM, testável no Node)', data: 'Dados estáticos (catálogos e pesquisas)', views: 'Telas (devolvem HTML em texto)', ui: 'Interface com DOM (sprites, gestos, armazenamento do navegador)', '': 'Raiz: entrada e tabelas de ações' };
let md = '# Mapa do código\n\nGerado por `node tools/mapa-codigo.mjs` — não editar à mão. ' + mods.length + ' módulos, ' + Object.values(info).reduce((a, b) => a + b.linhas, 0) + ' linhas.\n\n'
  + 'Regras do build: só `import { a } from \'./x.js\'`, `export function|const|let|class`, nomes de topo únicos entre TODOS os módulos, cada arquivo termina com `/* EOF:<nome> */`, até 400 linhas (exceto src/data).\n';
for (const g of Object.keys(grupos)) {
  const doGrupo = Object.keys(info).filter(k => (k.includes('/') ? k.split('/')[0] : '') === g);
  if (!doGrupo.length) continue;
  md += '\n## ' + grupos[g] + '\n\n| Módulo | Linhas | Para quê | Exporta | Usado por |\n| --- | --- | --- | --- | --- |\n';
  doGrupo.forEach(k => { const i = info[k]; md += '| ' + k + ' | ' + i.linhas + ' | ' + i.cab.replace(/\|/g, '/').slice(0, 110) + ' | ' + (g === 'data' ? i.exp.join(', ') : i.exp.slice(0, 12).join(', ') + (i.exp.length > 12 ? ' (+' + (i.exp.length - 12) + ')' : '')) + ' | ' + (usadoPor[k] || []).length + ' |\n'; });
}
fs.writeFileSync(path.join(root, 'docs/MAPA.md'), md);
console.log('docs/MAPA.md: ' + mods.length + ' módulos, ' + md.split('\n').length + ' linhas');
