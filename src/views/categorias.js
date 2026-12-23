// categorias.js — as 3 categorias do radar: concursos, estágios em empresas e universidade.
import { esc, fmtBR, diasTxt, semAcento, diasPrazo } from '../core/util.js';
import { PROFILE } from '../data/catalog.js';
import { CATEGORIAS_RADAR, PORTAIS_RADAR, SUBTIPOS_UNIV } from '../data/radar.js';
import { situacaoAgora, encaixeFormatura, mesNoCiclo, etapaConcurso, ETAPAS_CONCURSO, subtipoUniv, NOMES_MES } from '../core/radar-calc.js';
import { aderencia } from '../core/score.js';
import { spBarra } from '../ui/sprites.js';
import { kChip, kSecao, kBotao, kVazio } from '../ui/kit.js';

const FECHADO_R = ['Encerrada', 'Descartada'];
const SIT = { aberta: ['Aberta agora', 'ok'], 'em-breve': ['Abre em breve', 'ac'], fechada: ['Ciclo fechado', ''], 'sem-data': ['Sem data', ''] };
const mesFormatura = () => NOMES_MES[Number(PROFILE.graduationIso.slice(5, 7)) - 1] + '/' + PROFILE.graduationIso.slice(0, 4);

function chipsDaOpp(ctx, o) {
  const c = o.espera ? [kChip('em espera')] : [], sit = situacaoAgora(o, ctx.hoje);
  if (o.categoria === 'concurso') { const et = etapaConcurso(o, ctx.hoje); c.push(kChip(et === 'encerrado' ? 'Encerrado' : ETAPAS_CONCURSO[et] || et, et === 'aberto' ? 'ok' : et === 'abre-em-breve' ? 'ac' : et === 'pedido' || et === 'previsto' ? 'ac' : '')); }
  else c.push(kChip(SIT[sit][0], SIT[sit][1]));
  if (o.deadline) { const d = diasPrazo(o, ctx.hoje, ctx.agora); if (d >= 0) c.push(kChip('inscrição ' + diasTxt(d), d <= 7 ? 'warn' : '')); }
  if (o.examDate && o.examDate >= ctx.hoje) c.push(kChip('prova ' + fmtBR(o.examDate)));
  const enc = encaixeFormatura(o);
  if (enc === 'sim') c.push(kChip('encaixa com ' + mesFormatura(), 'ok'));
  if (enc === 'nao') c.push(kChip('não encaixa com ' + mesFormatura()));
  if (o.categoria === 'concurso' && o.requiresCREA) c.push(kChip('CREA na posse'));
  if (o.verificationStatus !== 'verificado') c.push(kChip('hipótese: conferir', 'warn'));
  return c.join(' ');
}

export function cartaoRadar(ctx, o) {
  const ad = aderencia(o, ctx.state.weights).total;
  return '<div class="rcard" data-act="painel" data-tipo="opp" data-id="' + esc(o.id) + '" tabindex="0" role="button">'
    + '<div class="rcard-t"><b>' + esc(o.org) + '</b></div>'
    + '<p class="mut peq">' + esc(o.role) + (o.city ? ' · ' + esc(o.city) : '') + '</p>' + (o.payDisplay ? '<p class="rcard-pay">' + esc(o.payDisplay) + '</p>' : '')
    + '<div class="rcard-c">' + chipsDaOpp(ctx, o) + '</div>'
    + (o.pitch ? '<p class="rcard-p">' + esc(o.pitch) + '</p>' : '')
    + '<div class="rcard-ad" title="Encaixe com seu perfil">' + spBarra(ad / 100, 5) + '<span class="peq mut">' + ad + '</span></div></div>';
}

// Calendário do ano: uma linha por programa com ciclo; o mês atual fica marcado.
function calendarioCiclos(ctx, lista) {
  const comCiclo = lista.filter(o => o.ciclo && o.ciclo.abre);
  if (!comCiclo.length) return '';
  const mAt = Number(ctx.hoje.slice(5, 7));
  let h = '<div class="ciclos" role="table" aria-label="Quando cada programa costuma abrir"><div class="ciclos-l cab" role="row"><span role="columnheader">Programa</span>' + NOMES_MES.map((m, i) => '<span role="columnheader" class="' + (i + 1 === mAt ? 'agora' : '') + '" aria-label="' + m + '">' + (ctx.mobile ? m[0].toUpperCase() : m) + '</span>').join('') + '</div>';
  const nomes = {}, rot = o => { const b = o.org.split(/ [—–(]| \(/)[0].trim(); return b; };
  comCiclo.forEach(o => { const b = rot(o); nomes[b] = (nomes[b] || 0) + 1; });
  const rotulo = o => { if (o.curto) return o.curto; const b = rot(o); return nomes[b] > 1 ? b + (o.kind === 'trainee' ? ' · trainee' : o.categoria === 'estagio' && o.kind === 'empregador-alvo' ? ' · estágio' : ' · ' + (o.city || '').split('/')[0]) : b; };
  comCiclo.sort((a, b) => a.ciclo.abre - b.ciclo.abre).forEach(o => {
    const enc = encaixeFormatura(o);
    h += '<div class="ciclos-l" role="row"><span role="rowheader"><a href="#" data-act="painel" data-tipo="opp" data-id="' + esc(o.id) + '" title="' + esc(o.ciclo.nota || '') + '">' + esc(rotulo(o)) + '</a></span>'
      + NOMES_MES.map((m, i) => '<span role="cell" aria-label="' + m + (mesNoCiclo(o.ciclo, i + 1) ? ': costuma abrir' : '') + '" class="' + (mesNoCiclo(o.ciclo, i + 1) ? 'on ' + (enc === 'nao' ? 'nao' : enc === 'sim' ? 'sim' : 'talvez') : '') + (i + 1 === mAt ? ' agora' : '') + '"></span>').join('') + '</div>';
  });
  return h + '</div><p class="mut peq ciclos-leg"><i class="sim"></i> encaixa com ' + mesFormatura() + ' <i class="talvez"></i> sem regra de formatura (conferir) <i class="nao"></i> não encaixa · a coluna marcada é o mês atual</p>';
}

function portais(cat) {
  return kSecao('Onde procurar mais', '<div class="portais">' + PORTAIS_RADAR[cat].map(p => '<a class="portal" href="' + esc(p.url) + '" target="_blank" rel="noopener">' + esc(p.nome) + ' ↗</a>').join('') + '</div><p class="mut peq" style="margin-top:6px">Achou algo? Cole o anúncio na Caixa: a ficha entra conferida no radar.</p>');
}

function grupos(ctx, ui, cat, todas) {
  const g = [], lista = todas.filter(o => !o.espera), espera = todas.filter(o => o.espera);
  if (cat === 'concurso') {
    const por = k => lista.filter(o => etapaConcurso(o, ctx.hoje) === k);
    g.push(['Inscrições abertas', por('aberto')], ['Abrem em breve', por('abre-em-breve')], ['Previstos, pedidos e autorizados', lista.filter(o => ['previsto', 'pedido', 'autorizado', 'banca'].indexOf(etapaConcurso(o, ctx.hoje)) >= 0)], ['Sem previsão (acompanhar)', por('sem-previsao')], ['Encerrados', por('encerrado')]);
  } else if (cat === 'estagio') {
    const por = k => lista.filter(o => situacaoAgora(o, ctx.hoje) === k);
    g.push(['Abertos agora', por('aberta')], ['Abrem em breve', por('em-breve')], ['Ciclo fechado: volta a abrir', por('fechada')], ['Empresas para acompanhar', por('sem-data')]);
  } else {
    Object.keys(SUBTIPOS_UNIV).forEach(k => g.push([SUBTIPOS_UNIV[k], lista.filter(o => subtipoUniv(o) === k)]));
  }
  const emEspera = espera.length ? '<details class="vinc espera" id="espera-' + cat + '"><summary>Em espera (' + espera.length + ')</summary><div class="vinc-c"><p class="mut peq">Você deixou para depois. Não aparecem em Hoje nem nos avisos.</p><div class="rgrid">' + espera.map(o => cartaoRadar(ctx, o)).join('') + '</div></div></details>' : '';
  return g.filter(x => x[1].length).map((x, i) => {
    const fechado = (x[0] === 'Encerrados' || x[0] === 'Empresas para acompanhar') && !ui.radarTudo;
    return kSecao(x[0] + ' (' + x[1].length + ')', fechado ? '<p class="mut peq">' + kBotao('Mostrar', 'radar-tudo', {}, 'suave peq') + '</p>' : '<div class="rgrid">' + x[1].map(o => cartaoRadar(ctx, o)).join('') + '</div>');
  }).join('') + emEspera;
}

export function viewCategoria(ctx, ui, cat) {
  const info = CATEGORIAS_RADAR.find(c => c.id === cat);
  const q = semAcento(ui.busca || '');
  let lista = ctx.opps.filter(o => o.categoria === cat && !o.arquivada && FECHADO_R.indexOf(o.status) < 0);
  if (q) lista = lista.filter(o => semAcento(o.org + ' ' + o.role + ' ' + (o.city || '') + ' ' + (o.track || '')).indexOf(q) >= 0);
  if (ui.soEncaixa) lista = lista.filter(o => encaixeFormatura(o) !== 'nao');
  const abertas = lista.filter(o => !o.espera).filter(o => cat === 'concurso' ? etapaConcurso(o, ctx.hoje) === 'aberto' : situacaoAgora(o, ctx.hoje) === 'aberta').length;
  const breve = lista.filter(o => situacaoAgora(o, ctx.hoje) === 'em-breve').length;
  let h = '<div class="rtopo"><p class="mut">' + esc(info.desc) + '</p><div class="rnums"><span><b>' + abertas + '</b> abertas agora</span>' + (cat !== 'concurso' ? '<span><b>' + breve + '</b> abrem em breve</span>' : '') + '<span><b>' + lista.length + '</b> no radar</span></div></div>';
  h += '<div class="filtros"><input type="text" id="busca" data-input="busca" placeholder="' + (ctx.mobile ? 'Buscar nesta categoria' : 'Buscar nesta categoria (atalho: /)') + '" aria-label="Buscar nesta categoria" value="' + esc(ui.busca || '') + '" style="flex:1;min-width:200px">'
    + (cat !== 'concurso' ? '<label class="peq mut marca-l"><input type="checkbox" data-change="so-encaixa"' + (ui.soEncaixa ? ' checked' : '') + '> só o que encaixa com ' + mesFormatura() + '</label>' : '')
    + (cat === 'concurso' ? kBotao('Editais de estudo', 'alvos-sub', { sub: 'editais' }, 'suave peq') + kBotao('Prontidão', 'alvos-sub', { sub: 'prontidao' }, 'suave peq') : '')
    + kBotao('Triar uma por uma', 'alvos-sub', { sub: 'triagem' }, 'suave peq') + '</div>';
  if (cat !== 'concurso') h += kSecao(cat === 'estagio' ? 'Calendário dos programas' : 'Calendário da universidade', calendarioCiclos(ctx, lista));
  h += grupos(ctx, ui, cat, lista) || kVazio('Nada encontrado', 'Tente outro termo ou tire o filtro.');
  return h + portais(cat);
}
/* EOF:categorias */
