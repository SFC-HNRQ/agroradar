// vagas.js — a lista única de oportunidades do app. Antes eram três listas e um remendo por cima; agora cada vaga mora em um arquivo só.
import { VAGA_PADRAO } from './vaga-padrao.js';
import { VAGAS_CONCURSOS } from '../data/vagas/concursos.js';
import { VAGAS_ESTAGIOS } from '../data/vagas/estagios.js';
import { VAGAS_UNIVERSIDADE } from '../data/vagas/universidade.js';

const completa = categoria => v => Object.assign({}, VAGA_PADRAO, v, { categoria: categoria, checklist: (v.checklist || []).map(t => ({ text: t, done: false })) });
export const VAGAS = VAGAS_CONCURSOS.map(completa('concurso')).concat(VAGAS_ESTAGIOS.map(completa('estagio')), VAGAS_UNIVERSIDADE.map(completa('universidade')));

// "Verificado" exige página específica: a home de uma instituição prova que ela existe, não que há vaga. `fonte` (id de fontes.js) também vale como prova.
export function linkGenerico(o) { try { const u = new URL(o.sourceUrl); return u.pathname === '/' && !u.search; } catch (e) { return true; } }
/* EOF:vagas */
