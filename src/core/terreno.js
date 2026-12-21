// terreno.js — o "chão" do mapa: transforma os campos (pontos com raio de influência) em ilhas feitas de quadradinhos.
// Cada campo espalha uma "influência"; onde a soma passa de um limite é terra; a área dona de cada célula é a de maior influência.
// Saída: caminhos SVG prontos (poucos elementos) por camada, mais consultas para posicionar enfeites. Puro e determinístico.
import { hashMapa } from './layout.js';

export const CELULA_TERRENO = 8;
const LIMITE = 0.5, FOLGA_DONO = 0.08;

function caminhoDeCelulas(lista, o, gw) { // lista de índices (gy * gw + gx) em ordem de linha → "M..h..v..h..z" com faixas horizontais unidas
  if (!lista.length) return '';
  const S = CELULA_TERRENO; let d = '', i = 0;
  while (i < lista.length) {
    let j = i; while (j + 1 < lista.length && lista[j + 1] === lista[j] + 1 && (lista[j + 1] % gw) !== 0) j++;
    const w = (j - i + 1) * S; d += 'M' + (o.x + (lista[i] % gw) * S) + ' ' + (o.y + Math.floor(lista[i] / gw) * S) + 'h' + w + 'v' + S + 'h-' + w + 'z'; i = j + 1;
  }
  return d;
}

// nos: [{ id, cluster, x, y, s }] (s = alcance da influência, em unidades do mapa). Devolve o terreno completo.
export function calculaTerreno(nos) {
  const S = CELULA_TERRENO;
  if (!nos.length) return { vazio: true, ilhas: {}, global: { raso1: '', raso2: '', base: '' }, S: S, caixa: { x: 0, y: 0, w: 0, h: 0 }, tipoEm: () => ({ t: 'mar' }) };
  const alc = n => n.s * 2.4;
  const minX = Math.min.apply(null, nos.map(n => n.x - alc(n))), maxX = Math.max.apply(null, nos.map(n => n.x + alc(n)));
  const minY = Math.min.apply(null, nos.map(n => n.y - alc(n))), maxY = Math.max.apply(null, nos.map(n => n.y + alc(n)));
  const o = { x: Math.floor(minX / S) * S, y: Math.floor(minY / S) * S }, gw = Math.ceil((maxX - o.x) / S) + 1, gh = Math.ceil((maxY - o.y) / S) + 1;
  const cls = [...new Set(nos.map(n => n.cluster))], F = cls.map(() => new Float32Array(gw * gh));
  nos.forEach(n => {
    const f = F[cls.indexOf(n.cluster)], R = alc(n), s2 = n.s * n.s;
    const ax = Math.max(0, Math.floor((n.x - R - o.x) / S)), bx = Math.min(gw - 1, Math.ceil((n.x + R - o.x) / S));
    const ay = Math.max(0, Math.floor((n.y - R - o.y) / S)), by = Math.min(gh - 1, Math.ceil((n.y + R - o.y) / S));
    for (let gy = ay; gy <= by; gy++) for (let gx = ax; gx <= bx; gx++) {
      const dx = o.x + (gx + 0.5) * S - n.x, dy = o.y + (gy + 0.5) * S - n.y, d2 = dx * dx + dy * dy;
      if (d2 <= R * R) f[gy * gw + gx] += Math.exp(-d2 / s2);
    }
  });
  const dono = new Int8Array(gw * gh).fill(-1), forca = new Float32Array(gw * gh), M1 = new Float32Array(gw * gh), M2 = new Float32Array(gw * gh), K1 = new Int8Array(gw * gh).fill(-1);
  for (let c = 0; c < cls.length; c++) {
    const f = F[c], bb = nos.filter(n => n.cluster === cls[c]);
    const ax = Math.max(0, Math.floor((Math.min.apply(null, bb.map(n => n.x - alc(n))) - o.x) / S)), bx = Math.min(gw - 1, Math.ceil((Math.max.apply(null, bb.map(n => n.x + alc(n))) - o.x) / S));
    const ay = Math.max(0, Math.floor((Math.min.apply(null, bb.map(n => n.y - alc(n))) - o.y) / S)), by = Math.min(gh - 1, Math.ceil((Math.max.apply(null, bb.map(n => n.y + alc(n))) - o.y) / S));
    for (let gy = ay; gy <= by; gy++) for (let gx = ax; gx <= bx; gx++) {
      const i = gy * gw + gx, v = f[i]; if (v <= 0) continue;
      if (v > M1[i]) { M2[i] = M1[i]; M1[i] = v; K1[i] = c; } else if (v > M2[i]) M2[i] = v;
    }
  }
  for (let i = 0; i < gw * gh; i++) if (M1[i] >= LIMITE && M1[i] - M2[i] >= FOLGA_DONO) { dono[i] = K1[i]; forca[i] = M1[i]; }
  const L = new Uint8Array(gw * gh); for (let i = 0; i < gw * gh; i++) L[i] = dono[i] >= 0 ? 1 : 0;
  const T4 = (gx, gy) => (gx >= 0 && gy >= 0 && gx < gw && gy < gh ? L[gy * gw + gx] : 0);
  const viz4 = (gx, gy) => T4(gx + 1, gy) + T4(gx - 1, gy) + T4(gx, gy + 1) + T4(gx, gy - 1);
  { // alisa a costa: tira ponta de um quadradinho e tapa buraco de um quadradinho
    const mudar = [];
    for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) {
      const i = gy * gw + gx, v = viz4(gx, gy);
      if (L[i] && v <= 1) mudar.push([i, -1, 0]);
      else if (!L[i] && v >= 3) { const c = T4(gx + 1, gy) ? dono[i + 1] : T4(gx - 1, gy) ? dono[i - 1] : T4(gx, gy + 1) ? dono[i + gw] : dono[i - gw]; mudar.push([i, c, LIMITE]); }
    }
    mudar.forEach(m => { dono[m[0]] = m[1]; forca[m[0]] = m[2]; L[m[0]] = m[1] >= 0 ? 1 : 0; });
  }
  const noDe = {}; nos.forEach(n => { (noDe[n.cluster] = noDe[n.cluster] || []).push(n); });
  const ilhas = {}, baseG = [], raso1 = [], raso2 = [];
  cls.forEach(c => { ilhas[c] = { topo: Infinity, cx: 0, cy: 0, area: 0, nos: {} }; (noDe[c] || []).forEach(n => { ilhas[c].cx += n.x / noDe[c].length; ilhas[c].cy += n.y / noDe[c].length; ilhas[c].nos[n.id] = { terra: [], alto: [], praia: [] }; }); });
  const R1 = new Uint8Array(gw * gh); // água rasa: encosta na terra (8 vizinhos)
  const viz8 = (arr, gx, gy) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = gx + dx, y = gy + dy; if ((dx || dy) && x >= 0 && y >= 0 && x < gw && y < gh && arr[y * gw + x]) return true; } return false; };
  for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) { const i = gy * gw + gx; if (!L[i] && viz8(L, gx, gy)) R1[i] = 1; }
  for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) {
    const i = gy * gw + gx;
    if (L[i]) {
      const c = cls[dono[i]], ilha = ilhas[c], cx = o.x + (gx + 0.5) * S, cy = o.y + (gy + 0.5) * S, lista = noDe[c] || [];
      let melhor = lista[0], dm = Infinity; for (let k = 0; k < lista.length; k++) { const n = lista[k], d = (n.x - cx) * (n.x - cx) + (n.y - cy) * (n.y - cy); if (d < dm) { dm = d; melhor = n; } }
      const g = ilha.nos[melhor.id];
      baseG.push(i); ilha.area++; ilha.topo = Math.min(ilha.topo, o.y + gy * S);
      if (viz4(gx, gy) < 4) g.praia.push(i); else { g.terra.push(i); if (forca[i] >= LIMITE + 0.55 || (forca[i] >= LIMITE + 0.36 && (gx + gy) % 2 === 0)) g.alto.push(i); }
    } else if (R1[i]) raso1.push(i);
    else if ((gx + gy) % 2 === 0 && viz8(R1, gx, gy)) raso2.push(i);
  }
  const caminhos = {}; // por campo: três caminhos; a ilha guarda só o que precisa para posicionar o rótulo
  cls.forEach(c => Object.keys(ilhas[c].nos).forEach(id => { const g = ilhas[c].nos[id]; caminhos[id] = { terra: caminhoDeCelulas(g.terra, o, gw), alto: caminhoDeCelulas(g.alto, o, gw), praia: caminhoDeCelulas(g.praia, o, gw) }; }));
  const tipoEm = (x, y) => { // o que há neste ponto do mapa
    const gx = Math.floor((x - o.x) / S), gy = Math.floor((y - o.y) / S);
    if (!T4(gx, gy)) { for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (T4(gx + dx, gy + dy)) return { t: 'mar', longe: false }; return { t: 'mar', longe: true }; }
    return { t: viz4(gx, gy) < 4 ? 'praia' : 'terra', cluster: cls[dono[gy * gw + gx]] };
  };
  return { S: S, caixa: { x: o.x, y: o.y, w: gw * S, h: gh * S }, cls: cls, grade: { o: o, gw: gw, gh: gh, dono: dono, L: L, viz4: viz4 }, ilhas: ilhas, nos: caminhos, tipoEm: tipoEm,
    global: { raso1: caminhoDeCelulas(raso1, o, gw), raso2: caminhoDeCelulas(raso2, o, gw), base: caminhoDeCelulas(baseG, o, gw) } };
}

// Enfeites: pontos em terra firme, longe dos campos e dos rótulos, e no mar aberto. Escolha determinística (mesma entrada, mesmo desenho).
export function posicionaEnfeites(T, nos, caixasEvitar, opc) {
  const o = Object.assign({ porIlha: 6, mar: 10, sep: 40 }, opc), out = { terra: [], mar: [] };
  if (T.vazio) return out;
  const longe = (x, y, lista, folga) => lista.every(p => (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y) >= (p.r + folga) * (p.r + folga));
  const evita = nos.map(n => ({ x: n.x, y: n.y, r: Math.max(n.r + 24, n.s * 0.66) }));
  const emCaixa = (x, y) => caixasEvitar.some(b => x > b.x - 12 && x < b.x + b.w + 12 && y > b.y - 12 && y < b.y + b.h + 12);
  const G = T.grade, S = T.S, porIlha = {};
  for (let gy = 1; gy < G.gh - 1; gy += 2) for (let gx = 1; gx < G.gw - 1; gx += 2) {
    const i = gy * G.gw + gx; if (!G.L[i] || G.viz4(gx, gy) < 4) continue;
    const c = T.cls[G.dono[i]]; (porIlha[c] = porIlha[c] || []).push({ x: G.o.x + (gx + 0.5) * S, y: G.o.y + (gy + 0.5) * S, h: ((gx * 73856093) ^ (gy * 19349663) ^ (G.dono[i] * 83492791)) >>> 0 });
  }
  T.cls.forEach(c => {
    const cand = (porIlha[c] || []).sort((a, b) => a.h - b.h), esc = [];
    for (const p of cand) {
      if (esc.length >= o.porIlha) break;
      if (!longe(p.x, p.y, evita, 0) || emCaixa(p.x, p.y) || esc.some(q => (q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y) < o.sep * o.sep)) continue;
      esc.push({ x: p.x, y: p.y, c: c, v: p.h % 3 });
    }
    out.terra = out.terra.concat(esc);
  });
  const mar = [], bx = T.caixa.x - 160, by = T.caixa.y - 120, bw = T.caixa.w + 320, bh = T.caixa.h + 240;
  for (let k = 0; k < 400 && mar.length < o.mar; k++) {
    const x = bx + (hashMapa('mx' + k) % 1000) / 1000 * bw, y = by + (hashMapa('my' + k) % 1000) / 1000 * bh, t = T.tipoEm(x, y);
    if (t.t === 'mar' && t.longe && !emCaixa(x, y) && mar.every(q => (q.x - x) * (q.x - x) + (q.y - y) * (q.y - y) > 90 * 90)) mar.push({ x: Math.round(x / S) * S, y: Math.round(y / S) * S, v: k % 2 });
  }
  out.mar = mar; return out;
}
/* EOF:terreno */
