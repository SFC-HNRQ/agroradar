// painel-cal.js — painéis do calendário: novo evento, evento, bloco de estudo.
import { esc, fmtBR, nomeDia } from '../core/util.js';
import { hhmm } from '../core/eventos.js';
import { kBotao, kChip } from '../ui/kit.js';

function cabCal(titulo, sub) { return '<div class="painel-h"><div><h2>' + esc(titulo) + '</h2>' + (sub ? '<p class="mut peq">' + sub + '</p>' : '') + '</div><button class="btn suave peq" data-act="fechar" aria-label="Fechar painel">Fechar</button></div>'; }

// Criar escrevendo: no PC fica acima do calendário; no celular, dentro de "Novo evento".
export function formRapido() {
  return '<form class="filtros rapido-f" data-form="rapido"><input class="rapido" type="text" name="texto" maxlength="120" placeholder="Escreva: prova 14h amanhã" aria-label="Criar evento digitando, por exemplo: aula seg 8h-10h semanal"><button class="btn" type="submit">Criar</button></form>';
}

export function painelNovo(ctx, id) {
  const [data, min, dur] = id.split('|'); const ini = min ? Number(min) : 9 * 60, durMin = Number(dur) > 0 ? Number(dur) : 60;
  return cabCal('Novo evento', esc(nomeDia(data) + ', ' + fmtBR(data))) + (ctx.mobile ? formRapido() + '<p class="mut peq rapido-ou">ou preencha</p>' : '') + '<form data-form="evento" class="form-ev"><label>Título<input type="text" name="titulo" required maxlength="120" autofocus></label>'
    + '<label>Data<input type="date" name="date" value="' + esc(data) + '" required></label><div class="par"><label>Início<input type="time" name="ini" value="' + hhmm(ini) + '"></label><label>Fim<input type="time" name="fim" value="' + hhmm(Math.min(ini + durMin, 1439)) + '"></label></div>'
    + '<label class="check"><input type="checkbox" name="diaInteiro"><span>Dia inteiro</span></label><label class="check"><input type="checkbox" name="repete"><span>Repete toda semana</span></label>'
    + '<label>Repete até (opcional)<input type="date" name="ate"></label><label>Tipo<select name="tipo"><option value="evento">Evento</option><option value="aula">Aula (o plano de estudo desvia)</option></select></label>'
    + '<p style="margin-top:12px"><button class="btn pri" type="submit">Criar evento</button></p></form>';
}

export function painelEvento(ctx, id) {
  const [ref, data] = id.split('|'); const ev = ctx.state.events.find(x => x.id === ref);
  if (!ev) return cabCal('Evento não encontrado');
  return cabCal(ev.titulo, esc(nomeDia(data) + ', ' + fmtBR(data))) + '<p>' + kChip(ev.tipo === 'aula' ? 'Aula' : 'Evento') + (ev.repete ? ' ' + kChip('toda semana', 'ac') : '') + (ev.origem === 'ics' ? ' ' + kChip('importado') : '') + '</p>'
    + '<dl class="kv" style="margin-top:12px"><dt>Horário</dt><dd>' + (ev.start != null ? hhmm(ev.start) + ' às ' + hhmm(ev.start + ev.dur) : 'dia inteiro') + '</dd>' + (ev.repete ? '<dt>Desde</dt><dd>' + fmtBR(ev.date) + (ev.ate ? ' até ' + fmtBR(ev.ate) : '') + '</dd>' : '') + '</dl>'
    + '<p style="margin-top:14px">' + kBotao(ev.repete ? 'Remover toda a série' : 'Remover evento', 'evento-del', { id: ev.id }, 'perigo') + '</p>' + (ev.repete ? '<p class="mut peq" style="margin-top:8px">Arraste na semana para mudar só o horário da série.</p>' : '');
}

export function painelBloco(ctx, id) {
  const b = ctx.state.plan.find(x => x.id === id); if (!b) return cabCal('Bloco não encontrado');
  const t = b.topicId && ctx.topicsById[b.topicId];
  return cabCal(t ? t.title : 'Simulado', esc(nomeDia(b.date) + ', ' + fmtBR(b.date)) + (b.start != null ? ' · ' + hhmm(b.start) : '')) + '<p>' + kChip(b.kind === 'simulado' ? 'Simulado' : b.kind === 'revisao' ? 'Revisão' : 'Estudo', 'ok') + ' ' + kChip(b.min + ' min') + (b.fixado ? ' ' + kChip('fixado', 'warn') : '') + (b.done ? ' ' + kChip('feito', 'ok') : '') + '</p>'
    + (t ? '<p class="mut" style="margin-top:10px">' + esc(t.discipline) + '</p>' : '') + '<p style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap">' + kBotao(b.done ? 'Reabrir' : 'Marcar como feito', 'feito', { id: b.id, kind: 'bloco', ref: '' }) + kBotao('Estudar agora', 'ir', { rota: 'estudar' }, b.done ? '' : 'pri') + (b.fixado ? kBotao('Soltar para o plano', 'bloco-desfixa', { id: b.id }) : '') + '</p>'
    + '<p class="mut peq" style="margin-top:10px">Arrastar o bloco na grade fixa o horário. O plano passa a desviar dele.</p>';
}
/* EOF:painel-cal */
