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
// Interruptor liga/desliga (role=switch): a linha inteira é o alvo do toque.
export function kInterruptor(rotulo, sub, ligado, mudanca, dados) {
  let a = ''; for (const k of Object.keys(dados || {})) a += ' data-' + k + '="' + esc(dados[k]) + '"';
  return '<label class="inter"><span class="inter-t"><b>' + esc(rotulo) + '</b>' + (sub ? '<span class="mut peq">' + esc(sub) + '</span>' : '') + '</span><input type="checkbox" role="switch" data-change="' + mudanca + '"' + a + (ligado ? ' checked' : '') + '></label>';
}
// Bloco que abre com um toque: no celular encurta a tela; o id guarda o estado aberto entre redesenhos.
export function kRecolhe(id, titulo, corpo, dica) { return '<details class="grupo" id="' + esc(id) + '"><summary><h2>' + esc(titulo) + '</h2>' + (dica ? '<span class="mut peq">' + esc(dica) + '</span>' : '') + '</summary><div class="grupo-c">' + corpo + '</div></details>'; }
export function kPct(v) { return Math.round(v * 100) + '%'; }
/* EOF:kit */
