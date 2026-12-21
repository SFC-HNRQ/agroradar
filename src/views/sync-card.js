// sync-card.js — seção "Sincronizar com outros aparelhos" (Gist privado do GitHub, cifrado). Mostrada em Você.
import { esc } from '../core/util.js';
import { textoHa } from '../core/arquivo.js';
import { kSecao, kBotao } from '../ui/kit.js';

const LINK_TOKEN = 'https://github.com/settings/tokens/new?scopes=gist&description=AgroRadar';

export function viewSync(ui) {
  const s = ui.sync || {};
  let corpo;
  if (!s.ligado) {
    corpo = '<div class="card"><p class="peq mut" style="margin-bottom:10px">Mantém iPhone e PC iguais. Seus dados vão para um arquivo privado na sua conta do GitHub, <b>cifrados aqui no aparelho com uma senha que só você sabe</b>: nem o GitHub consegue ler. Se você esquecer a senha, não há como recuperar o arquivo (os backups continuam valendo).</p>'
      + '<ol class="peq" style="margin:0 0 12px 18px;padding:0"><li><a href="' + LINK_TOKEN + '" target="_blank" rel="noopener noreferrer">Crie uma chave no GitHub</a> (já vem só com a permissão "gist") e copie o código.</li><li>Cole aqui e invente uma senha. Use a <b>mesma chave e a mesma senha</b> nos outros aparelhos.</li></ol>'
      + '<form class="filtros" data-form="sync-liga" autocomplete="off"><label class="peq">Chave do GitHub (token)<input type="password" name="token" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ghp_..."></label>'
      + '<label class="peq">Senha de cifragem<input type="password" name="senha" autocomplete="new-password" placeholder="mínimo 8 caracteres"></label>'
      + '<label class="peq">Repita a senha<input type="password" name="senha2" autocomplete="new-password"></label><button class="btn pri" type="submit">Ligar</button></form>'
      + (s.msg ? '<p class="peq" style="color:var(--wnt);margin-top:8px">' + esc(s.msg) + '</p>' : '') + '</div>';
  } else {
    const quando = s.ultimo ? 'Última sincronização ' + textoHa(Date.now() - s.ultimo) + '.' : 'Ainda não sincronizou.';
    const estado = s.estado === 'sincronizando' ? 'Sincronizando…' : s.estado === 'erro' ? s.msg : (s.msg || quando);
    corpo = '<div class="card"><div class="barra-l" style="gap:12px"><div style="flex:1"><b>Ligada</b><div class="peq ' + (s.estado === 'erro' ? '' : 'mut') + '"' + (s.estado === 'erro' ? ' style="color:var(--wnt)"' : '') + '>' + esc(estado) + '</div></div>'
      + kBotao('Sincronizar agora', 'sync-agora', {}, 'pri') + '</div>'
      + '<p class="peq mut" style="margin:10px 0">Sincroniza ao abrir, ao voltar para o app e alguns segundos depois de cada mudança. Mudanças feitas ao mesmo tempo em itens diferentes se juntam; no mesmo item vale a mais recente. Antes de aceitar algo de fora, o app guarda uma cópia (Você → Cópias automáticas).</p>'
      + kBotao('Desligar neste aparelho', 'sync-desliga', {}, 'suave') + '</div>';
  }
  return kSecao('Sincronizar com outros aparelhos', corpo);
}
/* EOF:sync-card */
