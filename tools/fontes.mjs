// tools/fontes.mjs — robô das fontes: abre cada link de src/data/fontes.js, lê a página ou o PDF, procura os trechos de fontes-trechos.mjs e grava src/data/fontes-estado.js.
// Educação igual à do Radar: identifica-se, um pedido por vez em cada site, respeita robots.txt e não insiste quando o site recusa. Ler PDF pede o pdftotext (poppler-utils).
// Uso: node tools/fontes.mjs [--so id1,id2] [--seco]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { AGENTE, hostDe, hostForaDaLista, robotsPermite, textoVisivel, resumoDe } from './radar-lib.mjs';
import { FONTES } from '../src/data/fontes.js';
import { AULAS } from '../src/core/aulas.js';
import { FONTES_ESTADO } from '../src/data/fontes-estado.js';
import { TRECHOS } from './fontes-trechos.mjs';

const args = process.argv.slice(2), so = args.includes('--so') ? args[args.indexOf('--so') + 1].split(',') : null;
const hoje = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
const espera = ms => new Promise(r => setTimeout(r, ms)), MEM = 'tools/fontes-memoria.json';
export const limpa = s => String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export function decodifica(buf, tipo) { // páginas antigas do governo vêm em latin1, muitas vezes sem avisar
  const u = new TextDecoder('utf-8').decode(buf), diz = /charset=["']?([\w-]+)/i.exec(tipo || '') || /charset=["']?([\w-]+)/i.exec(u.slice(0, 3000));
  if (diz && /8859|1252|latin/i.test(diz[1])) return new TextDecoder('windows-1252').decode(buf);
  return u.includes('\ufffd') ? new TextDecoder('windows-1252').decode(buf) : u;
}
function textoDoPdf(buf) {
  const f = path.join(os.tmpdir(), 'fonte-' + process.pid + '-' + Math.random().toString(36).slice(2) + '.pdf');
  try { fs.writeFileSync(f, buf); return execFileSync('pdftotext', ['-q', '-enc', 'UTF-8', f, '-'], { maxBuffer: 200e6 }).toString('utf8'); } catch (e) { return null; } finally { fs.rmSync(f, { force: true }); }
}
async function abre(url) {
  for (let t = 0; t < 2; t++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': AGENTE, accept: 'text/html,application/pdf,*/*' }, signal: AbortSignal.timeout(90000) });
      if ([401, 403, 429].includes(r.status)) return { st: 'bloqueada', det: 'HTTP ' + r.status };
      if ([404, 410].includes(r.status)) return { st: 'quebrada', det: 'HTTP ' + r.status };
      if (!r.ok) { if (t) return { st: 'sem-resposta', det: 'HTTP ' + r.status }; await espera(6000); continue; }
      const buf = Buffer.from(await r.arrayBuffer()), tipo = r.headers.get('content-type') || '', pdf = buf.subarray(0, 5).toString() === '%PDF-';
      const txt = pdf ? textoDoPdf(buf) : textoVisivel(decodifica(buf, tipo));
      return { st: 'ok', det: (pdf ? 'PDF' : 'página') + ' ' + Math.round(buf.length / 1024) + ' KB', txt: txt ? ' ' + limpa(txt) + ' ' : '' };
    } catch (e) { if (t) return { st: 'sem-resposta', det: String((e.cause && e.cause.code) || e.name || e).slice(0, 40) }; await espera(6000); }
  }
}

const porFonte = {}; AULAS.forEach(a => a.questoes.forEach(q => { const k = a.id + ':' + q.n; if (q.f && TRECHOS[k]) (porFonte[q.f] = porFonte[q.f] || []).push(k); }));
const ids = Object.keys(FONTES).filter(id => !so || so.includes(id)), hosts = {}; ids.forEach(id => { const h = hostDe(FONTES[id].u); (hosts[h] = hosts[h] || []).push(id); });
const mem = fs.existsSync(MEM) ? JSON.parse(fs.readFileSync(MEM, 'utf8')) : {}, links = Object.assign({}, FONTES_ESTADO.links), provas = new Set(FONTES_ESTADO.provas), temas = new Set(FONTES_ESTADO.temas || []), mudou = Object.assign({}, FONTES_ESTADO.mudou), faltou = [];
Object.keys(links).forEach(id => { if (!FONTES[id]) delete links[id]; });

async function host(h) {
  let robots = ''; const fora = hostForaDaLista(FONTES[hosts[h][0]].u) && h !== 'developers.google.com';
  if (!fora) try { const r = await fetch('https://' + new URL(FONTES[hosts[h][0]].u).host + '/robots.txt', { headers: { 'user-agent': AGENTE }, signal: AbortSignal.timeout(20000) }); if (r.ok && /text\/plain/.test(r.headers.get('content-type') || '')) robots = await r.text(); } catch (e) { /* sem robots.txt */ }
  for (const id of hosts[h]) {
    const u = new URL(FONTES[id].u), pode = !fora && robotsPermite(robots, u.pathname + u.search), r = pode ? await abre(FONTES[id].u) : { st: 'bloqueada', det: fora ? 'site fora da lista do robô' : 'robots.txt' };
    if (r.st === 'sem-resposta' && links[id] && links[id][0] === 'ok') { console.log('?  ' + id + ' não respondeu hoje (' + r.det + '); fica a última conferência'); continue; }
    links[id] = [r.st, hoje]; const achou = [];
    (porFonte[id] || []).forEach(k => {
      provas.delete(k); temas.delete(k); const l = [].concat(TRECHOS[k]).map(limpa), ok = r.txt && l.find(t => r.txt.includes(' ' + t + ' '));
      if (ok) { (ok.split(' ').length >= 4 ? provas : temas).add(k); achou.push(k); } else if (r.st === 'ok') faltou.push(id + ' ' + k + (r.txt ? '' : ' (sem texto)'));
    });
    if (r.txt && ['lei', 'norma'].includes(FONTES[id].k)) { const novo = resumoDe(r.txt); if (mem[id] && mem[id] !== novo) mudou[id] = hoje; mem[id] = novo; }
    console.log((r.st === 'ok' ? 'ok ' : '!! ') + id.padEnd(22) + r.st.padEnd(13) + r.det.padEnd(22) + (porFonte[id] ? achou.length + '/' + porFonte[id].length + ' trechos' : ''));
    await espera(2500);
  }
}
if (import.meta.url === 'file://' + path.resolve(process.argv[1])) {
  const fila = Object.keys(hosts); await Promise.all(Array.from({ length: 6 }, async () => { while (fila.length) await host(fila.shift()); }));
  const ord = o => Object.fromEntries(Object.keys(o).sort().map(k => [k, o[k]]));
  console.log('\nNÃO ACHOU:\n' + faltou.sort().join('\n')); const st = {}; Object.values(links).forEach(l => { st[l[0]] = (st[l[0]] || 0) + 1; }); console.log('\n', st, 'trechos literais', provas.size, 'só o assunto', temas.size);
  if (!args.includes('--seco')) {
    const chaves = s => [...s].sort(), linha = l => JSON.stringify(l).replace(/"/g, "'");
    fs.writeFileSync('src/data/fontes-estado.js', "// fontes-estado.js — escrito pelo robô (tools/fontes.mjs). Não edite à mão: rode Actions → Conferir fontes.\n// links: { id da fonte: [situação, dia] } · provas: questões com o trecho literal achado na fonte · temas: só o assunto foi achado · mudou: lei ou norma cujo texto mudou desde a última leitura.\nexport const FONTES_ESTADO = {\n  em: '" + hoje + "',\n  links: {\n" + Object.entries(ord(links)).map(([k, v]) => "    '" + k + "': " + linha(v)).join(',\n') + '\n  },\n  provas: ' + linha(chaves(provas)) + ',\n  temas: ' + linha(chaves(temas)) + ',\n  mudou: ' + linha(ord(mudou)) + '\n};\n/* EOF:fontes-estado */\n');
    fs.writeFileSync(MEM, JSON.stringify(ord(mem), null, 1) + '\n');
  }
}
