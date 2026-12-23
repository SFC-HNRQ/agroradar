// prova.js — simulado no formato de um edital: reparte as questões pelas matérias, cuida do tempo e calcula a nota do jeito da banca.
import { QUESTOES_PRONTAS, achaQuestao, aulaDe } from './aulas.js';

export const N_RAPIDA = 20;
export function provasDe(editais) { return editais.filter(e => e.prova); }
export function provaDaVaga(ctx, oppId) { return ctx.editais.find(e => e.prova && e.oppId === oppId) || null; }

// Quantas questões de cada matéria, e em quanto tempo. A rápida guarda a proporção da inteira (maiores sobras primeiro).
export function planoDaProva(ed, tam) {
  const tot = ed.prova.questoes, n = tam === 'rapida' ? Math.min(N_RAPIDA, tot) : tot, cheio = ed.programa.map(m => m.n * n / tot), mods = cheio.map(Math.floor);
  const sobra = cheio.map((x, i) => ({ i: i, r: x - mods[i] })).sort((a, b) => b.r - a.r || a.i - b.i);
  for (let k = 0, f = n - mods.reduce((a, b) => a + b, 0); k < f; k++) mods[sobra[k].i]++;
  return { n: n, min: Math.round(ed.prova.min * n / tot), mods: mods };
}

function questoesDaMateria(m) { const ids = new Set(m.topics.map(t => { const a = aulaDe(t); return a ? a.ids[0] : t; })); return QUESTOES_PRONTAS.filter(q => ids.has(q.topicId)); }

// Sorteia por matéria, sem repetir questão, espalhando pelos tópicos e deixando para o fim o que já caiu em simulado. Só entra questão conferida.
export function montaProva(state, ed, tam, sorteio) {
  const rnd = sorteio || Math.random, pl = planoDaProva(ed, tam), caiu = {}; state.simulados.forEach((s, i) => (s.vistas || []).forEach(id => { caiu[id] = i + 1; }));
  const por = ed.programa.map(questoesDaMateria), usadas = new Set(), sai = ed.programa.map(() => []);
  por.map((l, i) => ({ i: i, folga: l.length - pl.mods[i] })).sort((a, b) => a.folga - b.folga).forEach(x => { // a matéria com menos questões escolhe primeiro
    const grupos = {}; por[x.i].filter(q => !usadas.has(q.id)).map(q => ({ id: q.id, t: q.topicId, v: caiu[q.id] || 0, r: rnd() })).sort((a, b) => a.v - b.v || a.r - b.r).forEach(q => { (grupos[q.t] = grupos[q.t] || []).push(q); });
    const lista = Object.keys(grupos).flatMap(t => grupos[t].map((q, k) => Object.assign(q, { k: k }))).sort((a, b) => a.v - b.v || a.k - b.k || a.r - b.r).slice(0, pl.mods[x.i]);
    lista.forEach(q => usadas.add(q.id)); sai[x.i] = lista.map(q => q.id);
  });
  const mapa = {}; sai.forEach((l, i) => l.forEach(id => { mapa[id] = i; }));
  return { ids: sai.flat(), mapa: mapa, min: pl.min };
}

// Nota por matéria e por bloco. Na rápida, a conta do mínimo é projetada para o tamanho da prova real, arredondando para baixo.
export function notaDaProva(ed, mapa, detalhe) {
  const mods = ed.programa.map(m => ({ disc: m.disc, bloco: m.bloco, topics: m.topics, n: 0, ok: 0 }));
  detalhe.forEach(d => { const m = mods[mapa[d.id]]; if (!m) return; m.n++; if (d.acertou) m.ok++; });
  const blocos = ed.prova.blocos.map(b => {
    const l = mods.filter(m => m.bloco === b.id), n = l.reduce((a, m) => a + m.n, 0), ok = l.reduce((a, m) => a + m.ok, 0), proj = n ? Math.floor(ok * b.n / n + 1e-9) : 0;
    return { nome: b.nome, n: n, ok: ok, total: b.n, minimo: b.minimo || 0, peso: b.peso || 1, proj: proj, passa: !b.minimo || proj >= b.minimo };
  });
  const pesos = blocos.reduce((a, b) => a + b.peso, 0), nota = blocos.reduce((a, b) => a + (b.n ? b.ok / b.n * 10 : 0) * b.peso, 0) / Math.max(1, pesos), min = ed.prova.notaMinima || 0;
  return { mods: mods, blocos: blocos, nota: Math.round(nota * 100) / 100, notaMinima: min, passa: blocos.every(b => b.passa) && nota + 1e-9 >= min };
}

export function restanteProva(s, agora) { return s.livre ? null : s.pausa != null ? s.pausa : Math.max(0, s.fimEm - agora); }
// Segundos gastos: o combinado menos o que falta. Pausa não conta; quem seguiu sem relógio fica com o tempo cheio.
export function usoDaProva(s, agora) { return s.livre ? s.min * 60 : Math.max(0, s.min * 60 - restanteProva(s, agora) / 1000); }
export function relogioProva(ms) { const t = Math.max(0, Math.round(ms / 1000)), h = Math.floor(t / 3600), m = String(Math.floor(t % 3600 / 60)).padStart(2, '0'), s = String(t % 60).padStart(2, '0'); return h ? h + ':' + m + ':' + s : m + ':' + s; }
export function duracaoCurta(min) { const h = Math.floor(min / 60), m = min % 60; return h ? h + 'h' + (m ? String(m).padStart(2, '0') : '') : m + ' min'; }

// Prova guardada neste aparelho: volta de onde parou por até 14 dias. O que não tiver o formato certo é ignorado.
export function leProva(txt, agora, state) {
  try {
    const s = JSON.parse(txt || 'null'); if (!s || !Array.isArray(s.ids) || !s.ids.length || !s.ids.every(id => achaQuestao(state, id)) || !(s.ini > 0 && s.ini <= agora) || agora - s.ini > 14 * 86400000) return null;
    const ok = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {}, pausa = typeof s.pausa === 'number' && s.pausa >= 0 ? s.pausa : null, r = ok(s.resp), resp = {}; s.ids.forEach(id => { if (r[id] >= 0 && r[id] < 6) resp[id] = r[id]; });
    return { ids: s.ids, i: Math.max(0, Math.min(s.ids.length - 1, Number(s.i) || 0)), resp: resp, marca: ok(s.marca), edital: typeof s.edital === 'string' ? s.edital : null, tam: s.tam === 'rapida' ? 'rapida' : 'inteira', mapa: ok(s.mapa), min: Number(s.min) || 20, ini: s.ini, fimEm: Number(s.fimEm) || agora, pausa: pausa, livre: !!s.livre, fora: pausa !== null, acabou: false, resultado: null };
  } catch (e) { return null; }
}
/* EOF:prova */
