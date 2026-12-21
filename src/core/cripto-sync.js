// cripto-sync.js — cifra os dados com uma senha antes de mandá-los à nuvem (PBKDF2 + AES-GCM, do próprio navegador; sem biblioteca).
const ITER_SYNC = 210000;
const bytesParaB64Sync = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
const b64ParaBytesSync = b => Uint8Array.from(atob(b), c => c.charCodeAt(0));

async function derivaChaveSync(senha, sal, iter) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: sal, iterations: iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

export async function cifraTexto(texto, senha) {
  const sal = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const dados = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, await derivaChaveSync(senha, sal, ITER_SYNC), new TextEncoder().encode(texto)));
  return { formato: 'agroradar-sync', v: 1, alg: 'pbkdf2-sha256+aes-256-gcm', iter: ITER_SYNC, sal: bytesParaB64Sync(sal), iv: bytesParaB64Sync(iv), dados: bytesParaB64Sync(dados) };
}

export async function decifraTexto(pacote, senha) {
  if (!pacote || pacote.formato !== 'agroradar-sync' || pacote.v !== 1) throw Object.assign(new Error('Arquivo de sincronização desconhecido.'), { codigo: 'formato' });
  try {
    const k = await derivaChaveSync(senha, b64ParaBytesSync(pacote.sal), pacote.iter || ITER_SYNC);
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64ParaBytesSync(pacote.iv) }, k, b64ParaBytesSync(pacote.dados)));
  } catch (e) { throw Object.assign(new Error('Senha incorreta ou arquivo alterado.'), { codigo: 'senha' }); }
}
/* EOF:cripto-sync */
