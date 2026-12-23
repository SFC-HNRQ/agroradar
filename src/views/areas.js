// areas.js (tela) — áreas de concentração: escolher até 3 focos, ver como anda cada uma e abrir a folha da área.
import { esc, fmtCurto } from '../core/util.js';
import { areasOrdenadas, resumoDaArea } from '../core/areas.js';
import { focosDe, MAX_FOCOS } from '../core/foco.js';
import { estagio } from '../core/mastery.js';
import { todosCursos, estadoDoCurso } from '../core/cursos.js';
import { spArea } from '../ui/sprites-mapa.js';
import { spEstagio } from '../ui/sprites.js';
import { kBotao, kChip, kPct } from '../ui/kit.js';
import { chipAula } from './aula.js';
import { horasTxt } from './mapa-modos.js';
import { viewAssuntos } from './assuntos.js';

const botaoFoco = r => '<button type="button" class="btn foco-b" data-act="foco-area" data-id="' + esc(r.area.id) + '" aria-pressed="' + r.foco + '" aria-label="' + (r.foco ? 'Em foco: ' : 'Focar: ') + esc(r.area.short) + '">' + (r.foco ? 'Em foco' : 'Focar') + '</button>';
const barraArea = r => '<span class="ar-bar" style="--c:' + r.area.color + '"><i style="width:' + Math.max(r.dom > 0 ? 3 : 0, Math.round(r.dom * 100)) + '%"></i></span>';

export function viewAreas(ctx, ui) {
  if (ui.assQuadro) return '<p style="margin-bottom:10px">' + kBotao('Voltar às áreas', 'areas-quadro', { v: '' }, '') + '</p>' + viewAssuntos(ctx, ui);
  const l = areasOrdenadas(ctx), n = focosDe(ctx).length;
  return '<p class="mut ar-i">' + (n ? n + ' de ' + MAX_FOCOS + ' áreas em foco. Elas puxam a sua trilha, o Hoje e a ordem do Radar.' : 'Escolha até ' + MAX_FOCOS + ' áreas de foco. Elas puxam a sua trilha, o Hoje e a ordem do Radar.') + '</p>'
    + '<ul class="ar-l">' + l.map(r => '<li class="ar' + (r.foco ? ' foco' : '') + '"><button type="button" class="ar-b" data-act="painel" data-tipo="area" data-id="' + esc(r.area.id) + '">' + spArea(r.area.id, 3) + '<span class="ar-t"><b>' + esc(r.area.short) + '</b><span class="mut peq">' + r.vagas.length + (r.vagas.length === 1 ? ' vaga' : ' vagas') + ' · ' + r.firmes + ' de ' + r.topicos + ' firmes</span>' + barraArea(r) + '</span></button>' + botaoFoco(r) + '</li>').join('') + '</ul>'
    + '<p class="ar-q">' + kBotao('Ver todos os tópicos em quadro', 'areas-quadro', { v: '1' }, 'suave') + '</p>';
}

export function painelArea(ctx, id, cab) {
  const r = resumoDaArea(ctx, id); if (!r) return cab('Não encontrada');
  let h = cab(r.area.name, esc(r.area.desc));
  h += '<div class="ar-n"><span><b>' + kPct(r.dom) + '</b>domínio</span><span><b>' + horasTxt(r.faltaMin) + '</b>de base por estudar</span><span><b>' + r.vagas.length + '</b>' + (r.vagas.length === 1 ? 'vaga' : 'vagas') + '</span></div><p>' + botaoFoco(r) + '</p>';
  if (r.proximo) h += '<h3>Comece por aqui</h3><div class="card ar-px"><b>' + esc(r.proximo.title) + '</b><p class="tp-b">' + kBotao('Estudar 25 min', 'sessao-ini', { id: r.proximo.id, min: 25 }, 'pri') + kBotao('Ver tópico', 'painel', { tipo: 'topico', id: r.proximo.id }, 'suave') + '</p></div>';
  h += '<h3>Campos e tópicos</h3>' + r.campos.map(c => '<details class="vinc" id="ar-' + esc(c.no.id) + '"><summary><span class="ar-c">' + esc(c.no.short) + '</span><span class="mut peq">' + kPct(c.dom) + '</span></summary><div class="vinc-c"><p class="peq">' + esc(c.no.whatYouDo) + ' <a href="#" data-act="mapa-no" data-id="' + esc(c.no.id) + '">Salário e detalhes</a></p><ul class="tp-t">' + c.topicos.map(t => linhaTopico(ctx, t)).join('') + '</ul></div></details>').join('');
  if (r.vagas.length) h += '<h3>Vagas que mais combinam</h3><ul class="tp-l">' + r.vagas.slice(0, 5).map(v => '<li><a href="#" data-act="painel" data-tipo="opp" data-id="' + esc(v.o.id) + '">' + esc(v.o.org) + '</a><span class="mut peq">' + (v.o.deadline && v.o.deadline >= ctx.hoje ? 'até ' + fmtCurto(v.o.deadline) + ' · ' : '') + v.ad + '</span></li>').join('') + '</ul>';
  if (r.trilhas.length) h += '<h3>Trilhas desta área</h3><ul class="tp-l">' + r.trilhas.map(x => '<li><a href="#" data-act="painel" data-tipo="trilha" data-id="' + esc(x.trilha.id) + '">' + esc(x.trilha.titulo) + '</a><span class="mut peq">' + kPct(x.progresso) + '</span></li>').join('') + '</ul>';
  const areasCurso = new Set(r.trilhas.reduce((l, x) => l.concat(x.trilha.areas.slice(0, 2)), [])), cs = todosCursos(ctx.state).filter(c => areasCurso.has(c.area) && estadoDoCurso(ctx.state, c.id) !== 'feito').sort((a, b) => (b.nota || 0) - (a.nota || 0)).slice(0, 3);
  if (cs.length) h += '<h3>Cursos que ajudam</h3><ul class="tp-l">' + cs.map(c => '<li><a href="#" data-act="curso-ver" data-q="' + esc(c.titulo) + '">' + esc(c.titulo) + '</a>' + kChip(c.org.slice(0, 24)) + '</li>').join('') + '</ul>';
  return h;
}

export function linhaTopico(ctx, t) {
  return '<li><button type="button" data-act="painel" data-tipo="topico" data-id="' + esc(t.id) + '">' + spEstagio(estagio(ctx.state, t.id, ctx.hoje), 2) + '<span>' + esc(t.title) + '</span>' + chipAula(t.id) + '</button></li>';
}
/* EOF:areas */
