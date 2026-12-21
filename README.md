# AgroRadar 6

Assistente pessoal de carreira: oportunidades, editais, estudo, calendário e mapa de campos, tudo integrado.
Arquivo único, sem servidor e sem internet: abra `dist/agroradar.html` com duplo clique.

## Comandos
- `node tools/build.mjs`  gera `dist/agroradar.html`
- `node tools/check.mjs`  confere EOF, tamanho de arquivo, sintaxe e integridade dos dados
- `node --test tests/*.test.mjs`  testes do núcleo (12)
- `node tests/smoke.mjs`  teste no navegador (precisa de Playwright)
- Tudo: `npm run all`

## Estrutura
- `src/core` lógica pura (testada): store, srs, mastery, score, planner, agenda, graph, ics, ctx, util
- `src/data` catálogo, mapa, tópicos, editais
- `src/views` telas; `src/ui` sprites, kit, panzoom; `src/actions.js` ações; `src/main.js` ligação
- Regras do empacotador: só `import { a } from` e `export function|const`; nomes de topo únicos; cada arquivo termina com `/* EOF:nome */`; máximo 400 linhas (dados isentos).

## Atalhos
1–6 abas · `/` buscar · `n` nova meta · Esc fecha painel

## Novidades da 6.2
Caixa de oportunidades (Alvos → Caixa), Quadro (Alvos → Quadro), calendário em grade, Mapa com 5 modos, busca rápida (Ctrl+K). Ver `docs/CHANGELOG.md`.
Fluxo de vagas: copie o prompt da Caixa → cole na sua IA com o anúncio → cole o JSON → confira no link oficial → "Conferida". Para levar ao catálogo: exporte as novidades e rode `npm run merge -- arquivo.json`.
