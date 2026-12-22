// tools/noticias-rede.mjs — descobre novidades: lê o RSS público de sites de concurso, carreira e bolsas e separa só as manchetes que interessam.
// Guarda título, link, data e fonte (nunca o texto da notícia) e nunca cria vaga: vira pista em Radar → Atualizações.
import { AGENTE, hostDe, robotsPermite } from './radar-lib.mjs';

// Fora da lista (visto em 22/12/2026): Gran, JC, g1, Nova Concursos e Folha Qconcursos não aceitam robô; Papo de Concurseiro parou em março.
// `paginas` = quantas páginas do feed ler (10 manchetes cada). `agro` = site só de vagas do campo: vale também pelo lugar (SP ou remoto).
export const FONTES_NOTICIAS = [{"nome": "Estratégia antigo", "url": "https://www.estrategiaconcursos.com.br/blog/feed/"}, {"nome": "Notícias Concursos", "url": "https://noticiasconcursos.com.br/feed/"}, {"nome": "Concursos no Brasil", "url": "https://concursosnobrasil.com/feed/"}, {"nome": "CNN concursos", "url": "https://www.cnnbrasil.com.br/tudo-sobre/concursos-publicos/feed/"}, {"nome": "CNN concurso", "url": "https://www.cnnbrasil.com.br/tudo-sobre/concurso-publico/feed/"}, {"nome": "Metropoles", "url": "https://www.metropoles.com/concursos-e-empregos/feed"}, {"nome": "InfoMoney", "url": "https://www.infomoney.com.br/tudo-sobre/concurso-publico/feed/"}, {"nome": "Direcao blog", "url": "https://www.direcaoconcursos.com.br/feed/"}, {"nome": "Direcao noticias", "url": "https://www.direcaoconcursos.com.br/noticias/feed"}, {"nome": "Ache", "url": "https://www.acheconcursos.com.br/feed"}, {"nome": "Contabeis", "url": "https://www.contabeis.com.br/rss/noticias/"}, {"nome": "Seu Dinheiro", "url": "https://www.seudinheiro.com/tag/concurso-publico/feed/"}, {"nome": "Terra", "url": "https://www.terra.com.br/rss/Controller?channelid=concursos"}, {"nome": "Alfacon", "url": "https://www.alfaconcursos.com.br/blog/feed/"}, {"nome": "Tec", "url": "https://www.tecconcursos.com.br/blog/feed"}, {"nome": "Maxi", "url": "https://blog.maxieduca.com.br/feed/"}, {"nome": "Central", "url": "https://blog.centraldeconcursos.com.br/feed/"}, {"nome": "Exame", "url": "https://exame.com/noticias-sobre/concursos-publicos/feed/"}, {"nome": "EM", "url": "https://www.em.com.br/rss/emprego/"}, {"nome": "Folha", "url": "https://feeds.folha.uol.com.br/mercado/rss091.xml"}, {"nome": "Agencia SP", "url": "https://www.agenciasp.sp.gov.br/feed/"}, {"nome": "Itesp", "url": "https://www.itesp.sp.gov.br/feed/"}, {"nome": "Canal Rural", "url": "https://www.canalrural.com.br/feed/"}, {"nome": "Esalq", "url": "https://www.esalq.usp.br/rss.xml"}, {"nome": "Jornal USP", "url": "https://jornal.usp.br/feed/"}, {"nome": "CIEE", "url": "https://portal.ciee.org.br/feed/"}];
const ehAgro = nome => FONTES_NOTICIAS.some(f => f.agro && f.nome === nome);

const simples = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// Assuntos diretos: valem sozinhos, desde que a manchete fale de seleção.
const DIRETO = /\bagronom|\bagricol|\bagropecuari|\bflorest|\bambiental|\bagronegoci|\birrigac|geoprocessament|meio ambiente|recursos hidricos|saneamento|\bagrari[oa]|\bfitossanit/;
// Órgãos do seu mapa: [padrão na manchete, nome curto].
const ORGAOS = [[/receita federal/, 'Receita Federal'], [/policia federal|\bpf\b/, 'Polícia Federal'], [/\btcu\b|tribunal de contas da uniao/, 'TCU'], [/\btce[ -]?sp\b/, 'TCE-SP'], [/sefaz[ -\/]*sp\b/, 'Sefaz-SP'], [/\bmp[ -]?sp\b|ministerio publico (do estado )?de sao paulo/, 'MP-SP'], [/\bmpu\b/, 'MPU'],
  [/cetesb/, 'CETESB'], [/sp aguas|\bana\b.*(agencia|aguas)/, 'Águas'], [/\bibama\b/, 'Ibama'], [/icmbio/, 'ICMBio'], [/embrapa/, 'Embrapa'], [/\bincra\b/, 'Incra'], [/\bfunai\b/, 'Funai'], [/\bmapa\b|ministerio da agricultura/, 'Ministério da Agricultura'], [/diplomata|itamaraty|\bcacd\b/, 'Itamaraty'],
  [/\bcnu\b|concurso nacional unificado|\benem dos concursos/, 'CNU'], [/policia cientifica|perito criminal/, 'Polícia Científica'], [/centro paula souza|\betecs?\b/, 'Etec'], [/\babin\b/, 'Abin'], [/fundacao florestal|\bitesp\b|\barsesp\b|\bsemae\b|\bsanasa\b|\bsabesp\b/, 'São Paulo'], [/piracicaba|limeira|rio claro|campinas/, 'Região'], [/\bqocon\b|oficia(l|is) temporari/, 'Forças Armadas']];
const SELECAO = /concurso|edital|inscri|vaga|selecao|seletivo|estagi|trainee|bolsa|autoriza|\bbanca\b|\bprova/;
const RUIDO = /gabarito|resultado|questoes|simulado|aula|desconto|assinatura|black friday|sorteio|como estudar|resumo|mapa mental|correcao|recurso(s)? contra|veterinari|zoologic|enferm|clinica medica/;

const REMOTO = /home office|\bremot[oa]\b|\bonline\b/, UF_FORA = /[\/(](?!sp\b)[a-z]{2}\)?(\s|$)/, EM_SP = /[\/(]sp\b/;
// Devolve { peso, alvo } ou null. Estágio presencial fora de SP não serve; concurso em outro estado serve se for da área.
export function classificaManchete(titulo, agro) {
  const t = simples(titulo); if (!SELECAO.test(t) || RUIDO.test(t)) return null;
  const org = ORGAOS.find(o => o[0].test(t)), direto = DIRETO.test(t), remoto = REMOTO.test(t), sp = EM_SP.test(t);
  if (/estagi|trainee/.test(t) && !remoto && UF_FORA.test(t)) return null;
  if (org && org[1] === 'Região') return { peso: 5, alvo: 'Região' };
  if (direto) return { peso: org || sp || remoto ? 4 : 2, alvo: org ? org[1] : 'Sua área' };
  if (org) return { peso: 3, alvo: org[1] };
  if (agro && (sp || remoto)) return { peso: 2, alvo: remoto ? 'Remoto' : 'Em SP' };
  return null;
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

// Escolhe as manchetes: últimos `dias`, link https do próprio site, no máximo 2 por órgão, 5 por área ou lugar e 15 no total.
export function escolheNoticias(listas, hoje, dias) {
  const desde = new Date(Date.parse(hoje + 'T00:00:00Z') - (dias || 10) * 86400000).toISOString().slice(0, 10), vistos = new Set(), porAlvo = {}, saida = [];
  listas.flatMap(l => l.itens.map(i => Object.assign({ fonte: l.nome, host: hostDe(l.url) }, i, classificaManchete(i.titulo, l.agro))))
    .filter(i => { const h = hostDe(i.url); return i.peso && /^https:\/\//.test(i.url) && (h === i.host || h.endsWith('.' + i.host)) && i.data >= desde; })
    .sort((a, b) => b.peso - a.peso || (a.data < b.data ? 1 : -1))
    .forEach(i => {
      const k = simples(i.titulo).replace(/[^a-z0-9]+/g, ' ').slice(0, 50), teto = /^(Sua área|Região|Em SP|Remoto)$/.test(i.alvo) ? 5 : 2;
      if (vistos.has(k) || vistos.has(i.url) || (porAlvo[i.alvo] || 0) >= teto || saida.length >= 15) return;
      vistos.add(k); vistos.add(i.url); porAlvo[i.alvo] = (porAlvo[i.alvo] || 0) + 1;
      saida.push({ titulo: i.titulo, url: i.url, data: i.data, fonte: i.fonte, alvo: i.alvo });
    });
  return saida;
}

// Os feeds só trazem as últimas 10 a 40 manchetes; por isso a leitura é diária e o que já foi achado continua valendo até sair da janela de dias.
const listasDeAntes = antes => (antes || []).filter(i => i && /^https:\/\//.test(i.url || '')).map(i => ({ nome: i.fonte, agro: ehAgro(i.fonte), url: i.url, itens: [{ titulo: i.titulo, url: i.url, data: i.data }] }));

export async function buscaNoticias(cfg) {
  const c = Object.assign({ fontes: FONTES_NOTICIAS, dias: 10, esperaMs: 1200, log: () => {} }, cfg), listas = [], falhas = [], robos = {};
  const pega = u => c.fetch(u, { redirect: 'follow', headers: { 'user-agent': AGENTE, accept: 'application/rss+xml,application/xml,text/xml;q=0.9,*/*;q=0.5' }, signal: AbortSignal.timeout(20000) });
  const podeLer = async url => {
    const u = new URL(url);
    if (!(u.origin in robos)) { try { const r = await pega(u.origin + '/robots.txt'); robos[u.origin] = r.ok ? await r.text() : ''; } catch (e) { robos[u.origin] = ''; } await new Promise(q => setTimeout(q, c.esperaMs)); }
    return robotsPermite(robos[u.origin], u.pathname);
  };
  for (const f of c.fontes) {
    try {
      if (!(await podeLer(f.url))) { falhas.push(f.nome + ': o site pede para robôs não entrarem'); continue; }
      const itens = [];
      for (let pg = 1; pg <= (f.paginas || 1); pg++) {
        if (pg > 1) await new Promise(q => setTimeout(q, c.esperaMs));
        const r = await pega(f.url + (pg > 1 ? '?paged=' + pg : ''));
        if (!r.ok) { if (pg === 1) falhas.push(f.nome + ': HTTP ' + r.status); break; }
        if (r.url && hostDe(r.url) !== hostDe(f.url) && !(await podeLer(r.url))) { falhas.push(f.nome + ': foi para ' + hostDe(r.url) + ', que pede para robôs não entrarem'); break; } // o site mudou de casa: vale a regra da casa nova
        const novos = itensDoRss((await r.text()).slice(0, 3000000)).filter(i => !itens.some(j => j.url === i.url));
        if (!novos.length) { if (pg === 1) falhas.push(f.nome + ': não veio lista de notícias'); break; }
        itens.push(...novos);
      }
      if (itens.length) { listas.push(Object.assign({ itens: itens }, f)); c.log('Notícias: ' + f.nome + ' — ' + itens.length + ' manchetes'); if (c.todas) itens.forEach(i => c.log('      ' + i.data + ' ' + i.titulo)); }
    } catch (e) { falhas.push(f.nome + ': ' + String((e && e.cause && e.cause.code) || (e && e.message) || e).slice(0, 80)); }
    await new Promise(q => setTimeout(q, c.esperaMs));
  }
  falhas.forEach(x => c.log('Notícias: ' + x));
  return { em: c.hoje, itens: escolheNoticias(listas.concat(listasDeAntes(c.antes)), c.hoje, c.dias), fontes: c.fontes.length, lidas: listas.length, manchetes: listas.reduce((s, l) => s + l.itens.length, 0), falhas: falhas };
}
/* EOF:noticias-rede */
