// push.js — notificação com o app fechado. O aparelho cria a própria chave e gera um "código": quem manda o sinal é o robô do GitHub,
// e o texto é montado aqui dentro. A chave e o endereço ficam só neste aparelho (nunca nos dados, no backup ou na sincronização).
const CHAVE_PUSH = 'agroradar_push';
const b64url = buf => btoa(String.fromCharCode.apply(null, new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const ehIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const instalado = () => navigator.standalone === true || !!(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);

// Página de segredos do repositório que publica este site (funciona também numa cópia do projeto em outra conta).
export function paginaDeSegredos(loc) {
  const dono = /^([\w-]+)\.github\.io$/.exec(loc.hostname), repo = loc.pathname.split('/').filter(Boolean)[0];
  return dono && repo && /^[\w.-]+$/.test(repo) ? 'https://github.com/' + dono[1] + '/' + repo + '/settings/secrets/actions/new' : '';
}
export const nomeDoSegredo = () => (ehIos() ? 'AVISOS_IPHONE' : 'AVISOS_PC');

// sit: sem-suporte | instalar | negado | desligado | codigo (falta colar no GitHub) | ligado
export function criaPush({ armazem, aoMudar }) {
  let info = { sit: 'desligado', codigo: '' };
  const le = () => { try { return JSON.parse(armazem.getItem(CHAVE_PUSH) || 'null'); } catch (e) { return null; } };
  const grava = v => { try { if (v) armazem.setItem(CHAVE_PUSH, JSON.stringify(v)); else armazem.removeItem(CHAVE_PUSH); } catch (e) { /* sem espaço */ } };
  const muda = (sit, extra) => { info = Object.assign({ sit: sit, codigo: '' }, extra); aoMudar(info); return info; };
  const temSuporte = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && /^https?:$/.test(location.protocol);

  async function confere() {
    if (!temSuporte()) return muda(ehIos() && !instalado() && /^https?:$/.test(location.protocol) ? 'instalar' : 'sem-suporte');
    if (Notification.permission === 'denied') return muda('negado');
    const g = le(); if (!g) return muda('desligado');
    try {
      const reg = await navigator.serviceWorker.ready, s = await reg.pushManager.getSubscription();
      if (!s || (g.endpoint && s.endpoint !== g.endpoint)) { grava(null); return muda('desligado', { caiu: true }); } // o sistema cancelou: precisa ligar de novo
    } catch (e) { return muda('desligado'); }
    return g.codigo ? muda('codigo', { codigo: g.codigo }) : muda('ligado');
  }
  return {
    info: () => info, confere,
    // Tem de ser chamada direto do toque: o iPhone só pergunta a permissão assim.
    async liga() {
      if (!temSuporte()) { await confere(); return { ok: false, msg: 'Este navegador não recebe notificações.' }; }
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') { muda(perm === 'denied' ? 'negado' : 'desligado'); return { ok: false, msg: 'Sem a permissão, o aparelho não mostra avisos.' }; }
      try {
        const reg = await navigator.serviceWorker.ready, velha = await reg.pushManager.getSubscription(); if (velha) await velha.unsubscribe();
        const par = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign']);
        const pub = await crypto.subtle.exportKey('raw', par.publicKey), priv = (await crypto.subtle.exportKey('jwk', par.privateKey)).d;
        const s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: new Uint8Array(pub) }), j = s.toJSON();
        const codigo = 'AR1.' + b64url(new TextEncoder().encode(JSON.stringify({ q: b64url(pub), p: priv, e: s.endpoint, k: j.keys.p256dh, a: j.keys.auth })));
        grava({ endpoint: s.endpoint, codigo: codigo }); muda('codigo', { codigo: codigo });
        return { ok: true };
      } catch (e) { grava(null); muda('desligado'); return { ok: false, msg: 'Não consegui ligar: ' + ((e && e.message) || 'erro do navegador') + '.' }; }
    },
    colado() { const g = le(); if (g) { grava({ endpoint: g.endpoint }); muda('ligado'); } }, // a chave some deste aparelho: já está no GitHub
    async desliga() {
      grava(null);
      try { const reg = await navigator.serviceWorker.ready, s = await reg.pushManager.getSubscription(); if (s) await s.unsubscribe(); } catch (e) { /* já estava desligada */ }
      return confere();
    },
    async teste(titulo, texto) {
      if (!temSuporte() || Notification.permission !== 'granted') return false;
      const reg = await navigator.serviceWorker.ready; await reg.showNotification(titulo, { body: texto, icon: 'icone-192.png', badge: 'icone-192.png', tag: 'teste', data: { u: 'avisos' } }); return true;
    }
  };
}
/* EOF:push */
