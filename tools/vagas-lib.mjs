// tools/vagas-lib.mjs — grava src/data/vagas/*.js sempre no mesmo formato: um campo só aparece quando é diferente do padrão (src/core/vagas.js).
import fs from 'node:fs';
import { VAGA_PADRAO } from '../src/core/vaga-padrao.js';

const ARQ = { concurso: ['concursos', 'VAGAS_CONCURSOS', 'concursos e provas'], estagio: ['estagios', 'VAGAS_ESTAGIOS', 'estágios e trainees em empresas e órgãos'], universidade: ['universidade', 'VAGAS_UNIVERSIDADE', 'bolsas, pesquisa, extensão, intercâmbio e pós'] };
const ORDEM = ['id', 'org', 'role', 'curto', 'kind', 'sub', 'etapa', 'verificationStatus', 'lastVerified', 'sourceUrl', 'fonte', 'opensAt', 'deadline', 'deadlineHora', 'examDate', 'ciclo', 'recurrence', 'payMin', 'payMax', 'payConfidence', 'payDisplay'];
export const PADRAO = VAGA_PADRAO;
const txt = v => (typeof v === 'string' ? "'" + v.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n') + "'" : Array.isArray(v) ? '[' + v.map(txt).join(', ') + ']' : v && typeof v === 'object' ? '{ ' + Object.keys(v).map(k => (/^[\w$]+$/.test(k) ? k : txt(k)) + ': ' + txt(v[k])).join(', ') + ' }' : String(v));
const igual = (a, b) => JSON.stringify(a === '' || a === undefined ? null : a) === JSON.stringify(b === '' || b === undefined ? null : b);

export function escreveVagas(categoria, lista) {
  const [arq, nome, desc] = ARQ[categoria];
  const linhas = lista.map(o => {
    const v = Object.assign({}, o); delete v.categoria; if (v.checklist) v.checklist = v.checklist.map(c => (typeof c === 'string' ? c : c.text));
    const ks = Object.keys(v).filter(k => !igual(v[k], VAGA_PADRAO[k])).sort((a, b) => (ORDEM.indexOf(a) + 1 || 99) - (ORDEM.indexOf(b) + 1 || 99));
    let s = '  {', col = 3; ks.forEach((k, i) => { const p = ' ' + k + ': ' + txt(v[k]) + (i < ks.length - 1 ? ',' : ''); if (col + p.length > 190 && i) { s += '\n   '; col = 3; } s += p; col += p.length; }); return s + ' }';
  });
  fs.writeFileSync('src/data/vagas/' + arq + '.js', '// ' + arq + '.js — ' + desc + '. Uma vaga por item; o que falta aqui vem de src/core/vaga-padrao.js. Regras em docs/DADOS.md.\nexport const ' + nome + ' = [\n' + linhas.join(',\n') + '\n];\n/* EOF:' + arq + ' */\n');
}
