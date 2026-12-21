// tests/iphone.mjs — portões de iPhone 12: uma linha por tela (largura, alvos de toque, fonte dos campos, tempo, erros).
// Uso: node tests/iphone.mjs            → só relata (não falha)
//      node tests/iphone.mjs --estrito  → falha se uma rota listada em "estritas" (ou todas, com --tudo) estourar o orçamento
//      NAVEGADOR=webkit node tests/iphone.mjs  → usa o motor do Safari (no GitHub Actions); padrão: chromium com CPU 4× mais lenta
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const require = createRequire(import.meta.url);
const pw = require('playwright');
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const orc = JSON.parse(fs.readFileSync(path.join(root, 'tests/orcamento-iphone.json'), 'utf8'));
const estrito = process.argv.includes('--estrito'), tudo = process.argv.includes('--tudo');
const nav = process.env.NAVEGADOR === 'webkit' ? 'webkit' : 'chromium';
const shots = process.argv.includes('--capturas') ? path.join(root, 'dist/iphone') : null;
if (shots) fs.mkdirSync(shots, { recursive: true });

const dev = { ...pw.devices['iPhone 12'] }; delete dev.defaultBrowserType;
const b = await pw[nav].launch(); const ctx = await b.newContext(dev); const p = await ctx.newPage();
if (nav === 'chromium') { const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); }
const erros = []; p.on('pageerror', e => erros.push(e.message));
const t0 = Date.now();
await p.goto('file://' + path.join(root, 'dist/agroradar.html')); await p.waitForSelector('#app *');
const abertura = Date.now() - t0;
await p.evaluate(() => { const a = window.__agroradar; if (!a.state.targets.length) a.executa('alvo-modelo', {}); });

const linhas = [], falhas = [];
const marca = (ok, txt) => (ok ? '  ' : '✗ ') + txt;
for (const r of orc.rotas) {
  const ms = await p.evaluate(async r => { const s = performance.now(); location.hash = '#/' + r; await new Promise(q => requestAnimationFrame(() => requestAnimationFrame(q))); return Math.round(performance.now() - s); }, r);
  const m = await p.evaluate(() => { // 390 = largura do iPhone 12 em pontos
    const vis = e => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
    const alvos = [...document.querySelectorAll('#app button, #app a, #app [data-act], #app input, #app select, #app textarea')].filter(vis);
    const peq = alvos.filter(e => { const b = e.getBoundingClientRect(); return b.height < 44 || b.width < 44; });
    const campos = [...document.querySelectorAll('#app input:not([type=checkbox]):not([type=radio]):not([type=file]), #app select, #app textarea')].filter(vis);
    // culpado = o elemento mais interno que passa da borda (o pai só passa porque o filho passa)
    const passa = e => e.getBoundingClientRect().right > 391;
    const nome = e => e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/)[0] : '');
    // quem força a largura: elemento com largura mínima própria (tabela, grade, linha sem quebra) maior que a tela
    const folhas = [...document.querySelectorAll('#app main *')].filter(e => { if (!passa(e)) return false; const c = getComputedStyle(e); return c.whiteSpace === 'nowrap' || /grid|table|inline/.test(c.display) || parseFloat(c.minWidth) > 0 || (c.display === 'flex' && c.flexWrap === 'nowrap'); }).filter(e => ![...e.querySelectorAll('*')].some(x => x !== e && passa(x) && getComputedStyle(x).whiteSpace === 'nowrap'));
    const largo = [...new Set(folhas.map(e => (e.parentElement ? nome(e.parentElement) + '>' : '') + nome(e)))].slice(0, 2).join(', ') || null;
    return { larg: document.documentElement.scrollWidth, peq: peq.length, alvos: alvos.length, fonte: campos.filter(e => parseFloat(getComputedStyle(e).fontSize) < 16).length, culpado: largo };
  });
  const okL = m.larg <= orc.larguraMax, okA = m.peq <= orc.alvosPequenosMax, okF = m.fonte === 0, okT = ms <= orc.trocaMsMax;
  const ok = okL && okA && okF && okT;
  linhas.push((ok ? 'OK    ' : 'FALHA ') + r.padEnd(11) + [marca(okL, 'largura ' + m.larg + (okL ? '' : ' (' + m.culpado + ')')), marca(okA, 'toque<44: ' + m.peq + '/' + m.alvos), marca(okF, 'fonte<16: ' + m.fonte), marca(okT, ms + ' ms')].join(' | '));
  if (!ok && (tudo || orc.estritas.includes(r))) falhas.push(r);
  if (shots) await p.screenshot({ path: path.join(shots, r + '.png') });
}
linhas.unshift('iPhone 12 (' + nav + (nav === 'chromium' ? ', CPU 4×' : '') + ') · abertura ' + abertura + ' ms' + (abertura > orc.aberturaMsMax ? ' ✗' : '') + ' · erros JS: ' + erros.length);
erros.slice(0, 5).forEach(e => linhas.push('  erro: ' + e.slice(0, 160)));
const txt = linhas.join('\n');
fs.mkdirSync(path.join(root, 'dist'), { recursive: true }); fs.writeFileSync(path.join(root, 'dist/iphone.txt'), txt + '\n');
console.log(txt);
await b.close();
if (erros.length || (estrito && falhas.length)) { console.log('\nPortões de iPhone reprovados: ' + (falhas.join(', ') || 'erros de JavaScript')); process.exit(1); }
