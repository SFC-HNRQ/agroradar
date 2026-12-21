// selo.js — número no ícone do app instalado (revisões e blocos de estudo que vencem hoje). Só onde o sistema permite; senão, não faz nada.
import { revisoesVencidas } from '../core/mastery.js';

export function pendentesDeHoje(state, hoje) {
  return revisoesVencidas(state, hoje).length + state.plan.filter(b => !b.done && b.date <= hoje).length;
}

export function atualizaSelo(state, hoje, ui) {
  const n = pendentesDeHoje(state, hoje);
  if (ui.seloN === n) return n;
  ui.seloN = n;
  try {
    if (n > 0 && navigator.setAppBadge) navigator.setAppBadge(n).catch(() => { /* sem permissão */ });
    else if (n === 0 && navigator.clearAppBadge) navigator.clearAppBadge().catch(() => { /* sem permissão */ });
  } catch (e) { /* sem suporte */ }
  return n;
}
/* EOF:selo */
