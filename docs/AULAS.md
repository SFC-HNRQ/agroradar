# Como escrever uma aula

Arquivos: `src/data/aulas/<assunto>.js` (legislacao, agua, qualidade, poluicao, solo, geo, dados, campo, publico, gerais). O app liga a aula ao tópico pelo campo `ids`. O modelo dos dados está em `docs/DADOS.md`.

1. Abra a norma no site oficial e confira artigo por artigo. Se não abrir, não escreva a aula.
2. Procure mudança recente e ação no STF. Conte em `atencao` o que mudou, com o ano.
3. Fonte nova entra primeiro em `src/data/fontes.js`: `t` título, `c` nome curto, `o` órgão, `k` tipo, `u` link, `e` aviso. Lei federal leva também `n`, o endereço no Congresso (`lei:1997-01-08;9433`).
4. Preencha: `id`, `ids`, `min`, `conferido`, `ideia`, `blocos`, `tabela` (opcional), `atencao`, `caso` e `fontes` (`[['lei-9433', 'o que ler']]`).
5. Questão: `{ n, p: pergunta, a: [4 alternativas], c: posição da certa, x: por que está certa, f: fonte, l: lugar na fonte, b }`. Sem `b`, a resposta está escrita na fonte. `b: 'a'` é conhecimento da área; `b: 'r'` é conta ou dedução. Se a fonte oficial recusa robô, ponha em `v` uma segunda fonte aberta e, se leu o artigo, o dia em `m`.
6. `n` é para sempre. Questão nova ganha o próximo número, e número de questão retirada não volta. Depois: `GRAVA_IDS=1 node --test tests/fontes.test.mjs`.
7. Ponha em `tools/fontes-trechos.mjs` um pedaço curto da fonte (4 palavras ou mais) que sustente a resposta.
8. Envie para uma branch `conferir-algo`: o robô abre as fontes e grava o que achou. No log, "NÃO ACHOU" mostra o texto parecido. Para procurar antes de escrever, crie `tools/procura.json` (o formato está no topo da busca, em `tools/fontes.mjs`) com frases e links candidatos. Nesse modo o robô só mostra o que achou e não grava. Apague o arquivo depois.
9. Varie a posição da certa e não deixe que ela seja sempre a mais comprida. Não escreva "letra B" no comentário.
10. `npm run all`.

`codigo` (opcional): `{ titulo, texto }`, com linhas curtas. Teste o código antes, se der.

Vencem mais rápido: valores de licitação (todo 1º de janeiro, na aula `licita`), drones (prova teórica da Anac em 01/01/2027 e revisão da Portaria 298 do Mapa), coleção do MapBiomas (agosto), cotas do Earth Engine, preços da cobrança (todo ano), limites de uso insignificante do Estado, Resolução CONAMA 430 (em revisão), licenciamento (ações no STF), regulamentação do SBCE (aula `clima`), Conama 506 (aula `ar`) e NBR 10004 (aula `residuos`).

## Novo simulado de edital
1. Leia o edital na fonte: total de questões, blocos, mínimos, pesos, duração e conteúdo.
2. Em `src/data/editais.js`, copie um dos editais reais e troque os dados. `n` das matérias soma o total, e o de cada bloco também.
3. Ligue cada matéria só a tópicos que têm aula. O que não tiver vai para `fora`.
4. Cada aula tem de 5 a 30 questões. Matéria com muitas questões na prova (como português) precisa de mais.
