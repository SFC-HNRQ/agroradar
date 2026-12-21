// faixa.js — aviso fixo no topo quando algo ameaça os dados (não some sozinho como o toast).
const bt = (act, rot) => '<button class="btn" type="button" data-act="' + act + '">' + rot + '</button>';

export function htmlFaixa(ui, nSnaps) {
  if (ui.bloqueio === 'corrompido') return '<span>Os dados salvos neste navegador estão ilegíveis. Nada novo será salvo até você escolher.</span>'
    + (nSnaps ? bt('quarentena-restaurar', 'Restaurar a cópia automática mais recente') : '') + bt('quarentena-baixar', 'Baixar o texto corrompido') + bt('quarentena-vazio', 'Começar vazio');
  if (ui.bloqueio === 'futuro') return '<span>Estes dados foram salvos por uma versão mais nova do AgroRadar. Esta versão só mostra e não salva, para não estragar nada.</span>' + bt('baixar-leitura', 'Baixar uma cópia');
  if (ui.bloqueio === 'outra-aba') return '<span>O AgroRadar está aberto em outra aba, que é a que edita. Esta aba é só leitura.</span>' + bt('trava-assume', 'Editar por aqui') + bt('baixar-leitura', 'Baixar uma cópia');
  if (ui.soMemoria) return '<span>Este navegador não permite guardar dados: nada está sendo salvo. Baixe o backup antes de fechar.</span>' + bt('backup', 'Baixar backup');
  if (ui.falhaSalvar) return '<span>Não consegui salvar (o navegador pode estar sem espaço). Baixe o backup agora.</span>' + bt('backup', 'Baixar backup');
  return '';
}
/* EOF:faixa */
