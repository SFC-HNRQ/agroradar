// snaps.js — cópias automáticas no IndexedDB (fora do limite do localStorage, que guarda os dados principais).
import { MAX_SNAPS, lerSnapshots, guardaSnapshot, escolheSnaps, CHAVE_SNAPS } from '../core/arquivo.js';
const BD_SNAPS = 'agroradar-snaps', LOJA_SNAPS = 'snaps', LOJA_ESP = 'espelho';

function abreSnaps() {
  return new Promise((ok, falha) => {
    if (typeof indexedDB === 'undefined') { falha(new Error('sem IndexedDB')); return; }
    const r = indexedDB.open(BD_SNAPS, 2);
    r.onupgradeneeded = () => { const b = r.result; [LOJA_SNAPS, LOJA_ESP].forEach(n => { if (!b.objectStoreNames.contains(n)) b.createObjectStore(n, { keyPath: 'k' }); }); };
    r.onsuccess = () => ok(r.result); r.onerror = () => falha(r.error);
  });
}
const pedeIdb = rq => new Promise((ok, falha) => { rq.onsuccess = () => ok(rq.result); rq.onerror = () => falha(rq.error); });

export function criaSnaps(armazem, aoMudar) {
  let cache = [], bd = null, noDisco = false;
  async function regrava(lista) {
    if (!bd) return;
    const tx = bd.transaction(LOJA_SNAPS, 'readwrite'), lj = tx.objectStore(LOJA_SNAPS);
    await pedeIdb(lj.clear()); lista.forEach(x => lj.put(Object.assign({ k: x.t + '|' + x.d }, x)));
    await new Promise((ok, falha) => { tx.oncomplete = ok; tx.onerror = () => falha(tx.error); });
  }
  return {
    lista: () => cache,
    noDisco: () => noDisco,
    // Espelho: cópia contínua do estado atual, para recuperar se o navegador apagar o localStorage (o iPhone faz isso com sites que ficam sem uso).
    async espelha(json) { if (!bd) return false; try { const tx = bd.transaction(LOJA_ESP, 'readwrite'); tx.objectStore(LOJA_ESP).put({ k: 'atual', t: new Date().toISOString(), json: json }); await new Promise((ok, falha) => { tx.oncomplete = ok; tx.onerror = () => falha(tx.error); }); return true; } catch (e) { return false; } },
    // Guarda valores pequenos de apoio (ex.: última versão sincronizada) no mesmo banco.
    async guardaKv(k, v) { if (!bd) return false; try { const tx = bd.transaction(LOJA_ESP, 'readwrite'); tx.objectStore(LOJA_ESP).put({ k: 'kv:' + k, json: JSON.stringify(v) }); await new Promise((ok, falha) => { tx.oncomplete = ok; tx.onerror = () => falha(tx.error); }); return true; } catch (e) { return false; } },
    async lerKv(k) { if (!bd) return null; try { const x = await pedeIdb(bd.transaction(LOJA_ESP).objectStore(LOJA_ESP).get('kv:' + k)); return x && typeof x.json === 'string' ? JSON.parse(x.json) : null; } catch (e) { return null; } },
    async lerEspelho() { if (!bd) return null; try { const x = await pedeIdb(bd.transaction(LOJA_ESP).objectStore(LOJA_ESP).get('atual')); return x && typeof x.json === 'string' ? x : null; } catch (e) { return null; } },
    async inicia() {
      try {
        bd = await abreSnaps();
        cache = (await pedeIdb(bd.transaction(LOJA_SNAPS).objectStore(LOJA_SNAPS).getAll())).filter(x => x && x.d && typeof x.json === 'string').sort((a, b) => (a.t < b.t ? -1 : 1));
        noDisco = true;
        // traz as cópias antigas do localStorage e libera o espaço
        const velhas = lerSnapshots(armazem);
        if (velhas.length) { velhas.forEach(v => { cache = escolheSnaps(cache, v, MAX_SNAPS); }); await regrava(cache); try { armazem.removeItem(CHAVE_SNAPS); } catch (e) { /* sem acesso */ } }
      } catch (e) { noDisco = false; cache = lerSnapshots(armazem); }
      if (aoMudar) aoMudar();
    },
    // O JSON é capturado agora (síncrono); a gravação em disco termina depois.
    guarda(state, hoje, rotulo) {
      const json = JSON.stringify(state);
      if (!noDisco) { guardaSnapshot(armazem, state, hoje, rotulo); cache = lerSnapshots(armazem); return Promise.resolve(); }
      cache = escolheSnaps(cache, { d: hoje, t: new Date().toISOString(), json: json, rotulo: rotulo || '' }, MAX_SNAPS);
      return regrava(cache).catch(() => { /* a cópia fica só em memória até o próximo ciclo */ });
    }
  };
}
/* EOF:snaps */
