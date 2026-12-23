// main.js — liga tudo: estado, rotas por hash, eventos, atalhos, tema, toast e salvamento.
import { carregar, salvar, criarHistorico, capturar, restaurar, importarJSON, normalizaEstado } from './core/store.js';
import { montarContexto } from './core/ctx.js';
import { replanejar } from './core/planner.js';
import { todayISO, addDays, monthStart } from './core/util.js';
import { spIcone, spBrotinho } from './ui/sprites.js';
import { criarPanZoom } from './ui/panzoom.js';
import { posicoesDosNos } from './core/layout.js';
import { terrenoDoMapa, nivelZoomMapa } from './views/mapa-terreno.js';
import { viewHoje } from './views/hoje.js';
import { viewAlvos } from './views/alvos.js';
import { viewMapa } from './views/mapa.js';
import { viewEstudar } from './views/estudar.js';
import { viewCalendario } from './views/calendario.js';
import { viewVoce } from './views/voce.js';
import { viewPainel } from './views/painel.js';
import { ACOES, MUDANCAS, FORMS, ABAS, PAI, vaiPara, rotaValida } from './actions.js';
import { criaDisco } from './ui/disco-app.js';
import { resumoDoEstado } from './core/arquivo.js';
import { criaSnaps } from './ui/snaps.js';
import { iniciaDiagnostico, registraTempo, relatorioDiagnostico } from './ui/diagnostico.js';
import { criaTrava } from './ui/trava.js';
import { htmlFaixa } from './ui/faixa.js';
import { diasSemBackup } from './core/store.js';
import { htmlBusca } from './ui/paleta.js';
import { criaNovidade } from './ui/novidade.js';
import { criaPush } from './ui/push.js';
import { viewSessao, viewSessaoFim, faixaSessao } from './views/sessao.js';
import { viewTreino } from './views/treino.js';
import { viewSimulado } from './views/simulado.js';
import { leProva, relogioProva } from './core/prova.js';
import { leSessao, restanteMs, relogio, crescimento, decorridoMs } from './core/sessao.js';
import { spEstagio } from './ui/sprites.js';
import { avisosNovos, agendaDeAvisos, prefsAvisos } from './core/avisos.js';
import { esc } from './core/util.js';
import { xpTotal, nivelXp, jogoLigado, registraSelos } from './core/jogo.js';
import { H0, PX } from './views/calendario-grade.js';
import { criaPonteiro } from './ui/cal-ponteiro.js';
import { morphHtml } from './ui/morph.js';
import { criaCacheCtx } from './ui/cache-ctx.js';
import { atualizaSelo } from './ui/selo.js';
import { criaSync } from './ui/sync.js';

const NOMES = { hoje: 'Hoje', alvos: 'Radar', mapa: 'Mapa', estudar: 'Estudar', calendario: 'Calendário', voce: 'Você' };
const VIEWS = { hoje: viewHoje, alvos: viewAlvos, mapa: viewMapa, estudar: viewEstudar, calendario: viewCalendario, voce: viewVoce };

iniciaDiagnostico();
const memoria = {}; let soMemoria = false;
const armazenamento = (function () {
  try { const k = '__t'; window.localStorage.setItem(k, '1'); window.localStorage.removeItem(k); return window.localStorage; }
  catch (e) { soMemoria = true; return { getItem: k => (k in memoria ? memoria[k] : null), setItem: (k, v) => { memoria[k] = v; } }; }
})();

const carga = carregar(armazenamento);
const state = carga.state;
const hist = criarHistorico();
const snaps = criaSnaps(armazenamento, () => { if (ui.rota === 'voce') render(); });
const trava = criaTrava(armazenamento, () => { if (!ui.bloqueio) { ui.bloqueio = 'outra-aba'; render(); } });
const ui = { rota: 'hoje', alvosSub: 'estagio', busca: '', filtroTipo: '', ordem: 'ad', mostrarFechadas: false, mapaNivel: 'campos', mapaSel: null, calModo: 'semana', calRef: null, camadas: {}, painel: null, trilhaAberta: null, avisos: [], jsonEdital: '', errosEdital: [], triagemId: null, pz: { x: 0, y: 0, k: 1 } };
ui.podeCompartilhar = !!(navigator.share && navigator.canShare); ui.bloqueio = carga.problema === 'corrompido' ? 'corrompido' : carga.problema === 'futuro' ? 'futuro' : null; ui.soMemoria = soMemoria; ui.falhaSalvar = false; ui.textoCorrompido = carga.textoBruto || '';
const nova = criaNovidade({ armazem: armazenamento, usado: !carga.semDados, aviso: m => aviso(m), recarrega: () => { persiste(); location.reload(); } });
const push = criaPush({ armazem: armazenamento, aoMudar: i => { ui.push = i; if (i.sit === 'codigo' || i.sit === 'ligado') guardaAgenda(); if (ui.painel && ui.painel.tipo === 'avisos') render(); } });
let pz = null, timerToast = null, disco = null, rotaDesenhada = null;
const cacheCtx = criaCacheCtx(state, montarContexto, todayISO);
const ctx = () => cacheCtx.obter();
// Sincronização entre aparelhos (Gist cifrado): a base da última sincronização fica no IndexedDB; sem ele, começa do zero e só soma.
const memKv = {};
const sync = criaSync({
  armazem: armazenamento, fetch: (...a) => window.fetch(...a), estado: () => state, agora: () => Date.now(),
  antes: () => snaps.guarda(state, todayISO(), 'antes de sincronizar'),
  aplica: novo => { Object.keys(state).forEach(k => delete state[k]); Object.assign(state, normalizaEstado(novo)); ui.xpVisto = null; replan(); persiste(); render(); },
  kv: { get: async k => (snaps.noDisco() ? await snaps.lerKv(k) : memKv[k]) || null, set: async (k, v) => { if (snaps.noDisco()) await snaps.guardaKv(k, v); else memKv[k] = v; } }
});
let timerSync = null;
function agendaSync() { if (!sync.configurado()) return; clearTimeout(timerSync); timerSync = setTimeout(() => roda('mudou'), 20000); }
async function roda(motivo) {
  if (!sync.configurado() || ui.bloqueio) return;
  ui.sync = Object.assign(ui.sync || {}, sync.info(), { estado: 'sincronizando', msg: '' }); if (ui.rota === 'voce') render();
  const r = await sync.sincroniza();
  ui.sync = Object.assign(ui.sync, sync.info());
  if (r.ok) { ui.sync.estado = 'ok'; ui.sync.msg = r.conflitos ? 'Sincronizado. ' + r.conflitos + ' item(ns) mudaram nos dois aparelhos e ficou o mais recente.' : ''; if (r.mudouAqui) aviso('Dados atualizados com os de outro aparelho. A cópia anterior ficou guardada.'); if (r.adiado) setTimeout(() => roda('adiado'), 3000); }
  else if (r.erro !== 'ocupado') { ui.sync.estado = 'erro'; ui.sync.msg = r.msg; if (motivo === 'agora') aviso(r.msg); }
  if (ui.rota === 'voce') render();
}

function aplicaTema() {
  const escuro = state.theme === 'escuro' || (state.theme === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.setAttribute('data-dark', escuro ? '1' : '0');
  const cor = document.querySelector('meta[name=theme-color]'); if (cor) cor.content = escuro ? '#1A1917' : '#FAF9F5'; // faixa do relógio no iPhone acompanha o tema
  document.documentElement.setAttribute('data-compacto', state.compact ? '1' : '0');
}

function replan() { cacheCtx.solta(); ui.avisos = replanejar(ctx()); cacheCtx.solta(); }

function aviso(msg, desfazer) {
  const t = document.getElementById('toast'); clearTimeout(timerToast);
  t.innerHTML = '<span></span>' + (desfazer ? '<button type="button" data-act="__desfazer">Desfazer</button>' : '');
  t.firstChild.textContent = msg; t.className = 'on';
  timerToast = setTimeout(() => { t.className = ''; }, 7000);
}

function desenhaTela() {
  const t0Render = performance.now();
  const c = ctx(); aplicaTema(); c.mobile = ui.mobile = !!(window.matchMedia && window.matchMedia('(max-width:760px)').matches);
  const ativo = document.activeElement, idFoco = ativo && ativo.id, ini = ativo && ativo.selectionStart, fim = ativo && ativo.selectionEnd;
  const nav = '<nav class="lado" aria-label="Principal"><div class="marca">' + spBrotinho(2) + 'AgroRadar</div>' + (ui.mobile ? '' : '<button type="button" class="lado-busca" data-act="paleta-abre">' + spIcone('busca', 2) + '<span>Buscar</span><kbd>Ctrl K</kbd></button>' + htmlSino('lado-sino', '<span>Avisos</span>')) + ABAS.map((r, i) => '<a href="#/' + r + '"' + ((PAI[ui.rota] || ui.rota) === r ? ' aria-current="page"' : '') + '>' + spIcone(r, 2) + '<span>' + NOMES[r] + '</span><kbd>' + (i + 1) + '</kbd></a>').join('') + '<div class="grow"></div><a href="#/voce" id="salvo" class="salvo"></a></nav>';
  const painel = ui.painel ? '<aside class="painel" id="painel" aria-label="Detalhes">' + viewPainel(c, ui.painel, ui) + '</aside>' : '';
  if (ui.rota === 'voce') ui.sync = Object.assign({}, ui.sync, sync.info());
  if (ui.rota === 'voce') ui.snaps = snaps.lista().map((x, i) => ({ i: i, d: x.d, rotulo: x.rotulo, kb: Math.round(x.json.length / 1024) }));
  const app = document.getElementById('app');
  const gc0 = document.querySelector('.g-corpo'); if (gc0) ui.calScroll = gc0.scrollTop;
  const troca = rotaDesenhada !== ui.rota || ui.rota === 'mapa';
  app.className = [ui.painel ? 'com-painel' : '', ui.sessao && ui.sessao.mini ? 'com-faixa' : ''].filter(Boolean).join(' ');
  morphHtml(app, nav + '<main id="conteudo" data-rota="' + ui.rota + '"' + (troca ? ' data-morph="troca"' : '') + '>' + (ui.mobile ? '<div class="topo-bt">' + htmlSino('btn-topo', '') + '<button type="button" class="btn-topo btn-busca" data-act="paleta-abre" aria-label="Buscar em todo o app">' + spIcone('busca', 2) + '</button></div>' : '') + VIEWS[ui.rota](c, ui) + '</main>' + painel + htmlSessao(c) + (ui.paleta ? htmlBusca(c, ui.paleta, ui.mobile) : ''));
  rotaDesenhada = ui.rota;
  if (ui.rota === 'mapa') { const svg = document.getElementById('mapa-svg'), g = document.getElementById('mapa-g'); if (svg && g && ui.mobile && !ui.pzIniciado) { ui.pzIniciado = true; const n = c.nodesById[state.destino] || c.nodesById['gestao-bacias'] || c.map.nodes[0], vb = svg.viewBox.baseVal, irm = n ? c.map.nodes.filter(q => q.cluster === n.cluster).map(q => state.nodePos[q.id] || q) : [], k = 1.2; if (irm.length) { const cx = irm.reduce((a, q) => a + q.x, 0) / irm.length, cy = irm.reduce((a, q) => a + q.y, 0) / irm.length; ui.pz = { k: k, x: Math.round(vb.width / 2 - cx * k), y: Math.round(vb.height * 0.36 - cy * k) }; } } if (svg && g) pz = criarPanZoom(g, svg, ui.pz, { limites: c.map.viewBox, folga: 100, arrastaNo: (id, dx, dy) => { const n = c.nodesById[id], p = state.nodePos[id] || { x: n.x, y: n.y }; state.nodePos[id] = { x: Math.round(p.x + dx), y: Math.round(p.y + dy) }; persiste(); render(); }, aoMover: atualizaMini }); }
  registraTempo(ui.rota, performance.now() - t0Render);
  if (!ui.aquecido) { ui.aquecido = true; setTimeout(() => { try { terrenoDoMapa(c, ui, posicoesDosNos(c)); } catch (e) { /* só aquece a forma das ilhas; o mapa calcula sozinho se precisar */ } }, 150); }
  if (idFoco && document.activeElement !== ativo) { const el = document.getElementById(idFoco); if (el) { el.focus(); try { el.setSelectionRange(ini, fim); } catch (e) { /* campo sem seleção */ } } }
  if (ui.paleta && !idFoco) { const pi = document.getElementById('paleta-q'); if (pi) { pi.focus(); pi.setSelectionRange(pi.value.length, pi.value.length); } }
  if (ui.paleta) { const on = document.querySelector('.paleta li.on'); if (on) on.scrollIntoView({ block: 'nearest' }); }
  if (ui.rota === 'calendario') { const gc = document.querySelector('.g-corpo'); if (gc) { gc.scrollTop = ui.calScroll != null ? ui.calScroll : Math.max(0, (c.agora.getHours() - 1 - H0) * PX); ponteiro.tique(); } }
  ui.calAnim = null;
  medeGanho();
  atualizaSalvo(); if (!ui.bloqueio) atualizaSelo(state, c.hoje, ui);
  const fx = document.getElementById('faixa'); if (fx) { const h = htmlFaixa(ui, snaps.lista().length); if (fx.innerHTML !== h) fx.innerHTML = h; fx.className = h ? 'on' : ''; }
  document.title = NOMES[ui.rota] + ' · AgroRadar';
}

// Troca de tela com transição curta (só onde o navegador sabe e a pessoa não pediu menos movimento).
function render() {
  const muda = rotaDesenhada && rotaDesenhada !== ui.rota && document.startViewTransition && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (!muda) { desenhaTela(); return; }
  try { const t = document.startViewTransition(() => desenhaTela()); [t.ready, t.finished].forEach(pr => pr && pr.catch && pr.catch(() => { /* transição cancelada: a tela já foi desenhada */ })); } catch (e) { desenhaTela(); }
}

// Animação simples de ganho: sobe "+N XP" (e nível novo) quando o XP aumenta depois de uma ação.
function mostraGanho(d, nivel, selo) {
  const el = document.getElementById('ganho'); if (!el) return;
  const partes = [];
  if (d > 0) partes.push('+' + d + ' XP' + (d >= 10 ? ' · +' + Math.floor(d / 10) + ' ouro' : ''));
  if (nivel) partes.push('Nível ' + nivel + '!'); if (selo) partes.push('Selo novo: ' + selo);
  el.textContent = partes.join(' · ');
  el.className = 'on'; void el.offsetWidth; el.className = 'on anim'; clearTimeout(mostraGanho.t);
  mostraGanho.t = setTimeout(() => { el.className = ''; }, 2400);
}
function medeGanho() {
  const xp = xpTotal(state), niv = nivelXp(state).nivel;
  if (ui.xpVisto == null) { ui.xpVisto = xp; ui.nivVisto = niv; return; }
  const d = xp - ui.xpVisto, subiu = niv > ui.nivVisto, selo = ui.seloNovo; ui.xpVisto = xp; ui.nivVisto = niv; ui.seloNovo = null;
  if (((d > 0 && d <= 600) || selo) && jogoLigado(state)) mostraGanho(d > 0 && d <= 600 ? d : 0, subiu ? niv : 0, selo);
}

function atualizaMini(est) {
  const r = document.getElementById('mini-vp'), svg = document.getElementById('mapa-svg'); if (!r || !svg) return;
  const vb = svg.viewBox.baseVal, f = 150 / vb.width, k = est.k;
  svg.dataset.z = nivelZoomMapa(k);
  const tudo = k <= 1.02 && est.x > -40 && est.y > -40 && est.x + vb.width * (k - 1) < 40 && est.y + vb.height * (k - 1) < 40; const cx = document.querySelector('.mini-box'); if (cx) cx.hidden = tudo; // mapa inteiro à vista: o mini-mapa só atrapalharia
  r.setAttribute('x', (-est.x / k * f).toFixed(1)); r.setAttribute('y', (-est.y / k * f).toFixed(1)); r.setAttribute('width', (vb.width / k * f).toFixed(1)); r.setAttribute('height', (vb.height / k * f).toFixed(1));
}

// Sessão de estudo: tela cheia, faixa minimizada ou o resumo do fim.
function htmlSessao(c) {
  if (ui.treino) return viewTreino(c, ui, Date.now()); if (ui.sim && !ui.sim.fora) return viewSimulado(c, ui);
  const s = ui.sessao; if (s && c.topicsById[s.topicId]) return s.mini ? faixaSessao(c, s, Date.now()) : viewSessao(c, ui, Date.now());
  return ui.sessaoFim && c.topicsById[ui.sessaoFim.topicId] ? viewSessaoFim(c, ui) : '';
}
let plantaSessao = -1;
function tiqueSessao() {
  const s = ui.sessao; if (!s || s.fase !== 'estudo' || s.pausa) { plantaSessao = -1; return; }
  const agora = Date.now(), falta = restanteMs(s, agora); if (falta <= 0) { executa('sessao-fim', {}); return; }
  document.querySelectorAll('.ses-cron').forEach(e => { e.textContent = relogio(falta); });
  const b = document.querySelector('.ses-barra i'); if (b) b.style.width = Math.min(100, decorridoMs(s, agora) / (s.dur * 600)).toFixed(1) + '%';
  const g = crescimento(s, agora), p = document.getElementById('ses-planta'); if (p && g !== plantaSessao) { plantaSessao = g; p.innerHTML = spEstagio(g, 9); }
}
// Sino: número de avisos ainda não vistos; riscado quando os avisos estão desligados.
function htmlSino(classe, texto) {
  const on = prefsAvisos(state).ligado, n = on ? avisosNovos(ctx()).length : 0;
  return '<button type="button" class="' + classe + '" data-act="avisos-abre"' + (texto ? '' : ' aria-label="Avisos' + (on ? (n ? ': ' + n + ' novos' : '') : ' desligados') + '"') + '>' + spIcone(on ? 'sino' : 'sino0', 2) + texto + (n ? '<i class="sino-n">' + n + '</i>' : '') + '</button>';
}
// O que o service worker mostra com o app fechado: agenda dos próximos 90 dias, já em palavras.
let timerAgenda = null;
function guardaAgenda() {
  clearTimeout(timerAgenda); const s = push.info().sit; if (s !== 'codigo' && s !== 'ligado') return;
  if (!prefsAvisos(state).ligado) { push.desliga(); return; } // desligado em outro aparelho e recebido pela sincronização
  timerAgenda = setTimeout(() => { snaps.guardaKv('avisos', agendaDeAvisos(ctx())); }, 800);
}
// Toque na notificação: "opp:<id>" abre a vaga; "avisos" abre o sino.
function abreAlvo(u) {
  if (typeof u !== 'string') return;
  if (u.indexOf('opp:') === 0 && ctx().oppsById[u.slice(4)]) executa('painel', { tipo: 'opp', id: u.slice(4) }); else if (u) executa('avisos-abre', {});
}
function abrePaleta() { ui.paleta = { q: '', i: 0 }; render(); } // no iPhone o teclado só sobe se o foco vier no mesmo toque
function fechaPaleta() { ui.paleta = null; render(); const b = document.querySelector('.btn-busca'); if (b && b.getClientRects().length) b.focus({ preventScroll: true }); }

function vaiPaleta(k) {
  const x = ui.paleta && ui.paleta.itens && ui.paleta.itens[k]; ui.paleta = null; if (!x) { render(); return; }
  if (x.act !== 'ir') { executa(x.act, x.dados); return; }
  const d = x.dados; ui.alvosSub = d.sub || ui.alvosSub; ui.estudarSub = d.estudar || ui.estudarSub; if (d.curso) { ui.cursoBusca = d.curso; ui.cursoMax = 0; }
  ui.painel = null; ui.rota = d.rota; location.hash = '#/' + d.rota; render(); window.scrollTo(0, 0);
  if (d.ancora) rolaAte(d.ancora, 20);
}
// Espera a tela trocar (a transição é assíncrona) e leva até o bloco com aquele título.
function rolaAte(titulo, tentativas) {
  const h = Array.from(document.querySelectorAll('main h2, main h3')).find(e => e.textContent.trim().indexOf(titulo) === 0);
  if (h) { for (let d = h.closest('details'); d; d = d.parentElement.closest('details')) d.open = true; h.scrollIntoView({ block: 'start' }); } else if (tentativas > 0) setTimeout(() => rolaAte(titulo, tentativas - 1), 50);
}

function atualizaSalvo() {
  const el = document.getElementById('salvo'); if (!el || !disco) return;
  const eco = document.querySelector('.salvo-eco');
  const t = disco.texto(diasSemBackup(state, todayISO())); if (ui.soMemoria || ui.falhaSalvar || ui.bloqueio) { t.t = ui.bloqueio ? 'Somente leitura' : 'NÃO está salvo'; t.alerta = true; }
  el.textContent = t.t; el.className = 'salvo' + (t.alerta ? ' alerta' : '');
  if (eco && eco.textContent !== t.t) eco.textContent = t.t;
}
function persiste() {
  if (ui.bloqueio) return;
  if (!trava.confere()) { ui.bloqueio = 'outra-aba'; return; }
  const novos = registraSelos(state, ctx()); if (novos.length && jogoLigado(state)) ui.seloNovo = novos[0];
  const ok = salvar(armazenamento, state), mudou = ui.falhaSalvar === ok;
  ui.falhaSalvar = !ok; if (mudou) render();
  ui.ultimoSalvo = Date.now(); disco.agenda(); atualizaSalvo(); agendaEspelho(); agendaSync(); guardaAgenda();
}
let timerEspelho = null;
function agendaEspelho() { clearTimeout(timerEspelho); timerEspelho = setTimeout(() => { if (!ui.bloqueio) snaps.espelha(JSON.stringify(state)); }, 2500); }
const MSG_BLOQ = { corrompido: 'Seus dados salvos estão ilegíveis. Escolha uma opção no aviso do topo antes de continuar.', futuro: 'Estes dados vêm de uma versão mais nova do app: esta versão só mostra, não salva.', 'outra-aba': 'O AgroRadar está aberto em outra aba. Esta aba é só leitura.' };
// Em modo somente leitura (aba sem a trava, dados futuros ou corrompidos) a mudança é desfeita na hora.
function guardaEscrita(antes, r) {
  r = r || {};
  if (r.salva && !trava.confere() && !ui.bloqueio) ui.bloqueio = 'outra-aba';
  if (r.salva && ui.bloqueio) {
    Object.keys(state).forEach(k => delete state[k]); Object.assign(state, JSON.parse(antes)); replan();
    return { msg: MSG_BLOQ[ui.bloqueio] || 'Somente leitura.' };
  }
  return r;
}
function propoe(novo, nome) { ui.restaurar = { state: novo, nome: nome, novo: resumoDoEstado(novo), atual: resumoDoEstado(state) }; ui.rota = 'voce'; location.hash = '#/voce'; render(); window.scrollTo(0, 0); }

function aplicaResultado(r, antesSnapshot) {
  r = r || {};
  if (r.replan) replan();
  if (r.salva) persiste();
  if (!r.semRender) render();
  if (r.rola) { const el = document.querySelector(r.rola); if (el) el.scrollIntoView({ block: 'nearest' }); }
  if (r.msg) aviso(r.msg, !!r.undo && antesSnapshot);
}

const env = {
  state, ui, hist, armazenamento, propoe, get disco() { return disco; }, guardaCopia: rot => snaps.guarda(state, todayISO(), rot), util: { addDays, monthStart }, ctx, get pz() { return pz; },
  redesenha: () => render(),
  campo: id => { const el = document.getElementById(id); return el ? el.value : ''; },
  copiar: txt => {
    const falha = () => aviso('Não consegui copiar automaticamente. Selecione o texto e copie com Ctrl+C.');
    try { navigator.clipboard.writeText(txt).then(() => aviso('Copiado.'), falha); } catch (e) { falha(); }
  },
  diagnostico: () => relatorioDiagnostico(state, { rota: ui.rota, bloqueio: ui.bloqueio, soMemoria: ui.soMemoria, copias: snaps.lista().length }),
  snaps, assume: () => { trava.forca().then(() => location.reload()); },
  // Compartilhar (iPhone): devolve null se o aparelho não abre o menu com arquivo; senão uma promessa que diz se a pessoa concluiu.
  compartilha: (nome, texto) => { try { const f = new File([texto], nome, { type: 'application/json' }); if (!(navigator.share && navigator.canShare && navigator.canShare({ files: [f] }))) return null; return navigator.share({ files: [f], title: 'Backup do AgroRadar' }).then(() => true, () => false); } catch (e) { return null; } },
  salva: () => { persiste(); }, aviso,
  get nova() { return nova; }, get push() { return push; },
  syncLiga: (t, sn) => { sync.liga(t, sn); ui.sync = Object.assign(ui.sync || {}, sync.info(), { estado: 'ok', msg: '' }); },
  syncDesliga: () => { clearTimeout(timerSync); sync.desliga().then(() => { ui.sync = { ligado: false, ultimo: 0 }; if (ui.rota === 'voce') render(); }); },
  syncAgora: manual => { roda(manual ? 'agora' : 'auto'); },
  baixar: (nome, texto, tipo) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([texto], { type: tipo })); a.download = nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); },
  aviso: msg => aviso(msg),
  importado: n => { persiste(); replan(); render(); aviso(n ? n + ' eventos importados.' : 'Nenhum evento novo encontrado nesse arquivo.'); },
  substitui: novo => { Object.keys(state).forEach(k => delete state[k]); Object.assign(state, novo); ui.xpVisto = null; if (ui.bloqueio === 'corrompido') ui.bloqueio = null; replan(); persiste(); ui.seloNovo = null; render(); }
};

function executa(nome, dados) {
  if (nome === '__desfazer') { const s = restaurar(hist); if (s) { env.substitui(s); aviso('Desfeito.'); } else aviso('Nada para desfazer.'); return; }
  const fn = ACOES[nome]; if (!fn) return;
  const antes = JSON.stringify(state);
  const r = guardaEscrita(antes, fn(dados, env));
  if (r.salva && !ui.bloqueio) capturar(hist, antes);
  if (r.nav) { location.hash = '#/' + ui.rota; if (!r.mantemPainel) ui.painel = null; }
  aplicaResultado(r, r.undo);
  if (r.nav) window.scrollTo(0, 0);
}

// Tocar na aba em que você já está volta ao topo, como nos apps do iPhone.
document.addEventListener('click', ev => {
  const a = ev.target.closest('nav.lado a[href]'); if (!a || a.getAttribute('href') !== location.hash) return;
  window.scrollTo({ top: 0, behavior: window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
});
document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-act]'); if (!el) return;
  if (el.dataset.act === 'paleta-vai') { vaiPaleta(Number(el.dataset.k)); return; }
  if (el.dataset.act === 'paleta-fecha') { if (ev.target === el) fechaPaleta(); return; }
  if (el.dataset.act === 'paleta-abre') { abrePaleta(); return; }
  if (el.tagName === 'A') ev.preventDefault();
  executa(el.dataset.act, Object.assign({}, el.dataset, el.dataset.act === 'cal-slot' ? { _y: String(ev.clientY - el.getBoundingClientRect().top) } : {}));
});

const ponteiro = criaPonteiro({ executa: (a, d) => executa(a, d), ui: ui });
document.addEventListener('dragstart', ev => { const el = ev.target.closest && ev.target.closest('[data-drag]'); if (!el) return; ui.drag = Object.assign({}, el.dataset); ev.dataTransfer.setData('text/plain', el.dataset.id || ''); ev.dataTransfer.effectAllowed = 'move'; });
document.addEventListener('dragover', ev => { if (ui.drag && ev.target.closest && ev.target.closest('[data-drop]')) { ev.preventDefault(); ev.dataTransfer.dropEffect = 'move'; } });
document.addEventListener('drop', ev => {
  const alvo = ev.target.closest && ev.target.closest('[data-drop]'); if (!alvo || !ui.drag) return; ev.preventDefault();
  const arr = ui.drag; ui.drag = null;
  if (alvo.dataset.drop === 'coluna') { if (arr.kind === 'card') executa('card-move', { id: arr.id, col: alvo.dataset.col }); return; }
  const data = alvo.dataset.date; let min = '';
  if (alvo.dataset.drop === 'hora') { const y = ev.clientY - alvo.getBoundingClientRect().top; min = String(Math.max(H0 * 60, Math.min(23 * 60 - 15, H0 * 60 + Math.round(y / PX * 4) * 15))); }
  executa('cal-move', { id: arr.id, kind: arr.kind, ref: arr.ref, date: data, min: min });
});
document.addEventListener('dragenter', ev => { const c = ev.target.closest && ev.target.closest('.coluna'); if (c && ui.drag) c.classList.add('sobre'); });
document.addEventListener('dragleave', ev => { const c = ev.target.closest && ev.target.closest('.coluna'); if (c && !c.contains(ev.relatedTarget)) c.classList.remove('sobre'); });
document.addEventListener('dragend', () => { ui.drag = null; });
document.addEventListener('change', ev => {
  const el = ev.target.closest('[data-change]'); if (el) {
    const fn = MUDANCAS[el.dataset.change]; if (!fn) return;
    const antes = JSON.stringify(state), r = guardaEscrita(antes, fn(el.value, Object.assign({}, el.dataset), env, el));
    if (r.salva && !ui.bloqueio) capturar(hist, antes);
    aplicaResultado(r, false); return;
  }
});
document.addEventListener('input', ev => { const el = ev.target.closest('[data-input="busca"]'); if (el) { ui.busca = el.value; render(); return; } const cb = ev.target.closest('[data-input="curso-busca"]'); if (cb) { ui.cursoBusca = cb.value; ui.cursoMax = 0; render(); return; } const pq = ev.target.closest('[data-input="paleta-q"]'); if (pq && ui.paleta) { ui.paleta.q = pq.value; ui.paleta.i = 0; render(); return; } const m = ev.target.closest('[data-input="mapa-busca"]'); if (m) executa('mapa-busca', { q: m.value }); });
document.addEventListener('mouseover', ev => { const svg = document.getElementById('mapa-svg'); if (!svg) return; const no = ev.target.closest && ev.target.closest('.no[data-id]'); svg.classList.toggle('foco', !!no); svg.querySelectorAll('.no.viz').forEach(x => x.classList.remove('viz')); if (no) { const ids = (no.dataset.viz || '').split(','); svg.querySelectorAll('.no').forEach(x => { if (ids.indexOf(x.dataset.id) >= 0 || x === no) x.classList.add('viz'); }); } svg.querySelectorAll('.lig').forEach(l => l.classList.toggle('viz', !!no && (l.dataset.a === no.dataset.id || l.dataset.b === no.dataset.id))); });
document.addEventListener('submit', ev => {
  const f = ev.target.closest('form[data-form]'); if (!f) return; ev.preventDefault();
  const fn = FORMS[f.dataset.form]; if (!fn) return;
  const dados = {}; new FormData(f).forEach((v, k) => { dados[k] = String(v); });
  const antes = JSON.stringify(state), r = guardaEscrita(antes, fn(dados, env));
  if (r.salva && !ui.bloqueio) capturar(hist, antes);
  aplicaResultado(r, !!r.undo);
});
document.addEventListener('keydown', ev => {
  const alvo = ev.target, digitando = !!alvo && (/^(TEXTAREA|SELECT)$/.test(alvo.tagName) || (alvo.tagName === 'INPUT' && !/^(checkbox|radio|button|submit|range)$/.test(alvo.type)));
  if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') { ev.preventDefault(); if (ui.paleta) fechaPaleta(); else abrePaleta(); return; }
  if (ev.key === 'Escape' && !ui.paleta && (ui.treino || (ui.sim && !ui.sim.fora) || ui.sessaoFim || (ui.sessao && !ui.sessao.mini))) { executa(ui.treino ? 'treino-sai' : ui.sim && !ui.sim.fora ? (ui.sim.resultado ? 'sim-sai' : ui.sim.grade ? 'sim-grade' : 'sim-fora') : ui.sessaoFim ? 'sessao-fecha' : 'sessao-mini', {}); return; }
  if (ui.paleta) {
    if (ev.key === 'Escape') fechaPaleta(); else if (ev.key === 'Tab') ev.preventDefault(); else if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); ui.paleta.i = Math.max(0, Math.min((ui.paleta.n || 1) - 1, ui.paleta.i + (ev.key === 'ArrowDown' ? 1 : -1))); render(); } else if (ev.key === 'Enter') { ev.preventDefault(); vaiPaleta(ui.paleta.i); }
    return;
  }
  if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'z' && !digitando) { ev.preventDefault(); executa('__desfazer', {}); return; }
  if (ev.key === 'Escape' && ui.painel) { if (alvo && alvo.matches && alvo.matches('[data-change]')) alvo.dispatchEvent(new Event('change', { bubbles: true })); ui.painel = null; render(); return; }
  if ((ev.key === 'Enter' || ev.key === ' ') && alvo.matches && alvo.matches('g.no[data-act]')) { ev.preventDefault(); executa(alvo.dataset.act, Object.assign({}, alvo.dataset)); return; }
  if (digitando || ev.metaKey || ev.ctrlKey || ev.altKey) return;
  if (ui.rota === 'calendario') {
    const mapa = { d: 'dia', w: 'semana', m: 'mes', a: 'agenda' };
    if (mapa[ev.key]) { executa('cal-modo', { v: mapa[ev.key] }); return; }
    if (ev.key === 'n') { ev.preventDefault(); executa('cal-novo', { date: ui.calRef || ctx().hoje }); return; }
    if (ev.key === 't') { executa('cal-nav', { v: '0' }); return; }
    if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') { executa('cal-nav', { v: ev.key === 'ArrowLeft' ? '-1' : '1' }); return; }
  }
  const n = Number(ev.key);
  if (n >= 1 && n <= ABAS.length) { location.hash = '#/' + ABAS[n - 1]; return; }
  if (n === 6) { location.hash = '#/calendario'; return; }
  if (ev.key === '/') { ev.preventDefault(); ui.rota = 'alvos'; ui.alvosSub = 'opps'; location.hash = '#/alvos'; render(); const b = document.getElementById('busca'); if (b) b.focus(); }
  if (ev.key === 'n') { ev.preventDefault(); ui.rota = 'hoje'; location.hash = '#/hoje'; render(); const f = document.querySelector('form[data-form=meta] input[name=titulo]'); if (f) f.focus(); }
});
// Folha inferior: tocar fora dela (no fundo escurecido) fecha.
document.addEventListener('click', ev => { if (ev.target.id === 'app' && ui.painel && ui.mobile) { ui.painel = null; render(); } });
document.addEventListener('visibilitychange', () => { if (!sync.configurado()) return; if (document.visibilityState === 'hidden') roda('saindo'); else if (Date.now() - (sync.info().ultimo || 0) > 60000) roda('voltou'); });
window.addEventListener('hashchange', () => {
  const r0 = location.hash.replace('#/', ''); if (!rotaValida(r0)) return;
  const antes = ui.rota, subAntes = ui.estudarSub, r = vaiPara(ui, r0);
  if (r !== r0) history.replaceState(null, '', '#/' + r);
  if (r === antes && ui.estudarSub === subAntes) return;
  ui.painel = null; render(); window.scrollTo(0, 0);
});
window.addEventListener('error', ev => { aviso('Algo deu errado: ' + (ev.message || 'erro desconhecido')); });
if (window.matchMedia) window.matchMedia('(max-width:760px)').addEventListener('change', () => render());
if (window.matchMedia) window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (state.theme === 'auto') render(); });

(function iniciar() {
  const r0 = location.hash.replace('#/', ''); if (rotaValida(r0)) { const r = vaiPara(ui, r0); if (r !== r0) history.replaceState(null, '', '#/' + r); }
  if (state.targets.length) replan();
  try { ui.sessao = leSessao(armazenamento.getItem('agroradar_sessao'), Date.now(), ctx().topicsById); ui.sim = leProva(armazenamento.getItem('agroradar_prova'), Date.now(), state); } catch (e) { ui.sessao = ui.sim = null; }
  if (!ui.bloqueio) registraSelos(state, ctx()); // selos já conquistados ficam guardados sem festa
  disco = criaDisco({ state, ui, render, aviso, atualizaSalvo, propoe });
  render();
  if (carga.migradoDe) aviso('Seus dados da versão anterior foram trazidos para a v6.');
  if (carga.problema === 'corrompido') { try { armazenamento.setItem('agroradar_quarentena_' + todayISO(), carga.textoBruto); } catch (e) { /* sem espaço: o texto continua na tela */ } }
  if (!trava.pega() && !ui.bloqueio) ui.bloqueio = 'outra-aba';
  trava.inicia();
  if (ui.bloqueio) render();
  setTimeout(() => { if (!ui.bloqueio && !trava.confere()) { ui.bloqueio = 'outra-aba'; render(); } }, 300);
  snaps.inicia().then(async () => {
    // Abriu vazio, mas existe a cópia contínua: o navegador pode ter apagado os dados. Propõe restaurar (nada é trocado sem a pessoa confirmar).
    if (carga.semDados && !ui.bloqueio) {
      const esp = await snaps.lerEspelho(), r = esp && importarJSON(esp.json);
      if (r && r.ok && !r.futuro) { await snaps.guarda(r.state, esp.t.slice(0, 10), 'cópia contínua'); propoe(r.state, 'a cópia automática de ' + esp.t.slice(8, 10) + '/' + esp.t.slice(5, 7)); aviso('Encontrei uma cópia dos seus dados. Confira e restaure em Você.'); return; }
    }
    if (!ui.bloqueio) snaps.guarda(state, todayISO());
    push.confere(); roda('abrir');
  });
  if (carga.descartados) aviso(carga.descartados + ' item(ns) com formato inválido foram descartados ao abrir os dados.');
  try { if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => { /* sem service worker: o app segue normal */ }); } catch (e) { /* sem suporte */ }
  if (!ui.bloqueio) nova.inicia();
  const alvo = new URLSearchParams(location.search).get('abre'); if (alvo) { history.replaceState(null, '', location.pathname + location.hash); abreAlvo(alvo); }
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', ev => { if (ev.data && ev.data.tipo === 'abre') abreAlvo(ev.data.u); });
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().then(v => { ui.persistente = v; if (ui.rota === 'voce') render(); }).catch(() => { /* sem resposta */ }); } catch (e) { /* sem suporte */ }
  disco.iniciar(); setInterval(atualizaSalvo, 15000); setInterval(tiqueSessao, 1000);
  setInterval(() => { const c = document.getElementById('sim-cron'); if (!c || !ui.sim || ui.sim.pausa != null) return; const f = ui.sim.fimEm - Date.now(); c.textContent = relogioProva(f); if (f <= 0) executa('sim-tempo', {}); }, 1000);
  window.__agroradar = { state, ui, ctx, executa, nova, push, copias: () => snaps.lista().map(x => x.rotulo), morph: morphHtml, lock: () => trava.lockEstado(), cache: () => cacheCtx.contagem() };
})();
/* EOF:main */
