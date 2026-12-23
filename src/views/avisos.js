// avisos.js — a folha do sino: a lista de avisos e os ajustes (ligar, desligar e escolher), tudo no mesmo lugar.
import { esc } from '../core/util.js';
import { avisosAtuais, prefsAvisos, TIPOS_AVISO, ANTECEDENCIAS } from '../core/avisos.js';
import { spIcone, spBrotinho } from '../ui/sprites.js';
import { kBotao, kChip, kInterruptor } from '../ui/kit.js';
import { paginaDeSegredos, nomeDoSegredo } from '../ui/push.js';

const cabAvisos = (titulo, volta) => '<div class="painel-h"><div><h2>' + titulo + '</h2></div><div class="painel-bt">' + (volta ? kBotao('Voltar', 'avisos-aba', { v: 'lista' }, 'suave peq') : '') + kBotao('Fechar', 'fechar', {}, 'suave peq') + '</div></div>';

function linhaAviso1(a, novo) {
  const tom = a.tipo === 'prazo' || a.tipo === 'prova' ? (a.dias <= 1 ? 'bad' : 'ac') : a.tipo === 'estudo' ? 'ok' : '';
  const dados = a.opp ? ' data-act="painel" data-tipo="opp" data-id="' + esc(a.opp) + '"' : ' data-act="ir" data-rota="' + a.ir.rota + '"' + (a.ir.sub ? ' data-sub="' + a.ir.sub + '"' : '');
  return '<li class="av-i"><button type="button" class="av-b"' + dados + '><span class="av-p' + (novo ? ' novo' : '') + '"' + (novo ? ' role="img" aria-label="novo"' : '') + '></span><span class="av-m"><b>' + esc(a.titulo) + '</b>' + (a.tipo === 'radar' ? '<span class="mut peq av-s">' + esc(a.texto) + '</span>' : '<span>' + kChip(a.texto, tom) + '</span>') + (a.sub ? '<span class="mut peq av-s">' + esc(a.sub) + '</span>' : '') + '</span></button>'
    + (a.tipo === 'prazo' ? kBotao('Em espera', 'opp-espera', { id: a.opp }, 'suave peq') : '') + '</li>';
}

function listaAvisos(ctx, ui) {
  const p = prefsAvisos(ctx.state), l = avisosAtuais(ctx), novos = new Set(ui.avisosNovos || []);
  let h = cabAvisos('Avisos');
  if (!p.ligado) return h + '<div class="av-0">' + spIcone('sino0', 4) + '<p><b>Avisos desligados</b></p><p class="mut">Nada aparece no sino, no ícone nem na tela do aparelho.</p>' + kBotao('Ligar avisos', 'avisos-liga', { v: '1' }, 'pri') + '</div>' + rodapeAvisos();
  h += l.length ? '<ul class="av-l">' + l.map(a => linhaAviso1(a, novos.has(a.chave))).join('') + '</ul>' : '<div class="av-0">' + spBrotinho(4) + '<p><b>Nada pedindo atenção</b></p><p class="mut">Os próximos prazos aparecem aqui quando estiverem perto.</p></div>';
  return h + rodapeAvisos();
}
const rodapeAvisos = () => '<div class="av-r">' + kBotao('Ajustar avisos', 'avisos-aba', { v: 'ajustes' }) + '</div>';

function blocoFechado(ui) {
  const s = (ui.push || {}).sit || 'desligado', url = paginaDeSegredos(location), nome = nomeDoSegredo();
  let c = '';
  if (s === 'sem-suporte') c = '<p class="mut peq">Este navegador não recebe notificações. Abra o site pelo Chrome ou Edge no PC, ou pelo app instalado no iPhone.</p>';
  else if (s === 'instalar') c = '<p class="mut peq">No iPhone, primeiro instale: Compartilhar → Adicionar à Tela de Início. Depois abra o AgroRadar pelo ícone e volte aqui.</p>';
  else if (s === 'negado') c = '<p class="mut peq">As notificações do AgroRadar estão bloqueadas neste aparelho. Libere em Ajustes → Notificações → AgroRadar (iPhone) ou no cadeado ao lado do endereço (PC) e volte aqui.</p>';
  else if (s === 'ligado') c = '<p>' + kChip('Ligado neste aparelho', 'ok') + '</p><p class="mut peq">Chega de manhã, só quando há data perto, e às segundas. O horário varia alguns minutos.</p><p class="av-bts">' + kBotao('Ver um exemplo', 'push-teste', {}) + kBotao('Desligar neste aparelho', 'push-desliga', {}, 'suave') + '</p>';
  else if (s === 'codigo') c = '<p>Falta um passo, uma vez só: guardar o código no seu GitHub, para o robô saber para onde mandar.</p><ol class="av-passos"><li>' + kBotao('Copiar o código', 'push-copia', {}, 'pri') + '</li>'
    + '<li>' + (url ? '<a class="btn" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">Abrir o GitHub</a>' : 'Abra Settings → Secrets → Actions → New secret no seu repositório') + '</li><li>Em <b>Name</b>, escreva <code>' + nome + '</code> ' + kBotao('Copiar nome', 'push-copia-nome', {}, 'suave peq') + '<br>Em <b>Secret</b>, cole o código e toque em <b>Add secret</b>.</li><li>' + kBotao('Pronto, já colei', 'push-colado', {}) + '</li></ol>'
    + '<p class="mut peq">O código só serve para mandar avisos a este aparelho. Não mostre para ninguém.</p><p>' + kBotao('Desistir', 'push-desliga', {}, 'suave peq') + '</p>';
  else c = '<p class="mut peq">' + ((ui.push || {}).caiu ? 'O sistema cancelou os avisos deste aparelho. Ligue de novo e troque o código no GitHub. ' : '') + 'Recebe o aviso mesmo sem abrir o AgroRadar. O texto é montado dentro do aparelho: o robô só manda o sinal.</p><p>' + kBotao('Ligar neste aparelho', 'push-liga', {}, 'pri') + '</p>';
  return '<h3>Com o app fechado</h3>' + c;
}

function ajustesAvisos(ctx, ui) {
  const p = prefsAvisos(ctx.state), nEsp = ctx.opps.filter(o => o.espera && !o.arquivada).length;
  let h = cabAvisos('Ajustar avisos', true) + '<div class="av-g">' + kInterruptor('Avisos', p.ligado ? 'Toque para silenciar tudo de uma vez' : 'Tudo em silêncio', p.ligado, 'avisos-liga', {}) + '</div>';
  if (!p.ligado) return h + '<p class="mut peq">Desligar também cancela a notificação com o app fechado neste aparelho.</p>';
  h += '<h3>O que avisar</h3><div class="av-g">' + TIPOS_AVISO.map(t => kInterruptor(t[1], t[2], p.tipos[t[0]], 'avisos-tipo', { id: t[0] })).join('') + '</div>';
  h += '<h3>Quando avisar de uma data</h3><div class="av-d" role="group" aria-label="Antecedência">' + ANTECEDENCIAS.map(a => '<button type="button" class="btn" data-act="avisos-dia" data-d="' + a[0] + '" aria-pressed="' + (p.dias.indexOf(a[0]) >= 0) + '">' + a[1] + '</button>').join('') + '</div>';
  h += blocoFechado(ui);
  return h + (nEsp ? '<p class="mut peq av-e">' + nEsp + (nEsp === 1 ? ' vaga em espera não avisa.' : ' vagas em espera não avisam.') + ' Para mudar, abra a vaga no Radar.</p>' : '');
}

export function painelAvisos(ctx, ui, aba) { return aba === 'ajustes' ? ajustesAvisos(ctx, ui) : listaAvisos(ctx, ui); }

// Bloco em Você: o interruptor geral à mão e a porta para os ajustes.
export function cartaoAvisosVoce(ctx) {
  const p = prefsAvisos(ctx.state);
  return '<div class="card av-g">' + kInterruptor('Avisos', p.ligado ? 'Prazos, provas, revisões e novidades do radar' : 'Tudo em silêncio', p.ligado, 'avisos-liga', {}) + (p.ligado ? '<p class="av-bts">' + kBotao('Ajustar avisos', 'avisos-abre', { v: 'ajustes' }) + '</p>' : '') + '</div>';
}
/* EOF:avisos */
