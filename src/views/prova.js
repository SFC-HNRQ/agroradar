// prova.js (telas) — simulado de edital: cartão na aba Prática, como é a prova na folha do edital e o resultado com a nota da banca.
import { esc, safeUrl, fmtBR, fmtCurto, daysBetween } from '../core/util.js';
import { achaQuestao, aulaDe } from '../core/aulas.js';
import { provasDe, planoDaProva, notaDaProva, restanteProva, relogioProva, duracaoCurta } from '../core/prova.js';
import { spEstagio, spBarra } from '../ui/sprites.js';
import { kBotao, kChip, kSecao } from '../ui/kit.js';
import { questaoCorrigida } from './simulado.js';

const virg = x => String(x).replace('.', ',');
const botoesProva = ed => ['rapida', 'inteira'].map(t => { const p = planoDaProva(ed, t); return kBotao((t === 'rapida' ? 'Rápido' : 'Prova inteira') + ' · ' + p.n + ' questões · ' + duracaoCurta(p.min), 'prova-inicia', { id: ed.id, tam: t }, t === 'rapida' ? 'pri' : ''); }).join('');
function ultimaDe(state, id) { return state.simulados.filter(s => s.prova && s.prova.id === id).slice(-1)[0] || null; }
const resumoReg = (r, ed) => r.acertos + ' de ' + r.n + (ed.prova.notaMinima ? ' · nota ' + virg(r.prova.nota.toFixed(1)) : '');

// Prova pausada: continuar ou descartar.
function provaAberta(ctx, ui) {
  const s = ui.sim; if (!s || !s.fora) return ''; const ed = s.edital && ctx.editaisById[s.edital], f = restanteProva(s, Date.now()), n = s.ids.filter(id => s.resp[id] !== undefined).length;
  return '<div class="card pv-aberta"><b>' + esc(ed ? 'Simulado ' + ed.curto : 'Simulado') + ' pausado</b><p class="mut peq">' + n + ' de ' + s.ids.length + ' respondidas' + (f === null ? '' : ' · faltam ' + relogioProva(f)) + '</p><p class="tp-b">' + kBotao('Continuar', 'sim-volta', {}, 'pri') + kBotao('Descartar', 'sim-sai', {}, 'suave') + '</p></div>';
}

export function secaoProvas(ctx, ui) {
  return provaAberta(ctx, ui) + kSecao('Simulado de edital', provasDe(ctx.editais).map(ed => {
    const dias = ed.examDate ? daysBetween(ctx.hoje, ed.examDate) : null, u = ultimaDe(ctx.state, ed.id);
    return '<div class="card pv"><button type="button" class="pv-t" data-act="painel" data-tipo="edital" data-id="' + esc(ed.id) + '"><b>' + esc(ed.curto) + ' · ' + esc(ed.banca) + '</b><span class="mut peq">' + esc(ed.cargo) + (dias !== null && dias >= 0 ? ' · prova em ' + fmtCurto(ed.examDate) : '') + '</span></button>'
      + (u ? '<p class="mut peq">Último: ' + resumoReg(u, ed) + ', em ' + fmtCurto(u.date) + '</p>' : '') + '<p class="tp-b">' + botoesProva(ed) + '</p></div>';
  }).join(''));
}

// Folha do edital: como é a prova, o que o app não cobre e de onde saiu.
export function blocoProva(ctx, ed) {
  const p = ed.prova; if (!p) return '';
  const reg = ctx.state.simulados.filter(s => s.prova && s.prova.id === ed.id).slice(-5).reverse();
  return '<h3 style="margin-top:16px">Simulado desta prova</h3><p class="tp-b">' + botoesProva(ed) + '</p>'
    + (reg.length ? '<ul class="lim peq">' + reg.map(r => '<li>' + fmtBR(r.date) + ' · ' + (r.prova.tam === 'rapida' ? 'rápido' : 'inteira') + ' · ' + resumoReg(r, ed) + '</li>').join('') + '</ul>' : '')
    + '<h3 style="margin-top:16px">Como é a prova</h3><ul class="lim">' + p.blocos.map(b => '<li>' + esc(b.nome) + ': ' + b.n + ' questões' + (b.minimo ? ', mínimo de ' + b.minimo + ' acertos' : '') + (b.peso > 1 ? ', peso ' + b.peso : '') + '</li>').join('') + p.obs.map(o => '<li>' + esc(o) + '</li>').join('') + '</ul>'
    + '<p class="mut peq" style="margin-top:8px">' + esc(p.divisao) + ' Aqui são 4 alternativas; na prova, 5. Ainda sem questões de: ' + esc(p.fora.join(', ')) + '.</p>'
    + '<p class="peq" style="margin-top:8px"><a href="' + esc(safeUrl(ed.fonte[1])) + '" target="_blank" rel="noopener noreferrer">' + esc(ed.fonte[0]) + ' ↗</a> <span class="mut">conferido em ' + fmtBR(ed.conferido) + '</span></p>';
}

// Resultado: passou do mínimo? Onde perdeu ponto? O que estudar agora?
export function resultadoDaProva(ctx, ui, ed) {
  const s = ui.sim, r = s.resultado, n = notaDaProva(ed, s.mapa, r.detalhe), inteira = s.tam === 'inteira', pc = r.reg.acertos / Math.max(1, r.reg.n);
  const ant = ctx.state.simulados.filter(x => x.prova && x.prova.id === ed.id && x.prova.tam === s.tam && x.id !== r.reg.id).slice(-1)[0], dif = ant ? r.reg.acertos - ant.acertos : 0;
  const erradas = r.detalhe.map((d, i) => [d, i]).filter(x => !x[0].acertou), mods = n.mods.filter(m => m.n).sort((a, b) => a.ok / a.n - b.ok / b.n || b.n - a.n);
  const porTop = {}; r.detalhe.forEach(d => { if (d.acertou) return; const q = achaQuestao(ctx.state, d.id); if (q) porTop[q.topicId] = (porTop[q.topicId] || 0) + 1; });
  const fracos = Object.keys(porTop).filter(id => ctx.topicsById[id] && aulaDe(id)).sort((a, b) => porTop[b] - porTop[a]).slice(0, 3);
  let h = '<div class="ses-c"><div class="ses-p">' + spEstagio(pc >= 0.8 ? 4 : pc >= 0.6 ? 3 : pc >= 0.3 ? 2 : 1, 9) + '</div><h2 id="tr-q">' + r.reg.acertos + ' de ' + r.reg.n + '</h2><p class="mut">' + esc(ed.curto) + ' · ' + (inteira ? 'prova inteira' : 'versão rápida') + ' · ' + (s.semTempo ? 'terminada sem relógio' : 'em ' + relogioProva(r.reg.segundos * 1000)) + '</p>'
    + '<p style="margin-top:10px">' + kChip(n.passa ? 'acima do mínimo' : 'abaixo do mínimo', n.passa ? 'ok' : 'bad') + '</p>' + (ant ? '<p class="mut peq" style="margin-top:8px">' + (dif > 0 ? dif + (dif === 1 ? ' acerto' : ' acertos') + ' a mais que na última vez' : dif < 0 ? -dif + (dif === -1 ? ' acerto' : ' acertos') + ' a menos que na última vez' : 'Igual à última vez') + '</p>' : '') + '</div>';
  h += '<div class="ses-m"><h3>A nota da banca</h3><ul class="pv-b">' + n.blocos.map(b => '<li><span>' + esc(b.nome) + '<small class="mut">' + (b.minimo ? 'mínimo: ' + b.minimo + ' de ' + b.total : 'peso ' + b.peso) + '</small></span><b>' + (inteira || !b.minimo ? b.ok + ' de ' + b.n : b.ok + ' de ' + b.n + '<small class="mut">seriam ' + b.proj + ' de ' + b.total + '</small>') + '</b></li>').join('')
    + (n.notaMinima ? '<li><span>Média com os pesos<small class="mut">mínimo: ' + virg(n.notaMinima.toFixed(1)) + '</small></span><b>' + virg(n.nota.toFixed(1)) + '</b></li>' : '') + '</ul><p class="mut peq">Passar do mínimo só garante continuar na disputa. A vaga depende da nota dos outros.</p>';
  h += '<h3>Por matéria</h3><ul class="pv-b">' + mods.map(m => '<li><span>' + esc(m.disc) + '</span>' + (ctx.mobile ? '' : spBarra(m.ok / m.n, 8)) + '<b>' + m.ok + ' de ' + m.n + '</b></li>').join('') + '</ul>';
  if (fracos.length) h += '<h3>Estude primeiro</h3><p class="pv-f">' + fracos.map(id => kBotao(ctx.topicsById[id].title, 'sim-estuda', { id: id })).join('') + '</p>';
  if (erradas.length) h += '<details class="vinc" id="pv-err" style="margin-top:18px"><summary>Rever ' + (erradas.length === 1 ? 'a questão perdida' : 'as ' + erradas.length + ' questões perdidas') + '</summary><div class="vinc-c">' + erradas.map(x => questaoCorrigida(ctx, x[0], x[1])).join('') + '</div></details>';
  return '<div class="sessao treino" role="dialog" aria-modal="true" aria-label="Resultado do simulado"><header class="ses-h"><h1 class="mut peq">Resultado do simulado</h1></header>' + h + '<p class="mut peq" style="margin-top:14px">Faltam questões de ' + esc(ed.prova.fora.join(', ')) + '. Use a nota para comparar você com você.</p><p class="tr-pe">' + kBotao('Voltar para Estudar', 'sim-sai', {}, 'pri') + '</p></div></div>';
}
/* EOF:prova */
