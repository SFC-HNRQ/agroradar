// acoes-cursos.js — estado dos cursos, tempo, filtros, cursos próprios e bloco para o currículo.
import { marcaCurso, registraMinutosCurso, guardaLinkCertificado, blocoCurriculo, validaCursoProprio, novoCursoProprio, removeCursoProprio } from './core/cursos.js';
import { adicionaLinkCurso, removeLinkCurso, ligaCursoVaga } from './core/cursos-vagas.js';

export const ACOES_CURSOS = {
  'curso-st': (d, e) => {
    const hoje = e.ctx().hoje;
    if (!marcaCurso(e.state, d.id, d.st, hoje)) return {};
    return { salva: true, undo: true, msg: d.st === 'feito' ? 'Curso concluído. Boa! Pontos somados ao seu currículo.' : d.st === 'fazendo' ? 'Curso em andamento.' : d.st === 'quero' ? 'Curso na sua lista.' : 'Curso retirado.' };
  },
  'curso-min': (d, e) => registraMinutosCurso(e.state, d.id, d.n, e.ctx().hoje) ? { salva: true, msg: d.n + ' min registrados. A rega de hoje conta.' } : {},
  'curso-filtro-area': (d, e) => { e.ui.cursoArea = d.v; return {}; },
  'curso-filtro-custo': (d, e) => { e.ui.cursoCusto = d.v; return {}; },
  'curso-filtro-estado': (d, e) => { e.ui.cursoEstado = d.v; return {}; },
  'curso-remove': (d, e) => { removeCursoProprio(e.state, d.id); return { salva: true, undo: true, msg: 'Curso removido.' }; },
  'curso-link-del': (d, e) => removeLinkCurso(e.state, d.id, Number(d.i)) ? { salva: true, msg: 'Link removido.' } : {},
  'curso-vaga-liga': (d, e) => ligaCursoVaga(e.state, d.id, d.vaga, true) ? { salva: true, msg: 'Vaga ligada ao curso.' } : {},
  'curso-vaga-tira': (d, e) => ligaCursoVaga(e.state, d.id, d.vaga, false) ? { salva: true, msg: 'Vaga desligada do curso.' } : {},
  'cursos-copia-bloco': (d, e) => { const t = blocoCurriculo(e.state); if (!t) return { msg: 'Conclua um curso primeiro.' }; e.copiar(t); return { msg: 'Bloco copiado. Cole no currículo, em uma seção nova.' }; }
};
export const FORMS_CURSOS = {
  'curso-novo': (f, e) => {
    const erros = validaCursoProprio(f); if (erros.length) return { msg: erros[0] };
    e.state.customCursos.push(novoCursoProprio(f)); return { salva: true, msg: 'Curso adicionado ao catálogo.' };
  },
  'curso-link-novo': (f, e) => { const erro = adicionaLinkCurso(e.state, f.id, f.titulo, f.url); return erro ? { msg: erro } : { salva: true, msg: 'Link guardado neste curso.' }; },
  'curso-link': (f, e) => guardaLinkCertificado(e.state, f.id, f.url) ? { salva: true, msg: 'Link do certificado guardado.' } : {}
};
/* EOF:acoes-cursos */
