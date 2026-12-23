// tests/a11y.mjs — auditoria de acessibilidade com axe-core em todas as telas, no claro e no escuro, no PC e no iPhone 12.
// Falha se houver violação "serious" ou "critical". Uso: node tests/a11y.mjs [--detalhes]
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const require = createRequire(import.meta.url);
const pw = require('playwright');
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const axe = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const detalhes = process.argv.includes('--detalhes');

// Telas a auditar: rota do hash e, quando houver, a subtela (clique em data-act/data-sub).
const TELAS = [
  ['hoje'], ['alvos'], ['alvos', 'radar'], ['alvos', 'quadro'], ['mapa'], ['estudar'], ['estudar', 'cursos'], ['estudar', 'assuntos'], ['estudar', 'pratica'], ['voce'], ['calendario'],
  ['alvos', 'concurso', 'painel'], ['estudar', 'cursos', 'abertos'], ['hoje', null, 'ganho'],
  ['hoje', null, 'avisos'], ['hoje', null, 'ajustes'], ['hoje', null, 'busca'],
  ['hoje', null, 'bv'], ['estudar', 'assuntos', 'area'], ['estudar', 'trilhas', 'topico'], ['estudar', 'trilhas', 'trilha'], ['estudar', 'trilhas', 'sessao'], ['estudar', 'trilhas', 'nota'], ['estudar', 'pratica', 'grupos'], ['estudar', 'trilhas', 'aula'], ['estudar', 'trilhas', 'codigo'], ['estudar', 'pratica', 'prova'], ['estudar', 'pratica', 'grade'], ['estudar', 'pratica', 'nota-prova'], ['estudar', 'pratica', 'edital'], ['estudar', 'trilhas', 'questao'], ['estudar', 'trilhas', 'resposta'], ['estudar', 'trilhas', 'fimtreino'], ['voce', null, 'grupos'], ['alvos', 'estagio', 'grupos']
];
const DISPOSITIVOS = [['pc', { viewport: { width: 1280, height: 860 } }], ['iphone', (() => { const d = { ...pw.devices['iPhone 12'] }; delete d.defaultBrowserType; return d; })()]];

const b = await pw.chromium.launch();
const falhas = []; let total = 0;
for (const [nomeDisp, opc] of DISPOSITIVOS) {
  for (const escuro of [false, true]) {
    const ctx = await b.newContext({ ...opc, colorScheme: escuro ? 'dark' : 'light' }); const p = await ctx.newPage();
    await p.goto('file://' + path.join(root, 'dist/agroradar.html')); await p.waitForSelector('#app *');
    await p.evaluate(e => { document.documentElement.dataset.dark = e ? '1' : ''; const a = window.__agroradar; if (!a.state.targets.length) a.executa('alvo-modelo', {}); }, escuro);
    for (const [rota, sub, extra] of TELAS) {
      await p.evaluate(r => { location.hash = '#/' + r; }, rota); await p.waitForTimeout(350);
      if (sub) {
        const ok = await p.evaluate(s => { const el = document.querySelector('[data-sub="' + s + '"]'); if (el) { el.click(); return true; } return false; }, sub);
        if (!ok) { falhas.push('não achei a tela ' + rota + '/' + sub); continue; } await p.waitForTimeout(350);
      }
      if (extra) await p.evaluate(x => {
        if (x === 'painel') document.querySelector('[data-act="painel"][data-tipo="opp"]').click();
        if (x === 'avisos') window.__agroradar.executa('avisos-abre', {});
        if (x === 'ajustes') { window.__agroradar.ui.push = { sit: 'codigo', codigo: 'x' }; window.__agroradar.executa('avisos-aba', { v: 'ajustes' }); }
        if (x === 'busca') document.querySelector('[data-act="paleta-abre"]').click();
        const g = window.__agroradar, top = g.ctx().topics[0].id;
        if (x === 'bv') g.executa('bv-passo', { v: 2 });
        if (x === 'area') { g.executa('foco-area', { id: 'agua' }); g.executa('painel', { tipo: 'area', id: 'agua' }); }
        if (x === 'topico') g.executa('trilha-estudar', { id: top });
        if (x === 'trilha') document.querySelector('.tr-l').click();
        if (x === 'sessao') g.executa('sessao-ini', { id: top, min: 25 });
        if (x === 'nota') { g.executa('sessao-ini', { id: top, min: 25 }); g.ui.sessao.ini -= 600000; g.executa('sessao-fim', {}); }
        const car = 'sig-car.car-sicar-app-e-reserva-legal';
        if (x === 'aula') g.executa('sessao-ini', { id: car, min: 25 }); if (x === 'codigo') g.executa('sessao-ini', { id: 'sensoriamento-gee.google-earth-engine-primeiros-scri', min: 25 });
        const sp = 'sp-aguas-2026-gestao-ambiental'; if (x === 'edital') g.executa('painel', { tipo: 'edital', id: sp });
        if (x === 'prova' || x === 'grade' || x === 'nota-prova') { g.executa('prova-inicia', { id: sp, tam: 'rapida' }); g.executa('sim-resp', { q: g.ui.sim.ids[0], k: 1 }); g.executa('sim-marca', {}); if (x === 'grade') g.executa('sim-grade', {}); if (x === 'nota-prova') { g.executa('sim-entrega', {}); const d = document.getElementById('pv-err'); if (d) d.open = true; } }
        if (['questao', 'resposta', 'fimtreino'].indexOf(x) >= 0) { g.executa('treino-topico', { id: car }); if (x !== 'questao') g.executa('treino-resp', { k: 1 }); if (x === 'fimtreino') for (let i = 0; i < 5; i++) { g.executa('treino-resp', { k: 1 }); g.executa('treino-prox', {}); } }
        if (x === 'grupos') document.querySelectorAll('details.grupo').forEach(d => { d.open = true; });
        if (x === 'ganho') { const g = document.getElementById('ganho'); g.textContent = '+95 XP · +9 ouro'; g.className = 'on'; }
      }, extra);
      if (extra) { await p.waitForTimeout(350); await p.evaluate(() => document.querySelectorAll('details.vinc').forEach((d, i) => { if (i < 3) d.open = true; })); await p.waitForTimeout(150); }
      await p.addScriptTag({ content: axe });
      const r = await p.evaluate(async () => {
        const res = await window.axe.run(document, { resultTypes: ['violations'], rules: { 'region': { enabled: false } } });
        return res.violations.map(v => ({ id: v.id, impact: v.impact, help: v.help, n: v.nodes.length, alvos: v.nodes.slice(0, 3).map(x => x.target.join(' ') + ' :: ' + (x.failureSummary || '').split('\n')[1]) }));
      });
      total++;
      const graves = r.filter(v => v.impact === 'serious' || v.impact === 'critical');
      const nome = nomeDisp + ' ' + (escuro ? 'escuro' : 'claro') + ' ' + rota + (sub ? '/' + sub : '') + (extra ? '+' + extra : '');
      console.log((graves.length ? '✗ ' : 'OK ') + nome.padEnd(34) + (r.length ? r.map(v => v.id + '(' + v.impact + ',' + v.n + ')').join(' ') : 'sem violações'));
      if (detalhes) r.forEach(v => v.alvos.forEach(a => console.log('     ' + v.id + ': ' + a)));
      if (graves.length) falhas.push(nome);
      if (extra === 'busca') await p.keyboard.press('Escape');
      if (['questao', 'resposta', 'fimtreino'].indexOf(extra) >= 0) await p.evaluate(() => window.__agroradar.executa('treino-sai', {}));
      if (extra === 'prova' || extra === 'grade' || extra === 'nota-prova') await p.evaluate(() => window.__agroradar.executa('sim-sai', {}));
      if (extra === 'sessao' || extra === 'nota' || extra === 'aula' || extra === 'codigo') await p.evaluate(() => window.__agroradar.executa('sessao-descarta', {}));
      if (['painel', 'avisos', 'ajustes', 'bv', 'area', 'topico', 'trilha'].indexOf(extra) >= 0) { await p.evaluate(() => { const f = document.querySelector('[data-act="fechar"]'); if (f) f.click(); }); await p.waitForTimeout(200); }
    }
    await ctx.close();
  }
}
await b.close();
console.log(falhas.length ? '\nAcessibilidade: ' + falhas.length + ' de ' + total + ' telas com problemas graves.' : '\nAcessibilidade: tudo certo (' + total + ' telas).');
process.exit(falhas.length ? 1 : 0);
