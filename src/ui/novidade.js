// novidade.js — avisa que há versão nova pronta e, depois de atualizar, mostra o que mudou. Nada disso entra nos dados do usuário.
import { esc } from '../core/util.js';
import { NOVIDADES } from '../data/novidades.js';
import { kBotao } from './kit.js';
import { spBrotinho } from './sprites.js';

export const CHAVE_VERSAO_VISTA = 'agroradar_versao_vista';
const ESPERA_CONFERE = 10 * 60000;

// tipo: 'pronta' (versão nova esperando), 'dados' (mesma versão, radar atualizado) ou 'instalada' (acabou de mudar).
export function htmlNovidade(n) {
  if (!n) return '';
  const itens = (n.itens || []).slice(0, 3).map(t => '<li>' + esc(String(t).slice(0, 160)) + '</li>').join('');
  const titulo = n.tipo === 'dados' ? 'O radar tem dados novos' : n.tipo === 'pronta' ? 'Versão ' + esc(n.versao) + ' pronta' : 'Você está na versão ' + esc(n.versao);
  const botoes = n.tipo === 'instalada' ? kBotao('Entendi', 'nova-fecha', {}, 'pri') : kBotao(n.tipo === 'dados' ? 'Mostrar' : 'Atualizar agora', 'nova-aplica', {}, 'pri') + kBotao('Depois', 'nova-fecha', {}, 'suave');
  return '<div class="nov-t">' + spBrotinho(2) + '<b>' + titulo + '</b></div>' + (n.tipo !== 'dados' && itens ? '<ul>' + itens + '</ul>' : '') + '<div class="nov-b">' + botoes + '</div>';
}

// O que mostrar para a resposta do service worker, dado o build que está rodando e o que a pessoa já deixou para depois.
export function decideNovidade(selo, meuBuild, adiado) {
  if (!selo || !selo.build || !meuBuild || selo.build === meuBuild || selo.build === adiado) return null;
  return { tipo: selo.versao === NOVIDADES.versao ? 'dados' : 'pronta', versao: String(selo.versao || ''), build: selo.build, itens: Array.isArray(selo.itens) ? selo.itens : [] };
}

export function criaNovidade({ armazem, usado, aviso, recarrega }) {
  const meta = document.querySelector('meta[name="agroradar-build"]'), meuBuild = meta ? meta.content : '';
  let atual = null, adiado = '', ultima = 0;
  const guardaVista = v => { try { armazem.setItem(CHAVE_VERSAO_VISTA, v); } catch (e) { /* sem espaço: só mostra de novo */ } };
  const mostra = n => { atual = n; const el = document.getElementById('novidade'); if (el) { el.innerHTML = htmlNovidade(n); el.className = n ? 'on' : ''; } };
  function confere(manual) {
    const sw = 'serviceWorker' in navigator && navigator.serviceWorker.controller;
    if (!sw) { if (manual) aviso('Esta é a versão ' + NOVIDADES.versao + '. A busca por atualização funciona no app instalado ou no site.'); return; }
    ultima = Date.now();
    const canal = new MessageChannel();
    canal.port1.onmessage = ev => {
      const n = decideNovidade(ev.data, meuBuild, manual ? '' : adiado);
      if (n) mostra(n); else if (manual) aviso(ev.data && ev.data.falhou ? 'Não consegui conferir agora. Tente de novo com internet.' : 'Você já está na versão mais nova (' + NOVIDADES.versao + ').');
    };
    sw.postMessage('confere', [canal.port2]);
  }
  return {
    confere,
    inicia() {
      let vista = null; try { vista = armazem.getItem(CHAVE_VERSAO_VISTA); } catch (e) { /* sem leitura */ }
      if (vista !== NOVIDADES.versao) { guardaVista(NOVIDADES.versao); if (vista || usado) mostra(Object.assign({ tipo: 'instalada' }, NOVIDADES)); }
      if (!('serviceWorker' in navigator)) return;
      confere();
      navigator.serviceWorker.addEventListener('controllerchange', () => confere());
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Date.now() - ultima > ESPERA_CONFERE) confere(); });
      setInterval(() => { if (document.visibilityState === 'visible') confere(); }, 60 * 60000);
    },
    novidades: () => mostra(Object.assign({ tipo: 'instalada' }, NOVIDADES)),
    fecha() { if (atual && atual.build) adiado = atual.build; mostra(null); },
    aplica() { if (atual && atual.tipo === 'pronta') guardaVista(atual.versao); recarrega(); }
  };
}
/* EOF:novidade */
