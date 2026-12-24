// estudar.js — revisões do dia, blocos do plano, estudo livre, questões e trilhas.
import { esc, addDays, fmtCurto, nomeDia } from '../core/util.js';
import { DEFAULT_SPECS } from '../data/catalog.js';
import { revisoesVencidas, estagio, minutosEstudados } from '../core/mastery.js';
import { review } from '../core/srs.js';
import { daysBetween } from '../core/util.js';
import { spEstagio, spBarra, NOMES_ESTAGIOS } from '../ui/sprites.js';
import { kSecao, kRecolhe, kBotao } from '../ui/kit.js';
import { cartaoTreinar } from './treino.js';
import { listaDeAulas } from './aula.js';
import { linkFontes } from './ref.js';
import { viewHorta } from './jogo.js';
import { viewBanco } from './simulado.js';
import { secaoProvas } from './prova.js';
import { viewTrilhas } from './trilhas.js';
import { viewAreas } from './areas.js';
import { viewCursos } from './cursos.js';

const SUBS_ESTUDAR = [['trilhas', 'Trilha'], ['assuntos', 'Áreas'], ['cursos', 'Cursos'], ['pratica', 'Prática']];
function segEstudar(sub) {
  return '<div class="segs seg-grande" role="group" aria-label="Seção de estudo">' + SUBS_ESTUDAR.map(a => '<button type="button" data-act="estudar-sub" data-sub="' + a[0] + '" aria-pressed="' + (sub === a[0]) + '">' + a[1] + '</button>').join('') + '</div>';
}

const NOTAS = [[1, 'Errei'], [2, 'Difícil'], [3, 'Bom'], [4, 'Fácil']];

function botoesNota(act, dados, card, hoje) {
  return '<div class="notas">' + NOTAS.map(n => {
    const prox = card ? daysBetween(hoje, review(card, n[0], hoje).due) : null;
    let a = ''; for (const k of Object.keys(dados)) a += ' data-' + k + '="' + esc(dados[k]) + '"';
    return '<button type="button" class="btn" data-act="' + act + '"' + a + ' data-nota="' + n[0] + '">' + n[1] + '<small>' + (prox !== null ? (prox === 1 ? 'amanhã' : prox + ' dias') : n[0] + '') + '</small></button>';
  }).join('') + '</div>';
}

function opcoesTopicos(ctx, sel) {
  const por = {};
  ctx.topics.forEach(t => { (por[t.discipline] = por[t.discipline] || []).push(t); });
  return Object.keys(por).sort().map(d => '<optgroup label="' + esc(d) + '">' + por[d].map(t => '<option value="' + esc(t.id) + '"' + (t.id === sel ? ' selected' : '') + '>' + esc(t.title) + '</option>').join('') + '</optgroup>').join('');
}

export function viewEstudar(ctx, ui) {
  const { state, hoje } = ctx;
  let h = '<h1 style="margin-bottom:12px">Estudar</h1>' + segEstudar(ui.estudarSub || 'trilhas');
  const rev = revisoesVencidas(state, hoje).filter(r => ctx.topicsById[r.topicId]);
  if (rev.length) {
    const r = rev[0], t = ctx.topicsById[r.topicId];
    h += kSecao('Revisão de hoje', '<div class="card rev"><p class="mut peq">' + (rev.length) + (rev.length === 1 ? ' revisão pendente' : ' revisões pendentes') + ' · ' + esc(t.discipline) + '</p><div class="t">' + esc(t.title) + '</div><p class="mut peq" style="margin-bottom:14px">Tente lembrar o que você sabe sobre este tópico. Depois diga como foi.</p>' + botoesNota('revisa', { topic: t.id }, state.mastery[t.id].card, hoje) + '</div>');
  }

  const sub = ui.estudarSub || 'trilhas';
  if (sub === 'trilhas') return h + viewTrilhas(ctx, ui);
  if (sub === 'cursos') return h + viewCursos(ctx, ui);
  if (sub === 'assuntos') return h + viewAreas(ctx, ui);

  // No celular, só o treino, as aulas e o plano ficam à vista; o resto abre com um toque.
  const sec = (id, titulo, corpo) => (ctx.mobile ? kRecolhe('pr-' + id, titulo, corpo) : kSecao(titulo, corpo));
  h += cartaoTreinar(ctx) + secaoProvas(ctx, ui) + sec('aulas', 'Aulas prontas', listaDeAulas(ctx) + '<p class="peq" style="margin-top:14px">' + linkFontes() + '</p>');

  const blocos = state.plan.filter(b => !b.done && b.date <= hoje).sort((a, b) => a.date < b.date ? -1 : 1);
  h += kSecao('Plano de hoje', blocos.length ? blocos.map(b => {
    const t = b.topicId && ctx.topicsById[b.topicId];
    return '<div class="card"><div class="barra-l"><div style="flex:1"><div style="font-weight:500">' + esc(t ? t.title : 'Simulado') + '</div><div class="mut peq">' + b.min + ' min · ' + esc(t ? t.discipline : 'prova inteira') + (b.date < hoje ? ' · ficou para trás' : '') + '</div></div></div>' + (b.kind === 'simulado' && ctx.editaisById[b.edital] && ctx.editaisById[b.edital].prova ? '<p style="margin-top:10px">' + kBotao('Fazer o simulado', 'prova-inicia', { id: b.edital, tam: 'rapida' }, 'pri') + '</p>' : '') + '<p class="mut peq" style="margin:10px 0 6px">Terminou? Registre como foi:</p>' + botoesNota('bloco-feito', { id: b.id }, null, hoje) + '</div>';
  }).join('') : '<p class="mut">' + (state.plan.length ? 'Nenhum bloco pendente hoje.' : 'Sem plano ainda. Escolha uma prova com data e o app divide o estudo até lá.') + '</p>' + (state.plan.length ? '' : '<p style="margin-top:10px">' + kBotao('Escolher uma prova', 'ir', { rota: 'alvos', sub: 'editais' }) + '</p>'));

  const fLivre = '<form class="filtros" data-form="estudo"><select name="topic" aria-label="Tópico estudado" style="flex:1;min-width:220px">' + opcoesTopicos(ctx, ui.estudoTopic) + '</select><input type="number" name="min" value="30" min="5" max="300" step="5" style="width:80px" aria-label="Minutos"><span class="mut peq">min</span><select name="nota" aria-label="Como foi o estudo"><option value="3">Foi bem</option><option value="2">Difícil</option><option value="1">Não fixei</option><option value="4">Fácil</option></select><button class="btn" type="submit">Registrar</button></form>';
  const fQuiz = '<form class="filtros" data-form="quiz"><select name="topic" aria-label="Tópico das questões" style="flex:1;min-width:220px">' + opcoesTopicos(ctx) + '</select><input type="number" name="acertos" value="7" min="0" style="width:70px" aria-label="Acertos"><span class="mut peq">acertos de</span><input type="number" name="total" value="10" min="1" style="width:70px" aria-label="Total"><button class="btn" type="submit">Registrar</button></form>';

  const dias = []; for (let k = 6; k >= 0; k--) { const d = addDays(hoje, -k); dias.push([d, minutosEstudados(state, d, d)]); }
  const max = Math.max(60, ...dias.map(d => d[1]));
  const sete = '<div class="card">' + dias.map(d => '<div class="barra-l" style="margin:4px 0"><span class="peq mut" style="width:70px">' + nomeDia(d[0]).slice(0, 3) + ' ' + fmtCurto(d[0]) + '</span>' + spBarra(d[1] / max, 12) + '<span class="peq num">' + d[1] + ' min</span></div>').join('') + '</div>';

  const dev = DEFAULT_SPECS.map(s => {
    const ov = state.specOverlay[s.id] || []; const feitos = s.steps.filter((st, i) => ov[i] !== undefined ? ov[i] : st.done).length;
    const aberta = ui.trilhaAberta === s.id;
    return '<div class="card"><div class="barra-l" data-act="trilha" data-id="' + esc(s.id) + '" style="cursor:pointer"><div style="flex:1"><div style="font-weight:500">' + esc(s.title) + '</div><div class="mut peq">' + esc(s.window) + ' · ' + feitos + '/' + s.steps.length + '</div></div>' + spBarra(feitos / s.steps.length, 5) + '</div>'
      + (aberta ? s.steps.map((st, i) => { const f = ov[i] !== undefined ? ov[i] : st.done; return '<label class="check' + (f ? ' feito' : '') + '"><input type="checkbox" data-act="passo" data-id="' + esc(s.id) + '" data-i="' + i + '"' + (f ? ' checked' : '') + '><span>' + esc(st.text) + '</span></label>'; }).join('') : '') + '</div>';
  }).join('');
  // Celular: três blocos recolhidos em vez de seis. PC: cada assunto na sua seção.
  if (ctx.mobile) return h + kRecolhe('pr-fora', 'Registrar estudo de fora', '<h3>Tempo de estudo</h3>' + fLivre + '<h3 class="pr-t">Questões resolvidas</h3>' + fQuiz)
    + kRecolhe('pr-progresso', 'Seu progresso', '<h3>Últimos 7 dias</h3>' + sete + viewHorta(ctx) + kSecao('Trilhas de desenvolvimento', dev)) + kRecolhe('pr-banco', 'Trazer questões da sua IA', viewBanco(ctx, ui));
  return h + kSecao('Registrar estudo de fora', fLivre) + kSecao('Registrar questões de fora', fQuiz) + kSecao('Últimos 7 dias', sete) + kSecao('Trazer questões da sua IA', viewBanco(ctx, ui)) + viewHorta(ctx) + kSecao('Trilhas de desenvolvimento', dev);
}
/* EOF:estudar */
