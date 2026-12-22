// ficha.js — a "ficha padrão" de oportunidade: valida, normaliza, acha duplicadas e cria o id.
import { ENUMS, CITY_DISTANCES_KM } from '../data/catalog.js';
import { semAcento, isISO, safeUrl } from './util.js';

export function similaridade(a, b) {
  const ta = new Set(semAcento(a).split(/[^a-z0-9]+/).filter(t => t.length > 2));
  const tb = new Set(semAcento(b).split(/[^a-z0-9]+/).filter(t => t.length > 2));
  if (!ta.size || !tb.size) return 0;
  let comum = 0; ta.forEach(t => { if (tb.has(t)) comum++; });
  return comum / (ta.size + tb.size - comum);
}

export function assinatura(f) { return semAcento(f.org) + '|' + semAcento(f.role) + '|' + (f.deadline || ''); }
export function slug(s, max) { return semAcento(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, max || 30).replace(/-+$/, ''); }

export function validaFicha(f, nosIds, opcoes) {
  const e = [];
  if (!f || typeof f !== 'object' || Array.isArray(f)) return ['A ficha precisa ser um objeto JSON.'];
  const rascunho = !!(opcoes && opcoes.rascunho);
  if (!f.org || !String(f.org).trim()) e.push('Falta o campo "org" (nome do órgão ou empresa).');
  if (!f.role || !String(f.role).trim()) e.push('Falta o campo "role" (nome do cargo).');
  if (ENUMS.kinds.indexOf(f.kind) < 0) e.push('"kind" precisa ser um destes: ' + ENUMS.kinds.join(', ') + '.');
  if (!f.sourceUrl || !safeUrl(f.sourceUrl)) e.push('Falta "sourceUrl" com o link oficial (começando com https://). Sem link não dá para conferir.');
  if (rascunho) return e;
  if (!f.city) e.push('Falta o campo "city".');
  if (ENUMS.modalities.indexOf(f.modality) < 0) e.push('"modality" precisa ser: ' + ENUMS.modalities.join(', ') + '.');
  if (ENUMS.shifts.indexOf(f.shift) < 0) e.push('"shift" precisa ser: ' + ENUMS.shifts.join(', ') + '.');
  ['opensAt', 'deadline', 'examDate'].forEach(k => { if (f[k] != null && f[k] !== '' && !isISO(f[k])) e.push('"' + k + '" precisa ser AAAA-MM-DD ou null (recebi "' + f[k] + '").'); });
  if (isISO(f.opensAt) && isISO(f.deadline) && f.deadline < f.opensAt) e.push('O prazo ("deadline") é anterior à abertura ("opensAt").');
  ['payMin', 'payMax'].forEach(k => { if (f[k] != null && (typeof f[k] !== 'number' || f[k] < 0)) e.push('"' + k + '" precisa ser número em reais por mês ou null.'); });
  if (typeof f.payMin === 'number' && typeof f.payMax === 'number' && f.payMin > f.payMax) e.push('"payMin" é maior que "payMax".');
  if (ENUMS.tracks.indexOf(f.track) < 0) e.push('"track" precisa ser uma das trilhas: ' + ENUMS.tracks.join('; ') + '.');
  if (!Array.isArray(f.mapNodes) || !f.mapNodes.length) e.push('"mapNodes" precisa ter ao menos 1 campo do mapa.');
  else f.mapNodes.forEach(n => { if (nosIds.indexOf(n) < 0) e.push('Campo do mapa inexistente: "' + n + '".'); });
  if (f.checklist != null && !Array.isArray(f.checklist)) e.push('"checklist" precisa ser uma lista de textos.');
  return e;
}

export function criaId(f, idsExistentes, hoje) {
  const ano = (f.deadline || f.examDate || hoje).slice(0, 4);
  const base = ano + '-' + slug(f.org, 24) + '-' + slug(f.role, 24);
  let id = base, n = 2; while (idsExistentes.indexOf(id) >= 0) id = base + '-' + (n++);
  return id;
}

export function normalizaFicha(f, idsExistentes, hoje, via, rascunho) {
  const km = CITY_DISTANCES_KM.find(c => semAcento(c.name) === semAcento(f.city || ''));
  const dado = (v) => (v === undefined ? null : v);
  return {
    id: criaId(f, idsExistentes, hoje), kind: f.kind, verificationStatus: 'hipotese', lastVerified: null, sourceUrl: safeUrl(f.sourceUrl),
    phase: f.phase === '2028' ? '2028' : '2027', modality: f.modality || 'Presencial', track: f.track || ENUMS.tracks[0], mapNodes: (f.mapNodes || []).slice(0, 3),
    org: String(f.org).trim().slice(0, 160), role: String(f.role).trim().slice(0, 200), payMin: dado(f.payMin), payMax: dado(f.payMax), payConfidence: 'a-confirmar',
    payDisplay: f.payDisplay ? String(f.payDisplay).slice(0, 160) : '', opensAt: f.opensAt || null, deadline: f.deadline || null, deadlineHora: /^([01]\d|2[0-3]):[0-5]\d$/.test(f.deadlineHora || '') ? f.deadlineHora : null, examDate: f.examDate || null,
    recurrence: '', shift: f.shift || 'Flexível', hoursPerWeek: f.hoursPerWeek || null, city: f.city || '', distanceKm: km ? km.km : null, requiresCREA: !!f.requiresCREA,
    banca: f.banca || '', searchQuery: '', pitch: f.pitch ? String(f.pitch).slice(0, 400) : '', checklist: (f.checklist || []).slice(0, 6).map(t => ({ text: String(t).slice(0, 200), done: false })),
    status: 'No Radar', notes: '', foundVia: via || 'manual', foundAt: hoje, fingerprint: assinatura(f), rascunho: !!rascunho
  };
}

export function acharDuplicada(f, catalogo, inbox) {
  const todos = catalogo.map(o => ({ o: o, onde: 'catalogo' })).concat(inbox.map(o => ({ o: o, onde: 'caixa' })));
  const url = safeUrl(f.sourceUrl);
  for (const x of todos) {
    if (url && x.o.sourceUrl === url) return { opp: x.o, onde: x.onde, motivo: 'mesmo link' };
    if (x.o.fingerprint === assinatura(f) || assinatura(x.o) === assinatura(f)) return { opp: x.o, onde: x.onde, motivo: 'mesmo órgão, cargo e prazo' };
    if (similaridade(f.org + ' ' + f.role, x.o.org + ' ' + x.o.role) >= 0.8) return { opp: x.o, onde: x.onde, motivo: 'texto muito parecido' };
  }
  return null;
}

export function promptFicha(nosIds, trilhas) {
  return 'Transforme o anúncio abaixo em UMA ficha JSON para o AgroRadar.\nRegras:\n- Responda só com JSON válido, sem texto antes ou depois.\n- Não invente nada. Campo que o anúncio não diz = null. Datas no formato AAAA-MM-DD.\n- kind: ' + ENUMS.kinds.join(' | ') + '\n- modality: ' + ENUMS.modalities.join(' | ') + '.  shift: ' + ENUMS.shifts.join(' | ') + '\n- payMin e payMax: número em reais por mês. payDisplay: o texto original do salário.\n- sourceUrl: o link oficial que aparece no anúncio (obrigatório, começando com https://). Se o anúncio não tiver link oficial, devolva "rascunho": true e sourceUrl null: a ficha entra como rascunho para você conferir.\n- track: uma destas trilhas: ' + trilhas.join('; ') + '\n- mapNodes: até 3 destes campos: ' + nosIds.join(', ') + '\n- checklist: até 4 passos práticos para se candidatar, tirados do anúncio.\nFormato:\n{"org":"","role":"","kind":"","sourceUrl":null,"city":"","modality":"","shift":"","opensAt":null,"deadline":null,"examDate":null,"payMin":null,"payMax":null,"payDisplay":null,"requiresCREA":false,"track":"","mapNodes":[],"checklist":[]}\nAnúncio:\n';
}

export function vencidasParaConferir(opps, hoje, dias) {
  const limite = dias || 30;
  return opps.filter(o => o.verificationStatus === 'verificado' && o.lastVerified && o.lastVerified < addDiasISO(hoje, -limite));
}
function addDiasISO(iso, n) { const d = new Date(Date.parse(iso + 'T00:00:00Z') + n * 86400000); return d.toISOString().slice(0, 10); }
/* EOF:ficha */
