// jogo.js (telas) — rega diária, horta de tópicos, conquistas e missões. Tudo some com o "modo sóbrio".
import { esc, nomeDia } from '../core/util.js';
import { estagio, revisoesVencidas } from '../core/mastery.js';
import { regasDaSemana, sequencia, nivelDoBrotinho, acessoriosLiberados, acessorioEscolhido, missoesDaSemana, selosDoUsuario, nivelXp, ouroDisponivel, itensComprados, LOJA_OURO, bandeiras, jogoLigado, META_REGA_MIN, ACESSORIOS, NIVEIS_H } from '../core/jogo.js';
import { spEstagio, spBarra, NOMES_ESTAGIOS, spNum } from '../ui/sprites.js';
import { spMoeda, spMurcho, spGota, spGuardaChuva, spBandeira, spSelo } from '../ui/sprites-jogo.js';
import { kSecao, kBotao, kChip } from '../ui/kit.js';

export function viewRegas(ctx) {
  if (!jogoLigado(ctx.state)) return '';
  const r = regasDaSemana(ctx.state, ctx.hoje), seq = sequencia(ctx.state, ctx.hoje);
  const gs = new Set(seq.guardas);
  const dias = r.map(x => '<div class="rega' + (x.data === ctx.hoje ? ' hoje' : '') + '" title="' + x.min + ' min">' + (gs.has(x.data) ? spGuardaChuva(2) : spGota(x.gota, 2)) + '<span class="peq mut">' + nomeDia(x.data).slice(0, 3) + '</span></div>').join('');
  const falta = Math.max(0, META_REGA_MIN - r[6].min);
  const nx = nivelXp(ctx.state), ouro = ouroDisponivel(ctx.state);
  const xpLinha = '<div class="xp-linha"><b>Nível ' + spNum(nx.nivel) + '</b>' + spBarra(nx.frac, 8) + '<span class="peq mut">' + spNum(nx.xp) + ' XP · faltam ' + spNum(nx.fim - nx.xp) + ' para o nível ' + spNum(nx.nivel + 1) + '</span><span class="ouro">' + spMoeda(2) + ' ' + spNum(ouro) + '</span></div>';
  return '<div class="card regas">' + xpLinha + '<div class="regas-d">' + dias + '</div><p class="mut peq" style="margin-top:6px">' + (seq.dias ? seq.dias + (seq.dias === 1 ? ' dia' : ' dias') + ' regando' : 'Sem sequência ainda')
    + (falta ? ' · faltam ' + falta + ' min de estudo hoje para regar' : ' · hoje já foi regado') + (gs.size ? ' · guarda-chuva protegeu ' + gs.size + (gs.size === 1 ? ' dia' : ' dias') : '') + '</p></div>';
}

export function viewHorta(ctx) {
  const { state, hoje, topics } = ctx;
  const venc = new Set(revisoesVencidas(state, hoje).map(r => r.topicId)), flags = bandeiras(ctx);
  const por = {}; topics.forEach(t => { (por[t.node] = por[t.node] || []).push(t); });
  const ligado = jogoLigado(state);
  const nos = Object.keys(por).filter(n => ctx.nodesById[n]).sort((a, b) => ctx.nodesById[a].short < ctx.nodesById[b].short ? -1 : 1);
  const leg = '<p class="mut peq leg" style="margin-bottom:8px">' + NOMES_ESTAGIOS.map((n, i) => spEstagio(i, 1) + ' ' + n).join(' · ') + (ligado ? ' · ' + spMurcho(1) + ' revisar' : '') + '</p>';
  const linhas = nos.map(n => {
    const ts = por[n], plantados = ts.filter(t => estagio(state, t.id, hoje) > 0).length;
    const canteiro = ts.map(t => { const e = estagio(state, t.id, hoje); return '<span class="cant" title="' + esc(t.title + ' — ' + NOMES_ESTAGIOS[e] + (venc.has(t.id) ? ' (revisão vencida)' : '')) + '">' + (ligado && venc.has(t.id) ? spMurcho(2) : spEstagio(e, 2)) + '</span>'; }).join('');
    return '<div class="horta-l"><div class="horta-n">' + (ligado && flags.has(n) ? spBandeira(2) + ' ' : '') + esc(ctx.nodesById[n].short) + '<span class="mut peq"> ' + plantados + '/' + ts.length + '</span></div><div class="canteiro">' + canteiro + '</div></div>';
  }).join('');
  return kSecao('Sua horta de tópicos', '<div class="card">' + leg + linhas + '</div>');
}

export function viewConquistas(ctx) {
  const { state } = ctx, lig = jogoLigado(state);
  const corpo0 = '<label class="check"><input type="checkbox" data-change="jogo-sobrio"' + (lig ? '' : ' checked') + '><span>Modo sóbrio: esconder rega, horta, selos e missões</span></label>';
  if (!lig) return kSecao('Conquistas', '<div class="card">' + corpo0 + '</div>');
  const nv = nivelDoBrotinho(state), esc1 = acessorioEscolhido(state), lib = new Set(acessoriosLiberados(state).map(a => a.id));
  let h = '<div class="card"><div class="barra-l"><div style="flex:1"><div style="font-weight:500">Brotinho: ' + esc(nv.nome) + '</div><div class="mut peq">' + Math.round(nv.horas * 10) / 10 + ' h de estudo'
    + (nv.proximo ? ' · próximo nível com ' + nv.proximo + ' h' : ' · nível máximo') + '</div></div>' + spBarra(nv.proximo ? Math.min(1, nv.horas / nv.proximo) : 1, 8) + '</div>';
  h += '<p class="mut peq" style="margin:10px 0 4px">Acessórios (só visual; você escolhe)</p><p style="display:flex;gap:8px;flex-wrap:wrap">'
    + kBotao('Nenhum', 'jogo-acessorio', { id: '' }, esc1 === '' ? 'pri' : 'suave') + ACESSORIOS.map(a => lib.has(a.id) ? kBotao(a.nome, 'jogo-acessorio', { id: a.id }, esc1 === a.id ? 'pri' : 'suave') : '<span class="chip" title="Libera com ' + NIVEIS_H[a.nivel - 1] + ' h de estudo">' + esc(a.nome) + ' · ' + NIVEIS_H[a.nivel - 1] + ' h</span>').join('') + '</p>';
  const ci = itensComprados(state), ouro = ouroDisponivel(state);
  h += '<p class="mut peq" style="margin:10px 0 4px">Loja de ouro: você tem ' + spMoeda(1) + ' ' + spNum(ouro) + ' (1 ouro a cada 10 XP; XP vem de minutos de estudo, questões acertadas, cursos e metas concluídas)</p><p style="display:flex;gap:8px;flex-wrap:wrap">'
    + LOJA_OURO.map(i => ci.indexOf(i.id) >= 0 ? kBotao(i.nome, 'jogo-acessorio', { id: i.id }, esc1 === i.id ? 'pri' : 'suave') : kBotao(i.nome + ' · ' + i.preco + ' ouro', 'jogo-compra', { id: i.id }, ouro >= i.preco ? '' : 'suave')).join('') + '</p>';
  h += '<h3 style="margin-top:14px">Missões da semana</h3>' + missoesDaSemana(state, ctx.hoje).map(m => '<div class="barra-l" style="margin:4px 0"><span style="flex:1">' + esc(m.titulo) + '</span>' + spBarra(m.atual / m.meta, 8) + '<span class="peq mut" style="width:44px;text-align:right">' + m.atual + '/' + m.meta + '</span></div>').join('');
  const selos = selosDoUsuario(ctx);
  h += '<h3 style="margin-top:14px">Selos (' + selos.filter(s => s.ganho).length + '/' + selos.length + ')</h3><div class="selos">' + selos.map(s => '<div class="selo' + (s.ganho ? '' : ' off') + '" title="' + esc(s.ganho ? s.nome : s.dica) + '">' + spSelo(s.id, s.ganho, 3) + '<span class="peq">' + esc(s.nome) + '</span></div>').join('') + '</div>';
  return kSecao('Conquistas', h + '<div style="margin-top:12px">' + corpo0 + '</div></div>', kChip('conta só estudo real'));
}
/* EOF:jogo */
