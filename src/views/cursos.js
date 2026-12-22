// cursos.js (tela) — aba Cursos: nível do currículo, próximos passos, trilha de inglês, catálogo com nota, portaisCursos e cursos seus.
import { esc, safeUrl, fmtBR, addDays, mondayOf } from '../core/util.js';
import { CURSOS, AREAS_CURSO, PORTAIS, PASSOS_INGLES } from '../data/cursos.js';
import { todosCursos, estadoDoCurso, pontosDoCurso, nivelDoCurriculo, proximosCursos, cursosFeitos, minutosNoCurso, ROTULO_ESTADO } from '../core/cursos.js';
import { jogoLigado } from '../core/jogo.js';
import { spBarra, spBrotinho, spNum } from '../ui/sprites.js';
import { spSelo } from '../ui/sprites-jogo.js';
import { kSecao, kBotao, kChip, kVazio } from '../ui/kit.js';
import { linksDoCurso, vinculosDoCurso, vagasSugeridasDoCurso } from '../core/cursos-vagas.js';

const CUSTO_CURSO = { gratis: ['Grátis', 'ok'], pago: ['Pago', 'warn'], misto: ['Parte grátis', ''] };
const QUANDO_CURSO = { agora: 'Fazer agora', 'ate-formar': 'Até se formar', depois: 'Mais adiante' };
const notaFmt = n => String(n.toFixed(1)).replace('.', ',');

function seloFonte(c) {
  if (c.fonte === 'conferido') return kChip('página conferida em 20/12/2026', 'ok');
  if (c.fonte === 'busca') return kChip('link de busca: escolha o curso', '');
  if (c.fonte === 'proprio') return kChip('adicionado por você', '');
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
function extrasCurso(ctx, c) {
  const { state } = ctx, links = linksDoCurso(state, c.id), vinc = vinculosDoCurso(state, c.id);
  const lista = links.map((l, i) => '<li><a href="' + esc(safeUrl(l.u)) + '" target="_blank" rel="noopener noreferrer">' + esc(l.t) + '</a> ' + kBotao('Remover', 'curso-link-del', { id: c.id, i: i }, 'suave peq') + '</li>').join('');
  const formLink = '<form class="filtros" data-form="curso-link-novo"><input type="hidden" name="id" value="' + esc(c.id) + '"><input type="text" name="titulo" placeholder="Nome do link" required maxlength="120" style="flex:1;min-width:160px"><input type="url" name="url" placeholder="https://..." required style="flex:1;min-width:180px"><button type="submit" class="btn peq">Guardar link</button></form>';
  const linhaVaga = (o, ligada) => '<li>' + esc(o.org + ' · ' + o.role) + ' ' + kBotao('Abrir', 'painel', { tipo: 'opp', id: o.id }, 'peq') + ' ' + (ligada ? kBotao('Desligar', 'curso-vaga-tira', { id: c.id, vaga: o.id }, 'suave peq') : kBotao('Ligar', 'curso-vaga-liga', { id: c.id, vaga: o.id }, 'peq')) + '</li>';
  const ligadas = vinc.map(id => ctx.oppsById[id]).filter(Boolean);
  const sugeridas = vagasSugeridasDoCurso(ctx, c, 3);
  return '<details class="vinc"><summary>Meus links (' + links.length + ')</summary><div class="vinc-c">' + (lista ? '<ul class="lim">' + lista + '</ul>' : '<p class="mut peq">Guarde aqui o link da vaga, do edital ou do certificado deste curso.</p>') + formLink + '</div></details>'
    + '<details class="vinc"><summary>Vagas ligadas (' + ligadas.length + ')</summary><div class="vinc-c">'
    + (ligadas.length ? '<ul class="lim">' + ligadas.map(o => linhaVaga(o, true)).join('') + '</ul>' : '<p class="mut peq">Nenhuma vaga ligada a este curso.</p>')
    + (sugeridas.length ? '<p class="mut peq">Sugeridas pelas trilhas:</p><ul class="lim">' + sugeridas.map(o => linhaVaga(o, false)).join('') + '</ul>' : '')
    + '</div></details>';
}

function cartaoCurso(ctx, c) {
  const { state } = ctx, e = estadoDoCurso(state, c.id), cu = CUSTO_CURSO[c.custo] || CUSTO_CURSO.misto, lig = jogoLigado(state);
  const reg = state.cursos[c.id] || {}, min = minutosNoCurso(state, c.id);
  let h = '<div class="card curso' + (e === 'feito' ? ' feito' : '') + '" data-curso="' + esc(c.id) + '"><div class="barra-l"><div style="flex:1"><div style="font-weight:500">' + esc(c.titulo) + '</div><div class="mut peq">' + esc(c.org) + (c.horas ? ' · ' + esc(c.horas) : '') + '</div></div>'
    + '<div class="nota" title="Avaliação do AgroRadar para o seu perfil"><b>' + notaFmt(c.nota) + '</b>' + spBarra(c.nota / 10, 10) + '</div></div>';
  h += '<p class="agrega">' + esc(c.agrega) + '</p>' + (c.cert ? '<p class="mut peq cert">Certificado: ' + esc(c.cert) + '</p>' : '') + '<p class="chips">' + kChip(cu[0], cu[1]) + kChip(QUANDO_CURSO[c.quando] || '') + (lig ? kChip('+' + pontosDoCurso(c) + ' pts no currículo', 'ac') : '') + (e ? kChip(ROTULO_ESTADO[e], e === 'feito' ? 'ok' : 'ac') : '') + (min ? kChip(min + ' min dedicados') : '') + seloFonte(c) + '</p>';
  if (e === 'feito') h += '<p class="mut peq">Concluído em ' + fmtBR(reg.fim) + (reg.link ? ' · <a href="' + esc(reg.link) + '" target="_blank" rel="noopener noreferrer">ver certificado</a>' : '') + '</p><form class="filtros" data-form="curso-link"><input type="hidden" name="id" value="' + esc(c.id) + '"><input type="url" name="url" placeholder="Link do certificado (opcional)" value="' + esc(reg.link || '') + '" style="flex:1;min-width:200px" aria-label="Link do certificado"><button class="btn peq" type="submit">Guardar</button></form>';
  return h + '<p class="acoes">' + botoesCurso(state, c) + '</p>' + extrasCurso(ctx, c) + '</div>';
}

function topoCursos(ctx) {
  const { state, hoje } = ctx, nv = nivelDoCurriculo(state), feitos = cursosFeitos(state).length;
  const todos = todosCursos(state), fazendo = todos.filter(c => estadoDoCurso(state, c.id) === 'fazendo').length, quero = todos.filter(c => estadoDoCurso(state, c.id) === 'quero').length;
  const sem = state.cursoLog.filter(l => l.date >= mondayOf(hoje) && l.date <= addDays(mondayOf(hoje), 6)).reduce((s, l) => s + l.minutes, 0);
  const blocoOk = feitos > 0;
  return kSecao('Nível do seu currículo', '<div class="card"><div class="barra-l">' + spBrotinho(3, 'feliz') + '<div style="flex:1"><div style="font-weight:500">Nível ' + spNum(nv.nivel) + ': ' + esc(nv.nome) + '</div><div class="mut peq">' + spNum(nv.pontos) + ' pontos de cursos concluídos'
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
  return kSecao('Inglês: trilha em 4 passos', '<div class="card">' + PASSOS_INGLES.map(p => '<p style="margin:6px 0"><b>' + esc(p[0]) + '</b> ' + esc(p[1]) + '</p>').join('') + '<p class="mut peq" style="margin-top:6px">Seu currículo hoje diz "intermediário" sem prova. Com um teste comprovado ele fica mais forte do que qualquer outro certificado desta aba.</p></div>');
}

function filtrosCursos(ui) {
  const a = ui.cursoArea || '', c = ui.cursoCusto || '', e = ui.cursoEstado || '';
  const chip = (rot, act, v, ativo) => kBotao(rot, act, { v: v }, ativo ? 'pri' : '');
  return '<div class="filtros" style="margin-bottom:6px">' + chip('Todas as áreas', 'curso-filtro-area', '', a === '') + AREAS_CURSO.map(x => chip(x[1], 'curso-filtro-area', x[0], a === x[0])).join('') + '</div>'
    + '<div class="filtros" style="margin-bottom:10px">' + [['', 'Qualquer custo'], ['gratis', 'Grátis'], ['misto', 'Parte grátis'], ['pago', 'Pago']].map(x => chip(x[1], 'curso-filtro-custo', x[0], c === x[0])).join('')
    + [['', 'Qualquer estado'], ['quero', 'Na lista'], ['fazendo', 'Fazendo'], ['feito', 'Concluídos']].map(x => chip(x[1], 'curso-filtro-estado', x[0], e === x[0])).join('') + '</div>';
}

function catalogoCursos(ctx, ui) {
  const { state } = ctx, a = ui.cursoArea || '', cu = ui.cursoCusto || '', es = ui.cursoEstado || '';
  const lista = todosCursos(state).filter(c => (!a || c.area === a) && (!cu || c.custo === cu) && (!es || estadoDoCurso(state, c.id) === es)).sort((x, y) => y.nota - x.nota);
  return kSecao('Catálogo (' + lista.length + ')', filtrosCursos(ui) + (lista.length ? lista.map(c => cartaoCurso(ctx, c)).join('') : kVazio('Nada com esses filtros', 'Tire um filtro para ver mais.')), '<span class="mut peq">ordenado pela nota</span>');
}

function portaisCursos() {
  return kSecao('Portais para procurar mais', '<div class="card">' + PORTAIS.map(p => '<div class="linha"><div class="l-e">' + kChip((CUSTO_CURSO[p[2]] || CUSTO_CURSO.misto)[0], (CUSTO_CURSO[p[2]] || [0, ''])[1]) + '</div><div class="l-m"><div class="t"><a href="' + esc(p[1]) + '" target="_blank" rel="noopener noreferrer">' + esc(p[0]) + '</a></div><div class="mut peq">' + esc(p[3]) + '</div></div></div>').join('') + '</div>');
}

function formNovoCurso() {
  return kSecao('Adicionar um curso seu', '<form class="filtros" data-form="curso-novo"><input type="text" name="titulo" placeholder="Nome do curso" required maxlength="120" style="flex:1;min-width:200px"><input type="text" name="org" placeholder="Quem oferece" required maxlength="80" style="width:160px">'
    + '<input type="url" name="url" placeholder="https://..." style="flex:1;min-width:180px"><select name="area" aria-label="Área do curso">' + AREAS_CURSO.map(x => '<option value="' + x[0] + '">' + esc(x[1]) + '</option>').join('') + '</select><select name="custo" aria-label="Custo do curso"><option value="gratis">Grátis</option><option value="misto">Parte grátis</option><option value="pago">Pago</option></select><button class="btn" type="submit">Adicionar</button></form>');
}

export function viewCursos(ctx, ui) {
  let h = '<h2 style="margin-bottom:6px">Cursos e certificados</h2><p class="mut" style="margin-bottom:14px">' + CURSOS.length + ' opções para subir o nível do currículo, do inglês à geotecnologia, de grátis a pago. A nota (0 a 10) é uma avaliação do AgroRadar para o seu perfil de estágio e primeiras vagas: discorde à vontade. Confirme valor, vagas e validade no site antes de pagar ou se inscrever.</p>';
  if (jogoLigado(ctx.state)) h += topoCursos(ctx);
  h += sugeridosCursos(ctx) + trilhaInglesView(ctx) + catalogoCursos(ctx, ui) + portaisCursos() + formNovoCurso();
  return h;
}
/* EOF:cursos */
