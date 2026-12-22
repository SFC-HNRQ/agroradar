// tools/noticias-rede.mjs — descobre novidades: lê o RSS público de sites de concurso, carreira e bolsas e separa só as manchetes que interessam.
// Guarda título, link, data e fonte (nunca o texto da notícia) e nunca cria vaga: vira pista em Radar → Atualizações.
import { AGENTE, hostDe, robotsPermite } from './radar-lib.mjs';

// Fora da lista porque não aceitam robô (visto em 22/12/2026): Gran Concursos, JC Concursos e g1.
export const FONTES_NOTICIAS = [
  { nome: 'Estratégia Concursos', url: 'https://www.estrategiaconcursos.com.br/blog/feed/' },
  { nome: 'Direção Concursos', url: 'https://www.direcaoconcursos.com.br/noticias/feed/' },
  { nome: 'Papo de Concurseiro', url: 'https://blogs.correiobraziliense.com.br/papodeconcurseiro/feed/' },
  { nome: 'Nova Concursos', url: 'https://www.novaconcursos.com.br/portal/feed/' },
  { nome: 'Folha Qconcursos', url: 'https://folha.qconcursos.com/feed' },
  { nome: 'Agrobase Concursos', url: 'https://www.agrobase.com.br/concursos/feed/' },
  { nome: 'Agrobase Estágios', url: 'https://www.agrobase.com.br/estagios/feed/' },
  { nome: 'Agrobase Vagas', url: 'https://www.agrobase.com.br/oportunidades/feed/' },
  { nome: 'Agência Brasil', url: 'https://agenciabrasil.ebc.com.br/rss/ultimasnoticias/feed.xml' },
  { nome: 'Agência FAPESP', url: 'https://agencia.fapesp.br/rss/' }
];

const simples = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// Assuntos diretos: valem sozinhos, desde que a manchete fale de seleção.
const DIRETO = /\bagronom|\bagricol|\bagropecuari|\bflorestal|\bambiental|meio ambiente|recursos hidricos|saneamento|\bagrari[oa]|\bfitossanit/;
// Órgãos do seu mapa: [padrão na manchete, nome curto].
const ORGAOS = [[/receita federal/, 'Receita Federal'], [/policia federal|\bpf\b/, 'Polícia Federal'], [/\btcu\b|tribunal de contas da uniao/, 'TCU'], [/\btce[ -]?sp\b/, 'TCE-SP'], [/sefaz[ -\/]*sp\b/, 'Sefaz-SP'], [/\bmp[ -]?sp\b|ministerio publico (do estado )?de sao paulo/, 'MP-SP'], [/\bmpu\b/, 'MPU'],
  [/cetesb/, 'CETESB'], [/sp aguas|\bana\b.*(agencia|aguas)/, 'Águas'], [/\bibama\b/, 'Ibama'], [/icmbio/, 'ICMBio'], [/embrapa/, 'Embrapa'], [/\bincra\b/, 'Incra'], [/\bfunai\b/, 'Funai'], [/\bmapa\b|ministerio da agricultura/, 'Ministério da Agricultura'], [/diplomata|itamaraty|\bcacd\b/, 'Itamaraty'],
  [/\bcnu\b|concurso nacional unificado|\benem dos concursos/, 'CNU'], [/policia cientifica|perito criminal/, 'Polícia Científica'], [/centro paula souza|\betecs?\b/, 'Etec'], [/\babin\b/, 'Abin'], [/fundacao florestal|\bitesp\b|\barsesp\b|\bsemae\b|\bsanasa\b|\bsabesp\b/, 'São Paulo'], [/piracicaba|limeira|rio claro|campinas/, 'Região'], [/\bqocon\b|oficia(l|is) temporari/, 'Forças Armadas']];
const SELECAO = /concurso|edital|inscri|vaga|selecao|seletivo|estagi|trainee|bolsa|autoriza|\bbanca\b|\bprova/;
const RUIDO = /gabarito|resultado|questoes|simulado|aula|desconto|assinatura|black friday|sorteio|como estudar|resumo|mapa mental|correcao|recurso(s)? contra/;

export function classificaManchete(titulo) {
  const t = simples(titulo); if (!SELECAO.test(t) || RUIDO.test(t)) return null;
  const org = ORGAOS.find(o => o[0].test(t));
  if (DIRETO.test(t)) return { peso: org ? 3 : 2, alvo: org ? org[1] : 'Sua área' };
  return org ? { peso: 1, alvo: org[1] } : null;
}

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
function limpa(x) {
  return String(x || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]*>/g, ' ')
    .replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => { if (e[0] !== '#') return ENT[e.toLowerCase()] || ' '; const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return n > 31 && n < 0x10FFFF ? String.fromCodePoint(n) : ' '; })
    .replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}
export function itensDoRss(xml) {
  return (String(xml).match(/<item[\s>][\s\S]*?<\/item>/gi) || []).slice(0, 80).map(b => {
    const campo = n => { const m = b.match(new RegExp('<' + n + '(?:\\s[^>]*)?>([\\s\\S]*?)</' + n + '>', 'i')); return m ? limpa(m[1]) : ''; };
    const d = Date.parse(campo('pubDate') || campo('dc:date'));
    return { titulo: campo('title').slice(0, 180), url: campo('link').slice(0, 400), data: isNaN(d) ? '' : new Date(d).toISOString().slice(0, 10) };
  });
}

// Escolhe as manchetes: últimos `dias`, link https do próprio site, no máximo 2 por assunto e 15 no total.
export function escolheNoticias(listas, hoje, dias) {
  const desde = new Date(Date.parse(hoje + 'T00:00:00Z') - (dias || 10) * 86400000).toISOString().slice(0, 10), vistos = new Set(), porAlvo = {}, saida = [];
  listas.flatMap(l => l.itens.map(i => Object.assign({ fonte: l.nome, host: hostDe(l.url) }, i, classificaManchete(i.titulo))))
    .filter(i => { const h = hostDe(i.url); return i.peso && /^https:\/\//.test(i.url) && (h === i.host || h.endsWith('.' + i.host)) && i.data >= desde; })
    .sort((a, b) => b.peso - a.peso || (a.data < b.data ? 1 : -1))
    .forEach(i => {
      const k = simples(i.titulo).replace(/[^a-z0-9]+/g, ' ').slice(0, 50), teto = i.alvo === 'Sua área' ? 5 : 2;
      if (vistos.has(k) || vistos.has(i.url) || (porAlvo[i.alvo] || 0) >= teto || saida.length >= 15) return;
      vistos.add(k); vistos.add(i.url); porAlvo[i.alvo] = (porAlvo[i.alvo] || 0) + 1;
      saida.push({ titulo: i.titulo, url: i.url, data: i.data, fonte: i.fonte, alvo: i.alvo });
    });
  return saida;
}

// Os feeds só trazem as últimas 10 a 40 manchetes; por isso a leitura é diária e o que já foi achado continua valendo até sair da janela de dias.
const listasDeAntes = antes => (antes || []).filter(i => i && /^https:\/\//.test(i.url || '')).map(i => ({ nome: i.fonte, url: i.url, itens: [{ titulo: i.titulo, url: i.url, data: i.data }] }));

export async function buscaNoticias(cfg) {
  const c = Object.assign({ fontes: FONTES_NOTICIAS, dias: 10, esperaMs: 1200, log: () => {} }, cfg), listas = [], falhas = [], robos = {};
  if (c.todas) c.todas = 'url';
  const pega = u => c.fetch(u, { redirect: 'follow', headers: { 'user-agent': AGENTE, accept: 'application/rss+xml,application/xml,text/xml;q=0.9,*/*;q=0.5' }, signal: AbortSignal.timeout(20000) });
  for (const f of c.fontes) {
    try {
      const u = new URL(f.url);
      if (!(u.origin in robos)) { try { const r = await pega(u.origin + '/robots.txt'); robos[u.origin] = r.ok ? await r.text() : ''; } catch (e) { robos[u.origin] = ''; } await new Promise(q => setTimeout(q, c.esperaMs)); }
      if (!robotsPermite(robos[u.origin], u.pathname)) { falhas.push(f.nome + ': o site pede para robôs não entrarem'); continue; }
      const r = await pega(f.url); if (!r.ok) { falhas.push(f.nome + ': HTTP ' + r.status); continue; }
      const itens = itensDoRss((await r.text()).slice(0, 3000000));
      if (!itens.length) falhas.push(f.nome + ': não veio lista de notícias'); else { listas.push(Object.assign({ itens: itens }, f)); c.log('Notícias: ' + f.nome + ' — ' + itens.length + ' manchetes'); if (c.todas) itens.forEach(i => c.log('      ' + i.data + ' ' + i.titulo + (c.todas === 'url' ? ' <' + i.url + '>' : ''))); }
    } catch (e) { falhas.push(f.nome + ': ' + String((e && e.cause && e.cause.code) || (e && e.message) || e).slice(0, 80)); }
    await new Promise(q => setTimeout(q, c.esperaMs));
  }
  falhas.forEach(x => c.log('Notícias: ' + x));
  return { em: c.hoje, itens: escolheNoticias(listas.concat(listasDeAntes(c.antes)), c.hoje, c.dias), fontes: c.fontes.length, lidas: listas.length, manchetes: listas.reduce((s, l) => s + l.itens.length, 0), falhas: falhas };
}
/* EOF:noticias-rede */
