// Converte arquivo de dados antigo (var X = ...) em módulo ES. Uso: node tools/to-esm.mjs entrada saida [--until "texto"]
import fs from 'node:fs'; import path from 'node:path';
const [, , inp, out, flag, marker] = process.argv;
let s = fs.readFileSync(inp, 'utf8');
if (flag === '--until') { const i = s.indexOf(marker); if (i < 0) { console.log('marcador não encontrado'); process.exit(1); } s = s.slice(0, i); }
s = s.replace(/\nif \(typeof window[\s\S]*$/, '\n').replace(/^"use strict";\s*$/m, '').replace(/^var (\w+)\s*=/gm, 'export const $1 =');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, s.trimEnd() + '\n/* EOF:' + path.basename(out, '.js') + ' */\n');
console.log('OK ' + out);
