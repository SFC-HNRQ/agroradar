// simulado.js (telas) — banco de questões, importação por IA, prova cronometrada em tela cheia e correção.
import { esc } from '../core/util.js';
import { resumoDoBanco } from '../core/questoes.js';
import { achaQuestao } from '../core/aulas.js';
import { restanteProva, relogioProva } from '../core/prova.js';
import { kBotao, kChip } from '../ui/kit.js';
import { resultadoDaProva } from './prova.js';

const LETRAS = 'ABCDEF';
const fmtT = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.max(0, s % 60)).padStart(2, '0');

export function viewBanco(ctx, ui) {
  const r = resumoDoBanco(ctx.state, ctx.topicsById), ult = ctx.state.simulados.slice(-3).reverse();
  let h = '<p class="mut peq" style="margin-bottom:8px">Para os tópicos que ainda não têm questão pronta, copie o prompt, leve para a sua IA e cole a resposta aqui. Elas entram no treino e no simulado marcadas como não conferidas, porque IA erra gabarito.</p>';
  h += '<p style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">' + kBotao('Copiar prompt (10 questões)', 'qb-prompt', { n: 10 }) + kBotao('Prompt só do tópico que mais precisa', 'qb-prompt', { n: 10, foco: 1 }, 'suave') + '</p>';
  h += '<textarea id="json-questoes" placeholder=\'[{"topicId":"...","enunciado":"...","alternativas":["...","..."],"gabarito":0}]\'>' + esc(ui.jsonQuestoes || '') + '</textarea>';
  (ui.errosQuestoes || []).slice(0, 6).forEach(x => { h += '<p class="mut peq" style="color:var(--bad)">' + esc(x) + '</p>'; });
  h += '<p style="margin:8px 0">' + kBotao('Validar e importar', 'qb-importa', {}, 'pri') + '</p>';
  h += r.total ? '<p>' + kChip(r.total + ' questões no banco') + ' ' + r.porTopico.slice(0, 4).map(x => kChip((ctx.topicsById[x.id].title.slice(0, 28)) + ' · ' + x.n)).join(' ') + '</p>' : '';
  if (r.total) h += '<p style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:center">' + kBotao('Limpar o banco', 'qb-limpa', {}, 'suave') + '</p>';
  if (ult.length) h += '<h3 style="margin-top:14px">Últimos simulados</h3>' + ult.map(s => '<div class="check"><span>' + s.date.split('-').reverse().join('/') + ' · ' + s.acertos + '/' + s.n + ' acertos · ' + fmtT(s.segundos) + '</span></div>').join('');
  return '<div class="card">' + h + '</div>';
}

const casca = (rotulo, corpo) => '<div class="sessao treino" role="dialog" aria-modal="true" aria-label="' + esc(rotulo) + '">' + corpo + '</div>';

// Uma questão já corrigida: a certa em destaque, a sua marcada e o porquê.
export function questaoCorrigida(ctx, d, i) {
  const q = achaQuestao(ctx.state, d.id); if (!q) return ''; const t = ctx.topicsById[q.topicId];
  return '<div class="card"><p class="mut peq">' + (i + 1) + ' · ' + esc(t ? t.title : '') + ' ' + kChip(d.acertou ? 'acertou' : d.resp === null ? 'em branco' : 'errou', d.acertou ? 'ok' : 'bad') + '</p><p style="margin:6px 0">' + esc(q.enunciado) + '</p>'
    + '<ul class="sim-g">' + q.alternativas.map((a, k) => '<li' + (k === q.gabarito ? ' class="certa"' : k === d.resp ? ' class="errada"' : '') + '>' + LETRAS[k] + ') ' + esc(a) + (k === q.gabarito ? ' <b>certa</b>' : k === d.resp ? ' <b>sua resposta</b>' : '') + '</li>').join('') + '</ul>'
    + (q.comentario ? '<p class="mut peq" style="margin-top:6px">' + esc(q.comentario) + '</p>' : '') + '<p class="mut peq">' + (q.conferida ? esc(q.ref || '') : 'Questão da sua IA, não conferida.') + '</p></div>';
}

function corrigido(ctx, ui) {
  const r = ui.sim.resultado, pct = Math.round(r.reg.acertos / Math.max(1, r.reg.n) * 100);
  return casca('Resultado do simulado', '<div class="tr-c"><header class="ses-h"><h1>Resultado do simulado</h1></header><p class="mut" style="margin:6px 0 12px">' + r.reg.acertos + ' de ' + r.reg.n + ' (' + pct + '%) em ' + fmtT(r.reg.segundos) + '.' + (r.errados.length ? ' ' + r.errados.length + (r.errados.length === 1 ? ' tópico entrou' : ' tópicos entraram') + ' na revisão de hoje.' : ' Nenhum tópico para reforçar.') + '</p>'
    + r.detalhe.map((d, i) => questaoCorrigida(ctx, d, i)).join('') + '<p class="tr-pe">' + kBotao('Voltar para Estudar', 'sim-sai', {}, 'pri') + '</p></div>');
}

function grade(ctx, s, ed) {
  const feitas = s.ids.filter(id => s.resp[id] !== undefined).length, brancas = s.ids.length - feitas, marcadas = s.ids.filter(id => s.marca[id]).length;
  const bot = k => { const id = s.ids[k], f = s.resp[id] !== undefined, m = !!s.marca[id]; return '<button type="button" class="pv-n' + (f ? ' f' : '') + (m ? ' m' : '') + (k === s.i ? ' on' : '') + '" data-act="sim-vai" data-i="' + k + '" aria-label="Questão ' + (k + 1) + (f ? ', respondida' : ', em branco') + (m ? ', marcada para rever' : '') + '">' + (k + 1) + '</button>'; };
  const grupos = []; s.ids.forEach((id, k) => { const nome = ed ? ed.programa[s.mapa[id]].disc : ''; if (!grupos.length || grupos[grupos.length - 1][0] !== nome) grupos.push([nome, []]); grupos[grupos.length - 1][1].push(k); });
  return '<h2>Suas respostas</h2><p class="mut">' + feitas + (feitas === 1 ? ' respondida' : ' respondidas') + ' · ' + brancas + ' em branco' + (marcadas ? ' · ' + marcadas + ' para rever' : '') + '</p>'
    + grupos.map(g => (g[0] ? '<h3 class="pv-m">' + esc(g[0]) + '</h3>' : '') + '<div class="pv-g">' + g[1].map(bot).join('') + '</div>').join('')
    + (brancas ? '<p class="mut peq" style="margin-top:14px">Questão em branco conta como erro na nota.</p>' : '') + '<p class="tr-pe sim-pe">' + kBotao('Voltar', 'sim-grade', {}) + kBotao('Entregar', 'sim-entrega', {}, 'pri') + '</p>';
}

export function viewSimulado(ctx, ui) {
  const s = ui.sim, ed = s.edital && ctx.editaisById[s.edital]; if (s.resultado) return ed && s.resultado.reg.prova ? resultadoDaProva(ctx, ui, ed) : corrigido(ctx, ui);
  const id = s.ids[s.i], q = achaQuestao(ctx.state, id), falta = restanteProva(s, Date.now()), feitas = s.ids.filter(x => s.resp[x] !== undefined).length;
  const topo = '<header class="ses-h"><span class="mut peq">Questão ' + (s.i + 1) + ' de ' + s.ids.length + '</span>' + (falta === null ? '<span class="mut peq">sem relógio</span>' : '<b class="ses-cron" id="sim-cron" data-fim="' + s.fimEm + '">' + relogioProva(falta) + '</b>') + kBotao('Pausar', 'sim-fora', {}, 'suave peq') + '</header>';
  if (s.acabou) return casca('O tempo acabou', topo + '<div class="ses-c"><h2>O tempo acabou</h2><p class="mut">Você respondeu ' + feitas + ' de ' + s.ids.length + '. Na prova real, o fiscal recolheria agora.</p><p class="ses-b">' + kBotao('Terminar sem relógio', 'sim-livre', {}) + kBotao('Entregar', 'sim-entrega', {}, 'pri') + '</p></div>');
  const barra = '<div class="ses-barra tr-barra"><i style="width:' + Math.round(feitas / s.ids.length * 100) + '%"></i></div>';
  if (s.grade) return casca('Suas respostas', topo + '<div class="tr-c">' + barra + grade(ctx, s, ed) + '</div>');
  if (!q) return casca('Simulado', topo + '<p class="mut">Questão não encontrada.</p>');
  const t = ctx.topicsById[q.topicId], r = s.resp[id], ult = s.i === s.ids.length - 1;
  return casca('Simulado', topo + '<div class="tr-c">' + barra + '<p class="mut peq">' + esc(ed ? ed.programa[s.mapa[id]].disc : t ? t.title : '') + '</p><h2 id="tr-q">' + esc(q.enunciado) + '</h2>'
    + '<ol class="tr-as">' + q.alternativas.map((a, k) => '<li><button type="button" class="tr-a' + (r === k ? ' sel' : '') + '" aria-pressed="' + (r === k) + '" data-act="sim-resp" data-q="' + esc(id) + '" data-k="' + k + '"><i aria-hidden="true">' + LETRAS[k] + '</i><span>' + esc(a) + '</span></button></li>').join('') + '</ol>'
    + '<p style="margin-top:14px">' + kBotao(s.marca[id] ? 'Marcada para rever' : 'Marcar para rever', 'sim-marca', {}, s.marca[id] ? 'peq' : 'suave peq') + '</p>'
    + '<p class="tr-pe sim-pe">' + (s.i > 0 ? kBotao('Anterior', 'sim-vai', { i: s.i - 1 }) : '') + kBotao('Todas', 'sim-grade', {}, ult ? 'pri' : '') + (ult ? '' : kBotao('Próxima', 'sim-vai', { i: s.i + 1 }, 'pri')) + '</p></div>');
}
/* EOF:simulado */
