// tools/build.mjs — empacotador sem dependências.
// Junta src/main.js e tudo que ele importa em UM arquivo dist/agroradar.html (abre com duplo clique, sem servidor).
// Regras para os módulos: só `import { a, b } from './x.js'` e `export function|const|let|class`; sem export default;
// nomes de topo únicos entre arquivos (o build avisa se houver colisão).
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { NOVIDADES } from '../src/data/novidades.js';
import { gravaFontes } from './fontes-doc.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const entry = path.join(root, 'src/main.js');
// Só no começo da linha: "import" dentro de um texto (como o nome de um site) não é import.
const IMPORT_RE = /^import\s*(?:\{[^}]*\}\s*from\s*)?['"]([^'"]+)['"];?[ \t]*\n?/gm;
const order = [], seen = new Set();

function visit(file) {
  if (seen.has(file)) return;
  seen.add(file);
  const src = fs.readFileSync(file, 'utf8');
  for (const m of src.matchAll(IMPORT_RE)) visit(path.resolve(path.dirname(file), m[1]));
  order.push(file);
}
visit(entry);

const names = new Map();
let js = '';
for (const f of order) {
  let s = fs.readFileSync(f, 'utf8');
  if (/export\s+default/.test(s)) throw new Error('export default não é permitido: ' + f);
  s = s.replace(IMPORT_RE, '').replace(/^export\s*\{[^}]*\};?[ \t]*$/gm, '').replace(/^export\s+(?=(async\s+)?(function|const|let|class)\b)/gm, '');
  for (const m of s.matchAll(/^(?:async\s+)?(?:function|const|let|class)\s+([A-Za-z_$][\w$]*)/gm)) {
    if (names.has(m[1])) throw new Error(`Nome duplicado "${m[1]}" em ${path.relative(root, f)} e ${names.get(m[1])}`);
    names.set(m[1], path.relative(root, f));
  }
  js += `\n/* ===== ${path.relative(root, f)} ===== */\n` + s.replace(/\/\* EOF:[^*]*\*\//g, '');
}

const dirCss = path.join(root, 'src/styles');
const css = ['app.css'].concat(fs.readdirSync(dirCss).filter(f => f.endsWith('.css') && f !== 'app.css').sort()).map(f => fs.readFileSync(path.join(dirCss, f), 'utf8')).join('\n');
const tpl = fs.readFileSync(path.join(root, 'src/index.html'), 'utf8');
const version = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version;
const semSelo = tpl.replace('/*__CSS__*/', () => css).replace('/*__JS__*/', () => '(function(){"use strict";' + js.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--') + '\n})();').replace(/__VERSION__/g, version);
// "build" = impressão digital do conteúdo: muda até quando só os dados do radar mudam. O sw.js compara com a cópia guardada.
const build = createHash('sha256').update(semSelo).digest('hex').slice(0, 12);
const html = semSelo.replace(/__BUILD__/g, build);
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist/agroradar.html'), html.replace('<!--__PWA__-->', ''));
// Versão web (GitHub Pages): mesma página + manifesto e ícones para instalar no iPhone e no PC.
const web = path.join(root, 'dist/web');
fs.rmSync(web, { recursive: true, force: true }); fs.mkdirSync(web, { recursive: true });
for (const f of fs.readdirSync(path.join(root, 'src/web'))) fs.copyFileSync(path.join(root, 'src/web', f), path.join(web, f));
fs.writeFileSync(path.join(web, 'index.html'), html.replace('<!--__PWA__-->', '<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" type="image/png" href="icone-192.png">\n<link rel="apple-touch-icon" href="apple-touch-icon.png">\n<meta name="apple-mobile-web-app-title" content="AgroRadar">\n<meta name="apple-mobile-web-app-status-bar-style" content="default">'));
fs.writeFileSync(path.join(web, 'sw.js'), fs.readFileSync(path.join(web, 'sw.js'), 'utf8').replace(/__VERSION__/g, version));
fs.writeFileSync(path.join(web, 'versao.json'), JSON.stringify({ versao: version, build: build, itens: NOVIDADES.itens }) + '\n');
fs.writeFileSync(path.join(web, '.nojekyll'), '');
gravaFontes(); // página pública com todas as fontes, sempre igual aos dados desta versão
console.log(`OK dist/agroradar.html — ${order.length} módulos, ${names.size} nomes, ${(html.length / 1024).toFixed(0)} KB`);
