// acoes-sync.js — ações da sincronização (ligar, sincronizar agora, desligar). O trabalho pesado fica em ui/sync.js.
export const ACOES_SYNC = {
  'sync-agora': (d, e) => { e.syncAgora(true); return {}; },
  'sync-desliga': (d, e) => { e.syncDesliga(); return { msg: 'Sincronização desligada neste aparelho. Os dados continuam aqui e na nuvem.' }; }
};
export const FORMS_SYNC = {
  'sync-liga': (f, e) => {
    if (String(f.senha || '') !== String(f.senha2 || '')) return { msg: 'As duas senhas não são iguais.' };
    try { e.syncLiga(f.token, f.senha); } catch (err) { return { msg: err.message }; }
    e.syncAgora(true); return { msg: 'Sincronização ligada. Conectando ao GitHub…' };
  }
};
/* EOF:acoes-sync */
