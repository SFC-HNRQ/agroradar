// mapa-modos.js — o painel ao lado do mapa: "você está aqui", destino com rota e o conteúdo de cada lente.
import { esc, fmtBR } from '../core/util.js';
import { kBotao, kVazio } from '../ui/kit.js';
import { spArea } from '../ui/sprites-mapa.js';
import { NOME_CAT, COR_CAT } from './mapa-svg.js';

export const LENTES = [
  ['explorar', 'Visão geral', 'Áreas, oportunidades e o que você domina.'],
  ['lacunas', 'Onde estudar', 'Onde estudar rende mais: o que o mercado procura e você ainda não domina.'],
  ['tempo', 'Prazos', 'Quais campos abrem ou fecham primeiro.'],
  ['habilidades', 'Habilidades', 'Qual habilidade treinar para chegar a mais campos.']
];

export const horasTxt = m => m < 60 ? m + ' min' : (m / 60).toFixed(m % 60 ? 1 : 0).replace('.', ',') + ' h';

function blocoVoce(ctx, d) {
  const n = d.voce && ctx.nodesById[d.voce];
  let h = '<div class="lado-bloco"><p class="mut peq">Você está aqui</p>' + (n ? '<p class="lado-no">' + spArea(n.cluster, 2) + ' <a href="#" data-act="mapa-no" data-id="' + esc(n.id) + '">' + esc(n.short) + '</a></p>' : '<p class="mut">Estude um tópico para aparecer no mapa.</p>');
  const dest = ctx.state.destino && ctx.nodesById[ctx.state.destino];
  if (!dest) return h + '<p class="mut peq" style="margin-top:8px">Escolha um destino: clique num campo e use "Tornar destino". A rota aparece como uma linha de metrô.</p></div>';
  const r = d.rota;
  h += '<p class="mut peq" style="margin-top:10px">Destino</p><p class="lado-no">' + spArea(dest.cluster, 2) + ' <b>' + esc(dest.short) + '</b></p>';
  if (!r || r.semCaminho) return h + '<p class="mut peq">Sem ligação com os campos em que você já tem base.</p></div>';
  h += '<ol class="metro-lista">' + r.caminho.map(id => '<li><a href="#" data-act="mapa-no" data-id="' + esc(id) + '">' + esc(ctx.nodesById[id].short) + '</a></li>').join('') + '</ol>';
  h += '<p class="peq">' + horasTxt(r.minutos) + ' para a base · ' + r.topicos.length + ' tópicos</p>' + (dest.cluster === 'estado' ? '<p class="mut peq">É só o começo: concurso desse porte pede bem mais horas, com edital e provas antigas.</p>' : '');
  return h + '<p style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">' + (r.topicos.length ? kBotao('Pôr no plano', 'rota-plano', { id: dest.id }, 'pri peq') : '') + kBotao('Tirar destino', 'mapa-destino', { id: dest.id }, 'suave peq') + '</p></div>';
}

function contagens(ctx, d) {
  const c = { concurso: 0, estagio: 0, universidade: 0 };
  Object.keys(d.sats).forEach(k => { if (k[0] !== 'o') return; const o = ctx.oppsById[k.split(':')[1]]; if (o) c[o.categoria]++; });
  return '<div class="lado-bloco cats">' + Object.keys(c).map(k => '<a href="#" data-act="mapa-cat" data-v="' + k + '" style="--c:' + COR_CAT[k] + '"><b>' + c[k] + '</b><span>' + NOME_CAT[k] + '</span></a>').join('') + '</div>';
}

function listaLacunas(ctx, d) {
  if (!d.lac.length) return kVazio('Sem dados', 'Nenhum campo tem vagas abertas ligadas.');
  return '<ol class="rank">' + d.lac.slice(0, 7).map((l, i) => '<li><a href="#" data-act="mapa-no" data-id="' + esc(l.id) + '"><b>' + (i + 1) + '. ' + esc(l.titulo) + '</b></a><span class="mut peq">' + l.opps + ' vagas' + (l.alvo ? ' · num alvo' : '') + ' · domínio ' + Math.round(l.dom * 100) + '% · faltam ' + horasTxt(l.min) + '</span></li>').join('') + '</ol>';
}
function listaHab(ctx, ui, d) {
  return '<ol class="rank">' + d.hab.slice(0, 8).map(s => '<li><a href="#" data-act="mapa-skill" data-v="' + esc(s.skill) + '"' + (ui.mapaSkill === s.skill ? ' style="color:var(--ac)"' : '') + '><b>' + esc(s.nome) + '</b></a><span class="mut peq">abre ' + s.nos.length + ' campos · sua força ' + Math.round(s.forca * 100) + '%</span></li>').join('') + '</ol>';
}
function listaTempo(ctx, d) {
  const itens = Object.keys(d.tempo).map(id => Object.assign({ id: id }, d.tempo[id])).sort((a, b) => a.dias - b.dias);
  if (!itens.length) return kVazio('Sem datas', 'Nenhuma vaga aberta tem data de abertura ou prazo.');
  return '<ol class="rank">' + itens.slice(0, 8).map(t => '<li><a href="#" data-act="mapa-no" data-id="' + esc(t.id) + '"><b>' + esc(ctx.nodesById[t.id].short) + '</b></a><span class="mut peq">' + (t.tipo === 'abre' ? 'abre ' : 'fecha ') + fmtBR(t.data) + ' · ' + esc(t.org) + '</span></li>').join('') + '</ol>';
}

export function lateral(ctx, ui, d) {
  const m = LENTES.find(x => x[0] === ui.mapaModo) || LENTES[0];
  let h = blocoVoce(ctx, d) + contagens(ctx, d);
  if (ui.mapaModo === 'explorar') return h;
  h += '<div class="lado-bloco"><h3>' + m[1] + '</h3><p class="mut peq" style="margin-bottom:8px">' + m[2] + '</p>';
  if (ui.mapaModo === 'lacunas') h += listaLacunas(ctx, d);
  else if (ui.mapaModo === 'habilidades') h += listaHab(ctx, ui, d);
  else if (ui.mapaModo === 'tempo') h += listaTempo(ctx, d);
  return h + '</div>';
}
/* EOF:mapa-modos */
