// revisao.js — assistente de revisão semanal (domingo, ~10 min), em 5 passos.
import { esc, fmtBR, diasTxt } from '../core/util.js';
import { PASSOS, dadosDaRevisao } from '../core/revisao.js';
import { missoesDaSemana, jogoLigado } from '../core/jogo.js';
import { kChip, kBotao, kSecao, kAviso } from '../ui/kit.js';

const hrsRv = m => (m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60 ? (m % 60) + ' min' : '') : m + ' min').trim();

function passo0(d) {
  let h = '<p>' + (d.caixa.n ? kChip(d.caixa.n + ' fichas aguardando conferência', 'warn') : kChip('Caixa vazia', 'ok')) + ' ' + (d.caixa.rascunhos ? kChip(d.caixa.rascunhos + ' rascunhos do feed', '') : '') + ' ' + (d.caixa.velhas ? kChip(d.caixa.velhas + ' vagas conferidas há mais de 30 dias', 'warn') : '') + '</p>';
  h += '<p class="mut peq" style="margin:8px 0">Abra cada link oficial e marque Conferida ou Descartar. Se ainda não pesquisou vagas novas, copie o prompt da Caixa e rode na sua IA.</p>';
  return h + '<p>' + kBotao('Abrir a Caixa', 'ir', { rota: 'alvos', sub: 'caixa' }) + '</p>';
}
function passo1(d) {
  let h = '';
  d.quadro.alertas.forEach(a => { h += kAviso(a.o.org + ': prazo ' + diasTxt(a.dias) + ' (' + a.o.status + ').', 'warn'); });
  d.quadro.encerrar.slice(0, 5).forEach(o => { h += '<div class="aviso">' + esc(o.org) + ': prazo passou há mais de 7 dias. ' + kBotao('Encerrar', 'sug-encerrar', { id: o.id }) + ' ' + kBotao('Arquivar', 'arquivar', { id: o.id }) + '</div>'; });
  if (!d.quadro.alertas.length && !d.quadro.encerrar.length) h += '<p class="mut">Nenhum prazo curto nem cartão vencido.</p>';
  h += '<h3 style="margin-top:12px">Em Preparando (' + d.quadro.preparando.length + '/5)</h3>' + (d.quadro.preparando.map(o => '<div class="check"><span>' + esc(o.org) + (o.deadline ? ' <span class="mut peq">prazo ' + fmtBR(o.deadline) + '</span>' : '') + '</span></div>').join('') || '<p class="mut peq">Nada em preparação. Mova um cartão do Radar se houver uma vaga que vale o esforço.</p>');
  return h + '<p style="margin-top:10px">' + kBotao('Abrir o Quadro', 'ir', { rota: 'alvos', sub: 'quadro' }) + '</p>';
}
function passo2(d) {
  if (!d.metas.lista.length) return '<p class="mut">Nenhuma meta aberta. Crie uma na tela Hoje.</p>';
  return d.metas.lista.map(m => '<div class="check"><span>' + esc(m.g.titulo) + ' ' + (m.r ? kChip(m.r.estado, m.r.estado === 'atrasada' ? 'bad' : m.r.estado === 'concluída' || m.r.estado === 'adiantada' ? 'ok' : '') + ' <span class="mut peq">' + m.r.feito + '/' + m.g.qty + ' ' + esc(m.g.unit) + '</span>' : '') + '</span></div>').join('') + (d.metas.atrasadas ? '<p class="mut peq" style="margin-top:8px">Metas atrasadas: mova o prazo ou reduza a quantidade em vez de deixá-las apodrecer.</p>' : '');
}
function passo3(d) {
  const e = d.estudo;
  return '<dl class="kv"><dt>Estudo nos últimos 7 dias</dt><dd>' + hrsRv(e.minutos) + '</dd><dt>Blocos do plano</dt><dd>' + e.blocosFeitos + ' de ' + e.blocos + ' feitos (' + hrsRv(e.feitos) + ' de ' + hrsRv(e.planejados) + ')</dd><dt>Revisões atrasadas</dt><dd>' + e.revisoes + '</dd></dl>' + '<p class="mut peq">' + (e.blocos && e.blocosFeitos < e.blocos / 2 ? 'Menos da metade do plano foi feita. Vale reduzir a capacidade diária em Você, para o plano caber na vida real.' : 'Se o plano coube na semana, mantenha. Se sobrou ou faltou, ajuste a capacidade em Você.') + '</p>';
}
function passo4(ctx) {
  return '<p>O plano será refeito a partir de amanhã com o que você estudou, as provas e os eventos do calendário. Blocos que você fixou não mudam.</p><p style="margin-top:10px">' + kBotao('Replanejar agora', 'replanejar', {}) + '</p>'
    + (jogoLigado(ctx.state) ? '<h3 style="margin-top:14px">Missões desta semana</h3><ul class="lim">' + missoesDaSemana(ctx.state, ctx.hoje).map(m => '<li>' + esc(m.titulo) + ' (' + m.atual + '/' + m.meta + ')</li>').join('') + '</ul>' : '');
}

export function viewRevisao(ctx, ui) {
  const p = Math.max(0, Math.min(PASSOS.length - 1, ui.revisao.passo || 0)), d = dadosDaRevisao(ctx);
  const corpo = [passo0(d), passo1(d), passo2(d), passo3(d), passo4(ctx)][p];
  const nav = PASSOS.map((n, i) => '<button type="button" class="btn peq" data-act="revisao-passo" data-v="' + i + '" aria-pressed="' + (i === p) + '" style="' + (i === p ? 'background:var(--ac-soft);border-color:var(--ac)' : '') + '">' + (i + 1) + '. ' + esc(n) + '</button>').join('');
  return '<h1 style="margin-bottom:6px">Revisão da semana</h1><p class="mut" style="margin-bottom:12px">Cinco passos, uns 10 minutos. Pode sair e voltar.</p><div class="filtros">' + nav + '</div>'
    + kSecao(PASSOS[p], '<div class="card">' + corpo + '</div>')
    + '<p style="display:flex;gap:8px;margin-top:12px">' + (p > 0 ? kBotao('Voltar', 'revisao-passo', { v: p - 1 }) : '') + (p < PASSOS.length - 1 ? kBotao('Próximo', 'revisao-passo', { v: p + 1 }, 'pri') : kBotao('Concluir revisão', 'revisao-conclui', {}, 'pri')) + kBotao('Sair', 'revisao-fecha', {}, 'suave') + '</p>';
}
/* EOF:revisao */
