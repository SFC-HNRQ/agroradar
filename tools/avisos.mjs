// tools/avisos.mjs — roda todo dia de manhã no GitHub (.github/workflows/avisos.yml). Sem segredo cadastrado, não faz nada.
// Uso: node tools/avisos.mjs [--teste]  (--teste manda mesmo sem data no dia)
import webpush from 'web-push';
import { oppsMescladas } from '../src/core/ctx.js';
import { estadoInicial } from '../src/core/store.js';
import { sinalDoDia, mandaSinal } from './avisos-lib.mjs';

const hoje = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date()), teste = process.argv.includes('--teste');
const aparelhos = { AVISOS_IPHONE: process.env.AVISOS_IPHONE, AVISOS_PC: process.env.AVISOS_PC };
if (!Object.values(aparelhos).some(v => String(v || '').trim())) { console.log('Nenhum aparelho ligado (segredos AVISOS_IPHONE e AVISOS_PC vazios).'); process.exit(0); }
const sinal = sinalDoDia(oppsMescladas(estadoInicial()), hoje) || (teste ? { reserva: { t: 'Aviso de teste', b: 'Se você está lendo isto, funciona.', u: 'avisos' }, motivo: 'teste' } : null);
if (!sinal) { console.log(hoje + ': nada perto hoje, nenhum sinal.'); process.exit(0); }
console.log(hoje + ': ' + sinal.motivo);
const r = await mandaSinal({ aparelhos, sinal, envia: (i, t, o) => webpush.sendNotification(i, t, o), log: t => console.log(t) });
process.exit(r.falhas || r.invalidos ? 1 : 0);
/* EOF:avisos */
