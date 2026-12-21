// simulado.js (telas) — banco de questões, importação por IA, prova cronometrada e correção.
import { esc } from '../core/util.js';
import { resumoDoBanco } from '../core/questoes.js';
import { kSecao, kBotao, kChip, kVazio } from '../ui/kit.js';

const LETRAS = 'ABCDE';
const fmtT = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.max(0, s % 60)).padStart(2, '0');

export function viewBanco(ctx, ui) {
  const r = resumoDoBanco(ctx.state, ctx.topicsById), ult = ctx.state.simulados.slice(-3).reverse();
  let h = '<p class="mut peq" style="margin-bottom:8px">Peça questões à sua IA com o prompt abaixo, cole o JSON aqui e treine em simulado. Questões geradas por IA podem ter gabarito errado: confira no seu material antes de confiar. Quem errar volta para a revisão espaçada.</p>';
  h += '<p style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">' + kBotao('Copiar prompt (10 questões)', 'qb-prompt', { n: 10 }) + kBotao('Prompt só do tópico que mais precisa', 'qb-prompt', { n: 10, foco: 1 }, 'suave') + '</p>';
  h += '<textarea id="json-questoes" placeholder=\'[{"topicId":"...","enunciado":"...","alternativas":["...","..."],"gabarito":0}]\'>' + esc(ui.jsonQuestoes || '') + '</textarea>';
  (ui.errosQuestoes || []).slice(0, 6).forEach(x => { h += '<p class="mut peq" style="color:var(--bad)">' + esc(x) + '</p>'; });
  h += '<p style="margin:8px 0">' + kBotao('Validar e importar', 'qb-importa', {}, 'pri') + '</p>';
  h += r.total ? '<p>' + kChip(r.total + ' questões no banco') + ' ' + r.porTopico.slice(0, 4).map(x => kChip((ctx.topicsById[x.id].title.slice(0, 28)) + ' · ' + x.n)).join(' ') + '</p>' : kVazio('Banco vazio', 'Importe as primeiras questões para liberar o simulado.');
  if (r.total) h += '<p style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:center">' + kBotao('Simulado de ' + Math.min(10, r.total) + ' questões', 'sim-inicia', { n: 10 }, 'pri') + kBotao('Limpar o banco', 'qb-limpa', {}, 'suave') + '<span class="mut peq">tempo: 2 min por questão</span></p>';
  if (ult.length) h += '<h3 style="margin-top:14px">Últimos simulados</h3>' + ult.map(s => '<div class="check"><span>' + s.date.split('-').reverse().join('/') + ' · ' + s.acertos + '/' + s.n + ' acertos · ' + fmtT(s.segundos) + '</span></div>').join('');
  return kSecao('Banco de questões e simulado', '<div class="card">' + h + '</div>');
}

function corrigido(ctx, ui) {
  const r = ui.sim.resultado, pct = Math.round(r.reg.acertos / Math.max(1, r.reg.n) * 100);
  let h = '<h1 style="margin-bottom:6px">Resultado do simulado</h1><p class="mut" style="margin-bottom:12px">' + r.reg.acertos + ' de ' + r.reg.n + ' (' + pct + '%) em ' + fmtT(r.reg.segundos) + '.' + (r.errados.length ? ' ' + r.errados.length + (r.errados.length === 1 ? ' tópico entrou' : ' tópicos entraram') + ' na revisão de hoje.' : ' Nenhum tópico para reforçar.') + '</p>';
  h += r.detalhe.map((d, i) => { const q = ctx.state.qbank.find(x => x.id === d.id); if (!q) return ''; const t = ctx.topicsById[q.topicId];
    return '<div class="card"><p class="mut peq">' + (i + 1) + ' · ' + esc(t ? t.title : '') + ' ' + kChip(d.acertou ? 'acertou' : d.resp === null ? 'em branco' : 'errou', d.acertou ? 'ok' : 'bad') + '</p><p style="margin:6px 0">' + esc(q.enunciado) + '</p>'
      + q.alternativas.map((a, k) => '<div class="check' + (k === q.gabarito ? ' feito' : '') + '"><span>' + LETRAS[k] + ') ' + esc(a) + (k === q.gabarito ? ' ✓ gabarito' : '') + (k === d.resp && !d.acertou ? ' ← sua resposta' : '') + '</span></div>').join('')
      + (q.comentario ? '<p class="mut peq" style="margin-top:6px">' + esc(q.comentario) + '</p>' : '') + '<p class="mut peq">Gabarito de origem IA, não conferido.</p></div>'; }).join('');
  return h + '<p style="margin-top:12px">' + kBotao('Voltar para Estudar', 'sim-sai', {}, 'pri') + '</p>';
}

export function viewSimulado(ctx, ui) {
  const s = ui.sim; if (s.resultado) return corrigido(ctx, ui);
  const q = ctx.state.qbank.find(x => x.id === s.ids[s.i]); if (!q) return '<p>Questão não encontrada.</p>' + kBotao('Sair', 'sim-sai', {});
  const t = ctx.topicsById[q.topicId], resp = s.resp[q.id];
  const nav = s.ids.map((id, k) => '<button type="button" class="btn peq' + (k === s.i ? ' pri' : '') + '" data-act="sim-vai" data-i="' + k + '" aria-label="Questão ' + (k + 1) + (s.resp[id] !== undefined ? ' respondida' : '') + '">' + (k + 1) + (s.resp[id] !== undefined ? '•' : '') + '</button>').join('');
  return '<h1 style="margin-bottom:6px">Simulado</h1><p class="mut" style="margin-bottom:10px">Questão ' + (s.i + 1) + ' de ' + s.ids.length + ' · tempo restante <b id="sim-cron" data-fim="' + s.fimEm + '">' + fmtT(Math.max(0, Math.round((s.fimEm - Date.now()) / 1000))) + '</b></p><div class="filtros" style="margin-bottom:10px">' + nav + '</div>'
    + '<div class="card"><p class="mut peq">' + esc(t ? t.title : '') + '</p><p style="margin:8px 0;font-size:1.05rem">' + esc(q.enunciado) + '</p>'
    + q.alternativas.map((a, k) => '<button type="button" class="btn alt' + (resp === k ? ' pri' : '') + '" style="display:block;width:100%;text-align:left;margin:6px 0" data-act="sim-resp" data-q="' + esc(q.id) + '" data-k="' + k + '">' + LETRAS[k] + ') ' + esc(a) + '</button>').join('') + '</div>'
    + '<p style="display:flex;gap:8px;margin-top:12px">' + (s.i > 0 ? kBotao('Anterior', 'sim-vai', { i: s.i - 1 }) : '') + (s.i < s.ids.length - 1 ? kBotao('Próxima', 'sim-vai', { i: s.i + 1 }, 'pri') : '') + kBotao('Entregar', 'sim-entrega', {}, s.i === s.ids.length - 1 ? 'pri' : '') + kBotao('Abandonar', 'sim-sai', {}, 'suave') + '</p>';
}
/* EOF:simulado */
