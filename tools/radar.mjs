// tools/radar.mjs — o comando semanal do Radar: confere os links das vagas e dos portais, busca novidades nos diários oficiais
// e grava o relatório que o app mostra em Radar → Atualizações.
// Uso: npm run radar                 (tudo)
//      npm run radar -- --so-noticias (rodada diária: só lê manchetes e só grava se achar algo novo) [--todas: lista tudo o que leu]
//      npm run radar -- --sem-diarios | --sem-noticias | --sem-links | --demo (sem internet) | --seco (não grava arquivos)
import fs from 'node:fs';
import { oppsMescladas } from '../src/core/ctx.js';
import { estadoInicial } from '../src/core/store.js';
import { DEFAULT_MONDAY_PORTALS } from '../src/data/catalog.js';
import { CURSOS } from '../src/data/cursos.js';
import { verificaLinks, hostForaDaLista } from './radar-lib.mjs';
import { buscaDiarios } from './diarios-rede.mjs';
import { buscaNoticias } from './noticias-rede.mjs';
import { RADAR_RELATORIO } from '../src/data/radar-relatorio.js';

const args = process.argv.slice(2), tem = a => args.indexOf(a) >= 0;
const hoje = process.env.RADAR_HOJE || new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
const ARQ_ESTADO = 'tools/radar-estado.json', ARQ_RELATORIO = 'src/data/radar-relatorio.js';
const FECHADO = ['Encerrada', 'Descartada'];
const log = t => console.log(t);

const antes = fs.existsSync(ARQ_ESTADO) ? JSON.parse(fs.readFileSync(ARQ_ESTADO, 'utf8')) : { versao: 1, links: {} };
const opps = oppsMescladas(estadoInicial()).filter(o => !o.arquivada && FECHADO.indexOf(o.status) < 0 && o.sourceUrl);
const alvos = opps.map(o => ({ id: o.id, nome: o.org + ' — ' + o.role, url: o.sourceUrl }))
  .concat(DEFAULT_MONDAY_PORTALS.map(p => ({ id: 'portal:' + p.id, nome: p.label, url: p.url })));
const consultaveis = alvos.filter(a => /^https:\/\//.test(a.url) && !hostForaDaLista(a.url));
const puladas = alvos.length - consultaveis.length;

let links = { estado: antes.links || {}, avisos: [], resumo: { verificados: 0, ok: 0, quebrados: 0, mudaram: 0, bloqueados: 0, foraDaLista: puladas, robots: 0, falhasPassageiras: 0 } };
// Cursos: só interessa se o link abre (mudança de texto em página de curso não vira aviso). Links de busca ficam de fora.
const cursosAlvo = CURSOS.filter(c => c.fonte !== 'busca' && /^https:\/\//.test(c.url || '') && !hostForaDaLista(c.url)).map(c => ({ id: 'curso:' + c.id, nome: c.titulo + ' — ' + c.org, url: c.url }));
let cursosLinks = { estado: {}, avisos: [], resumo: { verificados: 0, ok: 0, quebrados: 0, bloqueados: 0 } };
let diarios = { rascunhos: [], consultas: 0, falhas: 0, formatoInesperado: 0 };

const noticiasAntes = (RADAR_RELATORIO && RADAR_RELATORIO.noticias && RADAR_RELATORIO.noticias.itens) || [];
const leNoticias = () => buscaNoticias({ fetch: fetch, hoje: hoje, log: log, antes: noticiasAntes, todas: tem('--todas') });
let noticias = { em: '', itens: [], fontes: 0, lidas: 0, manchetes: 0, falhas: [] };

if (tem('--so-noticias')) {
  noticias = await leNoticias();
} else if (tem('--demo')) {
  const falso = async url => ({ ok: true, status: 200, url: url, headers: { get: () => 'text/html' }, text: async () => '<html><body>Edital aberto ' + url.length + '</body></html>' });
  links = await verificaLinks(consultaveis.slice(0, 6), {}, hoje, { fetch: falso, esperaMs: 0, esperaRetryMs: 0 });
  links.resumo.foraDaLista = puladas;
  diarios = { rascunhos: [{ org: 'Diário Oficial de Piracicaba (' + hoje + ')', role: 'A conferir: processo seletivo para estágio', kind: 'vaga-aberta', sourceUrl: 'https://exemplo.invalid/diario.pdf', city: 'Piracicaba', foundVia: 'diario', foundAt: hoje, rascunho: true }], consultas: 1, falhas: 0, formatoInesperado: 0 };
} else {
  if (!tem('--sem-links')) {
    log('Conferindo ' + consultaveis.length + ' links (um pedido por vez em cada site, com pausa; leva alguns minutos)...');
    links = await verificaLinks(consultaveis, antes.links, hoje, { fetch: fetch, log: log });
    links.resumo.foraDaLista = puladas;
    log('Conferindo ' + cursosAlvo.length + ' links de cursos...');
    cursosLinks = await verificaLinks(cursosAlvo, antes.links, hoje, { fetch: fetch, log: log });
  } else log('Links: pulado (--sem-links).');
  if (!tem('--sem-noticias')) { log('Lendo notícias de concurso e carreira...'); noticias = await leNoticias(); } else log('Notícias: pulado (--sem-noticias).');
  if (!tem('--sem-diarios')) { log('Buscando nos diários oficiais...'); diarios = await buscaDiarios({ fetch: fetch, hoje: hoje, log: log }); } else log('Diários: pulado (--sem-diarios).');
}

function cursosDoRelatorio() { // { quando, verificados, ok, quebrados, itens: { cursoId: 'ok' | 'quebrado' } }
  const itens = {}, r = cursosLinks.resumo;
  cursosAlvo.forEach(a => { const e = cursosLinks.estado[a.url]; if (e && !e.bloqueado && !(e.falhas > 0 && e.ok !== false)) itens[a.id.slice(6)] = e.ok === false ? 'quebrado' : 'ok'; });
  return { quando: r.verificados ? hoje : '', verificados: r.verificados, ok: r.ok, quebrados: r.quebrados, bloqueados: r.bloqueados, itens: itens };
}

const blocoNoticias = { em: noticias.em, fontes: noticias.fontes, lidas: noticias.lidas, manchetes: noticias.manchetes, falhas: noticias.falhas, itens: noticias.itens };
const relatorio = tem('--so-noticias') ? Object.assign({}, RADAR_RELATORIO, { noticias: blocoNoticias }) : {
  versao: 1, geradoEm: hoje,
  links: links.resumo,
  diarios: { consultas: diarios.consultas, falhas: diarios.falhas, formatoInesperado: diarios.formatoInesperado, janelaDias: 14, parou: !!diarios.parou, erro: diarios.amostraErro || '' },
  avisos: links.avisos.slice(0, 60),
  cursos: cursosDoRelatorio(),
  noticias: blocoNoticias,
  candidatos: diarios.rascunhos.slice(0, 40).map(r => ({ org: r.org, role: r.role, kind: r.kind, sourceUrl: r.sourceUrl, city: r.city, foundAt: r.foundAt }))
};
const texto = '// radar-relatorio.js — GERADO por `npm run radar` (toda segunda, pelo GitHub; notícias, todo dia). Não edite à mão: a próxima rodada sobrescreve.\n'
  + '// Só contém dados públicos: situação dos links das vagas, trechos de diários oficiais e manchetes com link. Nada pessoal.\nexport const RADAR_RELATORIO = '
  + JSON.stringify(relatorio, null, 1) + ';\n/* EOF:radar-relatorio */\n';

const chaves = l => l.map(i => i.url).sort().join('\n');
if (tem('--so-noticias')) {
  log('Notícias: ' + noticias.lidas + ' de ' + noticias.fontes + ' fontes, ' + noticias.manchetes + ' manchetes, ' + noticias.itens.length + ' escolhidas');
  noticias.itens.forEach(n => log('  [' + n.alvo + '] ' + n.data + ' ' + n.titulo.slice(0, 110) + ' (' + n.fonte + ')'));
  if (tem('--seco') || !noticias.lidas || chaves(noticias.itens) === chaves(noticiasAntes)) log('Nada novo: o relatório fica como está.');
  else { fs.writeFileSync(ARQ_RELATORIO, texto); log('Gravado: ' + ARQ_RELATORIO); }
  process.exit(0);
}
if (!tem('--seco') && !tem('--demo')) {
  fs.writeFileSync(ARQ_RELATORIO, texto);
  fs.writeFileSync(ARQ_ESTADO, JSON.stringify({ versao: 1, links: Object.assign({}, cursosLinks.estado, links.estado) }, null, 1) + '\n');
}
const r = links.resumo;
log('\nRadar de ' + hoje + (tem('--demo') ? ' (demonstração, nada gravado)' : tem('--seco') ? ' (modo seco, nada gravado)' : '') + ':');
log('  Links: ' + r.verificados + ' conferidos · ' + r.ok + ' abrem · ' + r.quebrados + ' quebrados · ' + r.mudaram + ' mudaram hoje · ' + r.bloqueados + ' não deixam robô (conferir à mão) · ' + r.foraDaLista + ' de sites que proíbem robô, não consultados');
log('  Diários: ' + diarios.consultas + ' consultas, ' + diarios.falhas + ' falhas' + (diarios.amostraErro ? ' (' + diarios.amostraErro + ')' : '') + (diarios.parou ? ', parou cedo' : '') + ', ' + relatorio.candidatos.length + ' candidatas' + (diarios.formatoInesperado ? ' · ATENÇÃO: ' + diarios.formatoInesperado + ' respostas em formato inesperado' : ''));
log('  Notícias: ' + noticias.lidas + ' de ' + noticias.fontes + ' fontes, ' + noticias.manchetes + ' manchetes, ' + noticias.itens.length + ' escolhidas');
noticias.itens.forEach(n => log('    [' + n.alvo + '] ' + n.data + ' ' + n.titulo.slice(0, 110) + ' (' + n.fonte + ')'));
log('  Cursos: ' + cursosLinks.resumo.verificados + ' links · ' + cursosLinks.resumo.ok + ' abrem · ' + cursosLinks.resumo.quebrados + ' quebrados · ' + cursosLinks.resumo.bloqueados + ' não deixam robô');
cursosLinks.avisos.filter(a => a.tipo === 'quebrado').forEach(a => log('  Curso com link quebrado: ' + a.nome.slice(0, 70) + ' (' + (a.http || 'sem resposta') + ') ' + a.url));
Object.keys(cursosLinks.estado).forEach(u => { const e = cursosLinks.estado[u]; if (e.bloqueado || e.falhas > 0) log('  Curso sem conferir: ' + u + ' (' + (e.motivo || e.http || 'falha passageira') + ')'); });
links.avisos.filter(a => a.tipo === 'quebrado').slice(0, 15).forEach(a => log('  Quebrado: ' + a.nome.slice(0, 70) + ' (' + (a.http || 'sem resposta') + ') ' + a.url));
links.avisos.filter(a => a.tipo === 'mudou').slice(0, 15).forEach(a => log('  Mudou: ' + a.nome.slice(0, 70) + ' ' + a.url));
if (!tem('--demo') && !tem('--seco')) log('\nGravado: ' + ARQ_RELATORIO + ' e ' + ARQ_ESTADO + '. Próximo passo: npm run build (o app já mostra o relatório).');
/* EOF:radar */
