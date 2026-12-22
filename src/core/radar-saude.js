// radar-saude.js — o que pede atenção no Radar: prazos que passaram, vagas para conferir de novo, links com problema,
// páginas que mudaram e novidades dos diários oficiais. Tudo calculado na hora (a data de hoje manda); o relatório semanal só traz o que exige internet.
import { vencidasParaConferir } from './ficha.js';
import { daysBetween, prazoFechou } from './util.js';

const ENCERRADO = ['Encerrada', 'Descartada'];
export const DIAS_ATRASO_RADAR = 9; // o relatório roda toda segunda; passou de 9 dias, algo falhou

// Chave curta e estável (djb2) para lembrar o que a pessoa já dispensou sem guardar URLs inteiras no estado.
export function chaveCurta(txt) { let h = 5381; const s = String(txt); for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36); }
export function chaveDispensa(tipo, id, ref) { return tipo + ':' + chaveCurta(id + '|' + (ref || '')); }

export function situacaoDoRelatorio(rel, hoje) {
  if (!rel || !rel.geradoEm) return { quando: null, idade: null, tom: 'nunca' };
  const idade = Math.max(0, daysBetween(rel.geradoEm, hoje));
  return { quando: rel.geradoEm, idade: idade, tom: idade > DIAS_ATRASO_RADAR ? 'atrasado' : 'em-dia' };
}

export function resumoRadar(ctx, hoje) {
  const rel = ctx.radar || {}, st = ctx.state, disp = new Set(st.radarDispensados || []);
  const abertas = ctx.opps.filter(o => !o.arquivada && ENCERRADO.indexOf(o.status) < 0);
  const vencidas = abertas.filter(o => o.status === 'No Radar' && o.deadline && prazoFechou(o, hoje, ctx.agora) && !disp.has(chaveDispensa('venc', o.id, o.deadline)))
    .sort((a, b) => a.deadline < b.deadline ? -1 : 1);
  const conferir = vencidasParaConferir(abertas, hoje, 30).filter(o => !disp.has(chaveDispensa('conf', o.id, o.lastVerified))).sort((a, b) => a.lastVerified < b.lastVerified ? -1 : 1);
  const vivo = a => { const o = ctx.oppsById[a.id]; return a.id.indexOf('portal:') === 0 || (o && (!a.url || !o.sourceUrl || o.sourceUrl === a.url) && !o.arquivada && ENCERRADO.indexOf(o.status) < 0); };
  const quebrados = (rel.avisos || []).filter(a => a.tipo === 'quebrado' && vivo(a) && !disp.has(chaveDispensa('link', a.id, a.desde)));
  const mudaram = (rel.avisos || []).filter(a => { if (a.tipo !== 'mudou' || !vivo(a) || disp.has(chaveDispensa('mud', a.id, a.mudouEm))) return false; const o = ctx.oppsById[a.id]; return !(o && o.lastVerified && o.lastVerified >= a.mudouEm); });
  const jaTenho = new Set(st.inbox.map(f => f.sourceUrl).concat(ctx.opps.map(o => o.sourceUrl)));
  const candidatos = (rel.candidatos || []).filter(c => !jaTenho.has(c.sourceUrl) && !disp.has(chaveDispensa('cand', c.sourceUrl)));
  const noticias = ((rel.noticias && rel.noticias.itens) || []).filter(n => n && n.url && !disp.has(chaveDispensa('not', n.url)));
  const sit = situacaoDoRelatorio(rel, hoje);
  return { sit: sit, vencidas: vencidas, conferir: conferir, quebrados: quebrados, mudaram: mudaram, candidatos: candidatos, noticias: noticias, rel: rel,
    total: vencidas.length + conferir.length + quebrados.length + mudaram.length + candidatos.length + noticias.length };
}

export function dispensaChave(st, chave) {
  const l = (st.radarDispensados || []).filter(k => k !== chave); l.push(chave);
  st.radarDispensados = l.slice(-400);
}
/* EOF:radar-saude */
