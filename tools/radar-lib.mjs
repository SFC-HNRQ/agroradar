// tools/radar-lib.mjs — peças do comando `npm run radar` (sem rede própria: quem chama passa o fetch).
// Regras de educação: um pedido por vez em cada site, identifica-se, respeita robots.txt e não toca em sites que proíbem robôs.
import { createHash } from 'node:crypto';

export const AGENTE = 'AgroRadar/7 (conferencia pessoal semanal; https://github.com/SFC-HNRQ/agroradar)';
// Sites que proíbem robô ou exigem login, e links de busca: nunca são consultados (a conferência desses é manual).
export const HOSTS_FORA = ['linkedin.com', 'gupy.io', 'indeed.com', 'glassdoor.com', 'facebook.com', 'instagram.com', 'x.com', 'twitter.com', 'google.com', 'bing.com', 'duckduckgo.com'];

export function hostDe(url) { try { return new URL(url).hostname.replace(/^www\./, '').toLowerCase(); } catch (e) { return ''; } }
export function hostForaDaLista(url) { const h = hostDe(url); return !h || HOSTS_FORA.some(x => h === x || h.endsWith('.' + x)); }

// Texto que a pessoa lê na página: sem scripts, estilos, comentários e etiquetas. Serve só para notar mudança.
export function textoVisivel(html) {
  return String(html || '')
    .replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(script|style|noscript|svg|template)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/&[a-z]+;|&#\d+;/gi, ' ')
    .replace(/\s+/g, ' ').trim().toLowerCase();
}
export function resumoDe(texto) { return createHash('sha256').update(String(texto)).digest('hex').slice(0, 12); }

// Regra do robots.txt (RFC 9309): vale do começo do caminho, `*` é qualquer pedaço e `$` marca o fim.
function casaRegra(regra, caminho) {
  const fim = regra.endsWith('$'), re = (fim ? regra.slice(0, -1) : regra).replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*+/g, '.*');
  return new RegExp('^' + re + (fim ? '$' : '')).test(caminho);
}
// robots.txt: devolve true se o caminho pode ser consultado por este agente. Aceita grupos "User-agent: *" e o nosso.
export function robotsPermite(txt, caminho, agente) {
  const meu = String(agente || 'agroradar').toLowerCase();
  const grupos = []; let atual = null, ultimaFoiAgente = false;
  String(txt || '').split(/\r?\n/).forEach(l => {
    const s = l.replace(/#.*/, '').trim(); const i = s.indexOf(':'); if (i < 0) return;
    const k = s.slice(0, i).trim().toLowerCase(), v = s.slice(i + 1).trim();
    if (k === 'user-agent') { if (!ultimaFoiAgente) { atual = { agentes: [], regras: [] }; grupos.push(atual); } atual.agentes.push(v.toLowerCase()); ultimaFoiAgente = true; return; }
    ultimaFoiAgente = false;
    if (atual && (k === 'disallow' || k === 'allow')) atual.regras.push({ permite: k === 'allow', caminho: v });
  });
  const escolhido = grupos.find(g => g.agentes.some(a => a !== '*' && meu.indexOf(a) >= 0)) || grupos.find(g => g.agentes.indexOf('*') >= 0);
  if (!escolhido) return true;
  let melhor = null;
  escolhido.regras.forEach(r => {
    if (!r.caminho) return; // "Disallow:" vazio libera tudo
    const casa = casaRegra(r.caminho, caminho);
    if (casa && (!melhor || r.caminho.length > melhor.caminho.length || (r.caminho.length === melhor.caminho.length && r.permite))) melhor = r;
  });
  return !melhor || melhor.permite;
}

// Junta o que foi visto agora com o que se sabia: quebrou? mudou? Só avisa quando há certeza razoável (evita alarme falso).
export function decideLink(antes, obs, hoje) {
  const a = antes || {};
  const base = { http: obs.http || null, vistoEm: hoje, hash: a.hash || null, falhas: a.falhas || 0, desde: a.desde || null, mudouEm: a.mudouEm || null, mudancas: a.mudancas || 0, ok: a.ok == null ? null : a.ok, bloqueado: false, instavel: false };
  if (obs.bloqueado) return Object.assign(base, { bloqueado: true, motivo: obs.bloqueado });
  const apagada = obs.http === 404 || obs.http === 410;
  const acesso = obs.http === 401 || obs.http === 403 || obs.http === 429;
  if (acesso) return Object.assign(base, { bloqueado: true, motivo: 'o site não deixa robô entrar (HTTP ' + obs.http + ')' });
  // Site que nunca respondeu ao robô (gov.br e outros barram servidores de fora do Brasil) não é link quebrado: é para conferir à mão. Domínio que não existe conta como falha.
  if (obs.erro && !a.hash && !/ENOTFOUND/.test(obs.erro)) return Object.assign(base, { bloqueado: true, falhas: 0, ok: null, desde: null, motivo: 'o site não responde ao robô (' + obs.erro + ')' });
  if (apagada || obs.erro || (obs.http && obs.http >= 500)) {
    const nova = !a.falhaEm || diasEntre(a.falhaEm, hoje) >= 5; // duas rodadas na mesma semana contam uma vez só
    const falhas = apagada ? 2 : base.falhas + (nova ? 1 : 0);
    return Object.assign(base, { falhas: falhas, falhaEm: nova ? hoje : a.falhaEm, ok: falhas >= 2 ? false : base.ok, desde: falhas >= 2 ? (a.desde || hoje) : base.desde, erro: obs.erro || null, instavel: base.mudancas >= 3 });
  }
  const mudou = !!(a.hash && obs.hash && a.hash !== obs.hash);
  const mudancas = mudou ? base.mudancas + 1 : obs.hash === a.hash ? 0 : base.mudancas;
  return Object.assign(base, { ok: true, falhas: 0, desde: null, hash: obs.hash || a.hash || null, mudancas: mudancas, mudouEm: mudou ? hoje : base.mudouEm, instavel: mudancas >= 3, final: obs.final || null });
}

const diasEntre = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000);
const dorme = ms => new Promise(r => setTimeout(r, ms));

// Consulta uma página: devolve { http, hash, final } ou { erro } ou { bloqueado }. `cfg.fetch` é injetável (testes).
export async function consulta(url, cfg) {
  const f = cfg.fetch, ms = cfg.timeoutMs || 20000;
  for (let tentativa = 0; tentativa < 2; tentativa++) {
    try {
      const r = await f(url, { redirect: 'follow', headers: { 'user-agent': AGENTE, accept: 'text/html,application/pdf;q=0.9,*/*;q=0.5' }, signal: AbortSignal.timeout(ms) });
      const tipo = String(r.headers && r.headers.get ? r.headers.get('content-type') || '' : '');
      let sinal;
      if (/html|text|xml|json/i.test(tipo) || !tipo) sinal = resumoDe(textoVisivel((await r.text()).slice(0, 1500000)));
      else { try { r.body && r.body.cancel && r.body.cancel(); } catch (e) { /* já fechado */ } sinal = resumoDe([r.headers.get('content-length'), r.headers.get('etag'), r.headers.get('last-modified')].join('|')); }
      if (r.status >= 500 && tentativa === 0) { await dorme(cfg.esperaRetryMs == null ? 4000 : cfg.esperaRetryMs); continue; }
      return { http: r.status, hash: r.status < 400 ? sinal : null, final: r.url && r.url !== url ? r.url : null };
    } catch (e) {
      if (tentativa === 0) { await dorme(cfg.esperaRetryMs == null ? 4000 : cfg.esperaRetryMs); continue; }
      return { erro: String(e && e.name === 'TimeoutError' ? 'sem resposta em ' + Math.round(ms / 1000) + ' s' : (e && e.cause && e.cause.code) || (e && e.message) || e).slice(0, 120) };
    }
  }
  return { erro: 'falhou' };
}

// alvos: [{ id, nome, url }]. estadoAnt: { [url]: registro }. Devolve { estado, avisos, resumo }.
export async function verificaLinks(alvos, estadoAnt, hoje, cfg) {
  const c = Object.assign({ esperaMs: 1500, simultaneos: 4, log: () => {} }, cfg);
  const porUrl = new Map();
  alvos.forEach(a => { if (!porUrl.has(a.url)) porUrl.set(a.url, []); porUrl.get(a.url).push(a); });
  const porHost = new Map();
  [...porUrl.keys()].forEach(u => { const h = hostDe(u); if (!porHost.has(h)) porHost.set(h, []); porHost.get(h).push(u); });
  const estado = {}, resumo = { verificados: 0, ok: 0, quebrados: 0, mudaram: 0, bloqueados: 0, foraDaLista: 0, robots: 0, falhasPassageiras: 0 };
  const obsPorUrl = new Map();
  const roteiro = [...porHost.entries()];
  const trabalha = async ([host, urls]) => {
    let robots = '';
    try { const r = await c.fetch('https://' + host + '/robots.txt', { headers: { 'user-agent': AGENTE }, signal: AbortSignal.timeout(10000) }); robots = r.ok ? await r.text() : ''; } catch (e) { robots = ''; }
    for (const u of urls) {
      let caminho = '/'; try { const p = new URL(u); caminho = p.pathname + p.search; } catch (e) { /* url inválida cai em erro abaixo */ }
      const obs = robotsPermite(robots, caminho) ? await consulta(u, c) : { bloqueado: 'o robots.txt do site pede para robôs não entrarem' };
      obsPorUrl.set(u, obs);
      await dorme(c.esperaMs);
    }
  };
  const fila = roteiro.slice();
  await Promise.all(Array.from({ length: Math.min(c.simultaneos, fila.length) }, async () => { while (fila.length) await trabalha(fila.shift()); }));
  const avisos = [];
  for (const [u, lista] of porUrl) {
    const obs = obsPorUrl.get(u), reg = decideLink(estadoAnt && estadoAnt[u], obs, hoje);
    estado[u] = reg; resumo.verificados++;
    if (reg.bloqueado) { resumo.bloqueados++; if (/robots/.test(reg.motivo || '')) resumo.robots++; continue; }
    if (reg.ok === false) { resumo.quebrados++; lista.forEach(a => avisos.push({ tipo: 'quebrado', id: a.id, nome: a.nome, url: u, http: reg.http, desde: reg.desde })); continue; }
    if (reg.falhas > 0) resumo.falhasPassageiras++;
    if (reg.ok) resumo.ok++;
    if (reg.mudouEm === hoje && !reg.instavel) resumo.mudaram++;
    if (reg.mudouEm && !reg.instavel && diasEntre(reg.mudouEm, hoje) <= 21) lista.forEach(a => avisos.push({ tipo: 'mudou', id: a.id, nome: a.nome, url: u, mudouEm: reg.mudouEm }));
  }
  return { estado, avisos, resumo };
}
/* EOF:radar-lib */
