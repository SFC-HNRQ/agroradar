// prontidao.js — painel de prontidão por alvo: cobertura por disciplina e projeção até a prova.
import { esc, fmtBR, diasTxt } from '../core/util.js';
import { prontidaoDoAlvo, textoSituacao } from '../core/prontidao.js';
import { spBarra } from '../ui/sprites.js';
import { kChip, kPct, kVazio, kBotao } from '../ui/kit.js';

// % exato passa falsa precisão: mostra faixa de 10 pontos
const faixaPct = v => { const p = Math.round(v * 100), a = Math.max(0, Math.floor(p / 10) * 10); return 'entre ' + a + '% e ' + Math.min(100, a + 10) + '%'; };
const hrsPr = m => (m >= 60 ? (m / 60).toFixed(m % 60 ? 1 : 0).replace('.', ',') + ' h' : m + ' min');

export function viewProntidao(ctx) {
  if (!ctx.alvos.length) return kVazio('Nenhum alvo ainda', 'Escolha um edital como alvo para ver a projeção até a prova.', kBotao('Ver editais', 'alvos-sub', { sub: 'editais' }, 'pri'));
  return ctx.alvos.map(ed => {
    const r = prontidaoDoAlvo(ed, ctx);
    const tom = { pronto: 'ok', 'no-ritmo': 'ok', acelerar: 'warn', 'capacidade-curta': 'bad', 'sem-prova': '' }[r.situacao];
    let h = '<div class="card"><div class="barra-l"><div style="flex:1"><div style="font-weight:500">' + esc(ed.titulo) + '</div><div class="mut peq">' + (ed.examDate ? 'prova ' + fmtBR(ed.examDate) + ' · ' + diasTxt(r.dias) : 'sem data de prova') + '</div></div>' + spBarra(r.pct) + '<b class="num">' + kPct(r.pct) + '</b></div>';
    h += '<p style="margin:10px 0">' + kChip(textoSituacao(r), tom) + '</p>';
    h += '<dl class="kv"><dt>Falta estudar</dt><dd>' + hrsPr(r.faltaMin) + ' de ' + hrsPr(r.totalMin) + '</dd>' + (r.projecao !== null ? '<dt>Projeção na prova</dt><dd>' + faixaPct(r.projecao) + ' <span class="mut peq">(estimativa grosseira: supõe que todo minuto é conteúdo novo; ritmo dos últimos 14 dias)</span></dd><dt>Seu ritmo</dt><dd>' + r.ritmo + ' min/dia · precisa de ' + r.porDia + '</dd><dt>Capacidade até lá</dt><dd>' + hrsPr(r.possivel) + '</dd>' : '') + '</dl>';
    h += '<div style="margin-top:10px">' + r.disciplinas.slice().sort((a, b) => a.cobertura - b.cobertura).map(d => '<div class="barra-l" style="margin:4px 0"><span style="flex:1">' + esc(d.disc) + ' <span class="mut peq">peso ' + d.peso + '</span></span>' + spBarra(d.cobertura, 5) + '<b class="num">' + kPct(d.cobertura) + '</b></div>').join('') + '</div></div>';
    return h;
  }).join('');
}
/* EOF:prontidao */
