# Nota de passagem — leia isto primeiro

Atualizada ao fim de cada sessão. Plano completo: doc "AgroRadar 7 — plano de arquitetura e design para iPhone".

## Onde estamos
- Versão 6.6.0. **Fase 0 (fundação) concluída**. Repositório: SFC-HNRQ/agroradar (público). Dados pessoais ficam só no estado do usuário (Você → Seu perfil); `npm run check` barra nomes e identificadores pessoais no código.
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

## Próximo passo: Fase 1 (motor fluido)
- Trocar `app.innerHTML = ...` em `src/main.js` (render) por atualização só do que mudou (Idiomorph copiado para `src/ui/` ou morph próprio; decidir por teste de tempo).
- Guardar o contexto calculado por versão do estado (hoje `ctxAtual = null` a cada render).
- Transição de vista nas trocas de aba; trava entre abas com Web Locks.
- Portão: troca de tela < 50 ms no `npm run iphone` em todas as rotas.

## Publicar (quando o GitHub estiver pronto)
Ver `docs/PUBLICAR.md`.
