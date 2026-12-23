// sessao.js — sessão de estudo com cronômetro. O tempo sai do relógio (não de um contador), então bloquear a tela ou fechar o app não estraga a conta.
export const DURACOES = [15, 25, 50];
export const MIN_VALIDO = 1; // sessão com menos de 1 minuto não vira registro

export function novaSessao(topicId, min, agora) { return { topicId: topicId, dur: Math.max(5, Math.min(180, Math.round(Number(min) || 25))), ini: agora, pausa: null, parado: 0, fase: 'estudo' }; }
export function decorridoMs(s, agora) { return Math.max(0, (s.pausa || agora) - s.ini - s.parado); }
export function restanteMs(s, agora) { return Math.max(0, s.dur * 60000 - decorridoMs(s, agora)); }
export function pausaSessao(s, agora) { return s.pausa ? Object.assign({}, s, { parado: s.parado + (agora - s.pausa), pausa: null }) : Object.assign({}, s, { pausa: agora }); }
export function maisTempo(s, min, agora) { // quem pede mais tempo depois do fim recomeça a contar de agora, sem ganhar o tempo parado
  const sobra = decorridoMs(s, agora) - s.dur * 60000, n = Object.assign({}, s, { fase: 'estudo', dur: Math.min(180, s.dur + min) });
  if (sobra > 0) n.parado = s.parado + sobra;
  return n;
}
// Minutos que valem: o que passou de verdade, no máximo a duração combinada (celular esquecido na mesa não conta como estudo).
export function minutosDaSessao(s, agora) { return Math.min(s.dur, Math.round(decorridoMs(s, agora) / 60000)); }
export function relogio(ms) { const t = Math.ceil(ms / 1000); return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); }
// Estágio da plantinha durante a sessão (0 a 4).
export function crescimento(s, agora) { return Math.min(4, Math.floor(decorridoMs(s, agora) / (s.dur * 60000) * 5)); }

// Sessão guardada no aparelho: só volta se for de hoje e tiver o formato certo.
export function leSessao(txt, agora, topicsById) {
  try {
    const s = JSON.parse(txt || 'null');
    if (!s || !topicsById[s.topicId] || !(s.dur >= 5 && s.dur <= 180) || !(s.ini > 0 && s.ini <= agora) || !(s.parado >= 0) || agora - s.ini > 12 * 3600000) return null;
    return { topicId: s.topicId, dur: s.dur, ini: s.ini, pausa: s.pausa > 0 ? s.pausa : null, parado: s.parado, fase: s.fase === 'nota' ? 'nota' : 'estudo', mini: !!s.mini };
  } catch (e) { return null; }
}
/* EOF:sessao */
