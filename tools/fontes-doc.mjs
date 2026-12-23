// tools/fontes-doc.mjs — o documento oficial de fontes, tirado dos mesmos dados que o app usa. Nada aqui é escrito à mão.
// Sai em três formas: dist/web/fontes.html (publicada no site), docs/FONTES.md e, com --pdf caminho.pdf, um PDF com links clicáveis.
import fs from 'node:fs';
import path from 'node:path';
import { FONTES, NIVEL_DO_TIPO } from '../src/data/fontes.js';
import { FONTES_ESTADO } from '../src/data/fontes-estado.js';
import { AULAS, QUESTOES_PRONTAS } from '../src/core/aulas.js';
import { TOPICS } from '../src/data/topics.js';
import { EDITAIS } from '../src/data/editais.js';
import { VAGAS } from '../src/core/vagas.js';
import { CURSOS } from '../src/data/cursos.js';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), versao = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version;
const e = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const br = d => (d ? d.split('-').reverse().join('/') : 'sem data'), pct = (a, b) => Math.round(a / b * 100) + '%';
const topico = Object.fromEntries(TOPICS.map(t => [t.id, t.title])), st = id => (FONTES_ESTADO.links[id] || [])[0] || '', provas = new Set(FONTES_ESTADO.provas), temas = new Set(FONTES_ESTADO.temas);

const GRUPOS = [
  ['Leis e decretos federais', f => f.k === 'lei' && !/SP|Paulo/.test(f.o + f.c)], ['Leis e decretos de São Paulo', f => f.k === 'lei' && /SP|Paulo/.test(f.o + f.c)], ['Resoluções, portarias e normas', f => f.k === 'norma'], ['Editais', f => f.k === 'edital'],
  ['Manuais, guias e dados de órgãos públicos', f => f.k === 'orgao'], ['Pesquisa e universidade', f => NIVEL_DO_TIPO[f.k] === 'tecnica'], ['Outras', f => NIVEL_DO_TIPO[f.k] === 'secundaria']
];
const NIVEL = { oficial: 'Oficial', tecnica: 'Técnica', secundaria: 'Secundária' };
function situacao(id) {
  const s = st(id), x = (FONTES_ESTADO.links[id] || [])[2];
  if (s === 'ok') return ['ok', 'Link abre'];
  if (s === 'congresso') return x === 'original' ? ['neutro', 'Texto original lido no Congresso; pode faltar mudança posterior'] : ['ok', 'Texto em vigor lido no Congresso'];
  if (s === 'bloqueada') return ['aviso', 'O site não aceita robô. Abra e confira'];
  if (s === 'navegador') return ['aviso', 'Só abre no navegador. Abra e confira'];
  if (s === 'quebrada') return ['mau', 'Link quebrado'];
  return ['aviso', s ? 'O site não respondeu ao robô. Abra e confira' : 'Ainda não testada'];
}
const abre = id => ['ok', 'congresso'].includes(st(id));
function prova(q) {
  const k = q.id.slice(3);
  if (q.base === 'conta') return ['neutro', 'Conta ou dedução'];
  if (abre(q.apoio || q.fonte) && provas.has(k)) return ['ok', q.apoio ? 'Confirmada em outra fonte' : q.base === 'geral' ? 'Texto de apoio achado' : 'Trecho achado'];
  if (q.lida) return ['ok', 'Lida à mão em ' + br(q.lida)];
  if (abre(q.fonte) && temas.has(k)) return ['neutro', 'Assunto achado'];
  return ['aviso', 'Confira à mão'];
}
const questoes = a => QUESTOES_PRONTAS.filter(q => q.topicId === a.ids[0]), local = q => { const f = FONTES[q.fonte], i = q.ref.indexOf(f.c); return q.ref.slice(i + f.c.length).replace(/^, /, ''); };
const usos = {}; AULAS.forEach(a => a.fontes.forEach(f => (usos[f[0]] = usos[f[0]] || new Set()).add(topico[a.ids[0]]))); EDITAIS.forEach(d => { if (d.fonte) (usos[d.fonte] = usos[d.fonte] || new Set()).add('Simulado ' + d.curto); });
const ids = Object.keys(FONTES), n = QUESTOES_PRONTAS.length, por = { trecho: 0, outra: 0, lida: 0, apoio: 0, assunto: 0, conta: 0, mao: 0 };
QUESTOES_PRONTAS.forEach(q => { const p = prova(q)[1]; por[p === 'Trecho achado' ? 'trecho' : p === 'Confirmada em outra fonte' ? 'outra' : /^Lida/.test(p) ? 'lida' : p === 'Texto de apoio achado' ? 'apoio' : p === 'Assunto achado' ? 'assunto' : p === 'Conta ou dedução' ? 'conta' : 'mao']++; });
const naoAbrem = ids.filter(id => !abre(id)), niv = k => ids.filter(id => NIVEL_DO_TIPO[FONTES[id].k] === k).length, verif = VAGAS.filter(v => v.verificationStatus === 'verificado').length;
export const NUMEROS = { fontes: ids.length, abrem: ids.length - naoAbrem.length, questoes: n, ...por };

const chip = p => '<span class="c ' + p[0] + '">' + e(p[1]) + '</span>', a = (u, t) => '<a href="' + e(u) + '" target="_blank" rel="noopener noreferrer">' + e(t) + '</a>';
const congresso = f => (f.n ? 'https://normas.leg.br/?urn=urn:lex:br:federal:' + f.n : '');
const CSS = ':root{color-scheme:light dark;--bg:#FAF9F5;--sf:#fff;--ink:#1F1E1D;--ink2:#5F5C55;--line:#E4E0D6;--ac:#9C4423;--oks:#E3F1E8;--okt:#256B41;--ws:#F8EBD3;--wt:#7A4708;--bs:#F7DEDC;--bt:#B3261E;--ns:#F0EDE4}@media(prefers-color-scheme:dark){:root{--bg:#1A1917;--sf:#232220;--ink:#EDEAE3;--ink2:#A29E94;--line:#3A3733;--ac:#E99A7B;--oks:#1F3328;--okt:#6CC18A;--ws:#3A2F18;--wt:#E0A64A;--bs:#3F2220;--bt:#F0847B;--ns:#2B2926}}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:400 16px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif}main{max-width:820px;margin:0 auto;padding:28px 18px 80px}h1,h2,h3{font-family:ui-serif,Georgia,serif;font-weight:400;line-height:1.25}h1{font-size:30px;margin:0 0 6px}h2{font-size:22px;margin:44px 0 10px}h3{font-size:18px;margin:26px 0 6px}p{margin:0 0 12px}a{color:var(--ac);overflow-wrap:anywhere}.m{color:var(--ink2);font-size:14px}ul.f{list-style:none;margin:0;padding:0}ul.f li{padding:12px 0;border-top:1px solid var(--line)}ul.f .m{display:block;margin-top:3px}.c{display:inline-block;padding:1px 9px;border-radius:12px;font-size:13px;background:var(--ns);color:var(--ink2)}.c.ok{background:var(--oks);color:var(--okt)}.c.aviso{background:var(--ws);color:var(--wt)}.c.mau{background:var(--bs);color:var(--bt)}table{width:100%;border-collapse:collapse;font-size:15px}td,th{text-align:left;padding:8px 10px 8px 0;border-top:1px solid var(--line);vertical-align:top;font-weight:400}th[scope=col]{color:var(--ink2);font-size:14px}td.n{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}details{border-top:1px solid var(--line);padding:4px 0}summary{cursor:pointer;padding:9px 0;min-height:44px}details ol{margin:0 0 14px;padding-left:26px}details li{margin:0 0 12px}nav{display:flex;flex-wrap:wrap;gap:6px 18px;margin:18px 0 0}nav a{padding:6px 0}@media print{:root{--bg:#fff}main{max-width:none;padding:0}body{font-size:11pt}h2{font-size:16pt;margin-top:26pt}#questoes,#vagas{break-before:page;margin-top:0}h3,summary{break-after:avoid}li,tr{break-inside:avoid}nav{display:none}table{font-size:10.5pt}.m,.c{font-size:10pt}summary{list-style:none;font-size:12.5pt}details{break-inside:auto}}';

function pagina() {
  const linhas = [['Questões prontas', n], ['O trecho que sustenta a resposta foi achado, palavra por palavra, no texto da fonte', por.trecho], ['A fonte oficial recusa robô, e o trecho foi confirmado em uma segunda fonte aberta', por.outra], ['O artigo ou a seção foi lido à mão, porque o site recusa robô', por.lida], ['Conhecimento geral, com texto de apoio achado na fonte', por.apoio], ['A fonte abre e trata do assunto, mas a frase exata não foi buscada', por.assunto], ['Conta ou dedução, que você refaz pela explicação', por.conta], ['O robô não conseguiu conferir: abra a fonte e confira à mão', por.mao]].filter(l => l[1]);
  let h = '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fontes do AgroRadar</title><style>' + CSS + '</style></head><body><main>'
    + '<h1>Fontes do AgroRadar</h1><p class="m">Versão ' + versao + '. Última conferência do robô: ' + br(FONTES_ESTADO.em) + '. Este documento sai dos mesmos dados que o app usa, sem edição manual.</p>'
    + '<p>São <b>' + ids.length + ' fontes</b>: ' + niv('oficial') + ' oficiais, ' + niv('tecnica') + ' de pesquisa ou livro técnico e ' + niv('secundaria') + (niv('secundaria') === 1 ? ' secundária' : ' secundárias') + '. O robô abriu ' + (ids.length - naoAbrem.length) + ' delas.</p>'
    + '<nav><a href="#prova">O que foi conferido</a><a href="#mao">O que o robô não abre</a><a href="#fontes">Lista de fontes</a><a href="#questoes">Questão por questão</a><a href="#vagas">Vagas</a><a href="#cursos">Cursos</a></nav>'
    + '<h2 id="prova">O que foi conferido</h2><table><tbody>' + linhas.map(l => '<tr><th scope="row">' + e(l[0]) + '</th><td class="n">' + l[1] + (l[1] === n ? '' : ' · ' + pct(l[1], n)) + '</td></tr>').join('') + '</tbody></table>'
    + '<p style="margin-top:14px">O robô procura palavras. Ele prova que a frase existe na fonte, mas não que a questão foi bem escrita. Achou uma questão estranha? A fonte vale mais que o app.</p>'
    + '<h3>Os três níveis</h3><p><b>Oficial:</b> lei, norma, edital ou órgão público. <b>Técnica:</b> Embrapa, universidade ou livro da área. <b>Secundária:</b> empresa ou site de terceiros, usada só com aviso.</p>'
    + '<p>As leis federais têm dois links. O do Planalto é o mais usado. O do Congresso é o que o robô lê, porque o Planalto recusa robôs.</p>'
    + '<h3>O que não tem fonte oficial</h3><p>As faixas de salário do Mapa são estimativas. Salário de concurso vale o do edital, e o de estágio, o do anúncio.</p>'
    + '<h2 id="mao">O que o robô não abre</h2><p>Estes ' + naoAbrem.length + ' links recusam robô, só abrem no navegador ou não responderam. O endereço é este mesmo; só não houve conferência automática.' + (por.mao ? '' : ' Nenhuma questão depende só deles: ou uma segunda fonte confirma, ou o trecho foi lido à mão.') + '</p><ul class="f">' + naoAbrem.map(id => '<li>' + a(FONTES[id].u, FONTES[id].t) + '<span class="m">' + e(FONTES[id].o) + '. ' + e(situacao(id)[1]) + '.</span></li>').join('') + '</ul>'
    + '<h2 id="fontes">Lista de fontes</h2>';
  for (const [nome, filtro] of GRUPOS) {
    const l = ids.filter(id => filtro(FONTES[id])); if (!l.length) continue;
    h += '<h3>' + e(nome) + ' <span class="m">' + l.length + '</span></h3><ul class="f">' + l.map(id => { const f = FONTES[id], c = congresso(f); return '<li>' + a(f.u, f.t) + (c && c !== f.u ? ' · ' + a(c, 'no Congresso') : '') + '<span class="m">' + e(f.o) + '. ' + (f.e ? e(f.e) + ' ' : '') + (usos[id] ? 'Usada em: ' + e([...usos[id]].join('; ')) + '.' : '') + '</span>' + chip(situacao(id)) + (FONTES_ESTADO.mudou[id] ? ' ' + chip(['mau', 'O texto mudou em ' + br(FONTES_ESTADO.mudou[id]) + ': reler']) : '') + '</li>'; }).join('') + '</ul>';
  }
  h += '<h2 id="questoes">Questão por questão</h2><p>Cada aula mostra as perguntas, a fonte com o lugar exato e o que o robô encontrou.</p>' + AULAS.map(x => '<details><summary>' + e(topico[x.ids[0]]) + ' <span class="m">' + x.questoes.length + ' questões, aula conferida em ' + br(x.conferido) + '</span></summary><ol>'
    + questoes(x).map(q => { const f = q.fonte && FONTES[q.fonte], l = f && local(q); return '<li>' + e(q.enunciado) + '<span class="m" style="display:block">' + (f ? a(f.u, f.c + (l ? ', ' + l : '')) + ' ' : '') + (q.apoio ? '· ' + a(FONTES[q.apoio].u, FONTES[q.apoio].c) + ' ' : '') + chip(prova(q)) + '</span></li>'; }).join('') + '</ol></details>').join('');
  h += '<h2 id="vagas">Vagas e editais</h2><p>' + VAGAS.length + ' oportunidades: ' + verif + ' verificadas e ' + (VAGAS.length - verif) + ' hipóteses. Verificada quer dizer que há página da própria vaga ou o edital. Hipótese quer dizer que a instituição existe, mas data e salário ainda precisam de confirmação.</p><ul class="f">'
    + VAGAS.map(v => '<li>' + a(v.fonte ? FONTES[v.fonte].u : v.sourceUrl, v.org) + '<span class="m">' + e(v.role) + (v.lastVerified ? '. Visto em ' + br(v.lastVerified) : '') + '.</span>' + chip(v.verificationStatus === 'verificado' ? ['ok', 'Verificada'] : ['aviso', 'Hipótese']) + '</li>').join('') + '</ul>';
  h += '<h2 id="cursos">Cursos</h2><ul class="f">' + CURSOS.map(c => '<li>' + a(c.url, c.titulo) + '<span class="m">' + e(c.org) + '</span></li>').join('') + '</ul>';
  return h + '</main></body></html>\n';
}

function markdown() {
  const m = s => String(s).replace(/\|/g, '/').replace(/\n/g, ' ');
  let t = '# Fontes do AgroRadar\n\nGerado por `tools/fontes-doc.mjs` (não edite). Versão ' + versao + ', robô em ' + br(FONTES_ESTADO.em) + '. Página completa, questão por questão: https://sfc-hnrq.github.io/agroradar/fontes.html\n\n'
    + ids.length + ' fontes, ' + (ids.length - naoAbrem.length) + ' abertas pelo robô. ' + n + ' questões: ' + (por.trecho + por.outra) + ' com o trecho achado na fonte ou em outra que a confirma, ' + (por.lida ? por.lida + (por.lida === 1 ? ' lida à mão, ' : ' lidas à mão, ') : '') + por.apoio + ' com texto de apoio, ' + por.assunto + ' só com o assunto, ' + por.conta + ' de conta ou dedução e ' + por.mao + ' para conferir à mão.\n';
  for (const [nome, filtro] of GRUPOS) { const l = ids.filter(id => filtro(FONTES[id])); if (l.length) t += '\n## ' + nome + '\n\n| Fonte | Órgão | Nível | Situação |\n| --- | --- | --- | --- |\n' + l.map(id => '| [' + m(FONTES[id].t) + '](' + FONTES[id].u.replace(/\)/g, '%29').replace(/ /g, '%20') + ') | ' + m(FONTES[id].o) + ' | ' + NIVEL[NIVEL_DO_TIPO[FONTES[id].k]] + ' | ' + situacao(id)[1] + ' |').join('\n') + '\n'; }
  return t;
}

export function gravaFontes() {
  fs.mkdirSync(path.join(root, 'dist/web'), { recursive: true }); fs.writeFileSync(path.join(root, 'dist/web/fontes.html'), pagina()); fs.writeFileSync(path.join(root, 'docs/FONTES.md'), markdown());
}
if (import.meta.url === 'file://' + path.resolve(process.argv[1])) {
  gravaFontes(); console.log('OK fontes.html e docs/FONTES.md —', JSON.stringify(NUMEROS)); const i = process.argv.indexOf('--pdf');
  if (i > 0) {
    const { chromium } = await import('playwright'), b = await chromium.launch(), p = await b.newPage({ colorScheme: 'light' }); await p.goto('file://' + path.join(root, 'dist/web/fontes.html'));
    await p.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; }));
    await p.pdf({ path: process.argv[i + 1], format: 'A4', printBackground: true, tagged: true, outline: true, margin: { top: '18mm', bottom: '18mm', left: '18mm', right: '18mm' }, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="font:9px sans-serif;color:#5F5C55;width:100%;text-align:center">Fontes do AgroRadar ' + versao + ', página <span class="pageNumber"></span> de <span class="totalPages"></span></div>' }); await b.close(); console.log('OK', process.argv[i + 1]);
  }
}
/* EOF:fontes-doc */
