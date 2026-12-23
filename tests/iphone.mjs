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
  // tempo até a tela nova estar no DOM e pintada (a transição de vista, se houver, é só enfeite por cima)
  const ms = await p.evaluate(async r => {
    const alvo = document.getElementById('conteudo'); if (alvo && alvo.dataset.rota === r) return 0;
    const s = performance.now();
    await new Promise(fim => { const mo = new MutationObserver(() => { const c = document.getElementById('conteudo'); if (c && c.dataset.rota === r) { mo.disconnect(); fim(); } }); mo.observe(document.getElementById('app'), { childList: true, subtree: true, attributes: true }); location.hash = '#/' + r; setTimeout(fim, 3000); });
    await new Promise(q => requestAnimationFrame(() => requestAnimationFrame(q)));
    return Math.round(performance.now() - s);
  }, r);
  const m = await p.evaluate(() => { // 390 = largura do iPhone 12 em pontos
    const vis = e => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && b.right > 0 && b.bottom > 0; };
    // Exceção documentada (docs/DECISIONS.md): peças que codificam posição ou duração (nós do mapa/trilha em SVG e blocos de horário) têm lista equivalente com 44 pt (Agenda, Estudar › Trilhas).
    const espacial = e => !!e.closest('svg') || e.classList.contains('evt');
    const alvos = [...document.querySelectorAll('#app button, #app a, #app [data-act], #app input, #app select, #app textarea')].filter(vis);
    // link no meio de uma frase fica fora da regra de 44 pt (exceção "em linha" da WCAG 2.5.8); links soltos e botões entram
    const emFrase = e => e.tagName === 'A' && !e.classList.contains('btn') && !e.closest('nav') && [...e.parentElement.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 0);
    const alvoReal = e => e.closest('label.inter') || e; // no interruptor, a linha inteira recebe o toque
    const peq = alvos.filter(e => { const b = alvoReal(e).getBoundingClientRect(); return (b.height < 43.5 || b.width < 43.5) && !emFrase(e) && !espacial(e); });
    const campos = [...document.querySelectorAll('#app input:not([type=checkbox]):not([type=radio]):not([type=file]), #app select, #app textarea')].filter(vis);
    // culpado = o elemento mais interno que passa da borda (o pai só passa porque o filho passa)
    const passa = e => e.getBoundingClientRect().right > 391;
    const nome = e => e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/)[0] : '');
    // quem força a largura: elemento com largura mínima própria (tabela, grade, linha sem quebra) maior que a tela
    const folhas = [...document.querySelectorAll('#app main *')].filter(e => { if (!passa(e)) return false; const c = getComputedStyle(e); return c.whiteSpace === 'nowrap' || /grid|table|inline/.test(c.display) || parseFloat(c.minWidth) > 0 || (c.display === 'flex' && c.flexWrap === 'nowrap'); }).filter(e => ![...e.querySelectorAll('*')].some(x => x !== e && passa(x) && getComputedStyle(x).whiteSpace === 'nowrap'));
    const largo = [...new Set(folhas.map(e => (e.parentElement ? nome(e.parentElement) + '>' : '') + nome(e)))].slice(0, 2).join(', ') || null;
    const ex = [...new Set(peq.map(e => nome(e) + ' "' + (e.textContent || '').trim().slice(0, 16) + '" ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height)))].slice(0, 7);
    return { ex, larg: document.documentElement.scrollWidth, peq: peq.length, alvos: alvos.length, fonte: campos.filter(e => parseFloat(getComputedStyle(e).fontSize) < 16).length, culpado: largo };
  });
  const okL = m.larg <= orc.larguraMax, okA = m.peq <= orc.alvosPequenosMax, okF = m.fonte === 0, okT = ms <= orc.trocaMsMax;
  const ok = okL && okA && okF && okT;
  linhas.push((ok ? 'OK    ' : 'FALHA ') + r.padEnd(11) + [marca(okL, 'largura ' + m.larg + (okL ? '' : ' (' + m.culpado + ')')), marca(okA, 'toque<44: ' + m.peq + '/' + m.alvos), marca(okF, 'fonte<16: ' + m.fonte), marca(okT, ms + ' ms')].join(' | '));
  if (process.argv.includes('--detalhe') && m.ex.length) linhas.push('       ' + m.ex.join(' · '));
  if (!(okL && okA && okF) && (tudo || orc.estritas.includes(r))) falhas.push(r + ' (medidas)');
  // O WebKit do Linux (CI) desenha por software e é de 5 a 20 vezes mais lento que o Safari do iPhone: lá o tempo só é relatado.
  if (!okT && nav === 'chromium' && (tudo || (orc.estritasTempo || []).includes(r))) falhas.push(r + ' (tempo)');
  if (shots) await p.screenshot({ path: path.join(shots, r + '.png') });
}
// Ações dentro da mesma tela (o caso mais comum no dia a dia): alternar "Ver mais" em Hoje e digitar na busca do Radar.
const acao = {};
await p.evaluate(() => { location.hash = '#/hoje'; }); await p.waitForTimeout(400);
acao.hoje = await p.evaluate(async () => { const a = window.__agroradar, v = []; for (let i = 0; i < 4; i++) { const s = performance.now(); a.executa('hoje-mais', {}); await new Promise(q => requestAnimationFrame(q)); v.push(performance.now() - s); } return Math.round(v.sort((x, y) => x - y)[1]); });
await p.evaluate(() => { const a = window.__agroradar; a.ui.alvosSub = 'opps'; location.hash = '#/alvos'; }); await p.waitForTimeout(500);
acao.busca = await p.evaluate(async () => { const el = document.getElementById('busca'); if (!el) return -1; const v = []; for (const q of ['c', 'ce', 'cet', 'cetes']) { const s = performance.now(); el.value = q; el.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r => requestAnimationFrame(r)); v.push(performance.now() - s); } return Math.round(v.sort((x, y) => x - y)[1]); });
const okAcao = a => a >= 0 && a <= orc.acaoMsMax;
linhas.push((okAcao(acao.hoje) && okAcao(acao.busca) ? 'OK    ' : 'FALHA ') + 'mesma tela '.padEnd(11) + [marca(okAcao(acao.hoje), 'hoje ' + acao.hoje + ' ms'), marca(okAcao(acao.busca), 'busca ' + acao.busca + ' ms')].join(' | '));
if (!(okAcao(acao.hoje) && okAcao(acao.busca)) && (tudo || orc.estritas.includes('mesma-tela'))) falhas.push('mesma-tela');
linhas.unshift('iPhone 12 (' + nav + (nav === 'chromium' ? ', CPU 4×' : '') + ') · abertura ' + abertura + ' ms' + (abertura > orc.aberturaMsMax ? ' ✗' : '') + ' · erros JS: ' + erros.length);
erros.slice(0, 5).forEach(e => linhas.push('  erro: ' + e.slice(0, 160)));
const txt = linhas.join('\n');
fs.mkdirSync(path.join(root, 'dist'), { recursive: true }); fs.writeFileSync(path.join(root, 'dist/iphone.txt'), txt + '\n');
console.log(txt);
await b.close();
if (erros.length || (estrito && falhas.length)) { console.log('\nPortões de iPhone reprovados: ' + (falhas.join(', ') || 'erros de JavaScript')); process.exit(1); }
