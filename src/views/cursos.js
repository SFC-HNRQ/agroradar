// cursos.js (tela) — aba Cursos: nível do currículo, próximos passos, trilha de inglês, catálogo com nota, portaisCursos e cursos seus.
import { esc, safeUrl, fmtBR, addDays, mondayOf } from '../core/util.js';
import { CURSOS, AREAS_CURSO, PORTAIS, PASSOS_INGLES } from '../data/cursos.js';
import { todosCursos, filtraCursos, estadoDoCurso, pontosDoCurso, nivelDoCurriculo, proximosCursos, cursosFeitos, minutosNoCurso, ROTULO_ESTADO } from '../core/cursos.js';
import { jogoLigado } from '../core/jogo.js';
import { spBarra, spBrotinho, spNum } from '../ui/sprites.js';
import { spSelo } from '../ui/sprites-jogo.js';
import { kSecao, kBotao, kChip, kVazio, kRecolhe } from '../ui/kit.js';
import { linksDoCurso, vinculosDoCurso, vagasSugeridasDoCurso } from '../core/cursos-vagas.js';

const CUSTO_CURSO = { gratis: ['Grátis', 'ok'], pago: ['Pago', 'warn'], misto: ['Parte grátis', ''] };
const QUANDO_CURSO = { agora: 'Fazer agora', 'ate-formar': 'Até se formar', depois: 'Mais adiante' };
const notaFmt = n => String(n.toFixed(1)).replace('.', ',');

function seloFonte(c, radar) {
  if (c.fonte === 'proprio') return kChip('adicionado por você', '');
  const lc = (radar && radar.cursos) || {}, visto = lc.quando && lc.itens && lc.itens[c.id];
  if (visto === 'quebrado') return kChip('link com problema em ' + fmtBR(lc.quando), 'bad');
  if (c.fonte === 'conferido') return kChip('página lida em 20/12/2026', 'ok');
  if (c.fonte === 'busca') return kChip('link de busca: escolha o curso', '');
  if (visto === 'ok') return kChip('link abriu em ' + fmtBR(lc.quando) + ': confirme valor e datas', 'ok');
  return kChip('portal oficial: confirme valor e datas', '');
}

function botoesCurso(state, c) {
  const e = estadoDoCurso(state, c.id), id = c.id;
  const abrir = safeUrl(c.url) ? '<a class="btn" href="' + esc(safeUrl(c.url)) + '" target="_blank" rel="noopener noreferrer">' + (c.fonte === 'busca' ? 'Buscar' : 'Abrir') + '</a>' : '';
  let b = abrir;
  if (e === '') b += kBotao('Quero fazer', 'curso-st', { id: id, st: 'quero' }, 'suave') + kBotao('Comecei', 'curso-st', { id: id, st: 'fazendo' });
  if (e === 'quero') b += kBotao('Comecei', 'curso-st', { id: id, st: 'fazendo' }) + kBotao('Tirar da lista', 'curso-st', { id: id, st: '' }, 'suave');
  if (e === 'fazendo') b += kBotao('+30 min', 'curso-min', { id: id, n: 30 }) + kBotao('Concluí', 'curso-st', { id: id, st: 'feito' }, 'pri') + kBotao('Parar', 'curso-st', { id: id, st: '' }, 'suave');
  if (e === 'feito') b += kBotao('Desfazer', 'curso-st', { id: id, st: 'fazendo' }, 'suave');
  if (c.fonte === 'proprio') b += kBotao('Remover', 'curso-remove', { id: id }, 'suave');
  return b;
}

// Dois blocos recolhidos por curso: links externos seus, e vagas ligadas (manual ou sugerida). Recolhidos para não poluir a lista.
function extrasCurso(ctx, c, onde) {
  const { state } = ctx, links = linksDoCurso(state, c.id), vinc = vinculosDoCurso(state, c.id);
  const lista = links.map((l, i) => '<li><a class="vt" href="' + esc(safeUrl(l.u)) + '" target="_blank" rel="noopener noreferrer">' + esc(l.t) + '</a>' + kBotao('Remover', 'curso-link-del', { id: c.id, i: i }, 'suave peq') + '</li>').join('');
  const formLink = '<form class="filtros" data-form="curso-link-novo"><input type="hidden" name="id" value="' + esc(c.id) + '"><input type="text" name="titulo" placeholder="Nome do link" required maxlength="120" style="flex:1;min-width:160px"><input type="url" name="url" placeholder="https://..." required style="flex:1;min-width:180px"><button type="submit" class="btn peq">Guardar link</button></form>';
  const linhaVaga = (o, ligada) => '<li><span class="vt">' + esc(o.org + ' · ' + o.role) + '</span>' + kBotao('Abrir', 'painel', { tipo: 'opp', id: o.id }, 'peq') + ' ' + (ligada ? kBotao('Desligar', 'curso-vaga-tira', { id: c.id, vaga: o.id }, 'suave peq') : kBotao('Ligar', 'curso-vaga-liga', { id: c.id, vaga: o.id }, 'peq')) + '</li>';
  const ligadas = vinc.map(id => ctx.oppsById[id]).filter(Boolean);
  const sugeridas = vagasSugeridasDoCurso(ctx, c, 3);
  return '<details class="vinc" id="lk-' + onde + '-' + esc(c.id) + '"><summary>Meus links (' + links.length + ')</summary><div class="vinc-c">' + (lista ? '<ul class="lim">' + lista + '</ul>' : '<p class="mut peq">Guarde aqui o link da vaga, do edital ou do certificado deste curso.</p>') + formLink + '</div></details>'
    + '<details class="vinc" id="vg-' + onde + '-' + esc(c.id) + '"><summary>Vagas ligadas (' + ligadas.length + ')</summary><div class="vinc-c">'
    + (ligadas.length ? '<ul class="lim">' + ligadas.map(o => linhaVaga(o, true)).join('') + '</ul>' : '<p class="mut peq">Nenhuma vaga ligada a este curso.</p>')
    + (sugeridas.length ? '<p class="mut peq">Sugeridas pelas trilhas:</p><ul class="lim">' + sugeridas.map(o => linhaVaga(o, false)).join('') + '</ul>' : '')
    + '</div></details>';
}

function cartaoCurso(ctx, c, onde) {
  const { state } = ctx, e = estadoDoCurso(state, c.id), cu = CUSTO_CURSO[c.custo] || CUSTO_CURSO.misto, lig = jogoLigado(state);
  const reg = state.cursos[c.id] || {}, min = minutosNoCurso(state, c.id);
  const cel = ctx.mobile, atr = 'class="card curso' + (e === 'feito' ? ' feito' : '') + '" data-curso="' + esc(c.id) + '"'; // no celular, o cartão abre com um toque
  let h = (cel ? '<details ' + atr + ' id="cc-' + (onde || 'sug') + '-' + esc(c.id) + '"><summary>' : '<div ' + atr + '>') + '<div class="barra-l"><div style="flex:1"><div style="font-weight:500">' + esc(c.titulo) + '</div><div class="mut peq">' + esc(c.org) + (c.horas ? ' · ' + esc(c.horas) : '') + '</div></div>'
    + '<div class="nota" title="Avaliação do AgroRadar para o seu perfil"><b>' + notaFmt(c.nota) + '</b>' + (cel ? '<span class="mut peq">' + esc(cu[0]) + '</span>' : spBarra(c.nota / 10, 10)) + '</div></div>' + (cel ? '</summary>' : '');
  h += '<p class="agrega">' + esc(c.agrega) + '</p>' + (c.cert ? '<p class="mut peq cert">Certificado: ' + esc(c.cert) + '</p>' : '') + '<p class="chips">' + kChip(cu[0], cu[1]) + kChip(QUANDO_CURSO[c.quando] || '') + (lig ? kChip('+' + pontosDoCurso(c) + ' pts no currículo', 'ac') : '') + (e ? kChip(ROTULO_ESTADO[e], e === 'feito' ? 'ok' : 'ac') : '') + (min ? kChip(min + ' min dedicados') : '') + seloFonte(c, ctx.radar) + '</p>';
  if (e === 'feito') h += '<p class="mut peq">Concluído em ' + fmtBR(reg.fim) + (reg.link ? ' · <a href="' + esc(reg.link) + '" target="_blank" rel="noopener noreferrer">ver certificado</a>' : '') + '</p><form class="filtros" data-form="curso-link"><input type="hidden" name="id" value="' + esc(c.id) + '"><input type="url" name="url" placeholder="Link do certificado (opcional)" value="' + esc(reg.link || '') + '" style="flex:1;min-width:200px" aria-label="Link do certificado"><button class="btn peq" type="submit">Guardar</button></form>';
  return h + '<p class="acoes">' + botoesCurso(state, c) + '</p>' + extrasCurso(ctx, c, onde || 'sug') + (cel ? '</details>' : '</div>');
}

// Blocos de apoio: abertos no PC, recolhidos no celular.
const secCurso = (ctx, id, titulo, corpo) => (ctx.mobile ? kRecolhe('cur-' + id, titulo, corpo) : kSecao(titulo, corpo));

function topoCursos(ctx) {
  const { state, hoje } = ctx, nv = nivelDoCurriculo(state), feitos = cursosFeitos(state).length;
  const todos = todosCursos(state), fazendo = todos.filter(c => estadoDoCurso(state, c.id) === 'fazendo').length, quero = todos.filter(c => estadoDoCurso(state, c.id) === 'quero').length;
  const sem = state.cursoLog.filter(l => l.date >= mondayOf(hoje) && l.date <= addDays(mondayOf(hoje), 6)).reduce((s, l) => s + l.minutes, 0);
  const blocoOk = feitos > 0;
  return secCurso(ctx, 'nivel', 'Nível do seu currículo', '<div class="card"><div class="barra-l">' + spBrotinho(3, 'feliz') + '<div style="flex:1"><div style="font-weight:500">Nível ' + spNum(nv.nivel) + ': ' + esc(nv.nome) + '</div><div class="mut peq">' + spNum(nv.pontos) + ' pontos de cursos concluídos'
    + (nv.proximo ? ' · faltam ' + nv.falta + ' para o próximo nível' : ' · nível máximo') + '</div></div>' + spBarra(nv.proximo ? Math.min(1, nv.pontos / nv.proximo) : 1, 10) + '</div>'
    + '<p class="chips" style="margin-top:8px">' + kChip(feitos + ' concluídos', feitos ? 'ok' : '') + kChip(fazendo + ' em andamento') + kChip(quero + ' na lista') + kChip(sem + ' min nesta semana') + '</p>'
    + '<p class="mut peq" style="margin-top:6px">Cada curso concluído vale de 3 a 5 pontos, conforme a nota. O tempo que você dedica entra na rega diária e nas horas do Brotinho, e há selos e uma missão semanal ligados a cursos.</p>'
    + (blocoOk ? '<p style="margin-top:8px">' + kBotao('Copiar bloco "Cursos e Certificações" para o currículo', 'cursos-copia-bloco', {}, 'pri') + '</p>' : '<p class="mut peq" style="margin-top:6px">Ao concluir o primeiro curso, aparece aqui um botão que copia o bloco pronto para o currículo.</p>') + '</div>');
}

function sugeridosCursos(ctx) {
  const lista = proximosCursos(ctx.state, 3);
  return kSecao('Próximos passos para você', lista.length ? lista.map(c => cartaoCurso(ctx, c)).join('') : kVazio('Tudo concluído', 'Adicione novos cursos pela lista abaixo.'));
}

function trilhaInglesView(ctx) {
  return secCurso(ctx, 'ingles', 'Inglês: trilha em 4 passos', '<div class="card">' + PASSOS_INGLES.map(p => '<p style="margin:6px 0"><b>' + esc(p[0]) + '</b> ' + esc(p[1]) + '</p>').join('') + '<p class="mut peq" style="margin-top:6px">Nível de inglês sem prova convence pouco. Um teste comprovado pesa mais no currículo do que qualquer outro certificado desta aba.</p></div>');
}

const PASSO_CATALOGO = 8; // cartões por vez: a lista inteira passava de 40 telas no iPhone

function filtrosCursos(ui) {
  const op = (lista, v) => lista.map(x => '<option value="' + x[0] + '"' + (x[0] === v ? ' selected' : '') + '>' + esc(x[1]) + '</option>').join('');
  const sel = (campo, rotulo, lista, v) => '<select data-change="curso-filtro" data-campo="' + campo + '" aria-label="' + rotulo + '">' + op(lista, v || '') + '</select>';
  return '<div class="filtros cur-filtros"><input type="search" id="curso-busca" data-input="curso-busca" aria-label="Buscar curso" placeholder="Buscar curso, tema ou instituição" value="' + esc(ui.cursoBusca || '') + '">'
    + sel('cursoArea', 'Área', [['', 'Todas as áreas']].concat(AREAS_CURSO), ui.cursoArea) + sel('cursoCusto', 'Custo', [['', 'Qualquer custo'], ['gratis', 'Grátis'], ['misto', 'Parte grátis'], ['pago', 'Pago']], ui.cursoCusto)
    + sel('cursoEstado', 'Andamento', [['', 'Qualquer andamento'], ['quero', 'Na lista'], ['fazendo', 'Fazendo'], ['feito', 'Concluídos']], ui.cursoEstado) + '</div>';
}

function catalogoCursos(ctx, ui) {
  const filtrado = ui.cursoBusca || ui.cursoArea || ui.cursoCusto || ui.cursoEstado, acima = ctx.mobile && !filtrado ? proximosCursos(ctx.state, 3).map(c => c.id) : []; // os 3 sugeridos já estão logo acima
  const lista = filtraCursos(ctx.state, { area: ui.cursoArea, custo: ui.cursoCusto, estado: ui.cursoEstado, busca: ui.cursoBusca }).filter(c => acima.indexOf(c.id) < 0), max = ui.cursoMax || PASSO_CATALOGO, resta = lista.length - max;
  return kSecao((acima.length ? 'Mais cursos (' : 'Catálogo (') + lista.length + ')', filtrosCursos(ui) + (lista.length ? lista.slice(0, max).map(c => cartaoCurso(ctx, c, 'cat')).join('') : kVazio('Nada com esses filtros', 'Tire um filtro ou mude a busca para ver mais.'))
    + (resta > 0 ? '<p class="cur-mais">' + kBotao('Mostrar mais ' + Math.min(resta, PASSO_CATALOGO) + ' de ' + resta, 'curso-mais', { n: max + PASSO_CATALOGO }) + '</p>' : ''), '<span class="mut peq">ordenado pela nota</span>');
}

function portaisCursos(ctx) {
  return secCurso(ctx, 'portais', 'Portais para procurar mais', '<div class="card">' + PORTAIS.map(p => '<div class="linha"><div class="l-e">' + kChip((CUSTO_CURSO[p[2]] || CUSTO_CURSO.misto)[0], (CUSTO_CURSO[p[2]] || [0, ''])[1]) + '</div><div class="l-m"><div class="t"><a href="' + esc(p[1]) + '" target="_blank" rel="noopener noreferrer">' + esc(p[0]) + '</a></div><div class="mut peq">' + esc(p[3]) + '</div></div></div>').join('') + '</div>');
}

function formNovoCurso(ctx) {
  return secCurso(ctx, 'novo', 'Adicionar um curso seu', '<form class="filtros" data-form="curso-novo"><input type="text" name="titulo" placeholder="Nome do curso" required maxlength="120" style="flex:1;min-width:200px"><input type="text" name="org" placeholder="Quem oferece" required maxlength="80" style="width:160px">'
    + '<input type="url" name="url" placeholder="https://..." style="flex:1;min-width:180px"><select name="area" aria-label="Área do curso">' + AREAS_CURSO.map(x => '<option value="' + x[0] + '">' + esc(x[1]) + '</option>').join('') + '</select><select name="custo" aria-label="Custo do curso"><option value="gratis">Grátis</option><option value="misto">Parte grátis</option><option value="pago">Pago</option></select><button class="btn" type="submit">Adicionar</button></form>');
}

export function viewCursos(ctx, ui) {
  const nota = CURSOS.length + ' opções para subir o nível do currículo, do inglês à geotecnologia, de grátis a pago. A nota (0 a 10) é uma avaliação do AgroRadar para o seu perfil de estágio e primeiras vagas: discorde à vontade. Confirme valor, vagas e validade no site antes de pagar ou se inscrever.';
  const nivel = jogoLigado(ctx.state) ? topoCursos(ctx) : '', busca = ui.cursoBusca || ui.cursoArea || ui.cursoCusto || ui.cursoEstado;
  if (ctx.mobile) return (busca ? '' : sugeridosCursos(ctx)) + catalogoCursos(ctx, ui) + nivel + trilhaInglesView(ctx) + portaisCursos(ctx) + formNovoCurso(ctx) + kRecolhe('cur-sobre', 'Sobre as notas', '<p class="mut peq">' + nota + '</p>');
  return '<h2 style="margin-bottom:6px">Cursos e certificados</h2><p class="mut" style="margin-bottom:14px">' + nota + '</p>' + nivel + sugeridosCursos(ctx) + trilhaInglesView(ctx) + catalogoCursos(ctx, ui) + portaisCursos(ctx) + formNovoCurso(ctx);
}
/* EOF:cursos */
