// graph.js — caminhos e pontes no grafo de campos (substitui o Cytoscape: só precisamos de busca em largura).
export function vizinhos(map, id) {
  const out = [];
  for (const e of map.edges) { if (e.from === id) out.push(e.to); else if (e.to === id) out.push(e.from); }
  return out;
}

export function caminhoMaisCurto(map, de, para) {
  if (de === para) return [de];
  const prev = { [de]: null }; const fila = [de];
  while (fila.length) {
    const u = fila.shift();
    for (const v of vizinhos(map, u)) {
      if (v in prev) continue;
      prev[v] = u;
      if (v === para) { const c = [v]; let x = u; while (x) { c.unshift(x); x = prev[x]; } return c; }
      fila.push(v);
    }
  }
  return null;
}

export function pontesParaAlvo(map, alvoId) {
  const alvo = map.nodes.find(n => n.id === alvoId);
  if (!alvo) return null;
  const bases = map.nodes.filter(n => n.readiness === 'base');
  let melhor = null;
  for (const b of bases) {
    const c = caminhoMaisCurto(map, b.id, alvoId);
    if (c && (!melhor || c.length < melhor.length)) melhor = c;
  }
  const tem = new Set();
  bases.forEach(b => b.skills.forEach(s => tem.add(s)));
  return { alvo: alvoId, caminho: melhor || [], distancia: melhor ? melhor.length - 1 : null, habilidadesFaltando: alvo.skills.filter(s => !tem.has(s)), jaTenho: alvo.readiness === 'base' };
}
/* EOF:graph */
