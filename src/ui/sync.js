// sync.js — sincroniza os dados entre aparelhos por um Gist privado do GitHub, cifrado com uma senha que só a pessoa conhece.
// Fluxo: baixa a nuvem, decifra, mescla com este aparelho (3 vias, a partir da última sincronização), aplica aqui e sobe o resultado.
import { cifraTexto, decifraTexto } from '../core/cripto-sync.js';
import { mescla3 } from '../core/merge3.js';
import { estadoInicial, SCHEMA } from '../core/store.js';

const API_SYNC = 'https://api.github.com', ARQUIVO_SYNC = 'agroradar-sync.json', CHAVE_CFG_SYNC = 'agroradar_sync_cfg';
const copiaSync = x => JSON.parse(JSON.stringify(x));
const semMetaSync = s => { const c = copiaSync(s); delete c.lastModifiedAt; return JSON.stringify(c); };
const erroSync = (codigo, msg) => Object.assign(new Error(msg), { codigo: codigo });

// dep: { armazem, fetch, estado(), aplica(novo), antes(), kv:{get,set}, agora() }
export function criaSync(dep) {
  let ocupado = false;
  const lerCfg = () => { try { return JSON.parse(dep.armazem.getItem(CHAVE_CFG_SYNC) || 'null'); } catch (e) { return null; } };
  const gravaCfg = c => { try { dep.armazem.setItem(CHAVE_CFG_SYNC, JSON.stringify(c)); } catch (e) { /* sem espaço: tenta de novo na próxima */ } };

  async function gh(cfg, metodo, caminho, corpo) {
    let r;
    try {
      r = await dep.fetch(API_SYNC + caminho, { method: metodo, headers: { Authorization: 'Bearer ' + cfg.token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'Content-Type': 'application/json' }, body: corpo ? JSON.stringify(corpo) : undefined });
    } catch (e) { throw erroSync('rede', 'Sem conexão com o GitHub.'); }
    if (r.status === 401) throw erroSync('token', 'O GitHub recusou a chave (token). Ela pode ter expirado ou sido apagada.');
    if (r.status === 403) throw erroSync('limite', 'O GitHub bloqueou o acesso por agora (limite de uso ou permissão). Tente de novo mais tarde.');
    if (!r.ok) throw erroSync('rede', 'O GitHub respondeu com erroSync ' + r.status + '.');
    return r.json();
  }
  async function achaGist(cfg) {
    if (cfg.gistId) return cfg.gistId;
    for (let pg = 1; pg <= 3; pg++) {
      const lista = await gh(cfg, 'GET', '/gists?per_page=100&page=' + pg);
      const g = lista.find(x => x && x.files && x.files[ARQUIVO_SYNC]); if (g) return g.id;
      if (lista.length < 100) break;
    }
    return null;
  }
  async function leRemoto(cfg, id) {
    const g = await gh(cfg, 'GET', '/gists/' + id), f = g.files && g.files[ARQUIVO_SYNC];
    if (!f) return null;
    let txt = f.content;
    if (f.truncated || typeof txt !== 'string') { try { txt = await (await dep.fetch(f.raw_url)).text(); } catch (e) { throw erroSync('rede', 'Não consegui baixar o arquivo de sincronização.'); } }
    return JSON.parse(await decifraTexto(JSON.parse(txt), cfg.senha));
  }

  const api = {
    configurado: () => { const c = lerCfg(); return !!(c && c.token && c.senha); },
    info: () => { const c = lerCfg(); return c ? { ligado: !!(c.token && c.senha), ultimo: c.ultimo || 0, aparelho: c.aparelho } : { ligado: false, ultimo: 0 }; },
    liga(token, senha) {
      const t = String(token || '').trim(), s = String(senha || '');
      if (t.length < 20) throw erroSync('token', 'A chave (token) do GitHub parece incompleta.');
      if (s.length < 8) throw erroSync('senha', 'Use uma senha de pelo menos 8 caracteres.');
      const velho = lerCfg(); gravaCfg({ token: t, senha: s, gistId: null, aparelho: (velho && velho.aparelho) || Math.random().toString(36).slice(2, 8), ultimo: 0 });
    },
    async desliga() { try { dep.armazem.removeItem(CHAVE_CFG_SYNC); } catch (e) { /* sem acesso */ } await dep.kv.set('base', null); },
    // Resultado: { ok, mudouAqui, subiu, conflitos } ou { ok:false, erro:código, msg }
    async sincroniza() {
      if (ocupado) return { ok: false, erro: 'ocupado', msg: 'Já está sincronizando.' };
      const cfg = lerCfg(); if (!cfg || !cfg.token || !cfg.senha) return { ok: false, erro: 'desligado', msg: 'Sincronização desligada.' };
      ocupado = true;
      try {
        const antes = dep.estado(), foto = JSON.stringify(antes), local = copiaSync(antes);
        let id = await achaGist(cfg), remoto = null;
        if (id) { const pc = await leRemoto(cfg, id); remoto = pc && pc.estado; if (remoto && remoto.schemaVersion > SCHEMA) throw erroSync('futuro', 'Os dados na nuvem vêm de uma versão mais nova do app. Atualize este aparelho.'); }
        // Aparelho sem dados (acabou de instalar ou o navegador apagou tudo): parte do zero e recebe a nuvem, sem propagar "apagar".
        const vazio = semMetaSync(local) === semMetaSync(estadoInicial());
        const base = vazio ? estadoInicial() : (await dep.kv.get('base')) || estadoInicial();
        const vence = remoto && remoto.lastModifiedAt && (!local.lastModifiedAt || remoto.lastModifiedAt > local.lastModifiedAt) ? 'remoto' : 'local';
        const r = remoto ? mescla3(base, local, remoto, { vencedor: vence }) : { estado: local, conflitos: 0 };
        const final = r.estado, mudouAqui = semMetaSync(final) !== semMetaSync(local), subir = !remoto || semMetaSync(final) !== semMetaSync(remoto);
        if (JSON.stringify(dep.estado()) !== foto) return { ok: true, adiado: true, mudouAqui: false, subiu: false, conflitos: 0 }; // a pessoa mexeu durante a espera: tenta de novo depois
        if (mudouAqui) { await dep.antes(); if (JSON.stringify(dep.estado()) !== foto) return { ok: true, adiado: true, mudouAqui: false, subiu: false, conflitos: 0 }; dep.aplica(final); }
        if (subir) {
          const pacote = await cifraTexto(JSON.stringify({ estado: final, aparelho: cfg.aparelho, em: new Date(dep.agora()).toISOString() }), cfg.senha);
          const arquivos = {}; arquivos[ARQUIVO_SYNC] = { content: JSON.stringify(pacote) };
          if (id) await gh(cfg, 'PATCH', '/gists/' + id, { files: arquivos });
          else { const g = await gh(cfg, 'POST', '/gists', { description: 'AgroRadar: dados cifrados (não edite)', public: false, files: arquivos }); id = g.id; }
        }
        await dep.kv.set('base', copiaSync(final));
        const c2 = lerCfg() || cfg; c2.gistId = id; c2.ultimo = dep.agora(); gravaCfg(c2);
        return { ok: true, mudouAqui: mudouAqui, subiu: subir, conflitos: r.conflitos };
      } catch (e) { return { ok: false, erro: e.codigo || 'rede', msg: e.message || 'Falhou.' }; }
      finally { ocupado = false; }
    }
  };
  return api;
}
/* EOF:sync */
