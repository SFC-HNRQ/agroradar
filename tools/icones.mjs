// tools/icones.mjs — gera os ícones do web app a partir do sprite do Brotinho (rodar só quando o sprite mudar).
import { createRequire } from 'node:module';
import path from 'node:path';
import { spBrotinho } from '../src/ui/sprites.js';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const svg = spBrotinho(12, 'feliz').replace(/width="\d+"/, 'width="100%"').replace(/height="\d+"/, 'height="100%"');
const b = await chromium.launch(); const p = await b.newPage();
for (const [nome, lado, margem] of [['icone-192.png', 192, 0.2], ['icone-512.png', 512, 0.2], ['icone-mascara-512.png', 512, 0.3], ['apple-touch-icon.png', 180, 0.16]]) {
  await p.setViewportSize({ width: lado, height: lado });
  await p.setContent('<body style="margin:0;background:#F4EEDF;display:grid;place-items:center;width:' + lado + 'px;height:' + lado + 'px"><div style="width:' + Math.round(lado * (1 - 2 * margem)) + 'px;height:' + Math.round(lado * (1 - 2 * margem)) + 'px;image-rendering:pixelated">' + svg + '</div></body>');
  await p.screenshot({ path: path.join(root, 'src/web', nome) });
}
await b.close(); console.log('ícones gerados em src/web/');
