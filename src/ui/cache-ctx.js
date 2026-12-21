// cache-ctx.js — guarda o contexto calculado e só recalcula quando os dados (ou o dia/minuto) mudam.
// A chave é um carimbo do estado; assim nenhuma ação precisa lembrar de "invalidar" nada.

function carimbo(texto) {
  let h = 5381;
  for (let i = 0; i < texto.length; i++) h = ((h << 5) + h + texto.charCodeAt(i)) | 0;
  return texto.length + ':' + (h >>> 0).toString(36);
}

export function criaCacheCtx(state, montar, hoje) {
  let guardado = null, chave = '', acertos = 0, erros = 0;
  return {
    obter() {
      const k = carimbo(JSON.stringify(state)) + '|' + hoje() + '|' + Math.floor(Date.now() / 60000);
      if (guardado && k === chave) { acertos++; return guardado; }
      erros++; guardado = montar(state, hoje()); chave = k; return guardado;
    },
    solta() { guardado = null; },
    contagem() { return { acertos, erros }; }
  };
}
/* EOF:cache-ctx */
