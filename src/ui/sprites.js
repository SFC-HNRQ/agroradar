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
export function spIcone(nome, escala) { return desenha(ICONES[nome], escala || 2, nome); }
export function spEstagio(n, escala) { return desenha(ESTAGIO[n] || ESTAGIO[0], escala || 2, 'domínio: ' + NOMES_ESTAGIO[n || 0]); }
export function spBarra(pct, blocos) {
  const n = blocos || 10, cheios = Math.round(Math.max(0, Math.min(1, pct)) * n);
  let r = '';
  for (let i = 0; i < n; i++) r += '<rect x="' + i * 8 + '" y="0" width="6" height="8" class="' + (i < cheios ? 'bl-on' : 'bl-off') + '"/>';
  return '<svg class="px barra" xmlns="http://www.w3.org/2000/svg" width="' + (n * 8 - 2) + '" height="8" viewBox="0 0 ' + (n * 8 - 2) + ' 8" shape-rendering="crispEdges" role="img" aria-label="' + Math.round(pct * 100) + '%">' + r + '</svg>';
}
export const NOMES_ESTAGIOS = NOMES_ESTAGIO;
export const COR_ESTAGIO = ['#A29E94', '#B08A5A', '#7ED39A', '#3E9B62', '#2F7D4F'];
/* EOF:sprites */
