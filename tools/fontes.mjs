// tools/fontes.mjs — robô das fontes: abre cada link de src/data/fontes.js, lê a página ou o PDF, procura os trechos de fontes-trechos.mjs e grava src/data/fontes-estado.js.
// Lei federal: o Planalto recusa robôs, então o texto é lido na base pública do Congresso Nacional (normas.leg.br), que libera a leitura. O link que o app mostra continua o do Planalto.
// Educação igual à do Radar: identifica-se, um pedido por vez em cada site, respeita robots.txt e não insiste quando o site recusa. Ler PDF pede o pdftotext (poppler-utils).
// Uso: node tools/fontes.mjs [--so id1,id2] [--seco] · depois de reler uma lei que mudou: node tools/fontes.mjs --relido id1,id2 (tira o aviso, sem rede)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { AGENTE, hostDe, hostForaDaLista, robotsPermite, textoVisivel, resumoDe } from './radar-lib.mjs';
import { FONTES as REGISTRO } from '../src/data/fontes.js';
import { AULAS } from '../src/core/aulas.js';
import { FONTES_ESTADO } from '../src/data/fontes-estado.js';
import { TRECHOS } from './fontes-trechos.mjs';

const args = process.argv.slice(2), relido = args.includes('--relido') ? args[args.indexOf('--relido') + 1].split(',') : null, so = relido ? [] : args.includes('--so') ? args[args.indexOf('--so') + 1].split(',') : null;
const hoje = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
const espera = ms => new Promise(r => setTimeout(r, ms)), MEM = 'tools/fontes-memoria.json';
export const limpa = s => String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// Páginas antigas escrevem "ç" como &ccedil;. Como o acento não conta na busca, basta trocar pela letra.
export function semEntidades(h) {
  return h.replace(/&([a-z])(acute|grave|circ|tilde|uml|cedil|ring);/gi, '$1').replace(/&ord([mf]);/gi, (x, g) => (g.toLowerCase() === 'm' ? 'o' : 'a')).replace(/&#x([0-9a-f]+);/gi, (x, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&#(\d+);/g, (x, n) => String.fromCodePoint(+n)).replace(/&(quot|ldquo|rdquo|lsquo|rsquo|ndash|mdash|sect|lt|gt);/gi, ' ');
}
const textoDe = h => textoVisivel(semEntidades(h));
export function decodifica(buf, tipo) { // páginas antigas do governo vêm em latin1, muitas vezes sem avisar
  const u = new TextDecoder('utf-8').decode(buf), diz = /charset=["']?([\w-]+)/i.exec(tipo || '') || /charset=["']?([\w-]+)/i.exec(u.slice(0, 3000));
  if (diz && /8859|1252|latin/i.test(diz[1])) return new TextDecoder('windows-1252').decode(buf);
  return u.includes('\ufffd') ? new TextDecoder('windows-1252').decode(buf) : u;
}
function textoDoPdf(buf) {
  const f = path.join(os.tmpdir(), 'fonte-' + process.pid + '-' + Math.random().toString(36).slice(2) + '.pdf');
  try { fs.writeFileSync(f, buf); return execFileSync('pdftotext', ['-q', '-enc', 'UTF-8', f, '-'], { maxBuffer: 200e6 }).toString('utf8'); } catch (e) { return null; } finally { fs.rmSync(f, { force: true }); }
}
// Um dia ruim do site não apaga o que já foi lido: a leitura boa vale por 21 dias. Página que não existe mais (404) conta na hora.
export function mantem(antes, st, dia) { return !!antes && ['ok', 'congresso'].includes(antes[0]) && ['sem-resposta', 'bloqueada', 'navegador'].includes(st) && (Date.parse(dia) - Date.parse(antes[1])) / 864e5 <= 21; }
async function abre(url, lingua) {
  for (let t = 0; t < 2; t++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': AGENTE, accept: 'text/html,application/pdf,*/*', 'accept-language': lingua }, signal: AbortSignal.timeout(240000) });
      if ([401, 403, 429].includes(r.status)) return { st: 'bloqueada', det: 'HTTP ' + r.status };
      if ([404, 410].includes(r.status)) return { st: 'quebrada', det: 'HTTP ' + r.status };
      if (!r.ok) { if (t) return { st: 'sem-resposta', det: 'HTTP ' + r.status }; await espera(6000); continue; }
      const buf = Buffer.from(await r.arrayBuffer()), tipo = r.headers.get('content-type') || '', pdf = buf.subarray(0, 5).toString() === '%PDF-';
      const txt = pdf ? textoDoPdf(buf) : textoDe(decodifica(buf, tipo));
      if (!pdf && (txt.length < 600 || (txt.length < 2500 && buf.length > 50000) || /^moodle usp.{0,60}acessar/.test(txt))) return { st: 'navegador', det: 'só abre no navegador: ' + limpa(txt).slice(0, 60) };
      return { st: 'ok', det: (pdf ? 'PDF' : 'página') + ' ' + Math.round(buf.length / 1024) + ' KB', txt: txt ? ' ' + limpa(txt) + ' ' : '' };
    } catch (e) { if (t) return { st: 'sem-resposta', det: String((e.cause && e.cause.code) || e.name || e).slice(0, 40) }; await espera(6000); }
  }
}

// Texto vigente de uma lei federal na base do Congresso: a ficha aponta a publicação original e a compilação com as mudanças.
async function abreNoCongresso(urn) {
  const cab = { 'user-agent': AGENTE }, pega = async u => { for (let t = 0; ; t++) try { return await fetch(u, { headers: cab, signal: AbortSignal.timeout(90000) }); } catch (e) { if (t > 1) throw e; await espera(5000); } };
  try {
    const r = await pega('https://normas.leg.br/api/public/normas?urn=urn:lex:br:federal:' + urn + '&tipo_documento=maior-detalhe'); if (!r.ok) return { st: 'sem-resposta', det: 'Congresso HTTP ' + r.status };
    // Prova é o texto em vigor (version "Current"). Sem compilação, vale o original com as retificações, e o relatório avisa que mudança posterior pode faltar.
    const lista = [].concat(JSON.parse(await r.text()).encoding || []).filter(e => !/Traduzida/i.test(e.name || '')).map(e => ({ v: e.version, id: (/binario\/([^/]+)\/texto/.exec(e.contentUrl || '') || [])[1] })).filter(e => e.id);
    const atual = lista.filter(e => e.v === 'Current').slice(0, 1), usar = atual.length ? atual : lista; let t = '';
    for (const e of usar) { await espera(1500); const d = await pega('https://normas.leg.br/api/public/binario/' + e.id + '/texto'); if (!d.ok) continue; const buf = Buffer.from(await d.arrayBuffer()); t += ' ' + (buf.subarray(0, 5).toString() === '%PDF-' ? textoDoPdf(buf) || '' : textoDe(decodifica(buf, d.headers.get('content-type') || ''))); }
    return t.length > 1500 ? { st: 'congresso', det: 'Congresso, ' + (atual.length ? 'texto em vigor' : 'texto original'), extra: atual.length ? '' : 'original', txt: ' ' + limpa(t) + ' ' } : { st: 'sem-resposta', det: 'Congresso sem texto (' + lista.length + ')' };
  } catch (e) { return { st: 'sem-resposta', det: 'Congresso ' + String((e.cause && e.cause.code) || e.name).slice(0, 30) }; }
}
// Quando um trecho não aparece, mostra no log o pedaço parecido: ajuda a corrigir o trecho, ou a questão.
function parecido(txt, alvo) {
  const p = alvo.split(' ').filter(x => x.length > 4).sort((a, b) => txt.split(' ' + a + ' ').length - txt.split(' ' + b + ' ').length).find(x => txt.includes(' ' + x + ' ')); if (!p) return 'nenhuma palavra do trecho está lá';
  const out = []; let i = -1; while (out.length < 3 && (i = txt.indexOf(' ' + p + ' ', i + 1)) >= 0) out.push('…' + txt.slice(Math.max(0, i - 110), i + 130) + '…'); return '[' + p + '] ' + out.join(' || ');
}

// PROCURA=arquivo.json: mostra onde cada frase aparece, para escolher a fonte antes de escrever a questão. Só olha: não grava nada.
// { "frases": { "id1,id2": ["frase", "outra|600"], "*": [...] }, "candidatas": { "id-novo": "https://..." }, "so": ["id"] } — candidata é link em teste, fora do registro; "|600" é o tamanho do pedaço mostrado, "=mau" procura a palavra inteira e "^" mostra o começo do texto (título e autor).
const PEDIDO = process.env.PROCURA && fs.existsSync(process.env.PROCURA) ? JSON.parse(fs.readFileSync(process.env.PROCURA, 'utf8')) : null, procura = (PEDIDO && PEDIDO.frases) || {}, achados = [];
const FONTES = Object.assign({}, REGISTRO); if (PEDIDO) Object.entries(PEDIDO.candidatas || {}).forEach(([id, u]) => { FONTES[id] = { t: id, k: 'candidata', u: u }; });
const LARGO = +process.env.LARGO || 200, escolhidas = PEDIDO ? new Set(Object.keys(PEDIDO.candidatas || {}).concat(PEDIDO.so || [])) : null;
function procuraEm(id, txt) {
  Object.keys(procura).filter(k => k === '*' || k.split(',').includes(id)).forEach(k => procura[k].forEach(ff => {
    if (ff === '^') { achados.push(id + ' COMEÇO\n     ' + txt.slice(0, 700)); return; }
    const f = ff.split('|')[0], LG = +ff.split('|')[1] || LARGO, a = f[0] === '=' ? ' ' + limpa(f) + ' ' : limpa(f); let i = -1, n = 0; const w = []; while ((i = txt.indexOf(a, i + 1)) >= 0) if (n++ < 4) w.push('…' + txt.slice(Math.max(0, i - 120), i + LG) + '…');
    achados.push(id + ' "' + f + '" ' + n + 'x' + (n ? '\n     ' + w.join('\n     ') : ''));
  }));
}

const porFonte = {}; AULAS.forEach(a => a.questoes.forEach(q => { const k = a.id + ':' + q.n; const f = q.v || q.f; if (f && TRECHOS[k]) (porFonte[f] = porFonte[f] || []).push(k); }));
const ids = Object.keys(FONTES).filter(id => (escolhidas ? escolhidas.has(id) : !so || so.includes(id))), hosts = {}; ids.forEach(id => { const h = FONTES[id].n ? 'normas.leg.br' : hostDe(FONTES[id].u); (hosts[h] = hosts[h] || []).push(id); });
const mem = fs.existsSync(MEM) ? JSON.parse(fs.readFileSync(MEM, 'utf8')) : {}, links = Object.assign({}, FONTES_ESTADO.links), provas = new Set(FONTES_ESTADO.provas), temas = new Set(FONTES_ESTADO.temas || []), mudou = Object.assign({}, FONTES_ESTADO.mudou), faltou = [];
Object.keys(links).forEach(id => { if (!FONTES[id]) delete links[id]; }); (relido || []).forEach(id => delete mudou[id]);

async function host(h) {
  let robots = '', quedas = 0; const fora = hostForaDaLista(FONTES[hosts[h][0]].u) && h !== 'developers.google.com';
  if (!fora && h !== 'normas.leg.br') try { const r = await fetch('https://' + new URL(FONTES[hosts[h][0]].u).host + '/robots.txt', { headers: { 'user-agent': AGENTE }, signal: AbortSignal.timeout(20000) }); if (r.ok && /text\/plain/.test(r.headers.get('content-type') || '')) robots = await r.text(); } catch (e) { /* sem robots.txt */ }
  for (const id of hosts[h]) {
    const u = new URL(FONTES[id].u), pode = !fora && robotsPermite(robots, u.pathname + u.search), r = quedas > 1 ? { st: 'sem-resposta', det: 'site fora do ar hoje', pulou: true } : FONTES[id].n ? await abreNoCongresso(FONTES[id].n) : pode ? await abre(FONTES[id].u, /Em inglês/.test(FONTES[id].e || '') ? 'en' : 'pt-BR,pt;q=0.9') : { st: 'bloqueada', det: fora ? 'site fora da lista do robô' : 'robots.txt' };
    if (!r.pulou) quedas = /TIMEOUT|TIMEDOUT|TimeoutError|REFUSED|RESET/i.test(r.det) ? quedas + 1 : 0; // dois tombos seguidos: não insiste neste site hoje
    if (!PEDIDO && mantem(links[id], r.st, hoje)) { console.log('?  ' + id + ': hoje não deu (' + r.det + '); vale a leitura de ' + links[id][1]); if (!r.pulou) await espera(2500); continue; }
    if (r.txt) procuraEm(id, r.txt);
    links[id] = r.extra ? [r.st, hoje, r.extra] : [r.st, hoje]; const achou = [];
    (porFonte[id] || []).forEach(k => {
      provas.delete(k); temas.delete(k); const l = [].concat(TRECHOS[k]).map(limpa), ok = r.txt && l.find(t => r.txt.includes(' ' + t + ' '));
      if (ok) { (ok.split(' ').length >= 4 ? provas : temas).add(k); achou.push(k); } else if (r.txt) faltou.push(id + ' ' + k + ' "' + l[0] + '"\n     ' + parecido(r.txt, l[0])); else if (r.st === 'ok') faltou.push(id + ' ' + k + ' (sem texto)');
    });
    if (r.txt && ['lei', 'norma'].includes(FONTES[id].k)) { const novo = resumoDe(r.txt); if (mem[id] && mem[id] !== novo) mudou[id] = hoje; mem[id] = novo; }
    console.log((r.txt ? 'ok ' : '!! ') + id.padEnd(22) + r.st.padEnd(13) + r.det.padEnd(40) + ' ' + (porFonte[id] ? achou.length + '/' + porFonte[id].length + ' trechos' : ''));
    await espera(2500);
  }
}
if (import.meta.url === 'file://' + path.resolve(process.argv[1])) {
  const fila = Object.keys(hosts); await Promise.all(Array.from({ length: 6 }, async () => { while (fila.length) await host(fila.shift()); }));
  const ord = o => Object.fromEntries(Object.keys(o).sort().map(k => [k, o[k]]));
  console.log('\nNÃO ACHOU:\n' + faltou.sort().join('\n')); const st = {}; Object.values(links).forEach(l => { st[l[0]] = (st[l[0]] || 0) + 1; }); console.log('\n', st, 'trechos literais', provas.size, 'só o assunto', temas.size);
  if (achados.length) console.log('\nPROCURA:\n' + achados.sort().join('\n'));
  if (!args.includes('--seco') && !PEDIDO) {
    const chaves = s => [...s].sort(), linha = l => JSON.stringify(l).replace(/"/g, "'");
    fs.writeFileSync('src/data/fontes-estado.js', "// fontes-estado.js — escrito pelo robô (tools/fontes.mjs). Não edite à mão: rode Actions → Conferir fontes.\n// links: { id da fonte: [situação, dia] } · provas: questões com o trecho literal achado na fonte · temas: só o assunto foi achado · mudou: lei ou norma cujo texto mudou desde a última leitura.\nexport const FONTES_ESTADO = {\n  em: '" + (relido ? FONTES_ESTADO.em : hoje) + "',\n  links: {\n" + Object.entries(ord(links)).map(([k, v]) => "    '" + k + "': " + linha(v)).join(',\n') + '\n  },\n  provas: ' + linha(chaves(provas)) + ',\n  temas: ' + linha(chaves(temas)) + ',\n  mudou: ' + linha(ord(mudou)) + '\n};\n/* EOF:fontes-estado */\n');
    fs.writeFileSync(MEM, JSON.stringify(ord(mem), null, 1) + '\n');
  }
}
