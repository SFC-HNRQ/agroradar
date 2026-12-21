// acoes-dados.js — arquivo de dados, cópias automáticas e restauração com conferência.
import { normalizaEstado, importarJSON, exportarJSON } from './core/store.js';

export const ACOES_DADOS = {
  'diagnostico': (d, e) => {
    e.diagnostico().then(txt => { e.ui.diagTexto = txt; e.redesenha(); e.copiar(txt); }).catch(() => {});
    return { semRender: true };
  },
  'diagnostico-fecha': (d, e) => { e.ui.diagTexto = ''; return {}; },
  'disco-novo': (d, e) => { e.disco.escolherNovo(); return { semRender: true }; },
  'disco-abrir': (d, e) => { e.disco.abrirExistente(); return { semRender: true }; },
  'disco-reconectar': (d, e) => { e.disco.reconectar(); return { semRender: true }; },
  'disco-desligar': (d, e) => { e.disco.desligar(); return { semRender: true }; },
  'snap-ver': (d, e) => {
    const s = e.snaps.lista()[Number(d.i)]; if (!s) return {};
    try { e.propoe(normalizaEstado(JSON.parse(s.json)), 'a cópia de ' + s.d + (s.rotulo ? ' (' + s.rotulo + ')' : '')); } catch (x) { return { msg: 'Esta cópia está corrompida.' }; }
    return { semRender: true };
  },
  'restaura-confirma': (d, e) => {
    const r = e.ui.restaurar; if (!r) return {};
    e.guardaCopia('antes de restaurar'); e.ui.restaurar = null; e.substitui(r.state); return { semRender: true, msg: 'Dados restaurados. Uma cópia do que existia antes ficou guardada.' };
  },
  'baixar-leitura': (d, e) => { e.baixar('agroradar-copia-' + e.ctx().hoje + '.json', exportarJSON(e.state), 'application/json'); return { semRender: true }; },
  'quarentena-baixar': (d, e) => { e.baixar('agroradar-dados-corrompidos.txt', e.ui.textoCorrompido || '', 'text/plain'); return { semRender: true }; },
  'quarentena-restaurar': (d, e) => {
    const s = e.snaps.lista().slice(-1)[0]; if (!s) return { msg: 'Não há cópia automática neste navegador.' };
    try { e.propoe(normalizaEstado(JSON.parse(s.json)), 'a cópia automática de ' + s.d); } catch (x) { return { msg: 'A cópia mais recente também está ilegível.' }; }
    return { semRender: true };
  },
  'quarentena-vazio': (d, e) => { e.ui.bloqueio = null; return { salva: true, msg: 'Começando vazio. O texto antigo continua guardado em quarentena neste navegador.' }; },
  'trava-assume': (d, e) => { e.assume(); return { semRender: true }; },
  'restaura-cancela': (d, e) => { e.ui.restaurar = null; return {}; }
};

export const MUDANCAS_DADOS = {
  importa: (v, d, e, el) => {
    const f = el.files && el.files[0]; if (!f) return { semRender: true };
    const leitor = new FileReader();
    leitor.onload = () => { const r = importarJSON(String(leitor.result)); if (!r.ok) return e.aviso(r.erro); e.propoe(r.state, 'o arquivo ' + f.name); };
    leitor.readAsText(f); return { semRender: true };
  }
};
/* EOF:acoes-dados */
