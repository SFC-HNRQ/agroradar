# Dados do AgroRadar: o que existe, as regras e o que ainda incomoda

Revisão crítica feita na 7.15.0. A base estava no caminho certo em duas coisas e errada em cinco.

## O que estava certo e fica
- **Conteúdo separado do usuário.** Aulas, vagas, fontes e editais são arquivos do código. O que é da pessoa (notas, acertos, plano) fica no aparelho e na cópia do gist. Um nunca grava no outro.
- **Sem servidor.** O app é um arquivo só, abre sem internet e não tem conta para vazar. Um banco na nuvem traria custo, login e risco, e hoje não resolveria nenhum problema real.
- **Tudo validado antes de publicar.** `npm run check` e os testes recusam link vazio, tópico que não existe e conta que não fecha.

## O que estava errado e foi corrigido na 7.15.0
| Problema | Tamanho | Conserto |
| --- | --- | --- |
| Questão sem fonte, com o rótulo "Conceito de..." | 97 de 286 (34%) | Toda questão tem fonte com link, ou diz que é conta ou dedução |
| Fonte escrita como texto solto, sem link, com 67 grafias | 189 questões | Registro único em `src/data/fontes.js`; o resto usa o id |
| Id da questão vinha da posição na lista: inserir uma no meio trocaria o histórico de acertos | todas | Número fixo `n` em cada questão, travado por `tests/questoes-ids.json` |
| Vagas em três listas e um remendo por cima | 94 vagas | Lista única em `src/data/vagas/`, um arquivo por categoria |
| "Verificado" com link só para a página inicial da instituição | 24 vagas | Viraram hipótese; o check agora recusa |

Outras correções: aulas organizadas por assunto (antes, por versão em que foram feitas); quatro fontes que pediam login da USP e quatro que não abriam foram trocadas por material aberto; o leitor de `robots.txt` tratava `/*algo` como "proibido tudo" e deixava de conferir sites que permitem.

## As peças
| O quê | Onde | Chave | Aponta para |
| --- | --- | --- | --- |
| Fonte | `src/data/fontes.js` | id (`lei-9433`) | link, órgão, tipo e, em lei federal, `n` (endereço no Congresso) |
| Situação da fonte | `src/data/fontes-estado.js` | id da fonte | escrito pelo robô, nunca à mão |
| Trecho que prova | `tools/fontes-trechos.mjs` | `aula:n` | texto curto da fonte |
| Aula e questão | `src/data/aulas/<assunto>.js` | `id` e `n` | tópicos e fontes |
| Tópico | `src/data/topics.js` | id | campo do mapa |
| Edital | `src/data/editais.js` | id | vaga, tópicos e fonte |
| Vaga | `src/data/vagas/<categoria>.js` | id | campos do mapa e, se houver, fonte |
| Curso | `src/data/cursos.js` | id | área |
| Estado da pessoa | `localStorage`, `agroradar_state_v6` | ids acima | só guarda ids, nunca cópia do conteúdo |

## Regras
1. Id publicado não muda e não é reaproveitado. Conteúdo que sai deixa o número vago.
2. Nada ensina ou pergunta sem fonte do registro. Exceção: conta ou dedução, marcada com `b: 'r'`.
3. Fonte oficial que recusa robô continua sendo a fonte. `v` aponta uma segunda fonte, aberta, onde o robô confirma o trecho; `m` é o dia em que alguém leu o artigo ou a seção à mão. Trabalho de aluno só entra em `v`, nunca como fonte principal.
4. `b: 'a'` é conhecimento da área, com material para conferir. Sem `b`, a resposta está escrita na fonte, e `l` diz onde.
5. "Verificado" exige página da própria vaga ou edital. Na dúvida, hipótese.
6. O robô não inventa nem corrige conteúdo. Ele diz o que achou.
7. Nada pessoal nestes arquivos: o repositório é público.

## O robô das fontes
`tools/fontes.mjs`, toda terça e à mão (Actions, Conferir fontes). Abre cada link, lê a página ou o PDF, procura o trecho e compara leis com a última leitura. Se o texto de uma lei muda, o app e a página de fontes avisam. Depois de reler a aula: `node tools/fontes.mjs --relido lei-9433`. Um dia ruim do site não apaga a leitura boa, que vale por 21 dias.
Limites, ditos sem rodeio:
- Achar o trecho prova que a frase existe. Não prova que a questão está bem feita.
- O Planalto recusa robô. As leis são lidas na base do Congresso (normas.leg.br), que libera. Algumas só têm lá o texto original, e mudança posterior pode faltar.
- CETESB (manual de áreas contaminadas) e Ibama recusam robô. As questões que dependem deles têm uma segunda fonte aberta ou foram lidas à mão, com a data.
- "Assunto achado" quer dizer que a fonte abre e trata do tema, mas o trecho procurado tem menos de quatro palavras. É a prova mais fraca, e o próximo alvo.

## O que ainda incomoda, e quando mexer
| Ponto | Por que não agora | Quando |
| --- | --- | --- |
| O app inteiro é um HTML de 1,1 MB | Abre em menos de 1 s no teste e funciona sem internet | Ao passar de 1,3 MB, as aulas viram arquivo à parte |
| Salários do Mapa sem fonte | São faixas de mercado, e não há tabela oficial | O app já avisa que é estimativa. Se virar decisão, trocar por pesquisa com data |
| 57 vagas em hipótese | Dependem de edital ou anúncio que ainda não saiu | O Radar avisa quando a página muda |
| `map-data.js` e `map-novos.js` são duas partes do mesmo mapa | Funciona e é testado | Na próxima mudança grande do mapa |
| Tipos dos dados só conferidos em teste | Os testes pegam o erro antes de publicar | Sessão 3 do plano (tipos com `tsc`) |
| Um só revisor de conteúdo | Aula nenhuma foi lida por professor da área | Se for usar para prova, peça a alguém da área para ler as mais importantes |
