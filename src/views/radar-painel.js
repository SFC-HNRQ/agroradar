// radar-painel.js — Radar → Atualizações: o que mudou desde a última conferência e o que pede uma decisão sua.
import { esc, safeUrl, fmtBR, fmtCurto, daysBetween, diasTxt } from '../core/util.js';
import { resumoRadar } from '../core/radar-saude.js';
import { kChip, kSecao, kBotao, kVazio } from '../ui/kit.js';

const BLIPS = [[62, 20], [26, 34], [72, 62], [40, 74], [18, 58], [54, 46]];

export function radarAnimado(n) {
  const pontos = BLIPS.slice(0, Math.min(n, BLIPS.length)).map((p, i) => '<i class="radar-blip" style="left:' + p[0] + '%;top:' + p[1] + '%;animation-delay:' + (i * 0.35).toFixed(2) + 's"></i>').join('');
  return '<div class="radar-anim" aria-hidden="true"><span class="radar-varre"></span>' + pontos + '</div>';
}

function linhaAviso(chip, titulo, sub, botoes) {
  return '<div class="linha linha-aviso"><div class="l-e">' + chip + '</div><div class="l-m"><div class="t">' + esc(titulo) + '</div>' + (sub ? '<div class="mut peq">' + esc(sub) + '</div>' : '') + '</div><div class="l-d">' + botoes + '</div></div>';
}
function abrir(url) { const u = safeUrl(url); return u ? '<a class="btn peq" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">Abrir link</a>' : ''; }
const dispensa = (t, id, ref, rotulo) => kBotao(rotulo || 'Dispensar', 'radar-dispensa', { t: t, id: id, ref: ref || '' }, 'peq suave');

export function viewAtualizacoes(ctx, ui) {
  const hoje = ctx.hoje, r = resumoRadar(ctx, hoje), rel = r.rel;
  const sit = r.sit;
  const quando = sit.quando ? 'Relatório de ' + fmtBR(sit.quando) + ' (' + (sit.idade === 0 ? 'hoje' : 'há ' + sit.idade + ' dias') + ')' : 'O relatório semanal ainda não rodou';
  const tom = sit.tom === 'em-dia' ? 'ok' : 'warn', rotulo = sit.tom === 'em-dia' ? 'em dia' : sit.tom === 'atrasado' ? 'atrasado' : 'aguardando a primeira rodada';
  const resumo = r.total ? r.total + (r.total === 1 ? ' item pede' : ' itens pedem') + ' atenção.' : 'Nada pede atenção agora.';
  let h = '<div class="card rad-topo">' + radarAnimado(r.total) + '<div class="rad-txt"><p class="rad-t">' + esc(quando) + '</p><p class="mut peq">' + esc(resumo) + '</p><p>' + kChip(rotulo, tom) + '</p></div></div>';

  if (r.noticias.length) h += kSecao('Notícias da sua área (' + r.noticias.length + ')', '<p class="mut peq" style="margin-bottom:8px">Manchetes dos últimos dias sobre os órgãos e áreas do seu mapa. São pistas de sites de notícia: confirme sempre no edital.</p>' + r.noticias.map(n =>
    linhaAviso(kChip(n.alvo, n.alvo === 'Sua área' ? 'ok' : 'ac'), n.titulo, n.fonte + ' · ' + fmtBR(n.data), abrir(n.url).replace('Abrir link', 'Ler') + dispensa('not', n.url, '', 'Já vi'))).join(''));
  if (r.vencidas.length) h += kSecao('Prazo passou (' + r.vencidas.length + ')', '<p class="mut peq" style="margin-bottom:8px">Ainda estão em "No Radar". Encerre as que não valem mais; mantenha as que você quer acompanhar.</p>' + r.vencidas.slice(0, 12).map(o =>
    linhaAviso(kChip('prazo ' + fmtCurto(o.deadline), 'bad'), o.org, o.role + (o.examDate && o.examDate >= hoje ? ' · prova em ' + fmtCurto(o.examDate) : ''),
      kBotao('Abrir', 'painel', { tipo: 'opp', id: o.id }, 'peq') + kBotao('Encerrar', 'opp-status', { id: o.id, v: 'Encerrada' }, 'peq') + dispensa('venc', o.id, o.deadline, 'Manter'))).join(''));
  if (r.quebrados.length) h += kSecao('Link com problema (' + r.quebrados.length + ')', '<p class="mut peq" style="margin-bottom:8px">O robô recebeu "não existe" (404) ou não conseguiu abrir a página em duas semanas seguidas. Confira se a vaga saiu do ar ou se o endereço mudou, e dispense se estiver tudo certo.</p>' + r.quebrados.slice(0, 12).map(a =>
    linhaAviso(kChip(a.http ? 'HTTP ' + a.http : 'sem resposta', 'bad'), a.nome, a.desde ? 'desde ' + fmtBR(a.desde) : '', abrir(a.url) + dispensa('link', a.id, a.desde))).join(''));
  if (r.mudaram.length) h += kSecao('A página mudou (' + r.mudaram.length + ')', '<p class="mut peq" style="margin-bottom:8px">O texto da página é diferente do da semana anterior. Pode ser edital novo, prazo novo ou só um ajuste do site: vale reler.</p>' + r.mudaram.slice(0, 12).map(a => {
    const ehOpp = a.id.indexOf('portal:') !== 0;
    return linhaAviso(kChip('mudou ' + fmtCurto(a.mudouEm), 'warn'), a.nome, '', abrir(a.url) + (ehOpp ? kBotao('Conferi hoje', 'caixa-reconferir', { id: a.id }, 'peq') : dispensa('mud', a.id, a.mudouEm, 'Li')) + dispensa('mud', a.id, a.mudouEm));
  }).join(''));
  if (r.conferir.length) h += kSecao('Conferir de novo (' + r.conferir.length + ')', r.conferir.slice(0, 8).map(o =>
    linhaAviso(kChip(daysBetween(o.lastVerified, hoje) + ' d', 'warn'), o.org, o.role, kBotao('Abrir', 'painel', { tipo: 'opp', id: o.id }, 'peq') + kBotao('Conferi hoje', 'caixa-reconferir', { id: o.id }, 'peq'))).join(''));
  if (r.candidatos.length) h += kSecao('Novidades nos diários oficiais (' + r.candidatos.length + ')', '<p class="mut peq" style="margin-bottom:8px">Trechos que citam concurso, processo seletivo ou estágio. São só pistas: abra o diário, leia e, se for vaga, leve para a Caixa.</p>' + r.candidatos.slice(0, 12).map(c =>
    linhaAviso(kChip('diário', 'ac'), c.org, c.role, abrir(c.sourceUrl).replace('Abrir link', 'Abrir diário') + kBotao('Levar para a Caixa', 'radar-aceita', { url: c.sourceUrl }, 'peq') + dispensa('cand', c.sourceUrl, '', 'Ignorar'))).join(''));
  if (!r.total && sit.tom !== 'nunca') h += kVazio('Tudo em dia', 'Nenhum prazo vencido, link quebrado ou página nova desde a última conferência.');

  const l = rel.links || {}, d = rel.diarios || {};
  const info = sit.quando ? '<ul class="lim peq"><li>Links conferidos: ' + (l.verificados || 0) + ' (abrem: ' + (l.ok || 0) + ', quebrados: ' + (l.quebrados || 0) + ').</li>'
    + (rel.cursos && rel.cursos.quando ? '<li>Links de cursos: ' + rel.cursos.verificados + ' (abrem: ' + rel.cursos.ok + ', quebrados: ' + rel.cursos.quebrados + '). O resultado aparece em cada curso.</li>' : '')
    + ((l.bloqueados || 0) + (l.foraDaLista || 0) ? '<li>' + ((l.bloqueados || 0) + (l.foraDaLista || 0)) + ' páginas não são consultadas por robô (o site proíbe, exige login ou não responde a ele): confira à mão pela Varredura da semana, na Caixa.</li>' : '')
    + (rel.noticias && rel.noticias.fontes ? '<li>Notícias: ' + rel.noticias.lidas + ' de ' + rel.noticias.fontes + ' fontes lidas, todo dia de manhã' + (rel.noticias.em ? ' (última novidade em ' + fmtBR(rel.noticias.em) + ')' : '') + '; ' + rel.noticias.manchetes + ' manchetes.' + (rel.noticias.falhas || []).map(f => ' ' + esc(f) + '.').join('') + '</li>' : '')
    + '<li>Diários oficiais: ' + (d.consultas || 0) + ' consultas, ' + (d.falhas || 0) + ' falhas' + (d.falhas && d.erro ? ' (' + esc(d.erro) + ')' : '') + (d.formatoInesperado ? ' (a resposta veio em formato inesperado: a API pode ter mudado)' : '') + '.' + (d.consultas && d.falhas >= d.consultas ? ' Nenhuma consulta funcionou: os diários não foram verificados nesta rodada.' : '') + '</li></ul>' : '';
  h += kSecao('Como atualizar', info + '<p class="mut peq" style="margin:8px 0">Toda segunda de manhã o GitHub confere links e diários sozinho e republica o app; as notícias ele lê todo dia. Para rodar na hora: GitHub → Actions → Radar semanal → Run workflow. No computador: <code>npm run radar</code> e depois <code>npm run build</code>. Depois de publicado, abra o app com internet e feche e abra de novo para receber o relatório.</p>'
    + '<p class="mut peq">O robô só confere o que é público e nunca cria vaga sozinho: tudo que ele acha entra como pista e fica "hipótese" até você abrir a fonte oficial.</p>');
  return h;
}
/* EOF:radar-painel */
