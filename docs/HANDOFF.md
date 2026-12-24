# Nota de passagem — leia isto primeiro

Atualizada ao fim de cada sessão. Plano completo: doc "AgroRadar 7 — plano de arquitetura e design para iPhone".

## Onde estamos
- Versão 7.16.0. **Fases 0 a 6 concluídas; plano de melhoria em `docs/PLANO.md` (próxima: sessão 3). Falta conferir no iPhone real.** Repositório: SFC-HNRQ/agroradar (público). Dados pessoais ficam só no estado do usuário (Você → Seu perfil); `npm run check` barra nomes e identificadores pessoais no código.
- Decisões do usuário: Windows; GitHub sim; web app instalado também no PC; demais decisões seguem as recomendações do plano (5 abas, notificações depois, fonte pixel só nos números do jogo).

## Como começar uma sessão sem gastar tokens
1. Ler este arquivo e `docs/MAPA.md` (mapa do código gerado). Não abrir módulos inteiros sem necessidade.
2. `npm run all` → build, dados, testes unitários, fumaça e mapa do código.
3. `npm run iphone` → uma linha por tela com largura, alvos de toque, fonte de campos e tempo. O nome entre parênteses é o elemento que estoura a largura.
4. Para ver telas: `node tests/iphone.mjs --capturas` grava `dist/iphone/*.png`; abra só as que falharam.

## Portões de iPhone
- Orçamentos em `tests/orcamento-iphone.json`. `estritas` (medidas) e `estritasTempo` (tempo de troca) listam as telas que reprovam o envio.
- No GitHub Actions o mesmo teste roda também com WebKit (motor do Safari).

## Fase 1 (motor fluido) — concluída em 6.7.0
- `src/ui/morph.js` (atualização incremental), `src/ui/cache-ctx.js` (contexto em cache), View Transitions na troca de aba, Web Locks em `src/ui/trava.js`. Testes novos no `tests/smoke.mjs`.
- Troca de aba nas telas pesadas (Estudar, Cursos, Mapa) segue acima de 50 ms em CPU 4×: é peso de DOM, não de redesenho. Resolver na Fase 3 (telas menores, listas sob demanda).

## Fase 3 (casca mobile) — feita em 6.8.0, maquetes aprovadas pelo usuário
- 5 abas, Estudar com Trilhas/Cursos/Assuntos/Prática, folha inferior, medidas do iPhone, tokens `--okt/--wnt/--act`. Detalhes em `docs/CHANGELOG.md` e `docs/DECISIONS.md`.
- `npm run iphone --estrito` reprova medidas das 6 telas e tempo acima de 250 ms.
- Pendente: tempo de troca ainda acima de 50 ms em CPU 4× (≈120–230 ms na sandbox, ≈90–130 ms no GitHub). Medir no iPhone 12 de verdade antes de investir mais.
## Fase 4 (web app) — feita em 6.9.0
- `src/web/sw.js` (sem internet), espelho no IndexedDB (`src/ui/snaps.js`, recuperação em `main.js`), `storage.persist`, backup pelo Compartilhar (`backup-compartilha`), selo (`src/ui/selo.js`). `tests/web.mjs` cobre.
## Fase 5 (sincronização) — feita em 7.0.0
- Gist privado cifrado (usuário não usa iCloud). `src/core/merge3.js`, `src/core/cripto-sync.js`, `src/ui/sync.js`, `src/views/sync-card.js`, `src/acoes-sync.js`. Detalhes em `docs/DECISIONS.md`.
- Fase 6 feita na 7.4.0 (papel, dithering, dígitos pixel, Brotinho que pisca, axe-core no CI).

## Publicar (quando o GitHub estiver pronto)
Ver `docs/PUBLICAR.md`.

## Radar vivo (7.1.0)
Feito: `npm run radar`, workflow semanal, painel Radar → Atualizações com animação. Falta: rodar a primeira vez de verdade (Actions → Radar semanal → Run workflow) e conferir `diarios.formatoInesperado`; depois, vínculo curso↔vaga como bloco opcional que abre (pedido do usuário), arte do mapa e Fase 6 (polimento).

## Mapa (7.2.0)
Feito: chão em ilhas de quadradinhos, enfeites, névoa no chão, metrô em 45 graus, zoom por nível. Falta: ver no iPhone real (desempenho da troca para o Mapa), e a Fase 6 (polimento geral).

## 7.5.0 — estado
Feito: prazo com hora (`prazoFechou`/`diasPrazo` em util.js), catálogo de Cursos com busca e paginação, links de cursos no radar (`relatorio.cursos`), `<details>` preservado pelo morph.
Falta: Querido Diário ainda recusa a conexão a partir do GitHub (TLS handshake); testar em iPhone real (sincronização, número no ícone, Mapa); conferir à mão as páginas que barram robô.

## 7.6.0 — estado
10 áreas, 38 campos, 157 tópicos, 94 oportunidades, 9 fontes de notícia, 11 trilhas e 64 cursos. Dados novos do mapa em `src/data/map-novos.js`; leitor de notícias em `tools/noticias-rede.mjs` (lista de feeds no topo). Falta: conteúdo de estudo de verdade para as áreas novas (hoje são só os tópicos), conferir 10 hipóteses e o link quebrado do GE21.

## 7.7.0 — estado
Sessão 1 do plano (`docs/PLANO.md`) feita: busca no celular, abertura pela cópia guardada, cartão de versão nova, consertos. Próxima: sessão 2, calendário assinado. Atenção: o `sw.js` só responde navegação para `/` e `index.html`; outros arquivos do site (o futuro `.ics`) passam direto.
Ao lançar versão: package.json, package-lock.json (2 lugares), `src/data/novidades.js` e CHANGELOG.

## 7.8.0 e 7.9.0 — estado
Sessões 2, 4 e 5 do plano feitas. Avisos: `src/core/avisos.js`, `src/ui/push.js`, `tools/avisos.mjs`; dependem de o usuário colar o código do aparelho nos segredos AVISOS_IPHONE / AVISOS_PC (a API de segredos não é acessível daqui). Estudo: `src/core/{sessao,foco,areas}.js`, `src/views/{sessao,topico,areas,boas-vindas}.js`, `src/acoes-estudo.js`, `src/styles/estudo.css`, testes em `tests/estudo.test.mjs`.
Falta: seis tamanhos de letra; Concursos em até 4 telas; conferir sessão, faixa e aviso no iPhone real; material de estudo de verdade (sessões 6 a 9). A CETESB está em espera a pedido do usuário: não tirar do radar.

## 7.10.0 — estado
Sessões 6 e 7 do plano feitas. Aulas em `src/data/aulas-*.js`, ligação em `src/core/aulas.js`, treino em `src/core/treino.js`, `src/views/{aula,treino}.js`, `src/acoes-treino.js`, testes em `tests/aulas.test.mjs`. Como escrever: `docs/AULAS.md`.
Falta: pacote de água (Lei 9.433, outorga, vazões, balanço hídrico, IQA), pacote de geoprocessamento (QGIS, sensoriamento remoto, NDVI, GEE, MapBiomas, R), tipos e formatação (sessão 3). Conferir de novo as aulas de licenciamento se o STF julgar as ADIs 7913, 7916 e 7919.

## 7.11.0 — estado
Sessão 8 feita (`src/data/aulas-agua.js`). 27 aulas em 29 tópicos de 157. Trilha agua-saneamento 16/16; concurso-ambiental-sp 14/20 (faltam agências reguladoras, licitações e as 4 de áreas contaminadas). Próxima de conteúdo: geoprocessamento e dados (geo-agrodigital está em 2/16).
Revisar em janeiro: preços da cobrança PCJ. O PDF do CONAMA e o da CETESB (Apêndice E de 2022) recusam robô; usar o repositório da CETESB e o Ibama.

## 7.12.0 — estado
Sessão 9 feita (`src/data/aulas-dados.js`). 41 aulas em 44 tópicos de 157. Completas: agua-saneamento e geo-agrodigital. concurso-ambiental-sp está em 14/20: faltam agências reguladoras, licitações (Lei 14.133, serve a 2 tópicos) e as 4 de áreas contaminadas.
Tamanho: o HTML está em ~970 KB (cada aula pesa ~4 KB). Se passar de 1,3 MB, separar as aulas em um arquivo carregado sob demanda, com cópia no service worker.
Falta: rodar o R de verdade e o script do Earth Engine em uma conta; simulado de um edital real; sessão 3 (tipos, formatação, fotos das telas).

## 7.13.0 — estado
`src/data/aulas-gestao.js` criado. 47 aulas em 51 tópicos de 157. Completas: agua-saneamento, geo-agrodigital e concurso-ambiental-sp. Próximas por cobertura: pericia (tem parte), lab-regulatorio (5/16), depois restauracao-florestal e clima-esg.
Janeiro de 2027: trocar os valores de licitação (aula `licita`), os preços da cobrança PCJ e a prova da Anac (aula `drones`).

## 7.14.0 — estado
Simulado de edital: `src/core/prova.js`, `src/views/prova.js`, `src/views/simulado.js`, `src/acoes-sim.js`, testes em `tests/prova.test.mjs`. 161 tópicos, 51 aulas em 55 tópicos, 286 questões.
`src/main.js` está no limite (399 de 400 linhas): a próxima mudança ali pede separar um pedaço.
Prova inteira da CETESB pede 12 de português e há 15: a segunda prova repete a maior parte. Priorizar mais questões de português, resíduos sólidos, mudança do clima e poluição do ar.
Depois de 31/01 e 07/03/2027: guardar os dois editais como histórico e trocar pelos novos.

## 7.15.0 — estado
Leia `docs/DADOS.md` primeiro. Novos: `src/data/fontes.js`, `src/data/aulas/`, `src/data/vagas/`, `src/core/{vagas,vaga-padrao}.js`, `src/views/ref.js`, `tools/{fontes,fontes-trechos,fontes-doc,vagas-lib}.mjs`, `tests/fontes.test.mjs`, `.github/workflows/fontes.yml`. Saíram: `aulas-*.js`, `extra-opps.js` e `RADAR_PATCH`.
164 tópicos, 54 aulas, 329 questões. Para conferir conteúdo novo, use uma branch `conferir-*`.
Falta trocar por trecho literal as questões marcadas "Assunto achado" na página de fontes.
Janeiro de 2027: valores de licitação, preços PCJ, prova da Anac, NBR 10004:2024 em vigor na CETESB e regulamentação do SBCE.

## 7.15.1 — estado
131 fontes, 117 abertas pelo robô. 329 questões: 0 sem conferência, 77 só com o assunto achado. Alguns sites (gov.br, UFRJ, Senado, SBC) às vezes não respondem ao GitHub: rode de novo outro dia antes de trocar a fonte.

