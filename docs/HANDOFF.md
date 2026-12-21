# Nota de passagem — leia isto primeiro

Atualizada ao fim de cada sessão. Plano completo: doc "AgroRadar 7 — plano de arquitetura e design para iPhone".

## Onde estamos
- Versão 6.7.0. **Fases 0 e 1 concluídas**. Repositório: SFC-HNRQ/agroradar (público). Dados pessoais ficam só no estado do usuário (Você → Seu perfil); `npm run check` barra nomes e identificadores pessoais no código.
- Decisões do usuário: Windows; GitHub sim; web app instalado também no PC; demais decisões seguem as recomendações do plano (5 abas, notificações depois, fonte pixel só nos números do jogo).

## Como começar uma sessão sem gastar tokens
1. Ler este arquivo e `docs/MAPA.md` (mapa do código gerado). Não abrir módulos inteiros sem necessidade.
2. `npm run all` → build, dados, testes unitários, fumaça e mapa do código.
3. `npm run iphone` → uma linha por tela com largura, alvos de toque, fonte de campos e tempo. O nome entre parênteses é o elemento que estoura a largura.
4. Para ver telas: `node tests/iphone.mjs --capturas` grava `dist/iphone/*.png`; abra só as que falharam.

## Portões de iPhone
- Orçamentos em `tests/orcamento-iphone.json`. Hoje o modo estrito só reprova erros de JavaScript: a lista `estritas` está vazia.
- Na Fase 3, cada tela corrigida entra em `estritas` e passa a reprovar o envio se piorar.
- No GitHub Actions o mesmo teste roda também com WebKit (motor do Safari).

## Fase 1 (motor fluido) — concluída em 6.7.0
- `src/ui/morph.js` (atualização incremental), `src/ui/cache-ctx.js` (contexto em cache), View Transitions na troca de aba, Web Locks em `src/ui/trava.js`. Testes novos no `tests/smoke.mjs`.
- Troca de aba nas telas pesadas (Estudar, Cursos, Mapa) segue acima de 50 ms em CPU 4×: é peso de DOM, não de redesenho. Resolver na Fase 3 (telas menores, listas sob demanda).

## Próximo passo: Fase 2 (maquetes)
- Maquetes estáticas das 5 telas no tamanho do iPhone 12, claro e escuro, com tokens (cores, tipo, espaçamento) e ícones em pixel art. Precisa da aprovação do usuário antes da Fase 3 (casca mobile: 5 abas, folhas inferiores, alvos de 44 pt, áreas seguras).

## Publicar (quando o GitHub estiver pronto)
Ver `docs/PUBLICAR.md`.
