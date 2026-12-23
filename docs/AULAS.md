# Como escrever uma aula

Arquivos: `src/data/aulas-leis.js`, `src/data/aulas-campo.js` e `src/data/aulas-agua.js`. O app liga a aula ao tópico pelo campo `ids`.

1. Abra a norma no site oficial (Planalto, Câmara, CONAMA, Ibama, ANA, CETESB, IBGE, Embrapa) e confira artigo por artigo. Se não abrir, não escreva a aula.
2. Procure mudança recente e ação no STF. Conte em `atencao` o que mudou, com o ano.
3. Preencha: `id`, `ids`, `min`, `conferido`, `ideia` (uma ou duas frases), `blocos`, `tabela` (opcional), `atencao`, `caso` (pergunta e resposta) e `fontes` (nome, endereço https, o que ler).
4. Cinco questões: `[enunciado, [4 alternativas], posição da certa, por que está certa, artigo]`. Varie a posição da certa e não deixe que ela seja sempre a mais comprida. Não escreva "letra B" no comentário.
5. Não mude a ordem de questões já publicadas: o histórico do usuário usa a posição. Para trocar uma, acrescente outra no fim.
6. `npm run all`. Os testes de `tests/aulas.test.mjs` recusam aula sem fonte, tópico inexistente, alternativa repetida e gabarito viciado.

Vencem mais rápido: preços da cobrança (todo ano), limites de uso insignificante do Estado, Resolução CONAMA 430 (em revisão) e licenciamento (ações no STF).
