// voce.js — preferências: capacidade, dias indisponíveis, pesos, backup, calendário externo, tema e saúde dos dados.
import { esc, fmtBR, daysBetween } from '../core/util.js';
import { PROFILE, WEIGHT_LABELS } from '../data/catalog.js';
import { diasSemBackup } from '../core/store.js';
import { hhmm, janelaIni } from '../core/eventos.js';
import { REGRAS, ativa } from '../core/regras.js';
import { textoResumo } from '../core/arquivo.js';
import { kSecao, kBotao, kChip, kRecolhe } from '../ui/kit.js';
import { viewConquistas } from './jogo.js';
import { viewSync } from './sync-card.js';
import { NOVIDADES } from '../data/novidades.js';
import { cartaoAvisosVoce } from './avisos.js';
import { linkFontes } from './ref.js';
import { FONTES } from '../data/fontes.js';
import { FONTES_ESTADO } from '../data/fontes-estado.js';

const DIAS_CAP = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function viewDados(ctx, ui) {
  const { state, hoje } = ctx, d = diasSemBackup(state, hoje), dk = ui.disco || {};
  let h = '';
  if (ui.restaurar) {
    const r = ui.restaurar;
    h += kSecao('Conferir antes de restaurar', '<div class="card"><p>Você vai trocar os dados atuais por <b>' + esc(r.nome) + '</b>.</p><dl class="kv"><dt>Agora</dt><dd>' + esc(textoResumo(r.atual)) + '</dd><dt>Vai ficar</dt><dd>' + esc(textoResumo(r.novo)) + '</dd></dl><p class="mut peq">Uma cópia dos dados atuais fica guardada, então dá para voltar atrás.</p><p style="display:flex;gap:8px;margin-top:10px">' + kBotao('Restaurar', 'restaura-confirma', {}, 'pri') + kBotao('Cancelar', 'restaura-cancela', {}) + '</p></div>');
  }
  let corpo = '<p class="mut peq" style="margin-bottom:10px">Seus dados ficam neste navegador. ' + (d === Infinity ? 'Nenhum backup baixado ainda.' : 'Último backup baixado há ' + d + ' dias.') + '</p>';
  if (dk.suportado) {
    corpo += dk.ativo ? '<p>' + kChip(dk.estado === 'ok' ? 'gravando em ' + dk.nome : dk.estado === 'permissao' ? 'arquivo pausado' : 'erro ao gravar', dk.estado === 'ok' ? 'ok' : 'warn') + '</p><p style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">' + (dk.estado !== 'ok' ? kBotao('Reconectar arquivo', 'disco-reconectar', {}, 'pri') : '') + kBotao('Trocar de arquivo', 'disco-novo', {}) + kBotao('Desligar', 'disco-desligar', {}) + '</p>'
      : '<p style="display:flex;gap:8px;flex-wrap:wrap">' + kBotao('Salvar num arquivo', 'disco-novo', {}, 'pri') + kBotao('Abrir arquivo de dados', 'disco-abrir', {}) + '</p><p class="mut peq">Escolha uma pasta (de preferência do Google Drive ou OneDrive): o app grava sozinho 2 segundos depois de cada mudança.</p>';
  } else corpo += '<p class="mut peq">Este navegador não deixa o app gravar num arquivo. Use o Chrome ou o Edge, ou baixe o backup toda semana.</p>';
  corpo += '<p style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">' + (ui.podeCompartilhar ? kBotao('Enviar backup (Compartilhar)', 'backup-compartilha', {}, 'pri') : '') + kBotao('Baixar backup (.json)', 'backup', {}, dk.ativo || ui.podeCompartilhar ? '' : (dk.suportado ? '' : 'pri')) + '<label class="btn">Restaurar backup<input type="file" accept="application/json,.json" data-change="importa" class="sr"></label>' + kBotao('Exportar calendário (.ics)', 'ics', {}) + '<label class="btn">Importar calendário (.ics)<input type="file" accept=".ics,text/calendar" data-change="importa-ics" class="sr"></label></p><p class="mut peq" style="margin-top:8px">Importe o .ics do Google Agenda (aulas, por exemplo): vira compromisso fixo e o plano desvia.</p>';
  const snaps = (ui.snaps || []).slice().reverse();
  if (snaps.length) corpo += '<h3 style="margin-top:16px">Cópias automáticas neste navegador</h3><ul class="lim">' + snaps.map(x => '<li>' + fmtBR(x.d) + (x.rotulo ? ' · ' + esc(x.rotulo) : '') + ' <span class="mut peq">(' + x.kb + ' KB)</span> ' + kBotao('Ver e voltar', 'snap-ver', { i: x.i }) + '</li>').join('') + '</ul>';
  h += kSecao('Seus dados', '<div class="card">' + corpo + '</div>');
  h += kSecao('Diagnóstico', '<div class="card"><p style="margin-bottom:8px">Versão ' + NOVIDADES.versao + '</p><p style="margin-bottom:12px">' + kBotao('Procurar atualização', 'nova-confere', {}, '') + ' ' + kBotao('O que mudou', 'nova-ver', {}, 'suave') + '</p><p class="mut peq" style="margin-bottom:8px">Copia um texto curto com versão, tela, tempos de cada aba, espaço usado e erros. Não inclui seus dados. Cole na conversa com o Claude quando algo estiver estranho.</p><p>' + kBotao('Copiar relatório de diagnóstico', 'diagnostico', {}, '') + '</p>'
    + (ui.diagTexto ? '<textarea class="diag" readonly aria-label="Relatório de diagnóstico">' + esc(ui.diagTexto) + '</textarea><p>' + kBotao('Fechar', 'diagnostico-fecha', {}, 'suave peq') + '</p>' : '') + '</div>');
  return h;
}

function resumoFontes() {
  const l = Object.keys(FONTES), ok = l.filter(id => ['ok', 'congresso'].includes((FONTES_ESTADO.links[id] || [])[0])).length, m = Object.keys(FONTES_ESTADO.mudou).length;
  return l.length + ', e o robô abriu ' + ok + (m ? '. ' + kChip(m + (m === 1 ? ' texto mudou' : ' textos mudaram'), 'warn') : '') + '<br>' + linkFontes();
}

export function viewVoce(ctx, ui) {
  const { state, hoje } = ctx;
  const pf = state.perfil || {};
  // No celular os blocos ficam em grupos recolhidos; no PC, todos à vista.
  const partes = [], grupo = (id, titulo, dica, html) => { partes.push(ctx.mobile ? kRecolhe('voce-' + id, titulo, html, dica) : html); };
  let h = '<h1 style="margin-bottom:6px">Você</h1><p class="mut">' + esc([pf.nome, pf.instituicao].filter(Boolean).join(' · ') || 'Seu perfil fica só nos seus dados, nunca no código do app.') + '</p>';
  h += '<div class="card salvo-card"><div><b>Dados</b><div class="salvo-eco peq mut"></div></div>' + kBotao('Fazer backup', 'backup', {}, 'suave') + '</div>'
    + (ui.persistente === true ? '<p class="mut peq" style="margin-top:8px">O navegador prometeu não apagar estes dados por falta de espaço ou de uso.</p>' : ui.persistente === false ? '<p class="mut peq" style="margin-top:8px">O navegador ainda não protege estes dados contra limpeza automática. Instalar na Tela de Início ajuda; o backup resolve de vez.</p>' : '');
  h += kSecao('Seu perfil', '<div class="card filtros"><label class="peq" style="flex:1;min-width:180px">Nome<input data-change="perfil-campo" data-campo="nome" value="' + esc(pf.nome || '') + '" placeholder="Como quer ser chamado" autocomplete="given-name"></label>'
    + '<label class="peq" style="flex:2;min-width:220px">Curso e instituição<input data-change="perfil-campo" data-campo="instituicao" value="' + esc(pf.instituicao || '') + '" placeholder="Ex.: Agronomia, formatura em 2027"></label></div>');
  h += '<p class="tp-b" style="margin-top:10px">' + kBotao('Montar o app em 3 perguntas', 'bv-passo', { v: 1 }) + '</p>';
  h += kSecao('Avisos', cartaoAvisosVoce(ctx));
  { let h = '';
  h += kSecao('Quanto você consegue estudar por dia', '<div class="card"><div class="cols-cap">' + [1, 2, 3, 4, 5, 6, 0].map(d => '<div><label for="cap' + d + '">' + DIAS_CAP[d] + '</label><input id="cap' + d + '" type="number" min="0" max="600" step="15" value="' + state.capacity[d] + '" data-change="capacidade" data-dia="' + d + '"></div>').join('') + '</div><p class="mut peq" style="margin-top:8px">Em minutos. O plano reserva 15% para revisões e nunca passa disso.</p>'
    + '<form class="filtros" data-form="bloqueio" style="margin-top:12px"><span class="peq mut" id="rot-bloq">Dia indisponível</span><input type="date" name="date" aria-labelledby="rot-bloq" required><button class="btn" type="submit">Bloquear</button></form>'
    + (state.blocked.length ? '<p>' + state.blocked.slice().sort().map(d => '<button class="btn peq" data-act="bloqueia" data-date="' + esc(d) + '" title="Desbloquear">' + fmtBR(d) + ' ×</button> ').join('') + '</p>' : '') + '<p style="margin-top:10px">' + kBotao('Replanejar agora', 'replanejar', {}) + '</p></div>');
  h += kSecao('Janela de estudo', '<div class="card"><p class="mut peq" style="margin-bottom:8px">A que horas você começa a estudar em cada dia. O plano encaixa os blocos a partir daí e desvia de aulas e eventos. Deixe vazio para não estudar naquele dia.</p><div class="cols-cap">' + [1, 2, 3, 4, 5, 6, 0].map(d => { const v = janelaIni(state, d); return '<div><label for="jan' + d + '">' + DIAS_CAP[d] + '</label><input id="jan' + d + '" type="time" value="' + (v === null || v === undefined ? '' : hhmm(v)) + '" data-change="janela" data-dia="' + d + '"></div>'; }).join('') + '</div></div>');
  h += kSecao('O que pesa na aderência das vagas', '<div class="card">' + Object.keys(state.weights).map(k => '<div class="peso"><label for="w' + k + '">' + esc(WEIGHT_LABELS[k] || k) + '</label><input id="w' + k + '" type="range" min="0" max="50" value="' + state.weights[k] + '" data-change="peso" data-k="' + k + '"><b class="num">' + state.weights[k] + '</b></div>').join('') + '<p style="margin-top:8px">' + kBotao('Restaurar padrão', 'pesos-padrao', {}, 'suave') + '</p></div>');
  grupo('ritmo', 'Ritmo e preferências', 'horas, horários, pesos', h); }
  { let h = '';
  h += viewConquistas(ctx);
  grupo('selos', 'Conquistas', 'selos e missões', h); }
  { let h = '';
  h += viewDados(ctx, ui);
  h += viewSync(ui);
  grupo('dados', 'Dados e sincronização', 'backup, aparelhos', h); }
  { let h = '';
  h += kSecao('Automações do quadro', '<div class="card">' + REGRAS.map(r => '<label class="check"><input type="checkbox" data-change="regra" data-id="' + r.id + '"' + (ativa(state, r.id) ? ' checked' : '') + '><span>' + esc(r.nome) + '</span></label>').join('') + '<p class="mut peq" style="margin-top:8px">Sempre ligada: meta com data aparece no Calendário.</p></div>');
  h += kSecao('Aparência', '<p>' + ['auto', 'claro', 'escuro'].map(t => kBotao(t[0].toUpperCase() + t.slice(1), 'tema', { v: t }, state.theme === t ? 'pri' : '')).join(' ') + ' ' + kBotao(state.compact ? 'Densidade: compacta' : 'Densidade: confortável', 'compacto', {}) + '</p>');
  const verif = ctx.opps.filter(o => o.verificationStatus === 'verificado'), hip = ctx.opps.filter(o => o.verificationStatus !== 'verificado');
  const vencidas = ctx.opps.filter(o => o.verificationStatus === 'verificado' && o.deadline && o.deadline < hoje && ['Encerrada', 'Descartada', 'Inscrito', 'Aprovado'].indexOf(o.status) < 0);
  const velhas = verif.filter(o => o.lastVerified && daysBetween(o.lastVerified, hoje) > 45);
  h += kSecao('Saúde dos dados', '<div class="card"><dl class="kv"><dt>Oportunidades</dt><dd>' + ctx.opps.length + ' (' + verif.length + ' verificadas, ' + hip.length + ' hipóteses)</dd><dt>Prazo vencido sem status</dt><dd>' + (vencidas.length ? kChip(vencidas.length + '', 'warn') + ' ' + vencidas.map(o => esc(o.org)).join(', ') : 'nenhuma') + '</dd><dt>Verificadas há mais de 45 dias</dt><dd>' + (velhas.length ? kChip(velhas.length + '', 'warn') : 'nenhuma') + '</dd><dt>Tópicos / campos</dt><dd>' + ctx.topics.length + ' / ' + ctx.map.nodes.length + '</dd><dt>Registros de estudo</dt><dd>' + state.studyLog.length + '</dd><dt>Fontes de estudo</dt><dd>' + resumoFontes() + '</dd></dl></div>');
  h += kSecao('Zona de risco', ui.pedeReset
    ? '<form class="filtros" data-form="reset-confirma"><span class="peq">Para apagar tudo, digite <b>apagar</b>:</span><input name="txt" autocomplete="off" required><button class="btn perigo" type="submit">Apagar tudo</button>' + kBotao('Cancelar', 'reset-cancela', {}, 'peq') + '</form><p class="mut peq" style="margin-top:6px">Antes de apagar, o app guarda uma cópia automática com o rótulo "antes de apagar".</p>'
    : '<p>' + kBotao('Apagar todos os meus dados', 'reset', {}, 'perigo') + '</p><p class="mut peq" style="margin-top:6px">Pede confirmação e guarda uma cópia antes. Depois você ainda poderá desfazer por alguns segundos.</p>');
  grupo('app', 'Aparência e avançado', 'tema, regras, apagar', h); }
  return h + partes.join('');
}
/* EOF:voce */
