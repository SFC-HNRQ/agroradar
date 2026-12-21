// kit.js — peças pequenas de HTML reutilizadas pelas telas (todas devolvem strings já escapadas).
import { esc } from '../core/util.js';
import { spBrotinho } from './sprites.js';

export function kChip(texto, tom) { return '<span class="chip' + (tom ? ' ' + tom : '') + '">' + esc(texto) + '</span>'; }
export function kVazio(titulo, texto, acaoHtml) {
  return '<div class="vazio">' + spBrotinho(4) + '<div><p class="vazio-t">' + esc(titulo) + '</p><p class="mut">' + esc(texto) + '</p>' + (acaoHtml || '') + '</div></div>';
}
export function kSecao(titulo, corpo, dir) {
  return '<section class="sec"><header class="sec-h"><h2>' + esc(titulo) + '</h2>' + (dir || '') + '</header>' + corpo + '</section>';
}
export function kBotao(rotulo, act, dados, tipo) {
  let a = ''; for (const k of Object.keys(dados || {})) a += ' data-' + k + '="' + esc(dados[k]) + '"';
  return '<button type="button" class="btn' + (tipo ? ' ' + tipo : '') + '" data-act="' + act + '"' + a + '>' + esc(rotulo) + '</button>';
}
export function kAviso(texto, tom) { return '<div class="aviso ' + (tom || '') + '">' + esc(texto) + '</div>'; }
export function kLinha(esq, meio, dir, attrs) { return '<div class="linha"' + (attrs || '') + '><div class="l-e">' + esq + '</div><div class="l-m">' + meio + '</div><div class="l-d">' + dir + '</div></div>'; }
export function kPct(v) { return Math.round(v * 100) + '%'; }
/* EOF:kit */
