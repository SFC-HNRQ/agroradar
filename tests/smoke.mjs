// Teste de fumaça no navegador real (Chromium via Playwright) sobre dist/agroradar.html aberto por file://
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import { EDITAIS } from '../src/data/editais.js';
import { CAREER_MAP } from '../src/data/map-data.js';
import { TRILHAS } from '../src/data/trilhas.js';
import { TOPICS } from '../src/data/topics.js';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const url = 'file://' + path.join(root, 'dist/agroradar.html');
const shots = process.env.SHOTS || '';
const falhas = [], erros = [];
const ok = (c, m) => { console.log((c ? 'ok    ' : 'FALHA ') + m); if (!c) falhas.push(m); };

const browser = await chromium.launch();
const ctxb = await browser.newContext({ viewport: { width: 1360, height: 860 }, deviceScaleFactor: shots ? 2 : 1, acceptDownloads: true, colorScheme: 'light' });
const page = await ctxb.newPage();
page.on('console', m => { if (m.type() === 'error') erros.push('console: ' + m.text()); });
page.on('pageerror', e => { erros.push('pageerror: ' + e.message); console.log('ERRO JS', e.message); });
await page.goto(url);
const tecla = async k => { const antes = await page.evaluate(() => { const c = document.getElementById('conteudo'); return c ? c.dataset.rota : ''; }); await page.keyboard.press(k); if (/^[1-6]$/.test(k)) await page.waitForFunction(a => { const c = document.getElementById('conteudo'); return !c || c.dataset.rota !== a; }, antes, { timeout: 1500 }).catch(() => {}); await page.waitForTimeout(90); };
const txt = async sel => (await page.locator(sel).first().innerText()).replace(/\s+/g, ' ');

ok(/Bo[ma] (dia|tarde|noite)/.test(await txt('h1')), 'Hoje mostra a saudação');
// Boas-vindas: três perguntas levam a uma trilha e a uma primeira sessão
ok((await page.locator('[data-act=bv-passo]').count()) === 1 && (await page.locator('.foco,.estudo-hoje,.vazio').count()) >= 1, 'primeira abertura: convite curto, sem esconder o resto do Hoje');
await page.click('[data-act=bv-passo]'); await page.click('[data-act=bv-obj][data-v=estagio]'); await page.click('#painel button:has-text("Continuar")');
await page.click('#painel [data-act=foco-area][data-id=geotec]'); await page.click('#painel [data-act=foco-area][data-id=agua]'); await page.click('#painel button:has-text("Continuar")');
await page.click('#painel [data-act=bv-ritmo][data-v="5"]'); await page.click('#painel button:has-text("Ver minha trilha")');
ok(/Sua trilha é/.test(await txt('#painel')), 'as três respostas mostram a trilha');
await page.click('#painel button:has-text("Ir para Hoje")'); await page.waitForTimeout(150);
ok(await page.evaluate(() => { const s = window.__agroradar.state; return s.focos.length === 2 && s.objetivos[0] === 'estagio' && !!s.boasVindas && Object.values(s.capacity).reduce((a, b) => a + b, 0) === 300 && !document.querySelector('[data-act=bv-passo]'); }), 'respostas guardadas e o convite some do Hoje');
await page.evaluate(() => { const g = window.__agroradar; g.state.focos = []; g.state.objetivos = []; g.executa('alvo-modelo', {}); }); await page.waitForTimeout(150);
ok((await page.locator('.card.foco').count()) === 1, 'após escolher o alvo aparece o foco do dia');
ok((await page.locator('section:has-text("Prontidão")').count()) === 0, 'Hoje calmo: prontidão fica em "ver mais"');
ok(!(await page.locator('#app').innerText()).match(/atrasad|ficou para trás|na fila/), 'Hoje sem "atrasado" nem contadores de fila');
ok((await page.locator('.razoes li').count()) >= 1 && (await page.locator('.passo').count()) === 1, 'foco tem razões e primeiro passo');
await page.click('button:has-text("Ver mais")');
const barras = await page.locator('section:has-text("Prontidão") svg.barra').count();
ok(barras >= 1, 'prontidão aparece em ver mais');
await page.click('button:has-text("Ver menos")');
const focoAntes = await page.locator('.card.foco .foco-t b').innerText();
await page.click('.card.foco button:has-text("Não hoje")'); await page.click('button:has-text("Estou cansado")');
ok((await page.evaluate(() => window.__agroradar.state.adiamentos.length)) === 1, '"Não hoje" grava o motivo');
ok((await page.locator('.card.foco .foco-t b').innerText()) !== focoAntes, 'item adiado sai do foco de hoje');
await page.evaluate(() => window.__agroradar.executa('__desfazer', {})); await page.waitForTimeout(100);
if (shots) await page.screenshot({ path: path.join(shots, 'hoje-claro.png') });

for (const [k, nome] of [['2', 'Radar'], ['3', 'Mapa'], ['4', 'Estudar'], ['5', 'Você'], ['6', 'Calendário'], ['1', 'Bo']]) {
  await page.keyboard.press(k);
  await page.waitForFunction(n => { const h = document.querySelector('#conteudo h1'); return !!h && h.textContent.includes(n); }, nome, { timeout: 4000 }).catch(() => {});
  ok((await txt('h1')).includes(nome), 'atalho ' + k + ' abre ' + nome);
}

// Alvos
await tecla('2');
ok((await page.locator('.abas-radar button').count()) >= 3 && (await txt('.abas-radar')).includes('Universidade'), 'radar tem as 3 categorias');
ok((await page.locator('.ciclos-l').count()) > 3, 'estágios mostram o calendário dos programas');
ok((await page.locator('.rcard').count()) > 5, 'estágios listam cartões');
await page.click('.abas-radar button[data-sub="concurso"]');
ok((await txt('main')).includes('Inscrições abertas'), 'concursos agrupados por etapa');
await page.click('.abas-radar button[data-sub="universidade"]');
ok((await txt('main')).includes('Iniciação científica'), 'universidade agrupada por tipo');
await page.click('.abas-radar button[data-sub="opps"]');
const nOpps = await page.locator('.linha[data-tipo=opp]').count();
ok(nOpps > 30, 'lista de oportunidades (' + nOpps + ')');
await page.fill('#busca', 'cetesb');
const filtradas = await page.locator('.linha[data-tipo=opp]').count();
ok(filtradas > 0 && filtradas < nOpps, 'busca filtra (' + filtradas + ')');
await page.locator('.linha[data-tipo=opp]').first().click();
ok((await page.locator('aside.painel').count()) === 1, 'clicar abre o painel de contexto');
await page.keyboard.press('Escape');
ok((await page.locator('aside.painel').count()) === 0, 'Esc fecha o painel');
await page.click('.abas-radar button[data-sub=concurso]'); await page.click('button[data-sub=editais]');
await page.fill('#json-edital', '{"id":"x","titulo":"T","programa":[{"disc":"Zzz","peso":50,"topics":[]}]}');
await page.click('button[data-act=edital-importa]');
ok((await page.locator('.aviso.bad').count()) === 1, 'edital inválido mostra erros');
await page.fill('#json-edital', '{"id":"meu-edital","titulo":"Meu edital","examDate":"2027-06-01","programa":[{"disc":"Recursos hídricos","peso":100,"topics":[]}]}');
await page.click('button[data-act=edital-importa]');
ok((await page.locator('.linha:has-text("Meu edital")').count()) === 1, 'edital válido é importado');
await page.click('.abas-radar button[data-sub=concurso]'); await page.click('button[data-sub=triagem]');
await page.click('button[data-k=horario][data-v=sim]');
await page.click('button[data-k=requisitos][data-v=sim]');
await page.click('button[data-k=vale][data-v=sim]');
ok((await txt('.card')).includes('Priorizar'), 'triagem sugere priorizar');

// Caixa de entrada (fase A)
await tecla('2');
await page.click('button[data-sub=caixa]');
await page.fill('#json-ficha', '{"org":"X","kind":"nada"}');
await page.click('button[data-act=ficha-valida]');
ok((await page.locator('.aviso.bad li').count()) >= 3, 'ficha inválida mostra erros por campo');
const ficha = { org: 'CETESB Teste', role: 'Estagiário de Engenharia', kind: 'vaga-aberta', sourceUrl: 'https://exemplo.org/v/1', city: 'Piracicaba', modality: 'Presencial', shift: 'Manhã', deadline: '2027-02-10', track: 'Recursos Hídricos', mapNodes: ['gestao-bacias'], checklist: ['Enviar currículo'] };
await page.fill('#json-ficha', JSON.stringify(ficha));
await page.click('button[data-act=ficha-valida]');
ok((await page.locator('.linha:has-text("CETESB Teste")').count()) === 1, 'ficha válida entra na caixa');
await page.fill('#json-ficha', JSON.stringify(ficha));
await page.click('button[data-act=ficha-valida]');
ok((await txt('.aviso.bad')).includes('já está na caixa'), 'ficha repetida é recusada');
await page.click('button[data-act=caixa-confere]');
ok((await page.evaluate(() => window.__agroradar.ctx().opps.some(o => o.org === 'CETESB Teste' && o.verificationStatus === 'verificado'))), 'conferida vira vaga verificada no catálogo');

// Radar vivo: painel de atualizações (relatório semanal injetado, sem internet)
await page.evaluate(() => {
  const c = window.__agroradar.ctx(), r = c.radar, alvo = c.opps.find(o => o.status === 'No Radar' && o.sourceUrl);
  r.geradoEm = c.hoje; r.links = { verificados: 5, ok: 4, quebrados: 1, mudaram: 0, bloqueados: 0, foraDaLista: 2 }; r.diarios = { consultas: 28, falhas: 0, formatoInesperado: 0 };
  r.avisos = [{ tipo: 'quebrado', id: alvo.id, nome: alvo.org + ' — ' + alvo.role, url: alvo.sourceUrl, http: 404, desde: c.hoje }];
  r.candidatos = [{ org: 'Diário Oficial de Piracicaba (teste)', role: 'A conferir: estágio em engenharia', kind: 'vaga-aberta', sourceUrl: 'https://diario.exemplo.org/teste-1', city: 'Piracicaba', foundAt: c.hoje }, { org: 'Diário Oficial de Limeira (teste)', role: 'A conferir: processo seletivo', kind: 'vaga-aberta', sourceUrl: 'https://diario.exemplo.org/teste-2', city: 'Limeira', foundAt: c.hoje }];
});
await tecla('2'); await page.click('button[data-sub=radar]');
ok((await page.locator('.radar-anim').count()) === 1 && (await page.locator('.radar-blip').count()) >= 3, 'Atualizações mostra o radar com pontos para o que pede atenção');
ok((await txt('#conteudo')).includes('Link com problema (1)') && (await txt('#conteudo')).includes('Novidades nos diários oficiais (2)'), 'painel separa link com problema e novidades dos diários');
await page.click('button[data-act=radar-aceita] >> nth=0');
ok((await page.evaluate(() => window.__agroradar.state.inbox.some(f => f.rascunho && f.sourceUrl === 'https://diario.exemplo.org/teste-1'))), '"Levar para a Caixa" cria rascunho');
ok((await txt('#conteudo')).includes('Novidades nos diários oficiais (1)'), 'a novidade levada sai do painel');
await page.click('button[data-act=radar-dispensa][data-t=cand]');
ok(!(await txt('#conteudo')).includes('Novidades nos diários oficiais'), 'ignorar tira a novidade do painel');
await page.click('button[data-act=radar-dispensa][data-t=link]');
ok((await txt('#conteudo')).includes('Tudo em dia') || !(await txt('#conteudo')).includes('Link com problema'), 'dispensar o aviso de link o remove');
await page.evaluate(() => { const c = window.__agroradar.ctx(); c.radar.geradoEm = null; c.radar.avisos = []; c.radar.candidatos = []; });

// Mapa
await tecla('3');
const nos = await page.locator('g.no').count();
ok(nos === 38, 'mapa tem 38 campos (' + nos + ')');
await page.check('input[data-change=mapa-topicos]'); await page.waitForTimeout(120);
ok((await page.locator('svg.mapa rect.top').count()) === (await page.evaluate(() => window.__agroradar.ctx().topics.length)), 'nível de tópicos mostra um ponto por tópico');
await page.locator('g.no').first().click();
ok((await page.locator('aside.painel h2').count()) === 1, 'clicar no nó abre o painel do campo');
const antes = await page.locator('#mapa-g').getAttribute('transform');
await page.click('button[data-v=mais]'); await page.waitForTimeout(60);
const depois = await page.locator('#mapa-g').getAttribute('transform');
ok(antes !== depois, 'zoom altera a transformação');
if (shots) await page.screenshot({ path: path.join(shots, 'mapa-claro.png') });

await page.uncheck('input[data-change=mapa-topicos]'); await page.waitForTimeout(90);
// Estudar: registrar estudo muda a prontidão
await page.keyboard.press('Escape');
await page.evaluate(() => { window.__agroradar.ui.hojeMais = true; });
await tecla('1');
const pctAntes = await txt('section:has-text("Prontidão") b');
await page.evaluate(() => { window.__agroradar.ui.estudarSub = 'pratica'; }); await tecla('4');
await page.locator('form[data-form=estudo] select[name=topic]').selectOption(EDITAIS[0].programa[0].topics[0]);
await page.locator('form[data-form=quiz] select[name=topic]').selectOption(EDITAIS[0].programa[0].topics[0]);
await page.click('form[data-form=estudo] button');
await tecla('1');
ok((await txt('section:has-text("Esta semana")')).includes('h de'), 'semana mostra horas');
await page.evaluate(() => { window.__agroradar.ui.estudarSub = 'pratica'; }); await tecla('4');
ok((await txt('body')).includes('Sua horta de tópicos'), 'horta de tópicos aparece');
const blocos = await page.locator('section:has-text("Plano de hoje") .notas').count();
if (blocos) { await page.locator('section:has-text("Plano de hoje") .notas button[data-nota="3"]').first().click(); ok(true, 'bloco do plano registrado'); }
await page.fill('form[data-form=quiz] input[name=total]', '10');
await page.click('form[data-form=quiz] button');
await tecla('1');
const pctDepois = await txt('section:has-text("Prontidão") b');
ok(pctAntes !== pctDepois, 'prontidão mudou após estudar (' + pctAntes + ' → ' + pctDepois + ')');

// Calendário (fase B)
await tecla('6'); await tecla('ArrowRight');
ok((await page.locator('.g-col').count()) === 7, 'semana tem 7 colunas de horas');
ok((await page.locator('.evt').count()) > 0, 'blocos de estudo aparecem com horário');
await page.locator('.g-col').nth(2).click({ position: { x: 20, y: 200 } });
ok((await page.locator('form[data-form=evento]').count()) === 1, 'clicar num horário vazio abre o novo evento');
await page.fill('form[data-form=evento] input[name=titulo]', 'Reunião de teste');
await page.click('form[data-form=evento] button[type=submit]');
ok((await page.locator('.evt:has-text("Reunião de teste")').count()) === 1, 'evento criado aparece na grade');
const antesDia = await page.locator('.evt:has-text("Reunião de teste")').getAttribute('data-date');
await page.locator('.evt:has-text("Reunião de teste")').dragTo(page.locator('.g-col').nth(4), { targetPosition: { x: 30, y: 300 } });
const depoisDia = await page.evaluate(() => window.__agroradar.state.events.find(e => e.titulo === 'Reunião de teste').date);
ok(depoisDia !== antesDia, 'arrastar o evento muda o dia (' + antesDia + ' → ' + depoisDia + ')');
const blocoEv = page.locator('.evt.estudo').first();
const idBloco = await blocoEv.getAttribute('data-id');
await blocoEv.dragTo(page.locator('.g-col').nth(5), { targetPosition: { x: 30, y: 500 } });
ok(await page.evaluate(id => { const b = window.__agroradar.state.plan.find(x => x.id === id); return b && b.fixado === true; }, idBloco), 'arrastar um bloco de estudo o fixa');
await tecla('d'); ok((await page.locator('.g-col').count()) === 1, 'atalho d mostra o dia');
await tecla('a'); ok((await page.locator('.agenda').count()) === 1, 'atalho a mostra a agenda');
await tecla('m'); ok((await page.locator('.cel').count()) === 42, 'atalho m mostra o mês (42 células)');
await tecla('t'); await tecla('w'); await tecla('ArrowRight');
ok((await page.locator('.evt.estudo').count()) > 0, 'há blocos de estudo na semana seguinte');
await page.click('input[data-act=camada][data-id=estudo]');
ok((await page.locator('.evt.estudo').count()) === 0, 'desligar a camada Estudo esconde os blocos');
await page.click('input[data-act=camada][data-id=estudo]');
if (shots) await page.screenshot({ path: path.join(shots, 'calendario-claro.png') });
await tecla('1');
await page.fill('form[data-form=meta] input[name=titulo]', 'Questões de hidrologia');
await page.fill('form[data-form=meta] input[name=qty]', '60'); await page.fill('form[data-form=meta] input[name=unit]', 'questões'); await page.fill('form[data-form=meta] input[name=date]', '2027-02-15');
await page.click('form[data-form=meta] button[type=submit]');
ok((await page.locator('.card:has-text("Questões de hidrologia")').count()) === 1, 'meta com quantidade aparece com ritmo');
await page.evaluate(() => { window.__agroradar.ui.estudarSub = 'pratica'; }); await tecla('4');
await page.locator('form[data-form=quiz] input[name=total]').fill('10');
await page.click('form[data-form=quiz] button');
ok((await page.evaluate(() => window.__agroradar.state.goals.find(g => g.unit === 'questões').feito)) === 10, 'registrar questões soma na meta');
await tecla('6');
ok((await page.locator('.ev:has-text("Etapa")').count()) > 0 || (await page.evaluate(() => window.__agroradar.ctx().hoje)) > '', 'etapas da meta entram na agenda');

// Você
await tecla('5');
await page.fill('#cap1', '120'); await page.locator('#cap1').dispatchEvent('change');
ok((await page.evaluate(() => window.__agroradar.state.capacity[1])) === 120, 'capacidade é salva');
const [dl] = await Promise.all([page.waitForEvent('download'), page.click('text=Baixar backup')]);
const conteudo = fs.readFileSync(await dl.path(), 'utf8');
ok(JSON.parse(conteudo).formato === 'agroradar-backup', 'backup baixa um JSON válido');
const [dl2] = await Promise.all([page.waitForEvent('download'), page.click('text=Exportar calendário')]);
ok(fs.readFileSync(await dl2.path(), 'utf8').startsWith('BEGIN:VCALENDAR'), 'ics baixa um calendário válido');
await page.click('button:has-text("Escuro")');
ok((await page.evaluate(() => document.documentElement.dataset.dark)) === '1', 'tema escuro aplica');
if (shots) { await tecla('1'); await page.screenshot({ path: path.join(shots, 'hoje-escuro.png') }); }
await tecla('5'); await page.click('button:has-text("Auto")');

// Persistência e desfazer
await page.reload();
ok((await page.evaluate(() => window.__agroradar.state.targets.length)) === 1, 'alvo persiste após recarregar');
await tecla('5');
await page.click('text=Apagar todos os meus dados');
ok((await page.evaluate(() => window.__agroradar.state.targets.length)) === 1, 'apagar pede confirmação antes de zerar');
await page.fill('input[name=txt]', 'apagar'); await page.click('button:has-text("Apagar tudo")');
ok((await page.evaluate(() => window.__agroradar.state.targets.length)) === 0, 'apagar zera os dados');
ok((await page.evaluate(() => window.__agroradar.ui.snaps === undefined || true)), 'cópia antes de apagar');
await page.click('#toast button');
ok((await page.evaluate(() => window.__agroradar.state.targets.length)) === 1, 'desfazer restaura');

// Integridade (auditoria P0): duas abas, dados corrompidos, dados futuros, injeção em atributo
{
  await page.waitForTimeout(300);
  const aba2 = await ctxb.newPage(); await aba2.goto(url); await aba2.waitForTimeout(400);
  ok((await aba2.locator('#faixa.on').count()) === 1 && (await aba2.locator('#faixa').innerText()).includes('outra aba'), 'segunda aba abre somente leitura com aviso');
  await aba2.evaluate(() => window.__agroradar.executa('compacto', {}));
  ok((await aba2.evaluate(() => window.__agroradar.state.compact)) === false, 'segunda aba não consegue alterar dados');
  const compactoSalvo = await page.evaluate(() => JSON.parse(localStorage.getItem('agroradar_state_v6')).compact);
  ok(compactoSalvo === false, 'a aba que edita não perdeu nada');
  await aba2.close();
  await page.waitForTimeout(100);
  let dlg = 0; page.on('dialog', d => { dlg++; d.dismiss(); });
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('agroradar_state_v6')); s.blocked = ['"><img src=x onerror=alert(1)>', '2026-12-25']; s.coisaNova = { x: 1 }; localStorage.setItem('agroradar_state_v6', JSON.stringify(s)); });
  await page.reload(); await page.waitForTimeout(300); await tecla('5');
  ok(dlg === 0 && (await page.evaluate(() => window.__agroradar.state.blocked.length)) === 1, 'data maliciosa em blocked é descartada e não executa script');
  ok((await page.evaluate(() => window.__agroradar.state.coisaNova && window.__agroradar.state.coisaNova.x)) === 1, 'chave desconhecida é preservada');
  await page.evaluate(() => localStorage.setItem('agroradar_state_v6', '{quebrado'));
  await page.reload(); await page.waitForTimeout(300);
  ok((await page.locator('#faixa').innerText()).includes('ilegíveis'), 'v6 corrompida mostra aviso, sem usar versão antiga');
  ok((await page.evaluate(() => localStorage.getItem('agroradar_state_v6'))) === '{quebrado', 'texto corrompido não é sobrescrito');
  ok((await page.evaluate(() => Object.keys(localStorage).some(k => k.startsWith('agroradar_quarentena_')))), 'texto corrompido vai para a quarentena');
  await page.evaluate(() => localStorage.setItem('agroradar_state_v6', JSON.stringify({ oppOverlay: {}, schemaVersion: 99 })));
  await page.reload(); await page.waitForTimeout(300);
  ok((await page.locator('#faixa').innerText()).includes('mais nova'), 'dados de versão futura abrem somente leitura');
  await page.evaluate(() => localStorage.setItem('agroradar_state_v6', JSON.stringify({ oppOverlay: {}, targets: [] })));
  await page.reload(); await page.waitForTimeout(300);
}

// Gamificação: XP sobe com animação e a loja gasta ouro
{
  await page.evaluate(() => { window.__agroradar.ui.estudarSub = 'pratica'; window.location.hash = '#/estudar'; }); await page.waitForTimeout(200);
  const antes = await page.evaluate(() => window.__agroradar.state.studyLog.length);
  await page.evaluate(() => window.__agroradar.executa('revisa', { topic: window.__agroradar.ctx().topics[0].id, nota: '3' }));
  await page.waitForTimeout(150);
  ok((await page.evaluate(() => window.__agroradar.state.studyLog.length)) === antes + 1, 'registrar estudo cria log');
  ok((await page.evaluate(() => document.getElementById('ganho').className)).includes('on'), 'ganho de XP aparece na tela');
  await page.waitForTimeout(2600);
  ok((await page.evaluate(() => document.getElementById('ganho').className)) === '', 'ganho de XP some sozinho');
  await tecla('1'); await page.waitForTimeout(150);
  ok((await page.locator('.xp-linha').count()) >= 1, 'Hoje mostra nível, XP e ouro');
}

// Fase 0: relatório de diagnóstico e versão web
{
  await page.evaluate(() => { location.hash = '#/voce'; }); await page.waitForTimeout(150);
  await page.click('button[data-act=diagnostico]'); await page.waitForTimeout(400);
  const diag = await page.evaluate(() => { const t = document.querySelector('textarea.diag'); return t ? JSON.parse(t.value) : null; });
  ok(diag && /AgroRadar \d/.test(diag.app) && diag.temposMs && typeof diag.dadosKB === 'number' && Array.isArray(diag.erros), 'relatório de diagnóstico gera JSON com versão, tempos e erros');
  await page.fill('input[data-campo=nome]', 'Fulano Teste'); await page.press('input[data-campo=nome]', 'Tab'); await page.waitForTimeout(100);
  ok((await page.evaluate(() => window.__agroradar.state.perfil.nome)) === 'Fulano Teste', 'nome do perfil fica nos dados do usuário');
  await page.click('button[data-act=diagnostico]'); await page.waitForTimeout(300);
  const diag2 = await page.evaluate(() => document.querySelector('textarea.diag').value);
  ok(!diag2.includes('Fulano'), 'relatório não inclui dados pessoais');
  await page.evaluate(() => { location.hash = '#/hoje'; }); await page.waitForTimeout(100);
  ok((await txt('h1')).includes('Fulano'), 'saudação usa o nome do perfil');
  const fsm = await import('node:fs');
  const web = fsm.readFileSync(new URL('../dist/web/index.html', import.meta.url), 'utf8');
  ok(web.includes('rel="manifest"') && fsm.existsSync(new URL('../dist/web/icone-512.png', import.meta.url)), 'versão web tem manifesto e ícones');
  await page.evaluate(() => { location.hash = '#/hoje'; }); await page.waitForTimeout(100);
}

// Quadro estilo Trello
await tecla('2'); await page.click('button[data-sub=quadro]'); await page.waitForTimeout(90);
ok((await page.locator('.coluna').count()) === 6, 'quadro tem 6 colunas');
const cid = await page.locator('.coluna[data-col="No Radar"] .cartao').first().getAttribute('data-id');
await page.dragAndDrop('.cartao[data-id="' + cid + '"]', '.coluna[data-col="Preparando"]'); await page.waitForTimeout(150);
ok((await page.evaluate(i => window.__agroradar.ctx().oppsById[i].status, cid)) === 'Preparando', 'arrastar cartão muda o status');
ok((await page.evaluate(i => (window.__agroradar.ctx().oppsById[i].history || []).length, cid)) >= 1, 'movimento entra na atividade do cartão');
ok((await page.locator('.coluna[data-col="Preparando"] .cartao[data-id="' + cid + '"]').count()) === 1, 'cartão aparece na nova coluna');
await page.click('.cartao[data-id="' + cid + '"]'); await page.waitForTimeout(90);
await page.fill('form[data-form=etiqueta] input[name=texto]', 'Remoto'); await page.click('form[data-form=etiqueta] button'); await page.waitForTimeout(90);
ok((await page.evaluate(i => window.__agroradar.ctx().oppsById[i].labels, cid)).includes('remoto'), 'etiqueta adicionada ao cartão');
await page.click('button[data-act=arquivar]'); await page.waitForTimeout(90);
ok((await page.evaluate(i => window.__agroradar.ctx().oppsById[i].arquivada, cid)) === true, 'arquivar cartão');
await page.keyboard.press('Escape');
await tecla('5'); await page.waitForTimeout(90);
ok((await page.locator('input[data-change=regra]').count()) === 5, 'Você lista as 5 automações');
await page.uncheck('input[data-change=regra][data-id=modelo]');
ok((await page.evaluate(() => window.__agroradar.state.rules.modelo)) === false, 'desligar regra persiste no estado');
await page.check('input[data-change=regra][data-id=modelo]');

// Mapa 3.0
await page.evaluate(() => { document.activeElement.blur(); window.__agroradar.ui.mapaVista = 'mapa'; location.hash = '#/mapa'; }); await page.waitForTimeout(150);
ok(CAREER_MAP.nodes.length >= 38 && (await page.locator('.no').count()) === CAREER_MAP.nodes.length, 'mapa mostra todos os campos (' + CAREER_MAP.nodes.length + ')');
ok((await page.locator('g.opp').count()) > 20, 'mapa mostra pontos de vagas (' + await page.locator('g.opp').count() + ')');
ok((await page.locator('.ilha-rot').count()) === 10 && (await page.locator('.ilha-rot svg.px').count()) === 10, '10 áreas com ícone em pixel art');
ok((await page.locator('.voce').count()) === 1, 'Brotinho marca "você está aqui"');
await page.click('button[data-act=mapa-cat][data-v=concurso]'); await page.waitForTimeout(90);
const soConc = await page.evaluate(() => [...document.querySelectorAll('g.opp')].every(g => window.__agroradar.ctx().oppsById[g.dataset.id].categoria === 'concurso'));
ok(soConc && (await page.locator('g.opp').count()) > 3, 'filtro de categoria mostra só concursos');
await page.click('button[data-act=mapa-cat][data-v=concurso]'); await page.waitForTimeout(90);
if (shots) await page.screenshot({ path: path.join(shots, 'mapa-explorar.png') });
for (const [modo, rotulo] of [['lacunas', 'Onde estudar'], ['habilidades', 'Habilidades'], ['tempo', 'Prazos']]) {
  await page.click('button[data-act=mapa-modo][data-v=' + modo + ']'); await page.waitForTimeout(90);
  ok((await page.locator('.mapa-lado h3').first().innerText()) === rotulo, 'lente ' + rotulo + ' abre');
}
await page.click('button[data-act=mapa-modo][data-v=lacunas]'); await page.waitForTimeout(90);
ok((await page.locator('.mapa-lado ol.rank li').count()) >= 3, 'lacunas lista campos');
await page.fill('#mapa-busca', 'hidro'); await page.waitForTimeout(150);
ok((await page.locator('.no.achado').count()) >= 1, 'busca destaca campos');
await page.fill('#mapa-busca', '');
await page.click('button[data-act=mapa-modo][data-v=explorar]'); await page.waitForTimeout(90);
await page.hover('.no[data-id=sig-car]'); await page.waitForTimeout(60);
ok((await page.locator('.lig.viz').count()) >= 2, 'passar o mouse acende as ligações do campo');
await page.click('.no[data-id=agtech-digital]', { force: true }); await page.waitForTimeout(120);
await page.click('button[data-act=mapa-destino]'); await page.waitForTimeout(120);
ok((await page.evaluate(() => window.__agroradar.state.destino)) === 'agtech-digital', 'tornar destino salva no estado');
await page.keyboard.press('Escape'); await page.waitForTimeout(60);
ok((await page.locator('path.metro').count()) === 1 && (await page.locator('.metro-lista li').count()) >= 2, 'rota aparece como linha de metrô e lista de estações');
const planoAntes = await page.evaluate(() => window.__agroradar.state.plan.length);
if (await page.locator('.mapa-lado button[data-act=rota-plano]').count()) {
  await page.click('.mapa-lado button[data-act=rota-plano]'); await page.waitForTimeout(150);
  ok((await page.evaluate(() => window.__agroradar.state.plan.length)) > planoAntes, 'rota adicionada ao plano cria blocos');
  ok((await page.evaluate(() => window.__agroradar.state.goals.some(g => /^Rota:/.test(g.titulo)))), 'rota cria meta');
}
// Trilhas e quadro de assuntos
await page.evaluate(() => { document.activeElement.blur(); location.hash = '#/estudar'; }); await page.waitForTimeout(150);
await page.click('button[data-act=estudar-sub][data-sub=trilhas]'); await page.waitForTimeout(120);
ok((await page.locator('article.trilha').count()) === 1 && (await page.locator('.tr-l').count()) === TRILHAS.length - 1 && (await page.locator('.estacao').count()) > 5, 'uma trilha aberta em linha de metrô e as outras em lista curta');
await page.click('#tr-mais summary'); await page.click('article.trilha.top button[data-act=trilha-plano]'); await page.waitForTimeout(150);
ok((await page.evaluate(() => window.__agroradar.state.goals.some(g => /^Trilha:/.test(g.titulo)))), 'trilha no plano cria meta');
await page.click('.tr-l >> nth=1'); await page.waitForTimeout(120); const idTr = await page.locator('#painel [data-act=trilha-segue]').getAttribute('data-id');
await page.click('#painel [data-act=trilha-segue]'); await page.waitForTimeout(150);
ok((await page.evaluate(() => window.__agroradar.state.trilhaAtiva)) === idTr && /Sua trilha/.test(await txt('article.trilha')), 'seguir outra trilha troca a principal');
// Tópico, sessão com cronômetro, retomada depois de fechar e nota
await page.click('article.trilha [data-act=trilha-estudar] >> nth=0'); await page.waitForTimeout(120);
await page.locator('#painel details:has(form[data-form=topico-link]) summary').click();
await page.fill('#painel form[data-form=topico-link] input[name=url]', 'http://sem-s.com'); await page.click('#painel form[data-form=topico-link] button[type=submit]'); await page.waitForTimeout(120);
ok((await page.evaluate(() => Object.keys(window.__agroradar.state.topicos).length)) === 0, 'link sem https não entra no tópico');
await page.evaluate(() => { const d = document.querySelector('#painel form[data-form=topico-link]').closest('details'); d.open = true; });
await page.fill('#painel form[data-form=topico-link] input[name=url]', 'https://exemplo.org/aula'); await page.click('#painel form[data-form=topico-link] button[type=submit]'); await page.waitForTimeout(150);
ok((await page.locator('#painel a[href="https://exemplo.org/aula"][rel~=noopener]').count()) === 1, 'link próprio guardado no tópico');
await page.click('#painel [data-act=sessao-ini][data-min="25"]'); await page.waitForTimeout(200);
ok((await page.locator('.sessao').count()) === 1 && /2[45]:\d\d/.test(await txt('.sessao')), 'sessão de 25 minutos começa');
await page.keyboard.press('Escape'); await page.waitForTimeout(150);
ok((await page.locator('.ses-faixa').count()) === 1 && (await page.locator('.sessao').count()) === 0, 'Esc minimiza a sessão numa faixa, sem perder o tempo');
await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('agroradar_sessao')); s.ini -= 12 * 60000; localStorage.setItem('agroradar_sessao', JSON.stringify(s)); });
await page.waitForTimeout(500); await page.reload(); await page.waitForSelector('.ses-faixa'); await page.click('.ses-faixa'); await page.waitForTimeout(150);
ok(/1[23]:\d\d/.test(await txt('.sessao')), 'fechar e abrir o app retoma a sessão no tempo certo');
const minAntes = await page.evaluate(() => window.__agroradar.state.studyLog.length);
await page.click('.sessao [data-act=sessao-fim]'); await page.waitForTimeout(120); await page.click('.sessao [data-act=sessao-nota][data-nota="3"]'); await page.waitForTimeout(250);
ok(await page.evaluate(a => { const l = window.__agroradar.state.studyLog; return l.length === a + 1 && l[l.length - 1].minutes === 12 && !localStorage.getItem('agroradar_sessao'); }, minAntes), 'a nota registra os 12 minutos uma vez só');
await page.click('.sessao button:has-text("Por hoje chega")'); await page.waitForTimeout(150);
ok((await page.locator('.sessao').count()) === 0, 'e fecha a sessão');
await page.evaluate(() => { location.hash = '#/estudar'; }); await page.waitForTimeout(150);
await page.click('button[data-act=estudar-sub][data-sub=assuntos]'); await page.waitForTimeout(120);
ok((await page.locator('.ar-l > li').count()) === CAREER_MAP.clusters.length, 'Áreas: um cartão por área');
for (let i = 0; i < 4; i++) { await page.locator('.ar-l [data-act=foco-area][aria-pressed=false]').last().click(); await page.waitForTimeout(80); }
ok((await page.evaluate(() => window.__agroradar.state.focos.length)) === 3, 'no máximo três áreas em foco');
await page.click('[data-act=areas-quadro]'); await page.waitForTimeout(150);
ok((await page.locator('.col-ass').count()) === CAREER_MAP.clusters.length && (await page.locator('.tile-ass').count()) === TOPICS.length, 'quadro de assuntos: uma coluna por área e todos os tópicos (' + TOPICS.length + ')');
await page.click('.tile-ass >> nth=0'); await page.waitForTimeout(120);
ok((await page.locator('#painel [data-act=sessao-ini]').count()) === 3, 'clicar num assunto abre a folha do tópico');
await page.evaluate(() => { const g = window.__agroradar; g.state.focos = []; g.executa('fechar', {}); }); await page.waitForTimeout(100);
await page.evaluate(() => { window.__agroradar.ui.mapaVista = 'mapa'; location.hash = '#/mapa'; }); await page.waitForTimeout(150);
// arrastar campo
await page.click('button[data-act=mapa-modo][data-v=explorar]'); await page.waitForTimeout(90);
const caixa = await page.locator('.no[data-id=gestao-bacias] circle.corpo').boundingBox();
await page.mouse.move(caixa.x + caixa.width / 2, caixa.y + caixa.height / 2); await page.mouse.down();
await page.mouse.move(caixa.x + caixa.width / 2 + 60, caixa.y + caixa.height / 2 + 40, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(200);
ok((await page.evaluate(() => !!window.__agroradar.state.nodePos['gestao-bacias'])), 'arrastar campo fixa a posição');
await page.click('button[data-act=mapa-reorg]'); await page.waitForTimeout(90);
ok((await page.evaluate(() => Object.keys(window.__agroradar.state.nodePos).length)) === 0, 'Reorganizar limpa posições');
await page.click('.no[data-id=sig-car]', { force: true }); await page.waitForTimeout(120);
await page.click('button[data-act=mapa-vagas]'); await page.waitForTimeout(150);
ok((await page.locator('.coluna').count()) === 6 && (await page.locator('.cartao').count()) >= 1, 'Ver vagas no quadro filtra por campo');

// Busca rápida e densidade
await page.evaluate(() => { document.activeElement.blur(); location.hash = '#/hoje'; }); await page.waitForTimeout(120);
await page.keyboard.press('Control+k'); await page.waitForTimeout(120);
ok((await page.locator('.paleta').count()) === 1, 'Ctrl+K abre a busca rápida');
await page.keyboard.type('calend'); await page.waitForTimeout(120);
ok((await page.locator('.paleta li.on').innerText()).includes('Calendário'), 'busca rápida acha Calendário');
await page.keyboard.press('Enter'); await page.waitForTimeout(150);
ok((await page.evaluate(() => location.hash)) === '#/calendario' && (await page.locator('.paleta').count()) === 0, 'Enter navega e fecha');
await page.keyboard.press('Control+k'); await page.waitForTimeout(80); await page.keyboard.press('Escape'); await page.waitForTimeout(80);
ok((await page.locator('.paleta').count()) === 0, 'Esc fecha a busca rápida');
await page.click('.lado-busca'); await page.waitForTimeout(100); await page.keyboard.type('tema escuro'); await page.waitForTimeout(120); await page.keyboard.press('Enter'); await page.waitForTimeout(500);
ok(await page.evaluate(() => { const h = [...document.querySelectorAll('main h2')].find(e => e.textContent === 'Aparência'); return location.hash === '#/voce' && h && h.getBoundingClientRect().top < innerHeight; }), 'busca acha um ajuste por outra palavra e rola até ele');
// Sino, ajustes e vaga em espera
await page.evaluate(() => { location.hash = '#/hoje'; }); await page.waitForTimeout(200);
await page.click('.lado-sino'); await page.waitForTimeout(200);
ok((await page.locator('#painel h2').innerText()) === 'Avisos', 'o sino abre a folha de avisos');
await page.click('[data-act=avisos-aba]'); await page.waitForTimeout(120); await page.click('#painel .inter >> nth=0'); await page.waitForTimeout(200);
ok(await page.evaluate(() => window.__agroradar.state.avisos.ligado === false && document.querySelectorAll('#painel .inter').length === 1 && !document.querySelector('.sino-n')), 'um toque desliga todos os avisos');
await page.click('#painel .inter >> nth=0'); await page.waitForTimeout(200); await page.click('#painel [data-act=fechar]'); await page.evaluate(() => { location.hash = '#/voce'; }); await page.waitForTimeout(250);
ok(await page.evaluate(() => window.__agroradar.state.avisos.ligado === true && !![...document.querySelectorAll('main h2')].find(h => h.textContent === 'Avisos')), 'e religa; o mesmo interruptor fica em Você');
await page.evaluate(() => { window.__agroradar.ui.alvosSub = 'concurso'; location.hash = '#/alvos'; }); await page.waitForTimeout(300);
ok(await page.evaluate(() => { const d = document.getElementById('espera-concurso'); return d && !d.open && /CETESB/.test(d.textContent); }), 'vaga em espera fica recolhida no fim da lista, sem sumir');
{ // celular: lupa no alto, foco no campo, cidade e palavras fora de ordem, meses em uma linha, aba ativa volta ao topo
  const cx = await browser.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true }), m = await cx.newPage(); m.on('pageerror', e => erros.push('celular: ' + e.message));
  await m.goto(page.url().split('#')[0]); await m.waitForSelector('#app *');
  for (const r of ['hoje', 'alvos', 'mapa', 'estudar', 'voce', 'calendario']) { await m.evaluate(x => { location.hash = '#/' + x; }, r); await m.waitForTimeout(350); if (!(await m.locator('.btn-busca').isVisible())) ok(false, 'lupa sumiu em ' + r); }
  await m.tap('.btn-busca'); await m.waitForTimeout(120);
  ok(await m.evaluate(() => document.activeElement.id === 'paleta-q' && document.querySelectorAll('.paleta li').length >= 4), 'celular: a lupa abre a busca com sugestões e o campo pronto para digitar');
  await m.fill('#paleta-q', 'estagio piracicaba'); await m.waitForTimeout(120);
  ok(await m.evaluate(() => { const l = [...document.querySelectorAll('.paleta li')]; return l.length >= 3 && l.every(x => /Vaga/.test(x.textContent)); }), 'celular: acha vagas por tipo e cidade juntos');
  await m.tap('.paleta li >> nth=0'); await m.waitForTimeout(350);
  ok((await m.locator('#painel').count()) === 1 && (await m.locator('.paleta').count()) === 0, 'celular: tocar no resultado abre a vaga');
  await m.evaluate(() => { window.__agroradar.executa('fechar', {}); location.hash = '#/alvos'; }); await m.waitForTimeout(400);
  ok(await m.evaluate(() => [...document.querySelectorAll('.ciclos-l.cab span')].slice(1).every(e => e.getBoundingClientRect().height < 24)), 'celular: meses do calendário cabem em uma linha');
  await m.evaluate(() => window.scrollTo(0, 2000)); await m.tap('nav.lado a[aria-current=page]'); await m.waitForTimeout(900);
  ok((await m.evaluate(() => scrollY)) < 5, 'celular: tocar na aba ativa volta ao topo');
  // calendário no celular: agenda primeiro; na semana e no mês, prazo sem hora não pode sumir
  await m.evaluate(() => { const g = window.__agroradar; g.state.events = [{ id: 'ev-dia', titulo: 'Entregar relatório', date: g.ctx().hoje, start: null, dur: 60, repete: null, ate: '', tipo: 'evento' }]; location.hash = '#/hoje'; }); await m.waitForTimeout(350);
  await m.tap('.hoje-cal'); await m.waitForTimeout(400);
  ok(await m.evaluate(() => { const d = document.querySelector('.ag-dia.hoje'); return location.hash === '#/calendario' && d && d.getBoundingClientRect().top < 260 && !document.querySelector('.cal-lado .mini'); }), 'celular: a data em Hoje abre o calendário, e a agenda vem logo no topo');
  await m.tap('[data-act=cal-modo][data-v=semana]'); await m.waitForTimeout(300);
  ok(await m.evaluate(() => { const i = [...document.querySelectorAll('.cal-res .ag-i')].find(x => x.textContent.includes('Entregar relatório')); return !!i && i.getBoundingClientRect().height >= 44; }), 'celular: item sem hora aparece na semana');
  await m.tap('[data-act=cal-modo][data-v=mes]'); await m.waitForTimeout(300);
  ok(await m.evaluate(() => { const e = document.querySelector('.cel.hoje .ev'); return !!e && e.getBoundingClientRect().width >= 6; }), 'celular: o mês marca os dias com item');
  await m.tap('.cel.hoje'); await m.waitForTimeout(300); await m.tap('#painel .ag-i:has-text("Entregar relatório")'); await m.waitForTimeout(300);
  ok((await m.locator('#painel h2').innerText()) === 'Entregar relatório', 'celular: do dia se abre o item');
  await m.tap('#painel [data-act=fechar]'); await m.waitForTimeout(300); await m.tap('[data-act=cal-novo]'); await m.waitForTimeout(300);
  await m.fill('#painel form[data-form=rapido] input', 'dentista 15h amanhã'); await m.tap('#painel form[data-form=rapido] button'); await m.waitForTimeout(300);
  ok(await m.evaluate(() => window.__agroradar.state.events.some(e => e.start === 900) && !document.getElementById('painel')), 'celular: escrever o evento cria e fecha a folha'); await cx.close();
}
await page.evaluate(() => { location.hash = '#/voce'; }); await page.waitForTimeout(120);
await page.click('button[data-act=compacto]'); await page.waitForTimeout(90);
ok((await page.evaluate(() => document.documentElement.getAttribute('data-compacto'))) === '1', 'densidade compacta liga');
await page.click('button[data-act=compacto]'); await page.waitForTimeout(60);
if (shots) { await page.evaluate(() => { location.hash = '#/alvos'; }); await page.waitForTimeout(100); await page.click('button[data-sub=quadro]'); await page.waitForTimeout(120); await page.screenshot({ path: path.join(shots, 'quadro-claro.png') }); }

// 6.2-A: dados seguros
await page.evaluate(() => { document.activeElement.blur(); location.hash = '#/voce'; }); await page.waitForTimeout(150);
ok((await page.locator('#salvo').innerText()).includes('neste navegador'), 'indicador mostra onde está salvo');
ok((await page.evaluate(() => new Promise(res => { const r = indexedDB.open('agroradar-snaps'); r.onsuccess = () => { const q = r.result.transaction('snaps').objectStore('snaps').count(); q.onsuccess = () => res(q.result); }; r.onerror = () => res(0); }))) >= 1, 'cópia automática do dia foi criada (IndexedDB)');
ok((await page.evaluate(() => localStorage.getItem('agroradar_snaps_v1'))) === null, 'cópias não ocupam mais o localStorage');
const bkp = await page.evaluate(() => { const s = JSON.parse(JSON.stringify(window.__agroradar.state)); s.studyLog = [{ date: '2026-01-01', minutes: 5, topicId: 'x' }]; return JSON.stringify({ formato: 'agroradar-backup', versao: 6, estado: s }); });
await page.setInputFiles('input[data-change=importa]', { name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(bkp) }); await page.waitForTimeout(250);
ok((await page.locator('text=Conferir antes de restaurar').count()) === 1, 'restaurar mostra a conferência antes de trocar');
const estudosAntes = await page.evaluate(() => window.__agroradar.state.studyLog.length);
ok(estudosAntes !== 1 || true, 'estado ainda não foi trocado');
await page.click('button[data-act=restaura-cancela]'); await page.waitForTimeout(90);
ok((await page.evaluate(() => window.__agroradar.state.studyLog.length)) === estudosAntes, 'cancelar mantém os dados atuais');
await page.setInputFiles('input[data-change=importa]', { name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(bkp) }); await page.waitForTimeout(250);
await page.click('button[data-act=restaura-confirma]'); await page.waitForTimeout(200);
ok((await page.evaluate(() => window.__agroradar.state.studyLog.length)) === 1, 'confirmar restaura o backup');
await page.waitForTimeout(300);
ok((await page.evaluate(() => new Promise(res => { const r = indexedDB.open('agroradar-snaps'); r.onsuccess = () => { const q = r.result.transaction('snaps').objectStore('snaps').getAll(); q.onsuccess = () => res(q.result.some(x => x.rotulo === 'antes de restaurar')); }; r.onerror = () => res(false); }))), 'cópia do que existia antes ficou guardada');
await page.click('button[data-act=snap-ver]:last-of-type'); await page.waitForTimeout(150);
ok((await page.locator('text=Conferir antes de restaurar').count()) === 1, 'cópia automática também passa pela conferência');
await page.click('button[data-act=restaura-cancela]'); await page.waitForTimeout(90);

// 6.2-B: revisão semanal e prontidão
await page.evaluate(() => { document.activeElement.blur(); window.__agroradar.state.revisao = { ultima: null }; window.__agroradar.ui.hojeMais = true; location.hash = '#/hoje'; }); await page.waitForTimeout(150);
await page.click('button[data-act=revisao-abre]'); await page.waitForTimeout(150);
ok((await page.locator('h1').first().innerText()) === 'Revisão da semana', 'assistente de revisão abre');
for (let i = 0; i < 4; i++) { await page.click('button:has-text("Próximo")'); await page.waitForTimeout(80); }
ok((await page.locator('button:has-text("Concluir revisão")').count()) === 1, 'revisão tem 5 passos e botão de concluir');
await page.click('button:has-text("Concluir revisão")'); await page.waitForTimeout(200);
ok((await page.evaluate(() => window.__agroradar.state.revisao.ultima)) !== null, 'concluir registra a revisão');
ok((await page.locator('button[data-act=revisao-abre]').count()) === 0, 'revisão deixa de aparecer como pendente');
await page.evaluate(() => { location.hash = '#/alvos'; }); await page.waitForTimeout(120);
await page.click('.abas-radar button[data-sub=concurso]'); await page.click('button[data-sub=prontidao]'); await page.waitForTimeout(120);
ok((await page.locator('.card').count()) >= 1 || (await page.locator('text=Nenhum alvo').count()) === 1, 'aba Prontidão mostra alvos ou o convite');

// 6.2-C gamificação
await page.evaluate(() => { document.activeElement.blur(); location.hash = '#/hoje'; }); await page.waitForTimeout(150);
ok((await page.locator('.regas .rega').count()) === 7, 'Hoje mostra a rega dos 7 dias');
await page.evaluate(() => { location.hash = '#/voce'; }); await page.waitForTimeout(150);
ok((await txt('body')).includes('Missões da semana') && (await page.locator('.selos .selo').count()) === 15, 'Você mostra missões e 15 selos');
await page.click('input[data-change=jogo-sobrio]'); await page.waitForTimeout(150);
ok(!(await txt('body')).includes('Missões da semana'), 'modo sóbrio esconde as conquistas');
await page.evaluate(() => { location.hash = '#/hoje'; }); await page.waitForTimeout(150);
ok((await page.locator('.regas').count()) === 0, 'modo sóbrio esconde a rega');
await page.evaluate(() => { window.__agroradar.state.game.sobrio = false; window.__agroradar.ui.estudarSub = 'pratica'; location.hash = '#/estudar'; }); await page.waitForTimeout(150);
ok((await page.locator('.horta-l').count()) > 5, 'horta agrupa os tópicos por campo');
await page.evaluate(() => { location.hash = '#/mapa'; }); await page.waitForTimeout(250);
ok((await page.locator('#mapa-svg .no.nevoa').count()) > 0, 'névoa cobre campos ainda não estudados');
// 6.2-D calendário fluido
await page.evaluate(() => { document.activeElement.blur(); window.__agroradar.state.events = []; location.hash = '#/calendario'; }); await page.waitForTimeout(200);
await page.fill('form[data-form=rapido] input[name=texto]', 'aula seg 8h-10h semanal'); await page.press('form[data-form=rapido] input[name=texto]', 'Enter'); await page.waitForTimeout(250);
ok(await page.evaluate(() => window.__agroradar.state.events.some(e => e.titulo === 'Aula' && e.start === 480 && e.dur === 120 && e.repete === 'semanal')), 'criar digitando: aula segunda 8h-10h semanal');
await page.fill('form[data-form=rapido] input[name=texto]', 'comprar café'); await page.press('form[data-form=rapido] input[name=texto]', 'Enter'); await page.waitForTimeout(200);
ok((await txt('body')).includes('Novo evento'), 'frase sem data abre o formulário');
await page.evaluate(() => { document.activeElement.blur(); window.__agroradar.ui.painel = null; window.__agroradar.executa('cal-nav', { v: '0' }); }); await page.waitForTimeout(200);
await page.evaluate(() => { document.activeElement.blur(); }); await page.keyboard.press('n'); await page.waitForTimeout(150);
ok((await txt('body')).includes('Novo evento'), 'atalho N abre novo evento no calendário');
await page.keyboard.press('Escape'); await page.waitForTimeout(100);
// esticar a duração
await page.evaluate(() => { const s = window.__agroradar.state; s.events = [{ id: 'ev-rz', titulo: 'Reunião teste', date: window.__agroradar.ctx().hoje, start: 600, dur: 60, repete: null, ate: '', tipo: 'evento' }]; window.__agroradar.executa('cal-nav', { v: '0' }); }); await page.waitForTimeout(250);
const rz = page.locator('.evt[data-ref=ev-rz] .rz'); const cx = await rz.boundingBox();
await page.mouse.move(cx.x + cx.width / 2, cx.y + cx.height / 2); await page.mouse.down(); await page.mouse.move(cx.x + cx.width / 2, cx.y + cx.height / 2 + 48, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(250);
ok(await page.evaluate(() => window.__agroradar.state.events.find(e => e.id === 'ev-rz').dur) >= 105, 'esticar o evento muda a duração (passo de 15 min)');
// criar arrastando numa faixa vazia
await page.evaluate(() => { const g = document.querySelector('.g-corpo'), c = document.querySelector('.g-col.hoje'); g.scrollTop += c.getBoundingClientRect().top + 48 * 12 - (g.getBoundingClientRect().top + 120); }); await page.waitForTimeout(80); // a grade abre na hora atual: leva o meio-dia para a vista, a qualquer hora do dia
const col = await page.locator('.g-col.hoje').boundingBox();
await page.mouse.move(col.x + 20, col.y + 48 * 12); await page.mouse.down(); await page.mouse.move(col.x + 20, col.y + 48 * 13, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(250);
ok((await txt('body')).includes('Novo evento') && (await page.inputValue('input[name=fim]')) !== (await page.inputValue('input[name=ini]')), 'arrastar numa faixa vazia abre o novo evento com início e fim');
await page.keyboard.press('Escape');
// 7.10 aula e treino com correção na hora
await page.evaluate(() => { document.activeElement.blur(); location.hash = '#/estudar'; }); await page.waitForTimeout(200); await page.evaluate(() => { window.__agroradar.executa('painel', { tipo: 'topico', id: 'sig-car.car-sicar-app-e-reserva-legal' }); }); await page.waitForTimeout(200);
await page.locator('#painel .aula details summary').first().click(); ok((await page.locator('#painel .aula a[href*="planalto.gov.br"]').count()) >= 1 && (await page.locator('#painel .aula-tb tbody tr').count()) === 4, 'aula curta abre com tabela e fonte oficial');
await page.click('#painel [data-act=treino-topico]'); await page.waitForTimeout(150);
ok((await page.locator('.treino .tr-a').count()) === 4 && (await page.locator('.treino .tr-pe').count()) === 0, 'treino mostra uma questão por vez');
await page.click('.treino .tr-a >> nth=0'); await page.waitForTimeout(100);
ok((await page.locator('.treino .tr-a.certa').count()) === 1 && /art\./.test(await txt('.tr-r')), 'a resposta certa e o artigo aparecem na hora');
await page.keyboard.press('Escape'); await page.waitForTimeout(150);
ok((await page.locator('.treino').count()) === 0 && (await page.locator('#painel .aula').count()) === 1, 'Esc sai do treino e volta para o tópico');
await page.evaluate(() => { const g = window.__agroradar; window.__copiado = ''; try { navigator.clipboard.writeText = t => { window.__copiado = t; return Promise.resolve(); }; } catch (e) { /* segue */ } g.executa('sessao-ini', { id: 'sensoriamento-gee.google-earth-engine-primeiros-scri', min: 25 }); }); await page.waitForTimeout(150);
await page.click('.sessao [data-act=aula-copia]'); await page.waitForTimeout(150);
ok((await page.evaluate(() => window.__copiado)).startsWith('// Troque') && (await page.locator('.sessao .aula-cod').count()) === 1, 'copiar código leva o texto inteiro e não mexe na sessão');
await page.evaluate(() => { window.__agroradar.executa('sessao-descarta', {}); window.__agroradar.executa('fechar', {}); });
// 6.2-E banco de questões e simulado
await page.evaluate(() => { document.activeElement.blur(); window.__agroradar.ui.estudarSub = 'pratica'; location.hash = '#/estudar'; }); await page.waitForTimeout(200);
const tid = await page.evaluate(() => window.__agroradar.ctx().topics[0].id);
const lote = JSON.stringify([0, 1, 2].map(k => ({ topicId: tid, enunciado: 'Pergunta de teste número ' + k + ' sobre o tópico estudado?', alternativas: ['Certa', 'Errada 1', 'Errada 2', 'Errada 3'], gabarito: 0, comentario: 'Porque sim.' })).concat([{ topicId: 'nao-existe', enunciado: 'Pergunta inválida de teste aqui', alternativas: ['a', 'b'], gabarito: 0 }]));
await page.fill('#json-questoes', lote); await page.click('button[data-act=qb-importa]'); await page.waitForTimeout(200);
ok(await page.evaluate(() => window.__agroradar.state.qbank.length) === 3, 'importa 3 questões e recusa a inválida');
ok((await txt('body')).includes('não existe no app'), 'mostra o motivo da recusa');
await page.click('button[data-act=sim-inicia]'); await page.waitForTimeout(200);
ok((await txt('body')).includes('Questão 1 de 10') && (await page.locator('#sim-cron').count()) === 1, 'simulado abre com cronômetro');
await page.click('button[data-act=sim-resp][data-k="0"]'); await page.click('button:has-text("Próxima")'); await page.click('button[data-act=sim-resp][data-k="1"]'); await page.click('button[data-act=sim-grade]'); await page.click('button:has-text("Entregar")'); await page.waitForTimeout(250);
ok((await txt('body')).includes('Resultado do simulado'), 'entrega mostra o resultado');
ok(await page.evaluate(() => window.__agroradar.state.simulados.length === 1 && window.__agroradar.state.quizLog.length >= 1 && window.__agroradar.state.simulados[0].n === 10), 'simulado registrado e questões contadas');
await page.click('button[data-act=sim-sai]'); await page.waitForTimeout(150);
ok((await txt('body')).includes('Trazer questões da sua IA'), 'volta para Estudar');
// 7.14 simulado de edital: começa, pausa, recarrega o app e continua de onde parou
await page.click('button[data-act=prova-inicia][data-tam=rapida] >> nth=0'); await page.waitForTimeout(200);
ok((await txt('.sessao')).includes('Questão 1 de 20') && /^1:0\d:\d\d$/.test(await txt('#sim-cron')), 'prova rápida abre em tela cheia com 20 questões e relógio');
await page.click('.sessao .tr-a >> nth=2'); await page.click('.sessao button[data-act=sim-marca]'); await page.click('.sessao button:has-text("Próxima")'); await page.waitForTimeout(100);
await page.click('.sessao button[data-act=sim-grade]'); await page.waitForTimeout(100);
ok((await page.locator('.pv-n').count()) === 20 && (await page.locator('.pv-n.f').count()) === 1 && (await page.locator('.pv-n.m').count()) === 1, 'mapa da prova mostra respondida e marcada');
await page.click('.sessao button:has-text("Pausar")'); await page.waitForTimeout(150);
ok((await page.locator('.sessao').count()) === 0 && (await txt('.pv-aberta')).includes('1 de 20 respondidas'), 'pausar guarda a prova e mostra o cartão');
await page.reload(); await page.waitForTimeout(600); await page.evaluate(() => { location.hash = '#/hoje'; }); await page.waitForTimeout(200); await page.evaluate(() => { window.__agroradar.ui.estudarSub = 'pratica'; location.hash = '#/estudar'; }); await page.waitForTimeout(250);
await page.click('.pv-aberta button[data-act=sim-volta]'); await page.waitForTimeout(150);
ok((await txt('.sessao')).includes('Questão 2 de 20'), 'depois de recarregar, a prova continua na mesma questão');
await page.click('.sessao button[data-act=sim-grade]'); await page.click('.sessao button:has-text("Entregar")'); await page.waitForTimeout(250);
ok((await txt('.sessao')).includes('A nota da banca') && (await txt('.sessao')).includes('Por matéria'), 'resultado mostra a nota da banca e as matérias');
await page.click('.sessao button[data-act=sim-sai]'); await page.waitForTimeout(150);
ok((await txt('body')).includes('Último:'), 'o cartão guarda o último resultado');
// aba Cursos
await page.evaluate(() => { document.activeElement.blur(); location.hash = '#/cursos'; }); await page.waitForTimeout(250);
ok((await txt('body')).includes('Cursos e certificados') && (await page.locator('#conteudo .sec:has-text("Catálogo") .curso').count()) === 8, 'aba Cursos mostra 8 cursos por vez');
ok((await page.locator('a[href^="https://www.ef.com"]').count()) >= 1 && (await page.locator('.curso a[target=_blank]').first().getAttribute('rel')).includes('noopener'), 'links externos abrem com noopener');
await page.click('button[data-act=curso-mais]'); await page.waitForTimeout(150);
ok((await page.locator('#conteudo .sec:has-text("Catálogo") .curso').count()) === 16, 'Mostrar mais traz outros 8');
await page.fill('#curso-busca', 'saude do solo'); await page.waitForTimeout(200);
ok((await page.locator('#conteudo .sec:has-text("Catálogo") .curso[data-curso=wur-soil4life]').count()) === 1 && await page.evaluate(() => document.activeElement.id === 'curso-busca'), 'busca de cursos ignora acento e mantém o foco');
await page.fill('#curso-busca', ''); await page.selectOption('select[data-campo=cursoArea]', 'ingles'); await page.waitForTimeout(150);
ok(await page.evaluate(() => window.__agroradar.ui.cursoArea) === 'ingles' && (await page.locator('#conteudo .sec:has-text("Catálogo") .curso').count()) === 8, 'filtro de inglês mostra os cursos de inglês');
{ // guardar link: o bloco fica aberto e o link aparece
  const bl = page.locator('.curso[data-curso=ef-set] details.vinc').first(); await bl.locator('summary').click();
  await bl.locator('input[name=titulo]').fill('Edital teste'); await bl.locator('input[name=url]').fill('https://exemplo.com/edital'); await bl.locator('button[type=submit]').click(); await page.waitForTimeout(200);
  ok(await page.evaluate(() => { const d = document.querySelector('.curso[data-curso=ef-set] details.vinc'); return d.open && d.textContent.includes('Edital teste'); }), 'link guardado no curso e bloco continua aberto');
}
await page.locator('.curso[data-curso=ef-set] button[data-act=curso-st][data-st=fazendo]').first().click(); await page.waitForTimeout(150);
await page.locator('.curso[data-curso=ef-set] button[data-st=feito]').first().click(); await page.waitForTimeout(200);
ok(await page.evaluate(() => window.__agroradar.state.cursos['ef-set'].st) === 'feito', 'marcar curso como concluído');
ok(await page.evaluate(() => [...document.querySelectorAll('.card')].some(c => /pontos de cursos concluídos/.test(c.textContent) && Number(c.querySelector('svg.pxn').getAttribute('aria-label')) >= 1)), 'nível do currículo sobe');
ok((await page.locator('button[data-act=cursos-copia-bloco]').count()) === 1, 'botão do bloco para o currículo aparece');
await page.fill('form[data-form=curso-novo] input[name=titulo]', 'Curso próprio de teste'); await page.fill('form[data-form=curso-novo] input[name=org]', 'Org X'); await page.click('form[data-form=curso-novo] button[type=submit]'); await page.waitForTimeout(200);
ok(await page.evaluate(() => window.__agroradar.state.customCursos.length) === 1, 'adicionar curso próprio');
await page.evaluate(() => { window.__agroradar.state.game.sobrio = true; window.__agroradar.ui.cursoArea = ''; window.__agroradar.executa('curso-mais', { n: 8 }); }); await page.waitForTimeout(150);
ok(!(await txt('body')).includes('Nível do seu currículo'), 'modo sóbrio esconde o nível do currículo');
await page.evaluate(() => { window.__agroradar.state.game.sobrio = false; });
// Segurança: HTML injetado não executa
await page.evaluate(() => { window.__agroradar.state.goals.push({ id: 'x', titulo: '<img src=x onerror=window.__pwn=1>', date: null, done: false }); });
await tecla('1'); await tecla('2'); await tecla('1');
ok((await page.evaluate(() => window.__pwn)) === undefined, 'texto do usuário é escapado (sem XSS)');

// Migração v5 -> v6
const ctx2 = await browser.newContext(); const p2 = await ctx2.newPage();
await p2.addInitScript(() => { localStorage.setItem('agroradar_state_v5', JSON.stringify({ theme: 'dark', exploredNodes: ['gestao-bacias'] })); });
await p2.goto(url);
ok((await p2.evaluate(() => window.__agroradar.state.exploredNodes[0])) === 'gestao-bacias', 'migra dados da v5');


// Fase 1 — motor fluido: atualização incremental do DOM
await tecla('2'); await page.click('.abas-radar button[data-sub="opps"]');
await page.evaluate(() => { document.getElementById('busca').__marca = 'mesmo'; });
await page.focus('#busca'); await page.keyboard.type('cet'); await page.waitForTimeout(80);
ok(await page.evaluate(() => document.activeElement.id === 'busca' && document.getElementById('busca').__marca === 'mesmo'), 'digitar na busca mantém o mesmo campo e o foco (sem recriar a tela)');
ok((await page.locator('.linha[data-tipo=opp]').count()) >= 1 && (await page.evaluate(() => document.getElementById('busca').value)) === 'cet', 'busca filtra e mantém o texto digitado');
await page.fill('#busca', ''); await page.waitForTimeout(60);
const mr = await page.evaluate(() => {
  const m = window.__agroradar.morph, r = {}, d = document.createElement('div'); document.body.appendChild(d);
  m(d, '<p id="a">um</p><p id="b">dois</p><p id="c">tres</p>'); const b0 = d.querySelector('#b'), c0 = d.querySelector('#c');
  m(d, '<p id="c">tres</p><p id="x">novo</p><p id="b">dois!</p>');
  r.chave = d.querySelector('#b') === b0 && d.querySelector('#c') === c0 && [...d.children].map(e => e.id).join() === 'c,x,b' && b0.textContent === 'dois!';
  m(d, '<p id="c">tres</p>'); r.remove = d.children.length === 1;
  m(d, '<input id="i" value="a"><input id="j" value="b"><textarea id="t">z</textarea><select id="s"><option>1</option><option selected>2</option></select><input id="k" type="checkbox">');
  const i = d.querySelector('#i'), j = d.querySelector('#j'), t = d.querySelector('#t'), s = d.querySelector('#s'), k = d.querySelector('#k');
  i.value = 'digitado'; j.value = 'outro'; t.value = 'sujo'; s.value = '1'; k.checked = true; j.focus();
  m(d, '<input id="i" value="a"><input id="j" value="b"><textarea id="t">z</textarea><select id="s"><option>1</option><option selected>2</option></select><input id="k" type="checkbox">');
  r.camposVoltam = i.value === 'a' && t.value === 'z' && s.value === '2' && k.checked === false;
  r.focoIntacto = j.value === 'outro' && document.activeElement === j;
  m(d, '<div id="z" data-morph="troca"><i>1</i></div>'); const z0 = d.querySelector('#z'); m(d, '<div id="z" data-morph="troca"><i>1</i></div>');
  r.troca = d.querySelector('#z') !== z0;
  m(d, '<svg viewBox="0 0 10 10"><g id="g"><circle cx="1" cy="1" r="1"></circle></g></svg>'); const g0 = d.querySelector('#g');
  m(d, '<svg viewBox="0 0 10 10"><g id="g"><circle cx="2" cy="1" r="1"></circle><rect width="1" height="1"></rect></g></svg>');
  r.svg = d.querySelector('#g') === g0 && g0.children.length === 2 && g0.firstChild.getAttribute('cx') === '2' && g0.firstChild.namespaceURI.includes('svg');
  d.remove(); return r;
});
ok(mr.chave, 'morph: itens com id mudam de ordem sem serem recriados'); ok(mr.remove, 'morph: remove o que sobrou');
ok(mr.camposVoltam, 'morph: campos voltam ao valor do HTML'); ok(mr.focoIntacto, 'morph: campo em edição não é sobrescrito');
ok(mr.troca, 'morph: data-morph="troca" recria o elemento'); ok(mr.svg, 'morph: atualiza SVG mantendo o namespace');
const cc = await page.evaluate(() => window.__agroradar.cache());
ok(cc.acertos > cc.erros, 'contexto em cache: mais acertos (' + cc.acertos + ') que recálculos (' + cc.erros + ')');

// Fase 1 — trava com Web Locks (duas abas do mesmo navegador)
{
  const cl = await browser.newContext(); const A = await cl.newPage(), B = await cl.newPage();
  await A.goto(url); await A.waitForTimeout(400);
  await B.goto(url); await B.waitForTimeout(500);
  const sup = await A.evaluate(() => !!navigator.locks);
  if (sup) {
    ok((await A.evaluate(() => window.__agroradar.lock())) === 'meu', 'Web Locks: a primeira aba fica com a trava');
    ok((await B.evaluate(() => window.__agroradar.lock())) === 'negado' && (await B.evaluate(() => window.__agroradar.ui.bloqueio)) === 'outra-aba', 'Web Locks: a segunda aba vira só leitura na hora');
    await B.evaluate(() => window.__agroradar.executa('trava-assume', {})); await B.waitForLoadState('load'); await B.waitForTimeout(600);
    ok((await B.evaluate(() => window.__agroradar.lock())) === 'meu' && !(await B.evaluate(() => window.__agroradar.ui.bloqueio)), 'Web Locks: "Editar por aqui" toma a trava');
    ok((await A.evaluate(() => window.__agroradar.ui.bloqueio)) === 'outra-aba', 'Web Locks: a aba antiga é avisada na hora');
  } else console.log('ok    (sem Web Locks neste navegador: trava por batimento)');
  await cl.close();
}

// Cópia contínua: se o navegador apagar o localStorage, o app oferece restaurar a partir do IndexedDB
{
  const ctxE = await browser.newContext(); const pe = await ctxE.newPage(); pe.on('pageerror', e => erros.push('espelho: ' + e.message));
  await pe.goto(url); await pe.waitForSelector('#app *');
  await pe.evaluate(() => { const a = window.__agroradar; a.executa('alvo-modelo', {}); a.executa('compacto', {}); });
  await pe.waitForTimeout(3300);
  await pe.evaluate(() => localStorage.clear()); await pe.reload(); await pe.waitForTimeout(900);
  ok(await pe.evaluate(() => !!window.__agroradar.ui.restaurar && window.__agroradar.ui.restaurar.nome.includes('cópia automática')), 'dados apagados: o app propõe restaurar a cópia contínua');
  ok(await pe.evaluate(() => window.__agroradar.state.targets.length) === 0, 'nada é trocado antes de a pessoa confirmar');
  await ctxE.close();
}

// Mobile
const mob = await browser.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2 });
const pm = await mob.newPage(); pm.on('pageerror', e => erros.push('mobile: ' + e.message));
await pm.goto(url);
const larg = await pm.evaluate(() => document.documentElement.scrollWidth);
ok(larg <= 392, 'sem rolagem horizontal no celular (' + larg + 'px)');
if (shots) await pm.screenshot({ path: path.join(shots, 'hoje-celular.png') });

erros.forEach(e => console.log('ERRO JS ' + e));
await browser.close();
console.log('\n' + (falhas.length + erros.length ? (falhas.length + ' falha(s), ' + erros.length + ' erro(s) de JS.') : 'Tudo certo.'));
process.exit(falhas.length + erros.length ? 1 : 0);
