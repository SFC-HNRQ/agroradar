// tools/avisos-lib.mjs — o carteiro dos avisos: decide se o dia pede sinal e manda para os aparelhos ligados.
// Não conhece os dados da pessoa: usa só o catálogo público. O texto final é montado dentro do aparelho.
import { daysBetween, weekday } from '../src/core/util.js';

// Serviços de notificação dos navegadores: um código adulterado não faz o robô chamar outro endereço.
const CORREIOS = [/^web\.push\.apple\.com$/, /^fcm\.googleapis\.com$/, /(^|\.)push\.services\.mozilla\.com$/, /(^|\.)notify\.windows\.com$/];
const SINAIS = [7, 3, 1, 0];

export function leCodigo(txt) {
  try {
    const t = String(txt || '').trim(); if (t.indexOf('AR1.') !== 0) return null;
    const j = JSON.parse(Buffer.from(t.slice(4), 'base64url').toString('utf8')), u = new URL(j.e);
    if (u.protocol !== 'https:' || !CORREIOS.some(r => r.test(u.hostname)) || !['q', 'p', 'k', 'a'].every(k => typeof j[k] === 'string' && j[k])) return null;
    return { inscricao: { endpoint: j.e, keys: { p256dh: j.k, auth: j.a } }, publica: j.q, privada: j.p };
  } catch (e) { return null; }
}

// Dia com data a 7, 3, 1 ou 0 dias, ou segunda-feira. Fora disso, silêncio.
export function sinalDoDia(opps, hoje) {
  const datas = [];
  opps.forEach(o => {
    if (o.arquivada || o.espera || ['Encerrada', 'Descartada'].indexOf(o.status) >= 0) return;
    if (o.deadline && o.deadline >= hoje && SINAIS.indexOf(daysBetween(hoje, o.deadline)) >= 0) datas.push({ o: o, d: o.deadline, v: 'inscrição até ' });
    if (o.examDate && o.examDate >= hoje && SINAIS.indexOf(daysBetween(hoje, o.examDate)) >= 0) datas.push({ o: o, d: o.examDate, v: 'prova em ' });
  });
  const br = d => d.slice(8) + '/' + d.slice(5, 7);
  if (datas.length) return { reserva: { t: datas.length === 1 ? 'Uma data chegando' : datas.length + ' datas chegando', b: datas.slice(0, 3).map(x => String(x.o.org).split(/ — | – | \(/)[0] + ': ' + x.v + br(x.d)).join(' · '), u: 'avisos' }, motivo: datas.length + ' data(s)' };
  if (weekday(hoje) === 1) return { reserva: { t: 'Semana nova', b: 'Veja os prazos e escolha um tópico para hoje.', u: 'avisos' }, motivo: 'segunda-feira' };
  return null;
}

// Nunca escreve no registro o endereço nem as chaves do aparelho (o registro do GitHub é público).
export async function mandaSinal({ aparelhos, sinal, envia, log }) {
  const r = { enviados: 0, desligados: 0, falhas: 0, invalidos: 0 };
  for (const nome of Object.keys(aparelhos)) {
    if (!String(aparelhos[nome] || '').trim()) continue;
    const c = leCodigo(aparelhos[nome]); if (!c) { r.invalidos++; log(nome + ': o código não está inteiro. Copie de novo no app.'); continue; }
    try {
      await envia(c.inscricao, JSON.stringify({ v: 1, reserva: sinal.reserva }), { vapidDetails: { subject: 'https://github.com/SFC-HNRQ/agroradar', publicKey: c.publica, privateKey: c.privada }, TTL: 12 * 3600, urgency: 'high', timeout: 20000 });
      r.enviados++; log(nome + ': sinal entregue ao serviço de notificação.');
    } catch (e) {
      const s = e && e.statusCode;
      if (s === 404 || s === 410) { r.desligados++; log(nome + ': este aparelho desligou os avisos. Pode apagar o segredo.'); } else { r.falhas++; log(nome + ': não consegui mandar (' + (s ? 'HTTP ' + s : 'rede') + ').'); }
    }
  }
  return r;
}
/* EOF:avisos-lib */
