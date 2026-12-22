// sprites-mapa.js — ícones em pixel art (8×8) das áreas do mapa e das trilhas, e o jeito de pôr um sprite dentro do SVG do mapa.
import { desenha, retangulos } from './sprites.js';

const ICONES_AREA = {
  agua: ['...aa...', '...aa...', '..aaaa..', '.aaaaaa.', '.aaaaaa.', '.aa.aaa.', '..aaaa..', '...aa...'],
  geotec: ['a......a', 'aa....aa', '.aaxxaa.', '..xkkx..', '..xkkx..', '.aaxxaa.', 'aa....aa', 'a......a'],
  floresta: ['...gg...', '..gGGg..', '.gGGGGg.', 'gGGGGGGg', '.gGGGGg.', '...bb...', '...bb...', '..bbbb..'],
  publico: ['...bb...', '..bBBb..', '.bbbbbb.', '.B.B.B..', '.B.B.B..', '.B.B.B..', 'bbbbbbb.', '........'],
  lab: ['..kkkk..', '...xx...', '...xx...', '..xxxx..', '.xYYYYx.', 'xYYYYYYx', 'xYYYYYYx', '.xxxxxx.'],
  financas: ['..yyyy..', '.yYYYYy.', 'yYYyyYYy', 'yYYyYYYy', 'yYYyYYYy', 'yYYyyYYy', '.yYYYYy.', '..yyyy..'],
  academia: ['........', '.BBB.BBB', '.BkB.BkB', '.BBB.BBB', '.BkB.BkB', '.BBB.BBB', '.bbbbbbb', '........'],
  estado: ['bbbbbbbb', 'bYYYYYYb', 'bYYbbYYb', 'bYbbbbYb', 'bYYbbYYb', '.bYYYYb.', '..bYYb..', '...bb...'],
  mercado: ['......gg', '.....g.g', 'Y...g...', 'Y.Y.g.Y.', 'Y.Yg..Y.', 'Y.Y.Y.Y.', 'Y.Y.Y.Y.', 'bbbbbbbb'],
  oficio: ['..kkkk..', '..kaak..', '..kkkk..', '...bb...', '..bbbb..', '.b.bb.b.', 'b..bb..b', 'b..bb..b']
};

export function spArea(id, escala) { return desenha(ICONES_AREA[id] || ICONES_AREA.publico, escala || 2, 'área: ' + id); }

// Coloca um sprite (string <svg ...>) numa posição dentro de outro SVG.
export function pxEm(svgStr, x, y) { return svgStr.replace('<svg ', '<svg x="' + Math.round(x) + '" y="' + Math.round(y) + '" '); }

// Enfeites do chão do mapa (três variações por área; "mar" são as ondas e o barquinho). Mesma paleta fechada dos outros sprites.
export const DECOR_MAPA = {
  agua: [['.aaaa.', 'aaaaaa', '.aaaa.'], ['..aa..', '.aaaa.', 'aaaaaa', '.aaaa.'], ['.g..g.', '.g.gg.', '.gggg.', '..bb..']],
  geotec: [['..xx..', '.xxxx.', 'xxxxxx'], ['..a..', '.aaa.', 'aaaaa', '.xxx.'], ['..x...', '.xxx..', 'xxxxx.', 'xxxxxx']],
  floresta: [['..gg..', '.gGGg.', 'gGGGGg', '.gGGg.', '..bb..', '..bb..'], ['.gGg..', 'gGGGg.', '.bbb..'], ['..p..', '.pYp.', '..g..', '..g..']],
  publico: [['..bb..', '.bBBb.', 'bBBBBb', 'BBkkBB', 'BBkkBB'], ['..x..', '.xxx.', '.xxx.', '.xxx.', 'xxxxx'], ['.kk..', '.kYY.', '.k...', '.k...', '.k...']],
  lab: [['..k...', '..k...', '.xYx..', 'xYYYx.', '.xxx..'], ['.a.a..', 'a..a.a', '.a....'], ['.xxx.', 'xYYYx', 'xYYYx', '.xxx.']],
  financas: [['.yyy.', 'yYYYy', 'yYyYy', 'yYYYy', '.yyy.'], ['yyyyy', 'YYYYY', 'yyyyy', 'YYYYY'], ['yyyyyy', 'yYYYYy', 'yYgGYy', 'yYYYYy', 'yyyyyy']],
  academia: [['BBBBB', 'BkBkB', 'BBBBB', 'bbbbb'], ['.xxxx.', 'xkkkkx', 'xxxxxx', 'xkkkkx', '.xxxx.'], ['..kk..', '.kkkk.', 'kkkkkk', '.kkkk.', '...Y..', '...Y..']],
  estado: [['..k..', '.kpp.', '.kpp.', '.k...', '.k...'], ['xxxxxx', 'x.xx.x', 'xxxxxx', 'xxkkxx', 'xxkkxx'], ['.yyy.', 'yYYYy', '.yYy.', '..y..']],
  mercado: [['.bbbb.', 'bYYYYb', 'bBBBBb', 'bBBBBb', '.bbbb.'], ['..Y..', '.YyY.', '..y..', '.YyY.', '..g..'], ['xxxx..', 'xaax..', 'xxxxxx', '.kk.kk']],
  oficio: [['.gGg.', 'gGGGg', '.gGg.', '..b..', '.xxx.'], ['..k..', '.kkk.', '..b..', '.b.b.', 'b...b'], ['kkkkkk', 'kGGGGk', 'kGxxGk', 'kkkkkk', '..bb..']],
  mar: [['a..a..', '.aa.aa'], ['.a..a.', 'a.aa.a'], ['..k...', '.kb...', 'bbbbb.', '.bbb..']]
};

// <symbol> de cada enfeite, para desenhar dezenas deles com <use> sem repetir os quadradinhos.
export function simbolosMapa() {
  let s = '';
  Object.keys(DECOR_MAPA).forEach(k => DECOR_MAPA[k].forEach((linhas, i) => {
    const larg = linhas.reduce((m, l) => Math.max(m, l.length), 0);
    s += '<symbol id="dc-' + k + '-' + i + '" viewBox="0 0 ' + larg + ' ' + linhas.length + '" shape-rendering="crispEdges">' + retangulos(linhas) + '</symbol>';
  }));
  return s;
}
export const tamanhoDecor = (k, i) => { const l = DECOR_MAPA[k][i]; return { w: l.reduce((m, x) => Math.max(m, x.length), 0), h: l.length }; };
/* EOF:sprites-mapa */
