// alvos.js — oportunidades, editais e triagem num só lugar.
import { esc, fmtBR, diasTxt, semAcento, diasPrazo } from '../core/util.js';
import { ENUMS } from '../data/catalog.js';
import { aderencia, prontidaoEdital } from '../core/score.js';
import { spBarra } from '../ui/sprites.js';
import { kChip, kSecao, kBotao, kVazio, kPct } from '../ui/kit.js';
import { viewCaixa } from './caixa.js';
import { viewAtualizacoes } from './radar-painel.js';
import { resumoRadar } from '../core/radar-saude.js';
import { viewQuadro } from './quadro.js';
import { viewProntidao } from './prontidao.js';
import { viewCategoria } from './categorias.js';
import { contagemPorCategoria } from '../core/radar-calc.js';

const FECHADO = ['Encerrada', 'Descartada'];

function ctxCaixa(ui) { return ui.nCaixa ? ' (' + ui.nCaixa + ')' : ''; }
function ctxRadar(ui) { return ui.nRadar ? ' (' + ui.nRadar + ')' : ''; }

function abas(ui, n) {
  const bt = (a, cls) => '<button type="button"' + (cls ? ' class="' + cls + '"' : '') + ' data-act="alvos-sub" data-sub="' + a[0] + '" aria-pressed="' + (ui.alvosSub === a[0]) + '">' + a[1] + '</button>';
  if (ui.mobile) { // celular: três categorias em seletor grande e, abaixo, os outros modos como chips
    return '<div class="segs seg-grande" role="group" aria-label="Categoria">' + [['concurso', 'Concursos · ' + n.concurso], ['estagio', 'Estágios · ' + n.estagio], ['universidade', 'Universidade']].map(a => bt(a)).join('') + '</div>'
      + '<div class="chips-f chips-modo" role="group" aria-label="Modo">' + [['opps', 'Todas'], ['quadro', 'Quadro'], ['caixa', 'Caixa' + ctxCaixa(ui)], ['radar', 'Atualizações' + ctxRadar(ui)]].map(a => bt(a, 'chip-f')).join('') + '</div>';
  }
  return '<div class="abas abas-radar">' + [['concurso', 'Concursos e provas · ' + n.concurso], ['estagio', 'Estágios em empresas · ' + n.estagio], ['universidade', 'Universidade · ' + n.universidade], ['opps', 'Todas'], ['quadro', 'Quadro'], ['caixa', 'Caixa' + ctxCaixa(ui)], ['radar', 'Atualizações' + ctxRadar(ui)]].map(a => bt(a)).join('') + '</div>';
}

function listaOpps(ctx, ui) {
  const q = semAcento(ui.busca || '');
  let lista = ctx.opps.map(o => ({ o: o, ad: aderencia(o, ctx.state.weights).total }));
  lista = lista.filter(x => !x.o.arquivada);
  if (!ui.mostrarFechadas) lista = lista.filter(x => FECHADO.indexOf(x.o.status) < 0);
  if (ui.filtroTipo) lista = lista.filter(x => x.o.kind === ui.filtroTipo);
  if (q) lista = lista.filter(x => semAcento(x.o.org + ' ' + x.o.role + ' ' + x.o.track + ' ' + x.o.city).indexOf(q) >= 0);
  lista.sort((a, b) => ui.ordem === 'prazo' ? ((a.o.deadline || '9') < (b.o.deadline || '9') ? -1 : 1) : b.ad - a.ad);
  let h = '<div class="filtros"><input type="text" id="busca" data-input="busca" placeholder="' + (ctx.mobile ? 'Buscar' : 'Buscar (atalho: /)') + '" value="' + esc(ui.busca || '') + '" style="flex:1;min-width:200px">'
    + '<select data-change="filtro-tipo" aria-label="Filtrar por tipo"><option value="">Todos os tipos</option>' + ENUMS.kinds.map(k => '<option value="' + k + '"' + (ui.filtroTipo === k ? ' selected' : '') + '>' + esc(ENUMS.kindLabels[k]) + '</option>').join('') + '</select>'
    + '<select data-change="ordem" aria-label="Ordenar por"><option value="ad">Maior aderência</option><option value="prazo"' + (ui.ordem === 'prazo' ? ' selected' : '') + '>Prazo mais próximo</option></select>'
    + '<label class="peq mut"><input type="checkbox" data-change="mostrar-fechadas"' + (ui.mostrarFechadas ? ' checked' : '') + '> Encerradas</label></div>';
  h += '<p class="mut peq" style="margin-bottom:10px">' + lista.length + ' oportunidades</p>';
  h += lista.map(x => {
    const o = x.o;
    const prazo = o.deadline ? (diasPrazo(o, ctx.hoje, ctx.agora) < 0 ? kChip('prazo passou', 'bad') : kChip('prazo ' + diasTxt(diasPrazo(o, ctx.hoje, ctx.agora)), diasPrazo(o, ctx.hoje, ctx.agora) <= 7 ? 'ac' : '')) : '';
    return '<div class="linha" data-act="painel" data-tipo="opp" data-id="' + esc(o.id) + '"><div class="l-e">' + spBarra(x.ad / 100, 5) + '</div><div class="l-m"><div class="t">' + esc(o.org) + '</div><div class="mut peq">' + esc(o.role) + '</div></div><div class="l-d">' + (o.verificationStatus !== 'verificado' ? kChip('hipótese', 'warn') : '') + prazo + kChip(o.status) + '<b class="num">' + x.ad + '</b></div></div>';
  }).join('') || kVazio('Nada encontrado', 'Tente outro termo ou tire os filtros.');
  return h;
}

export function promptEdital(disciplinas) {
  return 'Você vai transformar o conteúdo programático de um edital em JSON para o app AgroRadar.\n\nRegras:\n- Responda SOMENTE com JSON válido, sem texto antes ou depois.\n- Não invente nada: se não souber a data, use null.\n- "id": minúsculas, números e hífens. "examDate" e "deadline": AAAA-MM-DD ou null.\n- "programa": lista de disciplinas {"disc": nome, "peso": número, "topics": []}. Os pesos devem somar 100 (use o número de questões de cada disciplina como base).\n- Deixe "topics" vazio []: o app liga os tópicos pelo nome da disciplina. Sempre que possível use exatamente estes nomes: ' + disciplinas.join('; ') + '.\n\nFormato:\n{"id":"","titulo":"","banca":"","examDate":null,"deadline":null,"programa":[{"disc":"","peso":0,"topics":[]}]}\n\nEdital (cole abaixo):\n';
}

function listaEditais(ctx, ui) {
  let h = ctx.editais.map(e => {
    const alvo = ctx.state.targets.indexOf(e.id) >= 0;
    const p = prontidaoEdital(e, ctx.state, ctx.topicsById, ctx.hoje);
    return '<div class="linha" data-act="painel" data-tipo="edital" data-id="' + esc(e.id) + '"><div class="l-e">' + spBarra(p.pct, 5) + '</div><div class="l-m"><div class="t">' + esc(e.titulo) + '</div><div class="mut peq">' + esc(e.banca || '') + (e.examDate ? ' · prova ' + fmtBR(e.examDate) : '') + '</div></div><div class="l-d">' + (e.modelo ? kChip('modelo fictício', 'warn') : '') + (alvo ? kChip('alvo', 'ac') : '') + '<b class="num">' + kPct(p.pct) + '</b></div></div>';
  }).join('');
  if (!ctx.state.targets.length) h += '<p style="margin-top:12px">' + kBotao('Usar o modelo como alvo', 'alvo-modelo', {}, 'pri') + '</p>';
  h += kSecao('Importar edital', '<p class="mut peq" style="margin-bottom:8px">1) Copie o prompt, cole na sua IA junto com o texto do edital. 2) Cole aqui o JSON que ela devolver.</p><p style="margin-bottom:8px">' + kBotao('Copiar prompt para a IA', 'copia-prompt', {}) + '</p><textarea id="json-edital" placeholder=\'{"id":"...","titulo":"...","programa":[...]}\'>' + esc(ui.jsonEdital || '') + '</textarea>'
    + (ui.errosEdital && ui.errosEdital.length ? '<div class="aviso bad" style="margin-top:8px"><ul class="lim">' + ui.errosEdital.map(e => '<li>' + esc(e) + '</li>').join('') + '</ul></div>' : '') + '<p style="margin-top:8px">' + kBotao('Importar', 'edital-importa', {}) + '</p>');
  return h;
}

function triagem(ctx, ui) {
  const abertas = ctx.opps.filter(o => FECHADO.indexOf(o.status) < 0);
  const id = ui.triagemId || (abertas[0] && abertas[0].id);
  const o = ctx.oppsById[id]; if (!o) return kVazio('Sem oportunidades', 'Nada para triar.');
  const t = ctx.state.triage[id] || {};
  const perg = [['horario', 'Cabe no seu horário e deslocamento?'], ['requisitos', 'Você cumpre os requisitos hoje?'], ['vale', 'Vale o esforço de preparar?']];
  const op = (k, v, r) => '<button type="button" class="btn peq" data-act="triagem" data-k="' + k + '" data-v="' + v + '" aria-pressed="' + (t[k] === v) + '" style="' + (t[k] === v ? 'background:var(--ac-soft);border-color:var(--ac)' : '') + '">' + r + '</button>';
  const pts = perg.reduce((s, p) => s + (t[p[0]] === 'sim' ? 1 : t[p[0]] === 'nao' ? -1 : 0), 0);
  const resp = perg.every(p => t[p[0]]);
  const rec = !resp ? '' : pts >= 2 ? ['Priorizar', 'ok', 'Preparando'] : pts >= 0 ? ['Guardar para depois', 'warn', 'No Radar'] : ['Descartar', 'bad', 'Descartada'];
  return '<div class="filtros"><select data-change="triagem-id" style="flex:1" aria-label="Vaga em triagem">' + abertas.map(a => '<option value="' + esc(a.id) + '"' + (a.id === id ? ' selected' : '') + '>' + esc(a.org + ' — ' + a.role).slice(0, 90) + '</option>').join('') + '</select></div>'
    + '<div class="card"><h3>' + esc(o.org) + '</h3><p class="mut peq">' + esc(o.role) + '</p>' + perg.map(p => '<div class="linha" style="margin-top:8px"><div></div><div class="l-m">' + p[1] + '</div><div class="l-d">' + op(p[0], 'sim', 'Sim') + op(p[0], 'talvez', 'Talvez') + op(p[0], 'nao', 'Não') + '</div></div>').join('')
    + (rec ? '<p style="margin-top:14px">' + kChip(rec[0], rec[1]) + ' ' + kBotao('Aplicar: ' + rec[2], 'opp-status', { id: id, v: rec[2] }) + '</p>' : '<p class="mut peq" style="margin-top:12px">Responda as três perguntas para ver a sugestão.</p>') + '</div>';
}

export function viewAlvos(ctx, ui) {
  ui.nCaixa = ctx.state.inbox.length; ui.nRadar = resumoRadar(ctx, ctx.hoje).total;
  const sub = ui.alvosSub, cat = ['concurso', 'estagio', 'universidade'].indexOf(sub) >= 0;
  let h = '<h1 style="margin-bottom:16px">Radar de oportunidades</h1>' + abas(ui, contagemPorCategoria(ctx.opps.filter(o => FECHADO.indexOf(o.status) < 0)));
  if (['editais', 'prontidao', 'triagem'].indexOf(sub) >= 0) h += '<p class="voltar">' + kBotao('← Concursos e provas', 'alvos-sub', { sub: 'concurso' }, 'suave peq') + '</p>';
  if (cat) return h + viewCategoria(ctx, ui, sub);
  h += ui.alvosSub === 'editais' ? listaEditais(ctx, ui) : ui.alvosSub === 'caixa' ? viewCaixa(ctx, ui) : ui.alvosSub === 'radar' ? viewAtualizacoes(ctx, ui) : ui.alvosSub === 'quadro' ? viewQuadro(ctx, ui) : ui.alvosSub === 'prontidao' ? viewProntidao(ctx) : ui.alvosSub === 'triagem' ? triagem(ctx, ui) : listaOpps(ctx, ui);
  return h;
}
/* EOF:alvos */
