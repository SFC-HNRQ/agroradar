// sprites.js — todo o pixel art do app (lista fechada): Brotinho, ícones do menu, estágios de domínio e barra de blocos.
const PAL = { g: '#2F7D4F', G: '#7ED39A', b: '#6B4423', B: '#D79A62', k: '#2B1D12', p: '#F2A7A0', x: '#A29E94', Y: '#F0C040', y: '#B8861B', a: '#5B9BD5', c: 'currentColor' };

export function retangulos(linhas) { // o desenho em faixas horizontais de mesma cor (poucos elementos SVG)
  const larg = linhas.reduce((m, l) => Math.max(m, l.length), 0);
  let rects = '';
  linhas.forEach((ln, y) => {
    let x = 0;
    while (x < larg) {
      const ch = ln[x];
      if (ch === undefined || ch === '.') { x++; continue; }
      let f = x; while (f < larg && ln[f] === ch) f++;
      rects += '<rect x="' + x + '" y="' + y + '" width="' + (f - x) + '" height="1" fill="' + PAL[ch] + '"/>';
      x = f;
    }
  });
  return rects;
}

export function desenha(linhas, escala, rotulo) {
  const larg = linhas[0].length, alt = linhas.length, rects = retangulos(linhas);
  return '<svg class="px" xmlns="http://www.w3.org/2000/svg" width="' + larg * escala + '" height="' + alt * escala + '" viewBox="0 0 ' + larg + ' ' + alt + '" shape-rendering="crispEdges" role="img" aria-label="' + rotulo + '">' + rects + '</svg>';
}

const BROTINHO = ['...gg..gg...', '..gGGggGGg..', '..gGGGGGGg..', '...ggGGgg...', '.....GG.....', '..bbbbbbbb..', '.bBBBBBBBBb.', '.bBkBBBBkBb.', '.bBBBkkBBBb.', '.bBpBBBBpBb.', '..bBBBBBBb..', '...bbbbbb...'];

const ICONES = {
  sino: ['....c....', '..ccccc..', '.c.....c.', '.c.....c.', '.c.....c.', '.c.....c.', 'ccccccccc', '.........', '...ccc...'],
  sino0: ['c...c....', '.ccccccc.', '.cc....c.', '.c.c...c.', '.c..c..c.', '.c...c.c.', 'ccccccccc', '.......c.', '...ccc..c'],
  busca: ['..ccc....', '.c...c...', 'c.....c..', 'c.....c..', 'c.....c..', '.c...cc..', '..ccc.cc.', '.......cc', '........c'],
  hoje: ['....c....', '.c..c..c.', '..c...c..', '...ccc...', 'cc.ccc.cc', '...ccc...', '..c...c..', '.c..c..c.', '....c....'],
  alvos: ['..ccccc..', '.c.....c.', 'c..ccc..c', 'c.c...c.c', 'c.c.c.c.c', 'c.c...c.c', 'c..ccc..c', '.c.....c.', '..ccccc..'],
  mapa: ['.cc...cc.', '.cc...cc.', '..c...c..', '...c.c...', '....c....', '...ccc...', '..c.c.c..', '.cc...cc.', '.cc...cc.'],
  estudar: ['.ccc.ccc.', 'c...c...c', 'c...c...c', 'c...c...c', 'c...c...c', 'c...c...c', 'cccc.cccc', '.........', '.........'],
  calendario: ['.c.....c.', 'ccccccccc', 'c.......c', 'c.c.c.c.c', 'c.......c', 'c.c.c.c.c', 'c.......c', 'c.c.c.c.c', 'ccccccccc'],
  cursos: ['....c....', '...ccc...', '.ccccccc.', 'ccccccccc', '.ccccccc.', '..c.c.c..', '..c.c.c..', '.........', '.........'],
  voce: ['...ccc...', '..c...c..', '..c...c..', '...ccc...', '..ccccc..', '.c.ccc.c.', '...c.c...', '..cc.cc..', '.........']
};

const ESTAGIO = [
  ['........', '........', '........', '........', '...xx...', '...xx...', '........', '........'],
  ['........', '........', '........', '...GG...', '...gg...', '..bbbb..', '.bBBBBb.', '..bbbb..'],
  ['........', '..G..G..', '.GGGGGG.', '..gGGg..', '...gg...', '...gg...', '..bbbb..', '.bBBBBb.'],
  ['..G.GG..', '.GGGGGG.', '.gGGGGg.', '..gGGg..', '...gg...', '...gg...', '..bbbb..', '.bBBBBb.'],
  ['..gGGg..', '.gGGGGg.', 'gGGpGGGg', '.gGGGGg.', '..gGGg..', '...bb...', '...bb...', '.bBBBBb.']
];
const NOMES_ESTAGIO = ['sem estudo', 'semente', 'broto', 'planta', 'árvore'];

const ACESS = {
  chapeu: { 5: '.BBBBBBBBBB.', 6: '.bBBBBBBBBb.' },
  botas: { 11: '..kkkbbkkk..' },
  lupa: { 7: '.bBkBBBBkBpp', 8: '.bBBBkkBBBpp' },
  prancheta: { 9: '.bBpBBBBpBbb', 10: '..bBBBBBBbbb' },
  faixa: { 5: '.YYYYYYYYYY.' },
  coroa: { 3: '...Y.YY.Y...', 4: '...YYYYYY...', 5: '...YyYyYy...' },
  capacete: { 4: '....kkkk....', 5: '..kkkkkkkk..' }
};
const POSES = {
  feliz: { 7: '.bBBkBBkBBb.', 8: '.bBBBBBBBBb.', 9: '.bBpkkkkpBb.' },
  sono: { 7: '.bBkkBBkkBb.', 8: '.bBBBBBBBBb.' },
  atento: { 6: '.bBkBBBBkBb.', 8: '.bBBBkkBBBb.' }
};
export function spBrotinho(escala, pose, acess) {
  const linhas = BROTINHO.slice(), mud = POSES[pose] || {};
  Object.keys(mud).forEach(k => { linhas[Number(k)] = mud[k]; });
  const ac = ACESS[acess] || {}; Object.keys(ac).forEach(k => { linhas[Number(k)] = ac[k]; });
  return desenha(linhas, escala || 4, 'Brotinho, o mascote' + (pose ? ' (' + pose + ')' : ''));
}
// Brotinho que pisca de vez em quando (dois quadros sobrepostos; o segundo, de olhos fechados, aparece por um instante).
export function spBrotinhoVivo(escala, pose, acess) {
  const aberto = spBrotinho(escala, pose, acess);
  const linhas = BROTINHO.slice(), mud = POSES[pose] || {};
  Object.keys(mud).forEach(k => { linhas[Number(k)] = mud[k]; });
  const ac = ACESS[acess] || {}; Object.keys(ac).forEach(k => { linhas[Number(k)] = ac[k]; });
  const olhos = linhas.findIndex((l, i) => i >= 5 && i <= 8 && /B k|Bk/.test(l.replace(/kk/g, 'BB')));
  if (olhos >= 0) linhas[olhos] = linhas[olhos].replace(/(?<!k)k(?!k)/g, 'b');
  const fechado = desenha(linhas, escala || 4, '').replace('role="img" aria-label=""', 'aria-hidden="true"');
  return '<span class="brot-vivo">' + aberto + '<span class="fecha">' + fechado + '</span></span>';
}
// Dígitos em pixel (3 × 5) para os números do jogo: nível, XP, ouro e pontos. Desenhados como sprite (a fonte pixel deixava o 5 parecido com S).
const DIGITOS = {
  0: ['ccc', 'c.c', 'c.c', 'c.c', 'ccc'], 1: ['.c.', 'cc.', '.c.', '.c.', 'ccc'], 2: ['ccc', '..c', 'ccc', 'c..', 'ccc'], 3: ['ccc', '..c', '.cc', '..c', 'ccc'],
  4: ['c.c', 'c.c', 'ccc', '..c', '..c'], 5: ['ccc', 'c..', 'ccc', '..c', 'ccc'], 6: ['ccc', 'c..', 'ccc', 'c.c', 'ccc'], 7: ['ccc', '..c', '.c.', '.c.', '.c.'],
  8: ['ccc', 'c.c', 'ccc', 'c.c', 'ccc'], 9: ['ccc', 'c.c', 'ccc', '..c', 'ccc'], '+': ['...', '.c.', 'ccc', '.c.', '...'], '-': ['...', '...', 'ccc', '...', '...'], '.': ['.', '.', '.', '.', 'c']
};
export function spNum(valor, escala) {
  const txt = String(valor), linhas = ['', '', '', '', ''];
  for (const ch of txt) { const g = DIGITOS[ch]; if (!g) continue; for (let y = 0; y < 5; y++) linhas[y] += (linhas[y] ? '.' : '') + g[y]; }
  if (!linhas[0]) return esc0(txt);
  const e = escala || 2, w = linhas[0].length;
  return '<svg class="px pxn" xmlns="http://www.w3.org/2000/svg" width="' + w * e + '" height="' + 5 * e + '" viewBox="0 0 ' + w + ' 5" shape-rendering="crispEdges" role="img" aria-label="' + esc0(txt) + '">' + retangulos(linhas) + '</svg>';
}
const esc0 = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export function spIcone(nome, escala) { return desenha(ICONES[nome], escala || 2, nome); }
export function spEstagio(n, escala) { return desenha(ESTAGIO[n] || ESTAGIO[0], escala || 2, 'domínio: ' + NOMES_ESTAGIO[n || 0]); }
export function spBarra(pct, blocos) {
  const n = blocos || 10, v = Math.max(0, Math.min(1, pct)) * n, cheios = Math.floor(v + 0.25), meio = (v - Math.floor(v) >= 0.25 && v - Math.floor(v) < 0.75) ? Math.floor(v) : -1;
  let r = '';
  for (let i = 0; i < n; i++) {
    if (i === meio) { // bloco pela metade: dithering em xadrez de pixels
      r += '<rect x="' + i * 8 + '" y="0" width="6" height="8" class="bl-off"/>';
      for (let yy = 0; yy < 8; yy++) for (let xx = (yy % 2); xx < 6; xx += 2) r += '<rect x="' + (i * 8 + xx) + '" y="' + yy + '" width="1" height="1" class="bl-on"/>';
    } else r += '<rect x="' + i * 8 + '" y="0" width="6" height="8" class="' + (i < cheios && i !== meio ? 'bl-on' : 'bl-off') + '"/>';
  }
  return '<svg class="px barra" xmlns="http://www.w3.org/2000/svg" width="' + (n * 8 - 2) + '" height="8" viewBox="0 0 ' + (n * 8 - 2) + ' 8" shape-rendering="crispEdges" role="img" aria-label="' + Math.round(pct * 100) + '%">' + r + '</svg>';
}
export const NOMES_ESTAGIOS = NOMES_ESTAGIO;
export const COR_ESTAGIO = ['#A29E94', '#B08A5A', '#7ED39A', '#3E9B62', '#2F7D4F'];
/* EOF:sprites */
