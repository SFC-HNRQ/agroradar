// tools/check.mjs — confere a saúde do projeto: marcadores EOF, tamanho de arquivo, sintaxe, integridade dos dados.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const erros = [], avisos = [];
const LIMITE = 400, ISENTOS = ['src/data/'];
function arquivos(dir) { return fs.readdirSync(dir, { withFileTypes: true }).flatMap(d => d.isDirectory() ? arquivos(path.join(dir, d.name)) : [path.join(dir, d.name)]); }

for (const f of arquivos(path.join(root, 'src')).filter(f => f.endsWith('.js'))) {
  const rel = path.relative(root, f), src = fs.readFileSync(f, 'utf8'), nome = path.basename(f, '.js');
  if (!src.trimEnd().endsWith('/* EOF:' + nome + ' */')) erros.push(rel + ': falta o marcador final /* EOF:' + nome + ' */ (arquivo cortado?)');
  const linhas = src.split('\n').length;
  if (linhas > LIMITE && !ISENTOS.some(i => rel.startsWith(i))) erros.push(rel + ': ' + linhas + ' linhas (limite ' + LIMITE + ')');
  if (/export\s+default/.test(src)) erros.push(rel + ': export default não é permitido');
  if (/\beval\s*\(|new Function\(/.test(src)) erros.push(rel + ': eval/new Function proibidos');
  try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); } catch (e) { erros.push(rel + ': erro de sintaxe — ' + String(e.stderr).split('\n')[0]); }
}

// chaves de ação repetidas entre arquivos (a última sobrescreve a primeira em silêncio)
{
  const grupos = {};
  for (const f of arquivos(path.join(root, 'src')).filter(f => /(actions|acoes-[\w-]+)\.js$/.test(f))) {
    let grupo = null;
    fs.readFileSync(f, 'utf8').split('\n').forEach(l => {
      const h = l.match(/^export const (ACOES|MUDANCAS|FORMS)\w* = \{/); if (h) { grupo = h[1]; return; }
      const k = grupo && l.match(/^  ('[\w-]+'|\w+): /); if (!k) return;
      const nome = k[1].replace(/'/g, ''); grupos[grupo] = grupos[grupo] || {};
      if (grupos[grupo][nome]) erros.push('ação repetida em ' + grupo + ': "' + nome + '" (' + grupos[grupo][nome] + ' e ' + path.basename(f) + ')'); else grupos[grupo][nome] = path.basename(f);
    });
  }
}
const { DEFAULT_OPPS, DEFAULT_WEIGHTS, DEFAULT_SPECS } = await import('../src/data/catalog.js');
const { CAREER_MAP } = await import('../src/data/map-data.js');
const { TOPICS } = await import('../src/data/topics.js');
const { EDITAIS } = await import('../src/data/editais.js');
const { validaEdital } = await import('../src/core/score.js');
const unico = (arr, k, rot) => { const v = new Set(); arr.forEach(x => { if (v.has(x[k])) erros.push(rot + ': id repetido ' + x[k]); v.add(x[k]); }); };
unico(DEFAULT_OPPS, 'id', 'oportunidades'); unico(TOPICS, 'id', 'tópicos'); unico(CAREER_MAP.nodes, 'id', 'nós'); unico(EDITAIS, 'id', 'editais');
const nos = new Set(CAREER_MAP.nodes.map(n => n.id));
if (Object.values(DEFAULT_WEIGHTS).reduce((a, b) => a + b, 0) !== 100) erros.push('pesos padrão não somam 100');
DEFAULT_OPPS.forEach(o => (o.mapNodes || []).forEach(n => { if (!nos.has(n)) erros.push('oportunidade ' + o.id + ' aponta para nó inexistente ' + n); }));
DEFAULT_SPECS.forEach(s => (s.mapNodes || []).forEach(n => { if (!nos.has(n)) erros.push('trilha ' + s.id + ' aponta para nó inexistente ' + n); }));
CAREER_MAP.edges.forEach(e => { if (!nos.has(e.from) || !nos.has(e.to)) erros.push('aresta quebrada ' + e.from + '→' + e.to); });
TOPICS.forEach(t => { if (!nos.has(t.node)) erros.push('tópico ' + t.id + ' em nó inexistente'); });
const por = Object.fromEntries(TOPICS.map(t => [t.id, t]));
EDITAIS.forEach(e => validaEdital(e, por).forEach(x => erros.push('edital ' + e.id + ': ' + x)));
// radar (pesquisa) e trilhas de estudo
{
  const { RADAR_OPPS, RADAR_PATCH } = await import('../src/data/radar.js');
  const { EXTRA_OPPS } = await import('../src/data/extra-opps.js');
  const { TRILHAS } = await import('../src/data/trilhas.js');
  const { AREAS_CURSO } = await import('../src/data/cursos.js');
  const todas = DEFAULT_OPPS.concat(EXTRA_OPPS, RADAR_OPPS); unico(todas, 'id', 'oportunidades (todas)');
  const ids = new Set(todas.map(o => o.id));
  Object.keys(RADAR_PATCH).forEach(id => { if (!ids.has(id)) erros.push('correção do radar para id inexistente ' + id); });
  RADAR_OPPS.forEach(o => {
    (o.mapNodes || []).forEach(n => { if (!nos.has(n)) erros.push('radar ' + o.id + ' aponta para nó inexistente ' + n); });
    if (!/^https:\/\//.test(o.sourceUrl || '')) erros.push('radar ' + o.id + ' sem link https de fonte');
    if (['concurso', 'estagio', 'universidade'].indexOf(o.categoria) < 0) erros.push('radar ' + o.id + ' sem categoria');
    if (o.ciclo && !(o.ciclo.abre >= 1 && o.ciclo.abre <= 12 && (!o.ciclo.fecha || (o.ciclo.fecha >= 1 && o.ciclo.fecha <= 12)))) erros.push('radar ' + o.id + ' com ciclo inválido');
  });
  const areas = new Set(AREAS_CURSO.map(a => a[0]));
  unico(TRILHAS, 'id', 'trilhas');
  TRILHAS.forEach(t => { t.nos.forEach(n => { if (!nos.has(n)) erros.push('trilha ' + t.id + ' aponta para nó inexistente ' + n); }); t.areas.forEach(a => { if (!areas.has(a)) erros.push('trilha ' + t.id + ' com área de curso inexistente ' + a); }); });
}
// novidades: a cada versão, o cartão "o que mudou" precisa ser atualizado junto
{
  const { NOVIDADES } = await import('../src/data/novidades.js');
  const v = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version;
  if (NOVIDADES.versao !== v) erros.push('src/data/novidades.js fala da versão ' + NOVIDADES.versao + ', mas o package.json está em ' + v);
  if (NOVIDADES.itens.length < 1 || NOVIDADES.itens.length > 3 || NOVIDADES.itens.some(t => t.length > 120)) erros.push('novidades: de 1 a 3 itens, com até 120 letras cada');
}
// privacidade: o código público não leva dados pessoais
{
  const { PROFILE } = await import('../src/data/catalog.js');
  if (PROFILE.displayName || PROFILE.institution) erros.push('PROFILE.displayName/institution devem ficar vazios: o perfil mora nos dados do usuário');
  const termosF = path.join(root, 'privado/termos.txt'); // lista local, fora do Git (um termo por linha)
  if (fs.existsSync(termosF)) {
    const termos = fs.readFileSync(termosF, 'utf8').split('\n').map(t => t.trim()).filter(Boolean);
    const varre = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? (['node_modules', 'dist', 'legacy', 'privado', '.git'].includes(e.name) ? [] : varre(path.join(d, e.name))) : [path.join(d, e.name)]);
    varre(root).filter(f => /\.(js|mjs|md|html|json|yml)$/.test(f)).forEach(f => { const t = fs.readFileSync(f, 'utf8').toLowerCase(); termos.forEach(x => { if (t.includes(x.toLowerCase())) erros.push('termo privado em ' + path.relative(root, f)); }); });
  }
}
const hip = DEFAULT_OPPS.filter(o => o.verificationStatus !== 'verificado').length;
if (hip) avisos.push(hip + ' oportunidades ainda são hipótese (confirme na fonte antes de agir).');
const hoje = new Date().toISOString().slice(0, 10);
DEFAULT_OPPS.filter(o => o.verificationStatus === 'verificado' && o.deadline && o.deadline < hoje).forEach(o => avisos.push('prazo vencido ainda como verificado: ' + o.id));

if (fs.existsSync(path.join(root, 'dist/agroradar.html'))) {
  const html = fs.readFileSync(path.join(root, 'dist/agroradar.html'), 'utf8');
  if (/<script[^>]+src=|<link[^>]+href=|@import|https?:\/\/[^"'\s]+\.(js|css)/.test(html)) erros.push('dist: depende de recurso externo (deve ser arquivo único)');
}
avisos.forEach(a => console.log('AVISO ' + a));
erros.forEach(e => console.log('ERRO  ' + e));
console.log(erros.length ? '\n' + erros.length + ' erro(s).' : '\nOK — nenhum erro.');
process.exit(erros.length ? 1 : 0);
