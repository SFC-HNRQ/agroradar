// layout.js — posições do mapa: pontos-satélite (vagas e tópicos) ao redor dos campos e contorno das nuvens.
// Relaxamento próprio e determinístico (mesma entrada = mesmo desenho), sem biblioteca de física.
export function hashMapa(s) { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100003; return h; }

export function posicoesDosNos(ctx) {
  const out = {}; const sobre = ctx.state.nodePos || {};
  ctx.map.nodes.forEach(n => { const p = sobre[n.id]; out[n.id] = p && isFinite(p.x) && isFinite(p.y) ? { x: p.x, y: p.y } : { x: n.x, y: n.y }; });
  return out;
}

export const raioDoNo = n => 9 + n.size * 4;

// Tamanho da janela do mapa: no celular é mais alta e já abre aproximada no seu campo.
export const janelaDoMapa = ctx => (ctx.mobile ? { w: 620, h: 760 } : ctx.map.viewBox);

// grupos: { idDoNo: [chaves] } → { chave: {x,y} }
export function espalhar(nos, grupos, pontoR) {
  const R = pontoR || 4, pos = {}, dono = {}, ctr = {};
  nos.forEach(n => { ctr[n.id] = n; });
  Object.keys(grupos).forEach(id => {
    const n = ctr[id]; if (!n) return; const lista = grupos[id], base = n.r + R + 5; let anel = 0, i = 0;
    // Os pontos ficam num arco por cima do campo: a parte de baixo (60° para cada lado) é do rótulo com o nome.
    const arco = Math.PI * 4 / 3, comeco = Math.PI * 5 / 6, jeito = 0.2 + (hashMapa(id) % 60) / 100;
    while (i < lista.length) {
      const rr = base + anel * (2 * R + 3), cap = Math.max(1, Math.floor((arco * rr) / (2 * R + 2)));
      const nesse = Math.min(cap, lista.length - i);
      for (let k = 0; k < nesse; k++) { const a = comeco + ((k + jeito) / nesse) * arco; pos[lista[i]] = { x: n.x + Math.cos(a) * rr, y: n.y + Math.sin(a) * rr }; dono[lista[i]] = id; i++; }
      anel++;
    }
  });
  // Relaxamento em vetores de números (sem buscar por texto a cada par) e parada assim que uma volta não move ninguém: mesmo desenho, bem mais rápido.
  const chaves = Object.keys(pos), m = chaves.length, q = nos.length, minD = 2 * R + 1, minD2 = minD * minD;
  const X = new Float64Array(m), Y = new Float64Array(m), NX = new Float64Array(q), NY = new Float64Array(q), NR = new Float64Array(q);
  chaves.forEach((k, i) => { X[i] = pos[k].x; Y[i] = pos[k].y; }); nos.forEach((n, i) => { NX[i] = n.x; NY[i] = n.y; NR[i] = n.r + R + 3; });
  for (let it = 0, mexeu = true; it < 24 && mexeu; it++) {
    mexeu = false;
    for (let i = 0; i < m; i++) {
      for (let j = i + 1; j < m; j++) {
        let dx = X[j] - X[i], dy = Y[j] - Y[i]; const d2 = dx * dx + dy * dy;
        if (d2 >= minD2) continue;
        let d = Math.sqrt(d2); if (d < 0.01) { dx = 1; dy = 0; d = 1; }
        const f = (minD - d) / 2, ux = dx / d * f, uy = dy / d * f; if (f > 1e-9) mexeu = true;
        X[i] -= ux; Y[i] -= uy; X[j] += ux; Y[j] += uy;
      }
      for (let n = 0; n < q; n++) { // nunca em cima de um campo
        const dx = X[i] - NX[n], dy = Y[i] - NY[n], d2 = dx * dx + dy * dy, mi = NR[n];
        if (d2 < mi * mi) { const d = Math.sqrt(d2) || 1; X[i] = NX[n] + dx / d * mi; Y[i] = NY[n] + dy / d * mi; if (mi - d > 1e-9) mexeu = true; }
      }
    }
  }
  chaves.forEach((k, i) => { pos[k].x = X[i]; pos[k].y = Y[i]; });
  return pos;
}

function casco(pts) {
  const p = pts.slice().sort((a, b) => a.x - b.x || a.y - b.y); if (p.length < 3) return p;
  const cruz = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const baixo = []; p.forEach(q => { while (baixo.length >= 2 && cruz(baixo[baixo.length - 2], baixo[baixo.length - 1], q) <= 0) baixo.pop(); baixo.push(q); });
  const cima = []; p.slice().reverse().forEach(q => { while (cima.length >= 2 && cruz(cima[cima.length - 2], cima[cima.length - 1], q) <= 0) cima.pop(); cima.push(q); });
  baixo.pop(); cima.pop(); return baixo.concat(cima);
}

// Contorno suave (curva fechada) ao redor de um conjunto de pontos, afastado em "folga" pixels.
export function nuvem(pontos, folga) {
  if (!pontos.length) return { d: '', cx: 0, cy: 0, topo: 0 };
  const cx = pontos.reduce((s, p) => s + p.x, 0) / pontos.length, cy = pontos.reduce((s, p) => s + p.y, 0) / pontos.length;
  const cheios = []; pontos.forEach(p => { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; cheios.push({ x: p.x + Math.cos(a) * folga, y: p.y + Math.sin(a) * folga }); } });
  const h = casco(cheios), n = h.length; if (n < 3) return { d: '', cx: cx, cy: cy, topo: cy };
  const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  let d = ''; for (let i = 0; i < n; i++) { const p0 = h[(i + n - 1) % n], p1 = h[i], p2 = h[(i + 1) % n]; const a = mid(p0, p1), b = mid(p1, p2); d += (i === 0 ? 'M' + a.x.toFixed(1) + ' ' + a.y.toFixed(1) : '') + ' Q' + p1.x.toFixed(1) + ' ' + p1.y.toFixed(1) + ' ' + b.x.toFixed(1) + ' ' + b.y.toFixed(1); }
  return { d: d + 'Z', cx: cx, cy: cy, topo: Math.min.apply(null, h.map(p => p.y)) };
}
/* EOF:layout */
