// sprites-mapa.js — ícones em pixel art (8×8) das áreas do mapa e das trilhas, e o jeito de pôr um sprite dentro do SVG do mapa.
import { desenha } from './sprites.js';

const ICONES_AREA = {
  agua: ['...aa...', '...aa...', '..aaaa..', '.aaaaaa.', '.aaaaaa.', '.aa.aaa.', '..aaaa..', '...aa...'],
  geotec: ['a......a', 'aa....aa', '.aaxxaa.', '..xkkx..', '..xkkx..', '.aaxxaa.', 'aa....aa', 'a......a'],
  floresta: ['...gg...', '..gGGg..', '.gGGGGg.', 'gGGGGGGg', '.gGGGGg.', '...bb...', '...bb...', '..bbbb..'],
  publico: ['...bb...', '..bBBb..', '.bbbbbb.', '.B.B.B..', '.B.B.B..', '.B.B.B..', 'bbbbbbb.', '........'],
  lab: ['..kkkk..', '...xx...', '...xx...', '..xxxx..', '.xYYYYx.', 'xYYYYYYx', 'xYYYYYYx', '.xxxxxx.'],
  financas: ['..yyyy..', '.yYYYYy.', 'yYYyyYYy', 'yYYyYYYy', 'yYYyYYYy', 'yYYyyYYy', '.yYYYYy.', '..yyyy..'],
  academia: ['........', '.BBB.BBB', '.BkB.BkB', '.BBB.BBB', '.BkB.BkB', '.BBB.BBB', '.bbbbbbb', '........']
};

export function spArea(id, escala) { return desenha(ICONES_AREA[id] || ICONES_AREA.publico, escala || 2, 'área: ' + id); }

// Coloca um sprite (string <svg ...>) numa posição dentro de outro SVG.
export function pxEm(svgStr, x, y) { return svgStr.replace('<svg ', '<svg x="' + Math.round(x) + '" y="' + Math.round(y) + '" '); }
/* EOF:sprites-mapa */
