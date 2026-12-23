// painel.js — painel de contexto à direita: detalhes de vaga, edital, campo do mapa ou dia.
import { esc, safeUrl, fmtBR, diasTxt, daysBetween, prazoFechou } from '../core/util.js';
import { ENUMS, STATUSES } from '../data/catalog.js';
import { aderencia } from '../core/score.js';
import { prontidaoEdital } from '../core/score.js';
import { itensDaAgenda, itensDoDia, TIPOS } from '../core/agenda.js';
import { oppsDoNo, topicosDoNo } from '../core/ctx.js';
import { pontesParaAlvo } from '../core/graph.js';
import { estagio } from '../core/mastery.js';
import { spEstagio, spBarra } from '../ui/sprites.js';
import { kChip, kBotao, kPct, kInterruptor } from '../ui/kit.js';
import { blocoProva } from './prova.js';
import { provaDaVaga } from '../core/prova.js';
import { painelNovo, painelEvento, painelBloco } from './painel-cal.js';
import { TRILHAS } from '../data/trilhas.js';
import { painelAvisos } from './avisos.js';
import { painelTopico } from './topico.js';
import { painelArea, linhaTopico } from './areas.js';
import { painelTrilha } from './trilhas.js';
import { painelBoasVindas } from './boas-vindas.js';
import { cursosDaVaga } from '../core/cursos-vagas.js';

function cab(titulo, sub) { return '<div class="painel-h"><div><h2>' + esc(titulo) + '</h2>' + (sub ? '<p class="mut peq">' + sub + '</p>' : '') + '</div><button class="btn suave peq" data-act="fechar" aria-label="Fechar painel">Fechar</button></div>'; }

// Cursos que ajudam esta vaga: recolhido para não poluir o painel. Ligar ou desligar fica aqui também.
function cursosDaVagaBloco(ctx, o) {
  const { manuais, sugeridos } = cursosDaVaga(ctx, o.id, 3);
  const linha = (c, ligado) => '<li><span class="vt">' + esc(c.titulo) + '</span>' + (ligado ? kBotao('Desligar', 'curso-vaga-tira', { id: c.id, vaga: o.id }, 'suave peq') : kBotao('Ligar', 'curso-vaga-liga', { id: c.id, vaga: o.id }, 'peq')) + '</li>';
  return '<details class="vinc" id="cv-' + esc(o.id) + '" style="margin-top:16px"><summary>Cursos que ajudam (' + manuais.length + ')</summary><div class="vinc-c">'
    + (manuais.length ? '<ul class="lim">' + manuais.map(c => linha(c, true)).join('') + '</ul>' : '<p class="mut peq">Nenhum curso ligado a esta vaga.</p>')
    + (sugeridos.length ? '<p class="mut peq">Sugeridos pelas trilhas:</p><ul class="lim">' + sugeridos.map(c => linha(c, false)).join('') + '</ul>' : '')
    + '</div></details>';
}

function painelOpp(ctx, id) {
  const o = ctx.oppsById[id]; if (!o) return cab('Não encontrada');
  const ad = aderencia(o, ctx.state.weights);
  const chk = (o.checklist || []).map((c, i) => '<label class="check' + (c.done ? ' feito' : '') + '"><input type="checkbox" data-act="opp-check" data-id="' + esc(o.id) + '" data-i="' + i + '"' + (c.done ? ' checked' : '') + '><span>' + esc(c.text) + '</span></label>').join('');
  const url = safeUrl(o.sourceUrl);
  const stat = '<select aria-label="Status da vaga" data-change="opp-status" data-id="' + esc(o.id) + '">' + STATUSES.map(s => '<option' + (s === o.status ? ' selected' : '') + '>' + esc(s) + '</option>').join('') + '</select>';
  let h = cab(o.org, esc(o.role));
  h += '<p>' + kChip(ENUMS.kindLabels[o.kind] || o.kind) + ' ' + (o.verificationStatus === 'verificado' ? kChip('verificado', 'ok') : kChip(o.verificationStatus === 'hipotese' ? 'hipótese: confirme na fonte' : o.verificationStatus, 'warn')) + '</p>';
  h += '<dl class="kv" style="margin-top:12px"><dt>Aderência</dt><dd>' + spBarra(ad.total / 100) + ' ' + ad.total + '/100</dd><dt>Pagamento</dt><dd>' + esc(o.payDisplay || 'não informado') + '</dd><dt>Local</dt><dd>' + esc(o.city || '') + ' · ' + esc(o.modality || '') + '</dd><dt>Turno</dt><dd>' + esc(o.shift || '') + '</dd>';
  if (o.opensAt) h += '<dt>Abre</dt><dd>' + fmtBR(o.opensAt) + '</dd>';
  if (o.deadline) h += '<dt>Prazo</dt><dd>' + fmtBR(o.deadline) + (o.deadlineHora ? ' às ' + esc(o.deadlineHora) : '') + ' · ' + (o.deadline === ctx.hoje && prazoFechou(o, ctx.hoje, ctx.agora) ? 'encerrou hoje' : diasTxt(daysBetween(ctx.hoje, o.deadline))) + '</dd>';
  if (o.examDate) h += '<dt>Prova</dt><dd>' + fmtBR(o.examDate) + '</dd>';
  h += '<dt>Verificado</dt><dd>' + esc(o.lastVerified || 'nunca') + '</dd><dt>Status</dt><dd>' + stat + '</dd></dl>';
  h += '<div class="av-g espera-c">' + kInterruptor('Em espera', o.espera ? 'Fora de Hoje e dos avisos. Continua no Radar.' : 'Tira de Hoje e dos avisos sem apagar', !!o.espera, 'opp-espera', { id: o.id }) + '</div>';
  if (o.pitch) h += '<p style="margin-top:14px">' + esc(o.pitch) + '</p>';
  const labs = (o.labels || []).map(l => '<span class="chip lab">' + esc(l) + ' <button type="button" class="x" data-act="etiqueta-del" data-id="' + esc(o.id) + '" data-l="' + esc(l) + '" aria-label="Tirar etiqueta ' + esc(l) + '">×</button></span>').join(' ');
  h += '<h3 style="margin-top:16px">Etiquetas</h3><p>' + labs + '</p><form data-form="etiqueta" class="linha-form"><input type="hidden" name="id" value="' + esc(o.id) + '"><input type="text" name="texto" maxlength="20" placeholder="nova etiqueta (ex.: remoto)"><button class="btn peq" type="submit">Adicionar</button></form>';
  if (chk) h += '<h3 style="margin-top:16px">Checklist</h3>' + chk;
  h += '<h3 style="margin-top:16px">Notas</h3><textarea data-change="opp-notas" data-id="' + esc(o.id) + '" placeholder="Anotações só suas" style="min-height:70px">' + esc(o.notes || '') + '</textarea>';
  if ((o.history || []).length) h += '<h3 style="margin-top:16px">Atividade</h3><ul class="lim peq">' + o.history.slice().reverse().slice(0, 8).map(x => '<li>' + fmtBR(x.d) + ' · ' + esc(x.t) + '</li>').join('') + '</ul>';
  const pv = provaDaVaga(ctx, o.id);
  h += '<p style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">' + (pv ? kBotao('Simulado desta prova', 'painel', { tipo: 'edital', id: pv.id }, 'pri') : '') + kBotao('Criar meta para esta vaga', 'meta-da-vaga', { id: o.id }) + (o.arquivada ? kBotao('Desarquivar', 'desarquivar', { id: o.id }) : kBotao('Arquivar', 'arquivar', { id: o.id })) + '</p>';
  h += '<p style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">' + (url ? '<a class="btn" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">Abrir fonte</a>' : '') + (o.mapNodes && o.mapNodes[0] ? kBotao('Ver no mapa', 'mapa-no', { id: o.mapNodes[0] }) : '') + '</p>';
  h += cursosDaVagaBloco(ctx, o);
  return h;
}

function painelEdital(ctx, id) {
  const e = ctx.editaisById[id]; if (!e) return cab('Não encontrado');
  const p = prontidaoEdital(e, ctx.state, ctx.topicsById, ctx.hoje);
  const alvo = ctx.state.targets.indexOf(e.id) >= 0;
  let h = cab(e.titulo, esc(e.banca || '') + (e.modelo ? ' · ' : '') + (e.modelo ? kChip('modelo fictício', 'warn') : ''));
  h += '<p>' + (e.examDate ? 'Prova em ' + fmtBR(e.examDate) + ' (' + diasTxt(daysBetween(ctx.hoje, e.examDate)) + ')' : 'Sem data de prova') + '</p>';
  h += '<p style="margin:10px 0">' + (alvo ? kBotao('Remover dos alvos', 'alvo-tira', { id: e.id }) : kBotao('Tornar alvo', 'alvo-poe', { id: e.id }, 'pri')) + '</p>';
  h += blocoProva(ctx, e) + (e.prova ? '<h3 style="margin-top:16px">Quanto você já domina</h3>' : '') + '<div class="barra-l">' + spBarra(p.pct) + '<b>' + kPct(p.pct) + '</b><span class="mut peq">estimativa</span></div>';
  p.disciplinas.forEach(d => {
    h += '<h3 style="margin-top:14px">' + esc(d.disc) + ' <span class="mut peq">peso ' + String(d.peso).replace('.', ',') + ' · ' + kPct(d.cobertura) + '</span></h3>';
    h += d.topicos.map(t => '<div class="check" style="align-items:center">' + spEstagio(estagio(ctx.state, t.id, ctx.hoje), 2) + '<span>' + esc(ctx.topicsById[t.id].title) + '</span></div>').join('');
  });
  return h;
}

function painelNo(ctx, id) {
  const n = ctx.nodesById[id]; if (!n) return cab('Não encontrado');
  const pont = pontesParaAlvo(ctx.map, id);
  const ts = topicosDoNo(ctx, id), os = oppsDoNo(ctx, id);
  const explorado = ctx.state.exploredNodes.indexOf(id) >= 0;
  let h = cab(n.title, kChip({ base: 'você já tem a base', adjacente: 'campo adjacente', novo: 'campo novo' }[n.readiness] || n.readiness, n.readiness === 'base' ? 'ok' : n.readiness === 'adjacente' ? 'warn' : ''));
  h += '<p>' + esc(n.short === n.title ? n.whatYouDo : n.whatYouDo) + '</p>';
  h += '<dl class="kv" style="margin-top:12px"><dt>O que você tem</dt><dd>' + esc(n.whatYouHave) + '</dd><dt>Salário e vagas</dt><dd>' + esc(n.rolesAndPay) + '<br><small class="mut">Estimativa, sem fonte oficial. O valor certo está no edital ou no anúncio.</small></dd></dl>';
  if (pont && !pont.jaTenho && pont.caminho.length > 1) h += '<h3 style="margin-top:16px">Caminho a partir do que você domina</h3><p class="peq">' + pont.caminho.map(c => '<a href="#" data-act="mapa-no" data-id="' + esc(c) + '">' + esc(ctx.nodesById[c].short) + '</a>').join(' → ') + '</p>';
  if (n.bridges && n.bridges.length) h += '<h3 style="margin-top:16px">Pontes para chegar lá</h3><ul class="lim">' + n.bridges.map(b => '<li>' + esc(b) + '</li>').join('') + '</ul>';
  if (ts.length) h += '<h3 style="margin-top:16px">Tópicos para estudar</h3><ul class="tp-t">' + ts.map(t => linhaTopico(ctx, t)).join('') + '</ul>';
  if (os.length) h += '<h3 style="margin-top:16px">Oportunidades ligadas</h3>' + os.slice(0, 6).map(o => '<div class="check"><span><a href="#" data-act="painel" data-tipo="opp" data-id="' + esc(o.id) + '">' + esc(o.org) + '</a><br><span class="mut peq">' + esc(o.role) + '</span></span></div>').join('');
  const trs = TRILHAS.filter(t => t.nos.indexOf(id) >= 0);
  if (trs.length) h += '<h3 style="margin-top:16px">Trilhas que passam aqui</h3><p class="peq">' + trs.map(t => '<a href="#" data-act="painel" data-tipo="trilha" data-id="' + esc(t.id) + '">' + esc(t.titulo) + '</a>').join(' · ') + '</p>';
  if (n.discoveryQuery) h += '<p class="mut peq" style="margin-top:12px">Busca sugerida: ' + esc(n.discoveryQuery) + '</p>';
  h += '<p style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap">' + kBotao(ctx.state.destino === id ? 'Tirar como destino' : 'Tornar destino', 'mapa-destino', { id: id }, 'pri') + (ts.length ? kBotao('Estudar próximo tópico', 'mapa-estudar', { id: id }) : '') + kBotao('Ver vagas no quadro', 'mapa-vagas', { id: id }) + kBotao('Criar meta', 'mapa-meta', { id: id }) + '</p>';
  h += '<p style="margin-top:10px">' + kBotao(explorado ? 'Marcado como explorado' : 'Marcar como explorado', 'explorar', { id: id }) + '</p>';
  return h;
}

function painelDia(ctx, data) {
  const its = itensDoDia(itensDaAgenda(ctx), data);
  const bloq = ctx.state.blocked.indexOf(data) >= 0;
  let h = cab(fmtBR(data), diasTxt(daysBetween(ctx.hoje, data)));
  h += its.length ? its.map(i => '<div class="check' + (i.done ? ' feito' : '') + '"><span>' + kChip(TIPOS[i.tipo] || i.tipo) + ' ' + esc(i.titulo) + (i.start != null ? ' <span class="mut peq">' + String(Math.floor(i.start / 60)).padStart(2, '0') + ':' + String(i.start % 60).padStart(2, '0') + '</span>' : i.min ? ' <span class="mut peq">' + i.min + ' min</span>' : '') + '</span>' + (i.kind === 'bloco' || i.kind === 'acad' || i.kind === 'meta' ? '<button class="btn peq" data-act="feito" data-id="' + esc(i.id) + '" data-kind="' + i.kind + '" data-ref="' + esc(i.ref || '') + '">' + (i.done ? 'Reabrir' : 'Feito') + '</button>' : '') + '</div>').join('') : '<p class="mut">Nada neste dia.</p>';
  h += '<p style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap">' + kBotao('Novo evento neste dia', 'cal-novo', { date: data }) + kBotao('Abrir o dia', 'cal-ir', { date: data, modo: 'dia' }) + kBotao(bloq ? 'Desbloquear dia' : 'Marcar como indisponível', 'bloqueia', { date: data }) + '</p>';
  return h;
}

export function viewPainel(ctx, painel, ui) {
  if (!painel) return '';
  if (painel.tipo === 'topico') return painelTopico(ctx, painel.id, cab);
  if (painel.tipo === 'area') return painelArea(ctx, painel.id, cab);
  if (painel.tipo === 'trilha') return painelTrilha(ctx, painel.id, cab);
  if (painel.tipo === 'bv') return painelBoasVindas(ctx, painel.id, cab);
  if (painel.tipo === 'avisos') return painelAvisos(ctx, ui || {}, painel.id);
  if (painel.tipo === 'opp') return painelOpp(ctx, painel.id);
  if (painel.tipo === 'edital') return painelEdital(ctx, painel.id);
  if (painel.tipo === 'no') return painelNo(ctx, painel.id);
  if (painel.tipo === 'dia') return painelDia(ctx, painel.id);
  if (painel.tipo === 'novo') return painelNovo(ctx, painel.id);
  if (painel.tipo === 'evento') return painelEvento(ctx, painel.id);
  if (painel.tipo === 'bloco') return painelBloco(ctx, painel.id);
  return '';
}
/* EOF:painel */
