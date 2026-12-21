// disco-app.js — liga o salvamento em arquivo ao app: gravação automática, reconexão e o texto do indicador.
import { discoSuportado, guardaHandle, lerHandle, esqueceHandle, escolheNovo, escolheExistente, permissao, grava, le } from './disco.js';
import { exportarJSON, importarJSON } from '../core/store.js';
import { textoHa } from '../core/arquivo.js';

export function criaDisco(dep) {
  const d = { handle: null, nome: '', estado: 'sem', quando: 0, erro: '', timer: null };
  const mostra = () => { dep.ui.disco = { suportado: discoSuportado(), ativo: !!d.handle, nome: d.nome, estado: d.estado, quando: d.quando, erro: d.erro }; };

  async function grava1() {
    if (!d.handle || dep.ui.bloqueio) return;
    try {
      if (!(await permissao(d.handle, false))) { d.estado = 'permissao'; mostra(); dep.atualizaSalvo(); return; }
      await grava(d.handle, exportarJSON(dep.state)); d.estado = 'ok'; d.quando = Date.now(); d.erro = '';
    } catch (e) { d.estado = 'erro'; d.erro = String(e && e.message || e); }
    mostra(); dep.atualizaSalvo();
  }

  const api = {
    suportado: discoSuportado,
    agenda() { if (!d.handle) return; clearTimeout(d.timer); d.timer = setTimeout(grava1, 2000); },
    async iniciar() {
      mostra(); if (!discoSuportado()) return;
      const h = await lerHandle(); if (!h) return;
      d.handle = h; d.nome = h.name; d.estado = (await permissao(h, false)) ? 'ok' : 'permissao'; if (d.estado === 'ok') d.quando = Date.now();
      if (d.estado === 'ok') {
        try { // o arquivo pode ser mais novo que os dados deste navegador (ex.: outro computador)
          const r = importarJSON(await le(h));
          if (r.ok && r.state.lastModifiedAt && (!dep.state.lastModifiedAt || r.state.lastModifiedAt > dep.state.lastModifiedAt) && dep.propoe) dep.propoe(r.state, 'o arquivo ' + h.name + ' (mais recente que este navegador)');
        } catch (e) { /* arquivo ilegível: segue sem propor */ }
      }
      mostra(); dep.render();
    },
    async escolherNovo() {
      try { const h = await escolheNovo('agroradar-dados.json'); d.handle = h; d.nome = h.name; await guardaHandle(h); await grava1(); dep.aviso('Pronto: seus dados agora são gravados em ' + h.name + ' a cada mudança.'); } catch (e) { if (!e || e.name !== 'AbortError') dep.aviso('Não consegui criar o arquivo.'); }
      mostra(); dep.render();
    },
    async abrirExistente() {
      try {
        const h = await escolheExistente(); const r = importarJSON(await le(h));
        if (!r.ok) { dep.aviso(r.erro); return; }
        d.handle = h; d.nome = h.name; d.estado = 'ok'; await guardaHandle(h); mostra();
        dep.propoe(r.state, 'o arquivo ' + h.name);
      } catch (e) { if (!e || e.name !== 'AbortError') dep.aviso('Não consegui abrir o arquivo.'); }
    },
    async reconectar() { if (!d.handle) return; if (await permissao(d.handle, true)) { await grava1(); dep.aviso('Arquivo reconectado.'); } mostra(); dep.render(); },
    async desligar() { d.handle = null; d.nome = ''; d.estado = 'sem'; await esqueceHandle(); mostra(); dep.render(); dep.aviso('Arquivo desligado. Seus dados continuam neste navegador.'); },
    texto(diasSemBackup) {
      if (d.handle && d.estado === 'ok') return { t: 'Salvo ' + textoHa(Date.now() - d.quando) + ' · arquivo', alerta: false };
      if (d.handle && d.estado === 'permissao') return { t: 'Arquivo pausado · clique para reconectar', alerta: true };
      if (d.handle && d.estado === 'erro') return { t: 'Erro ao gravar no arquivo', alerta: true };
      return { t: 'Salvo · só neste navegador', alerta: diasSemBackup === Infinity || diasSemBackup > 14 };
    }
  };
  mostra();
  return api;
}
/* EOF:disco-app */
