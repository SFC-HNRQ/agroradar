// disco.js — salvar direto num arquivo .json da sua pasta (Chrome e Edge). Em outros navegadores, só backup baixado.
const NOME_BD = 'agroradar-disco', LOJA = 'h';

export const discoSuportado = () => typeof window !== 'undefined' && typeof window.showSaveFilePicker === 'function' && typeof window.showOpenFilePicker === 'function';

function abreBD() {
  return new Promise((ok, falha) => { const r = indexedDB.open(NOME_BD, 1); r.onupgradeneeded = () => r.result.createObjectStore(LOJA); r.onsuccess = () => ok(r.result); r.onerror = () => falha(r.error); });
}
export async function guardaHandle(handle) {
  try { const bd = await abreBD(); await new Promise((ok, falha) => { const t = bd.transaction(LOJA, 'readwrite'); t.objectStore(LOJA).put(handle, 'arquivo'); t.oncomplete = ok; t.onerror = () => falha(t.error); }); return true; } catch (e) { return false; }
}
export async function lerHandle() {
  try { const bd = await abreBD(); return await new Promise((ok, falha) => { const q = bd.transaction(LOJA).objectStore(LOJA).get('arquivo'); q.onsuccess = () => ok(q.result || null); q.onerror = () => falha(q.error); }); } catch (e) { return null; }
}
export async function esqueceHandle() {
  try { const bd = await abreBD(); await new Promise(ok => { const t = bd.transaction(LOJA, 'readwrite'); t.objectStore(LOJA).delete('arquivo'); t.oncomplete = ok; t.onerror = ok; }); } catch (e) { /* sem BD */ }
}

export async function escolheNovo(nomeSugerido) {
  return window.showSaveFilePicker({ suggestedName: nomeSugerido || 'agroradar-dados.json', types: [{ description: 'Dados do AgroRadar', accept: { 'application/json': ['.json'] } }] });
}
export async function escolheExistente() {
  const r = await window.showOpenFilePicker({ multiple: false, types: [{ description: 'Dados do AgroRadar', accept: { 'application/json': ['.json'] } }] });
  return r[0];
}
export async function permissao(handle, pedir) {
  try {
    const o = { mode: 'readwrite' };
    if ((await handle.queryPermission(o)) === 'granted') return true;
    return pedir ? (await handle.requestPermission(o)) === 'granted' : false;
  } catch (e) { return false; }
}
export async function grava(handle, texto) {
  const w = await handle.createWritable(); await w.write(texto); await w.close();
}
export async function le(handle) { return (await handle.getFile()).text(); }
/* EOF:disco */
