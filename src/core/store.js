// store.js — estado do usuário (só o que ele alterou), salvamento, migração, backup e desfazer.
import { DEFAULT_WEIGHTS, STORAGE_KEYS } from '../data/catalog.js';
import { todayISO } from './util.js';
import { saneiaColecao, COLECOES_SANEADAS } from './sanea.js';

export const CHAVE_V6 = 'agroradar_state_v6';
export const FORMATO = 'agroradar-backup';
export const SCHEMA = 2; // sobe quando o formato dos dados muda de um jeito que versões antigas não entendem

export function estadoInicial() {
  return {
    version: 6, schemaVersion: SCHEMA,
    oppOverlay: {}, customOpps: [], specOverlay: {}, customSpecs: [],
    academicDone: {}, assetDone: {}, mondayChecks: {}, exploredNodes: [],
    weights: Object.assign({}, DEFAULT_WEIGHTS),
    mastery: {}, studyLog: [], quizLog: [], plan: [],
    targets: [], customEditais: [], triage: {}, goals: [],
    capacity: { 0: 0, 1: 90, 2: 90, 3: 90, 4: 90, 5: 90, 6: 180 },
    blocked: [], inbox: [], radarDispensados: [], avisos: {}, avisosVistos: [], focos: [], objetivos: [], trilhaAtiva: null, topicos: {}, qhist: {}, boasVindas: null, events: [], studyWindow: {}, rules: {}, nodePos: {}, destino: null, compact: false, revisao: { ultima: null }, adiamentos: [], reentrada: null, game: { acessorio: '', sobrio: false, gasto: 0, comprados: [], selos: {} }, qbank: [], simulados: [], cursos: {}, cursoLog: [], customCursos: [], cursoLinks: {}, cursoVinculos: {},
    perfil: { nome: '', instituicao: '' },
    theme: 'auto', lastBackupAt: null, lastModifiedAt: null
  };
}

function tipo(v) { return Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v; }

// Aceita estado de qualquer versão, completa o que faltar, limpa lixo e PRESERVA chaves que esta versão não conhece.
export function normalizaEstado(raw) {
  const base = estadoInicial(); base.descartados = 0;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) { delete base.descartados; return base; }
  for (const k of Object.keys(raw)) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype' || k === 'descartados') continue;
    if (!(k in base)) { base[k] = raw[k]; continue; }
    if (raw[k] === undefined) continue;
    if (tipo(raw[k]) === tipo(base[k]) || base[k] === null) base[k] = raw[k];
  }
  COLECOES_SANEADAS.forEach(c => { const r = saneiaColecao(c, base[c]); base[c] = r.ok; base.descartados += r.descartados; });
  base.game = Object.assign({}, estadoInicial().game, base.game);
  if (!(base.game.gasto >= 0) || !isFinite(base.game.gasto)) base.game.gasto = 0;
  if (!Array.isArray(base.game.comprados)) base.game.comprados = [];
  if (!base.game.selos || typeof base.game.selos !== 'object' || Array.isArray(base.game.selos)) base.game.selos = {};
  if (base.reentrada && !(typeof base.reentrada.ate === 'string' && typeof base.reentrada.de === 'string')) base.reentrada = null;
  base.perfil = { nome: typeof (base.perfil || {}).nome === 'string' ? base.perfil.nome.slice(0, 80) : '', instituicao: typeof (base.perfil || {}).instituicao === 'string' ? base.perfil.instituicao.slice(0, 160) : '' };
  base.weights = Object.assign({}, DEFAULT_WEIGHTS, base.weights);
  base.capacity = Object.assign({}, estadoInicial().capacity, base.capacity);
  if (typeof base.trilhaAtiva !== 'string') base.trilhaAtiva = null;
  if (typeof base.boasVindas !== 'string') base.boasVindas = null;
  base.version = 6;
  if (!(Number.isInteger(base.schemaVersion) && base.schemaVersion > 0)) base.schemaVersion = SCHEMA;
  const futuro = base.schemaVersion > SCHEMA;
  if (!futuro) base.schemaVersion = SCHEMA;
  Object.defineProperty(base, 'descartados', { value: base.descartados, enumerable: false, writable: true, configurable: true });
  Object.defineProperty(base, 'futuro', { value: futuro, enumerable: false, writable: true, configurable: true });
  return base;
}

// Lê o estado. Nunca volta para uma versão antiga em silêncio: se a v6 existe e está quebrada, devolve `problema`.
export function carregar(storage) {
  let txt = null;
  try { txt = storage.getItem(CHAVE_V6); } catch (e) { txt = null; }
  if (txt) {
    try { const st = normalizaEstado(JSON.parse(txt)); return { state: st, migradoDe: null, problema: st.futuro ? 'futuro' : null, descartados: st.descartados }; }
    catch (e) { return { state: estadoInicial(), migradoDe: null, problema: 'corrompido', textoBruto: txt, descartados: 0 }; }
  }
  for (const k of [STORAGE_KEYS.v5, STORAGE_KEYS.v4, STORAGE_KEYS.v3]) {
    try {
      const t = storage.getItem(k);
      if (t) { const st = normalizaEstado(JSON.parse(t)); return { state: st, migradoDe: k, problema: null, descartados: st.descartados }; }
    } catch (e) { /* tenta a próxima chave */ }
  }
  return { state: estadoInicial(), migradoDe: null, problema: null, descartados: 0, semDados: true };
}

export function salvar(storage, state, agora) {
  state.lastModifiedAt = (agora || new Date()).toISOString();
  try { storage.setItem(CHAVE_V6, JSON.stringify(state)); return true; } catch (e) { return false; }
}

export function exportarJSON(state) {
  return JSON.stringify({ formato: FORMATO, versao: 6, geradoEm: new Date().toISOString(), estado: state }, null, 2);
}

export function importarJSON(texto) {
  let obj;
  try { obj = JSON.parse(texto); } catch (e) { return { ok: false, erro: 'O arquivo não é um JSON válido.' }; }
  const bruto = obj && obj.formato === FORMATO ? obj.estado : obj;
  if (!bruto || typeof bruto !== 'object' || Array.isArray(bruto) || !('oppOverlay' in bruto || 'mastery' in bruto))
    return { ok: false, erro: 'Este arquivo não parece ser um backup do AgroRadar.' };
  const st = normalizaEstado(bruto);
  return { ok: true, state: st, descartados: st.descartados, futuro: st.futuro };
}

export const MAX_DESFAZER = 20;
export function criarHistorico() { return { pilha: [] }; }
export function capturar(hist, state) { hist.pilha.push(typeof state === 'string' ? state : JSON.stringify(state)); if (hist.pilha.length > MAX_DESFAZER) hist.pilha.shift(); }
export function restaurar(hist) { const t = hist.pilha.pop(); return t ? normalizaEstado(JSON.parse(t)) : null; }

export function diasSemBackup(state, hoje) {
  if (!state.lastBackupAt) return Infinity;
  return Math.round((Date.parse((hoje || todayISO()) + 'T00:00:00Z') - Date.parse(state.lastBackupAt.slice(0, 10) + 'T00:00:00Z')) / 86400000);
}
/* EOF:store */
