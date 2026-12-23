// merge3.js — mescla duas versões dos dados (deste aparelho e da nuvem) a partir da última versão em comum.
// Regra: o que só um lado mudou, vale; o que os dois mudaram em itens diferentes, vale os dois; o que os dois mudaram no mesmo ponto,
// vale o lado mais recente. Sem relógio por item: a "versão em comum" (base) diz quem mudou o quê.
const ehObjMescla = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const igualMescla = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// Pontos em que o valor é uma unidade só (misturar campos de dois aparelhos deixaria a repetição espaçada incoerente).
const ATOMICOS_MESCLA = [/^mastery\.[^.]+$/, /^cursos\.[^.]+$/, /^cursoLinks\.[^.]+$/, /^cursoVinculos\.[^.]+$/, /^avisos\.dias$/, /^qhist\.[^.]+$/];
const META_MAX_MESCLA = ['lastModifiedAt', 'lastBackupAt', 'schemaVersion', 'version'];

function chaveDeMescla(lista) {
  return lista.every(x => ehObjMescla(x) && (typeof x.id === 'string' || typeof x.id === 'number')) ? x => 'i:' + x.id : x => 'j:' + JSON.stringify(x);
}

export function mescla3(base, local, remoto, opc) {
  const o = Object.assign({ vencedor: 'local' }, opc), ct = { conflitos: 0 };
  const m = (b, l, r, caminho) => {
    if (igualMescla(l, r)) return l;
    if (igualMescla(b, l)) return r;
    if (igualMescla(b, r)) return l;
    if (ehObjMescla(l) && ehObjMescla(r) && !ATOMICOS_MESCLA.some(re => re.test(caminho))) return objeto(ehObjMescla(b) ? b : {}, l, r, caminho);
    if (Array.isArray(l) && Array.isArray(r)) return lista(Array.isArray(b) ? b : [], l, r, caminho);
    ct.conflitos++; return o.vencedor === 'remoto' ? r : l;
  };
  const objeto = (b, l, r, caminho) => {
    const saida = {}, chaves = [...new Set([...Object.keys(l), ...Object.keys(r)])];
    for (const k of chaves) {
      const noL = k in l, noR = k in r, noB = k in b, c = caminho ? caminho + '.' + k : k;
      if (!caminho && META_MAX_MESCLA.indexOf(k) >= 0) { saida[k] = [l[k], r[k]].reduce((x, y) => (x == null ? y : y == null ? x : x >= y ? x : y), null); continue; }
      if (noL && noR) saida[k] = m(b[k], l[k], r[k], c);
      else if (noL) { if (!noB || !igualMescla(b[k], l[k])) saida[k] = l[k]; } // só aqui: novo, ou mudado aqui (apagado lá perde para a mudança)
      else if (!noB || !igualMescla(b[k], r[k])) saida[k] = r[k];
    }
    return saida;
  };
  const lista = (b, l, r, caminho) => {
    const kf = chaveDeMescla([...b, ...l, ...r]), mb = new Map(b.map(x => [kf(x), x])), ml = new Map(l.map(x => [kf(x), x])), mr = new Map(r.map(x => [kf(x), x]));
    const saida = [], visto = new Set();
    for (const x of [...l, ...r]) {
      const k = kf(x); if (visto.has(k)) continue; visto.add(k);
      const noL = ml.has(k), noR = mr.has(k), noB = mb.has(k);
      if (noL && noR) saida.push(m(mb.get(k), ml.get(k), mr.get(k), caminho + '[]'));
      else if (noL) { if (!noB || !igualMescla(mb.get(k), ml.get(k))) saida.push(ml.get(k)); }
      else if (!noB || !igualMescla(mb.get(k), mr.get(k))) saida.push(mr.get(k));
    }
    return saida;
  };
  const estado = m(base, local, remoto, '');
  return { estado, conflitos: ct.conflitos };
}
/* EOF:merge3 */
