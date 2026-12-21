// srs.js — agendador de revisão espaçada no estilo FSRS 4.5 (implementação própria, simplificada).
// NÃO é a biblioteca ts-fsrs: usa os mesmos conceitos (estabilidade S, dificuldade D, retenção R) e pesos padrão publicados.
// Tempo em dias inteiros (datas ISO). Nota: 1 errei, 2 difícil, 3 bom, 4 fácil.
import { addDays, daysBetween, clamp } from './util.js';

export const SRS_W = [0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755];
const DECAY = -0.5;
const FACTOR = 19 / 81;
export const RETENCAO_ALVO = 0.9;

export function newCard() { return { S: 0, D: 0, reps: 0, lapses: 0, last: null, due: null }; }

export function retrievability(card, hoje) {
  if (!card || !card.last || !card.S) return 0;
  const t = Math.max(0, daysBetween(card.last, hoje));
  return Math.pow(1 + FACTOR * t / card.S, DECAY);
}

function d0(g) { return SRS_W[4] - Math.exp(SRS_W[5] * (g - 1)) + 1; }
function limitaD(d) { return clamp(d, 1, 10); }

export function intervalo(S) {
  const dias = (S / FACTOR) * (Math.pow(RETENCAO_ALVO, 1 / DECAY) - 1);
  return clamp(Math.round(dias), 1, 365);
}

export function review(card, nota, hoje) {
  const g = clamp(Math.round(nota), 1, 4);
  const c = Object.assign(newCard(), card);
  if (!c.reps) {
    c.S = Math.max(0.1, SRS_W[g - 1]);
    c.D = limitaD(d0(g));
  } else {
    const R = retrievability(c, hoje);
    const dNovo = c.D - SRS_W[6] * (g - 3);
    c.D = limitaD(SRS_W[7] * d0(3) + (1 - SRS_W[7]) * dNovo);
    if (g === 1) {
      c.S = Math.max(0.1, Math.min(c.S, SRS_W[11] * Math.pow(c.D, -SRS_W[12]) * (Math.pow(c.S + 1, SRS_W[13]) - 1) * Math.exp((1 - R) * SRS_W[14])));
      c.lapses++;
    } else {
      const dificil = g === 2 ? SRS_W[15] : 1, facil = g === 4 ? SRS_W[16] : 1;
      c.S = c.S * (1 + Math.exp(SRS_W[8]) * (11 - c.D) * Math.pow(c.S, -SRS_W[9]) * (Math.exp((1 - R) * SRS_W[10]) - 1) * dificil * facil);
    }
  }
  c.reps++;
  c.last = hoje;
  c.due = addDays(hoje, g === 1 ? 1 : intervalo(c.S));
  return c;
}
/* EOF:srs */
