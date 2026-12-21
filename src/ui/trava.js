// trava.js — só uma aba escreve por vez (evita uma aba antiga apagar o que a outra salvou). Batimento no localStorage.
const CHAVE_TRAVA = 'agroradar_trava_v1', NOME_LOCK = 'agroradar-escrita', BATE_MS = 2000, VELHA_MS = 7000;

export function criaTrava(armazem, aoPerder) {
  const eu = 'a' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  let timer = null, tenho = false, lock = 'incerto'; // lock: 'incerto' (sem Web Locks ou ainda sem resposta) | 'meu' | 'negado'
  const locks = (() => { try { return typeof navigator !== 'undefined' && navigator.locks && window.isSecureContext !== false ? navigator.locks : null; } catch (e) { return null; } })();
  // Web Locks: o navegador garante uma única aba dona, sem a janela de 2 s do batimento, e libera na hora se a aba fechar ou travar.
  function pedeLock(roubar) {
    if (!locks) return Promise.resolve();
    const opcoes = roubar ? { steal: true } : { ifAvailable: true };
    return new Promise(pronto => {
      const fim = setTimeout(pronto, 1500);
      try {
        locks.request(NOME_LOCK, opcoes, l => {
          clearTimeout(fim);
          if (!l) { lock = 'negado'; tenho = false; pronto(); aoPerder(); return undefined; }
          lock = 'meu'; tenho = true; pronto();
          return new Promise(() => { /* segura até a aba fechar */ });
        }).catch(() => { if (lock === 'meu') { lock = 'negado'; tenho = false; aoPerder(); } });
      } catch (e) { lock = 'incerto'; clearTimeout(fim); pronto(); }
    });
  }
  const le = () => { try { const t = armazem.getItem(CHAVE_TRAVA); return t ? JSON.parse(t) : null; } catch (e) { return null; } };
  const grava = () => { try { armazem.setItem(CHAVE_TRAVA, JSON.stringify({ id: eu, t: Date.now() })); return true; } catch (e) { return false; } };
  const livre = () => { const l = le(); return !l || l.id === eu || Date.now() - l.t > VELHA_MS; };
  function bate() {
    if (lock === 'negado') return; // o navegador já disse que outra aba é a dona: não retoma o batimento
    const l = le();
    if (l && l.id !== eu && Date.now() - l.t <= VELHA_MS) { if (tenho) { tenho = false; aoPerder(); } return; }
    grava(); tenho = true;
  }
  return {
    id: eu,
    // tenta assumir; devolve true se ficou com a trava
    pega() { if (lock === 'negado' || !livre()) { tenho = false; return false; } grava(); tenho = true; return true; },
    forca() { grava(); tenho = true; lock = 'incerto'; return pedeLock(true); },
    confere() { if (lock === 'negado') { tenho = false; return false; } const l = le(); tenho = !l || l.id === eu; return tenho; },
    lockEstado() { return lock; },
    tem() { return tenho; },
    inicia() {
      pedeLock(false);
      timer = setInterval(bate, BATE_MS);
      try { window.addEventListener('beforeunload', () => { const l = le(); if (l && l.id === eu) { try { armazem.removeItem(CHAVE_TRAVA); } catch (e) { /* sem acesso */ } } }); } catch (e) { /* sem window */ }
      try { document.addEventListener('visibilitychange', () => { if (!document.hidden) bate(); }); } catch (e) { /* sem document */ }
      try { window.addEventListener('storage', ev => { if (ev.key === CHAVE_TRAVA) bate(); }); } catch (e) { /* sem window */ }
    },
    para() { clearInterval(timer); }
  };
}
/* EOF:trava */
