// trava.js — só uma aba escreve por vez (evita uma aba antiga apagar o que a outra salvou). Batimento no localStorage.
const CHAVE_TRAVA = 'agroradar_trava_v1', BATE_MS = 2000, VELHA_MS = 7000;

export function criaTrava(armazem, aoPerder) {
  const eu = 'a' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  let timer = null, tenho = false;
  const le = () => { try { const t = armazem.getItem(CHAVE_TRAVA); return t ? JSON.parse(t) : null; } catch (e) { return null; } };
  const grava = () => { try { armazem.setItem(CHAVE_TRAVA, JSON.stringify({ id: eu, t: Date.now() })); return true; } catch (e) { return false; } };
  const livre = () => { const l = le(); return !l || l.id === eu || Date.now() - l.t > VELHA_MS; };
  function bate() {
    const l = le();
    if (l && l.id !== eu && Date.now() - l.t <= VELHA_MS) { if (tenho) { tenho = false; aoPerder(); } return; }
    grava(); tenho = true;
  }
  return {
    id: eu,
    // tenta assumir; devolve true se ficou com a trava
    pega() { if (!livre()) { tenho = false; return false; } grava(); tenho = true; return true; },
    forca() { grava(); tenho = true; },
    confere() { const l = le(); tenho = !l || l.id === eu; return tenho; },
    tem() { return tenho; },
    inicia() {
      timer = setInterval(bate, BATE_MS);
      try { window.addEventListener('beforeunload', () => { const l = le(); if (l && l.id === eu) { try { armazem.removeItem(CHAVE_TRAVA); } catch (e) { /* sem acesso */ } } }); } catch (e) { /* sem window */ }
      try { document.addEventListener('visibilitychange', () => { if (!document.hidden) bate(); }); } catch (e) { /* sem document */ }
      try { window.addEventListener('storage', ev => { if (ev.key === CHAVE_TRAVA) bate(); }); } catch (e) { /* sem window */ }
    },
    para() { clearInterval(timer); }
  };
}
/* EOF:trava */
