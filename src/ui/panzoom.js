// panzoom.js — arrastar e dar zoom no mapa (roda do mouse, botões e toque), sem biblioteca.
let anterior = null;
export function criarPanZoom(g, svg, estado, opcoes) {
  const op = opcoes || {};
  if (anterior) anterior();
  // O mapa nunca some da janela: cabe inteiro = fica no centro (na vertical pode descer um pouco); maior que a janela = para na borda.
  const prende = (v, janela, mapa, desce) => { const f = op.folga || 0, livre = janela - mapa; return livre >= 0 ? Math.min(livre / 2 + desce, Math.max(livre / 2, v)) : Math.min(f, Math.max(livre - f, v)); };
  const limita = () => { const m = op.limites, vb = svg.viewBox.baseVal; if (!m) return; estado.x = prende(estado.x, vb.width, m.w * estado.k, 0); estado.y = prende(estado.y, vb.height, m.h * estado.k, op.folga || 0); };
  const kMin = () => { const m = op.limites, vb = svg.viewBox.baseVal; return m ? Math.min(0.6, vb.width / m.w, vb.height / m.h) : 0.6; };
  const aplicar = () => { limita(); g.setAttribute('transform', 'translate(' + estado.x + ' ' + estado.y + ') scale(' + estado.k + ')'); if (op.aoMover) op.aoMover(estado); };
  const ponto = (ev) => { const r = svg.getBoundingClientRect(); const vb = svg.viewBox.baseVal; return { x: (ev.clientX - r.left) * vb.width / r.width, y: (ev.clientY - r.top) * vb.height / r.height }; };
  const zoom = (fator, c) => {
    const k = Math.min(4, Math.max(kMin(), estado.k * fator)); const f = k / estado.k;
    const cx = c ? c.x : svg.viewBox.baseVal.width / 2, cy = c ? c.y : svg.viewBox.baseVal.height / 2;
    estado.x = cx - (cx - estado.x) * f; estado.y = cy - (cy - estado.y) * f; estado.k = k; aplicar();
  };
  let arrasto = null, moveu = false, noArr = null, pinca = null;
  const toques = new Map(), dist = () => { const [a, b] = [...toques.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
  svg.addEventListener('wheel', ev => { ev.preventDefault(); zoom(ev.deltaY < 0 ? 1.12 : 1 / 1.12, ponto(ev)); }, { passive: false });
  svg.addEventListener('pointerdown', ev => {
    toques.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (toques.size === 2) { arrasto = null; noArr = null; moveu = true; pinca = { d: dist(), k: estado.k }; return; }
    const no = op.arrastaNo && ev.target.closest && ev.target.closest('.no[data-id]');
    if (no) { noArr = { el: no, id: no.dataset.id, p: ponto(ev), moveu: false }; moveu = false; return; }
    arrasto = { p: ponto(ev), x: estado.x, y: estado.y }; moveu = false;
  });
  const mover = ev => {
    if (toques.has(ev.pointerId)) toques.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (pinca && toques.size === 2) { const [a, b] = [...toques.values()]; zoom(pinca.d ? (dist() / pinca.d) * pinca.k / estado.k : 1, ponto({ clientX: (a.x + b.x) / 2, clientY: (a.y + b.y) / 2 })); return; }
    if (noArr) { const q = ponto(ev), dx = (q.x - noArr.p.x) / estado.k, dy = (q.y - noArr.p.y) / estado.k; if (Math.abs(dx) + Math.abs(dy) > 4 / estado.k) noArr.moveu = true; if (noArr.moveu) { noArr.dx = dx; noArr.dy = dy; noArr.el.setAttribute('transform', 'translate(' + dx + ' ' + dy + ')'); } return; }
    if (!arrasto) return; const p = ponto(ev);
    if (Math.abs(p.x - arrasto.p.x) + Math.abs(p.y - arrasto.p.y) > 4) moveu = true;
    if (moveu) { estado.x = arrasto.x + p.x - arrasto.p.x; estado.y = arrasto.y + p.y - arrasto.p.y; aplicar(); }
  };
  const soltar = ev => {
    if (ev && ev.pointerId !== undefined) { toques.delete(ev.pointerId); if (toques.size < 2) pinca = null; }
    if (noArr) { const n = noArr; noArr = null; if (n.moveu) { moveu = true; op.arrastaNo(n.id, n.dx, n.dy); } return; }
    arrasto = null;
  };
  window.addEventListener('pointermove', mover);
  window.addEventListener('pointerup', soltar); window.addEventListener('pointercancel', soltar);
  anterior = () => { window.removeEventListener('pointermove', mover); window.removeEventListener('pointerup', soltar); window.removeEventListener('pointercancel', soltar); };
  svg.addEventListener('click', ev => { if (moveu) { ev.stopPropagation(); ev.preventDefault(); moveu = false; } }, true);
  aplicar();
  return { mais: () => zoom(1.25), menos: () => zoom(1 / 1.25), reset: () => { estado.x = 0; estado.y = 0; estado.k = 1; aplicar(); } };
}
/* EOF:panzoom */
