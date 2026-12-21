import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const css = fs.readFileSync(new URL('../src/styles/app.css', import.meta.url), 'utf8');
const bloco = re => { const m = css.match(re); const o = {}; (m ? m[1] : '').split(';').forEach(p => { const [k, v] = p.split(':'); if (k && v && k.trim().startsWith('--')) o[k.trim()] = v.trim(); }); return o; };
const claro = bloco(/:root\{([^}]*)\}/), escuro = Object.assign({}, claro, bloco(/:root\[data-dark="1"\]\{([^}]*)\}/));
const lum = h => { if (/^#[0-9a-f]{3}$/i.test(h)) h = '#' + h.slice(1).split('').map(c => c + c).join(''); const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const razao = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const PARES = [['--ink', '--bg'], ['--ink', '--sf'], ['--ink2', '--bg'], ['--ink2', '--sf'], ['--ac-ink', '--ac'], ['--ok', '--sf'], ['--bad', '--sf'], ['--warn', '--sf'], ['--ink', '--ac-soft'], ['--okt', '--ok-soft'], ['--wnt', '--warn-soft'], ['--act', '--ac-soft'], ['--bad', '--bad-soft'], ['--ink2', '--sf2'], ['--ink', '--sf2']];
for (const [nome, t] of [['claro', claro], ['escuro', escuro]]) test('contraste mínimo 4,5:1 no tema ' + nome, () => {
  PARES.forEach(([a, b]) => { assert.ok(/^#[0-9a-f]{3,6}$/i.test(t[a]) && /^#[0-9a-f]{3,6}$/i.test(t[b]), 'cor inválida ' + a + '/' + b); const r = razao(t[a], t[b]); assert.ok(r >= 4.5, nome + ' ' + a + ' sobre ' + b + ' = ' + r.toFixed(2)); });
});
