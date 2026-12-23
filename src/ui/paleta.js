// paleta.js — busca em todo o app (lupa no celular, Ctrl+K no PC): telas, vagas, campos, tópicos, cursos, trilhas e ajustes. Sem biblioteca.
import { aulaDe } from '../core/aulas.js';
import { semAcento, esc, fmtCurto, diasPrazo, prazoFechou } from '../core/util.js';
import { todosCursos } from '../core/cursos.js';
import { TRILHAS } from '../data/trilhas.js';
import { kBotao } from './kit.js';

// Pontua o quanto "q" aparece em "texto": início de palavra vale mais; letras em ordem (subsequência) valem menos.
export function pontua(q, texto) {
  const a = semAcento(q).trim(), b = semAcento(texto); if (!a) return 1;
  const i = b.indexOf(a); if (i >= 0) return 100 - Math.min(60, i) + (i === 0 || b[i - 1] === ' ' ? 30 : 0);
  let k = 0, ult = -1, gaps = 0; for (let j = 0; j < b.length && k < a.length; j++) { if (b[j] === a[k]) { if (ult >= 0 && j - ult > 1) gaps++; ult = j; k++; } }
  return k === a.length ? Math.max(1, 40 - gaps * 6 - (b.length - a.length) / 8) : 0;
}

const TELAS = [['hoje', 'Hoje'], ['alvos', 'Radar'], ['mapa', 'Mapa'], ['estudar', 'Estudar'], ['calendario', 'Calendário'], ['voce', 'Você']];
// Blocos da tela Você: [título exato do bloco, outras palavras que a pessoa pode digitar].
export const AJUSTES_BUSCA = [['Seu perfil', 'nome curso faculdade'], ['Quanto você consegue estudar por dia', 'horas capacidade'], ['Janela de estudo', 'horario'], ['O que pesa na aderência das vagas', 'pesos nota'],
  ['Avisos', 'notificacao lembrete desligar silenciar sino'], ['Conquistas', 'selos xp ouro nivel'], ['Seus dados', 'backup salvar restaurar exportar'], ['Sincronizar com outros aparelhos', 'nuvem github celular computador'], ['Automações do quadro', 'regras'],
  ['Aparência', 'tema escuro claro compacto modo noturno'], ['Diagnóstico', 'erro versao atualizar novidades']];

const FECHADAS_BUSCA = ['Encerrada', 'Descartada'];
function subVaga(o, ctx) {
  const d = o.deadline && !prazoFechou(o, ctx.hoje, ctx.agora) ? 'até ' + fmtCurto(o.deadline) : '';
  return ['Vaga', o.city, d].filter(Boolean).join(' · ');
}

export function itensPaleta(ctx) {
  const it = [];
  TELAS.forEach(t => it.push({ rot: 'Ir para ' + t[1], sub: 'Tela', bonus: 25, act: 'ir', dados: { rota: t[0] } }));
  it.push({ rot: 'Quadro de oportunidades', sub: 'Tela', bonus: 25, act: 'ir', dados: { rota: 'alvos', sub: 'quadro' } });
  it.push({ rot: 'Caixa de entrada de vagas', sub: 'Tela', bonus: 25, act: 'ir', dados: { rota: 'alvos', sub: 'caixa' } });
  it.push({ rot: 'Notícias e atualizações do radar', sub: 'Tela', bonus: 25, act: 'ir', dados: { rota: 'alvos', sub: 'radar' } });
  it.push({ rot: 'Novo evento', sub: 'Ação', bonus: 10, act: 'cal-novo', dados: { date: ctx.hoje } });
  AJUSTES_BUSCA.forEach(a => it.push({ rot: a[0], mais: a[1], sub: 'Ajuste', bonus: 10, act: 'ir', dados: { rota: 'voce', ancora: a[0] } }));
  ctx.opps.forEach(o => { if (!o.arquivada) it.push({ rot: o.org + ' — ' + o.role, mais: [o.city, o.track, o.banca].filter(Boolean).join(' '), sub: subVaga(o, ctx), act: 'painel', dados: { tipo: 'opp', id: o.id } }); });
  ctx.map.nodes.forEach(n => it.push({ rot: n.title, mais: n.short, sub: 'Campo do mapa', act: 'mapa-no', dados: { id: n.id } }));
  TRILHAS.forEach(t => it.push({ rot: t.titulo, sub: 'Trilha de estudo', act: 'ir', dados: { rota: 'estudar', estudar: 'trilhas', ancora: t.titulo } }));
  todosCursos(ctx.state).forEach(c => it.push({ rot: c.titulo, mais: c.org, sub: 'Curso · ' + c.org, act: 'ir', dados: { rota: 'estudar', estudar: 'cursos', curso: c.titulo } }));
  ctx.editais.filter(e => e.prova).forEach(e => it.push({ rot: 'Simulado ' + e.curto, mais: e.banca + ' prova edital ' + e.cargo, sub: 'Simulado de edital · ' + e.banca, act: 'painel', dados: { tipo: 'edital', id: e.id } }));
  ctx.topics.forEach(t => it.push({ rot: t.title, mais: t.discipline, sub: (aulaDe(t.id) ? 'Aula e questões · ' : 'Tópico · ') + t.discipline, act: 'painel', dados: { tipo: 'topico', id: t.id } }));
  return it;
}

// Campo vazio: os prazos mais próximos e os lugares que não estão na barra de abas.
function sugestoesBusca(ctx, todos) {
  const vagas = ctx.opps.filter(o => !o.arquivada && !o.espera && FECHADAS_BUSCA.indexOf(o.status) < 0 && o.deadline && !prazoFechou(o, ctx.hoje, ctx.agora))
    .sort((a, b) => diasPrazo(a, ctx.hoje, ctx.agora) - diasPrazo(b, ctx.hoje, ctx.agora)).slice(0, 4).map(o => o.id);
  const acha = f => todos.filter(f);
  return acha(x => x.act === 'painel' && vagas.indexOf(x.dados.id) >= 0).sort((a, b) => vagas.indexOf(a.dados.id) - vagas.indexOf(b.dados.id))
    .concat(acha(x => x.sub === 'Tela' && (x.dados.sub || x.dados.rota === 'calendario')), acha(x => x.rot === 'Seus dados'));
}

export function buscaPaleta(ctx, q, limite) {
  const todos = itensPaleta(ctx), palavras = semAcento(q).split(/\s+/).filter(Boolean);
  if (!palavras.length) return sugestoesBusca(ctx, todos);
  const notas = todos.map(x => {
    let p = pontua(q, x.rot);
    if (p < 60) { const tudo = semAcento(x.rot + ' ' + (x.mais || '')); if (palavras.every(w => tudo.indexOf(w) >= 0)) p = 60; } // "estagio piracicaba": palavras em qualquer ordem, contando cidade e área
    return { x: x, p: p && p + (x.bonus || 0) };
  }).filter(r => r.p > 0).sort((a, b) => b.p - a.p);
  const certas = notas.filter(r => r.p >= 60); // havendo acerto de verdade, os palpites por letras soltas só atrapalham
  return (certas.length ? certas : notas).slice(0, limite || 10).map(r => r.x);
}

export function htmlBusca(ctx, est, mobile) {
  const r = buscaPaleta(ctx, est.q, mobile ? 20 : 10); est.n = r.length; est.i = Math.min(est.i, Math.max(0, r.length - 1)); est.itens = r;
  return '<div class="paleta-fundo" data-act="paleta-fecha"><div class="paleta" role="dialog" aria-modal="true" aria-label="Busca em todo o app"><div class="paleta-t"><input id="paleta-q" type="text" data-input="paleta-q" placeholder="Vaga, curso, tópico, ajuste…" aria-label="Buscar em todo o app"'
    + ' autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="go"' + (r.length ? ' aria-controls="paleta-l" aria-activedescendant="pal-' + est.i + '"' : '') + ' value="' + esc(est.q) + '">' + (mobile ? kBotao('Cancelar', 'paleta-fecha', {}, 'suave') : '') + '</div>'
    + (r.length ? '<ul id="paleta-l" role="listbox" tabindex="0" aria-label="Resultados">' + r.map((x, k) => '<li id="pal-' + k + '" role="option" aria-selected="' + (k === est.i) + '" class="' + (k === est.i ? 'on' : '') + '" data-act="paleta-vai" data-k="' + k + '"><span>' + esc(x.rot) + '</span><span class="mut peq">' + esc(x.sub) + '</span></li>').join('') + '</ul>'
      : '<p class="mut paleta-0">Nada com "' + esc(est.q) + '". Tente uma palavra só, como a cidade ou a empresa.</p>')
    + (mobile ? '' : '<p class="mut peq">↑ ↓ para escolher · Enter abre · Esc fecha</p>') + '</div></div>';
}
/* EOF:paleta */
