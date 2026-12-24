// dados.js — aulas de estatística, R e gráficos. Formato em docs/AULAS.md; fontes só pelo id de fontes.js.
export const AULAS_DADOS = [
{ id: 'estat', ids: ['dados-ambientais.estatistica-descritiva-e-inferenci'], min: 8, conferido: '2026-12-23',
  ideia: 'A estatística descritiva resume o que você mediu. A inferencial diz o quanto dá para estender isso ao que você não mediu.',
  blocos: [
    ['Resumir', [
      '**Média:** soma dividida pelo número. Um valor extremo a puxa.',
      '**Mediana:** o valor do meio. Aguenta extremos, e por isso é boa para chuva, renda e coliformes.',
      '**Desvio padrão:** quanto os dados se espalham.',
      '**Coeficiente de variação:** desvio dividido pela média, em %. Serve para comparar coisas de unidades diferentes.']],
    ['Estender', [
      '**Erro padrão** = desvio padrão ÷ raiz do número de amostras. Mede a incerteza da média.',
      '**Intervalo de 95%** ≈ média ± 2 erros padrão. Com poucas amostras, use a tabela t.',
      '**Valor p:** a chance de ver uma diferença desse tamanho, ou maior, **se não houvesse diferença nenhuma**.']]],
  tabela: { titulo: 'Qual teste usar', cab: ['Pergunta', 'Teste'], linhas: [['Dois grupos são diferentes?', 'Teste t'], ['Três ou mais grupos?', 'Análise de variância, depois Tukey'], ['Duas medidas andam juntas?', 'Correlação ou regressão'], ['Contagens por categoria?', 'Qui-quadrado'], ['Dados muito tortos e poucos?', 'Teste não paramétrico']] },
  atencao: [
    'p de 0,03 **não** quer dizer 97% de chance de o tratamento funcionar.',
    'Não achar diferença não prova que são iguais. Pode ter faltado amostra.',
    'Diferença significativa pode ser pequena demais para valer o custo. Mostre o tamanho dela.',
    'Correlação não é causa. Sorvete e afogamento sobem juntos no verão.'],
  caso: ['Em 36 amostras de solo, a média de fósforo foi 20 mg/dm³ e o desvio padrão, 12. Qual é o intervalo de 95% para a média?', 'De 16 a 24, em números redondos. O erro padrão é 12 ÷ 6 = 2, e dois erros padrão são 4. Para estreitar pela metade, seriam precisas 144 amostras.'],
  fontes: [['embrapa-estat', 'livro aberto, com exemplos'], ['ime-pvalor', 'teste de hipóteses e valor p']],
  questoes: [
    { n: 1, p: 'Cinco chuvas deram 5, 6, 7, 8 e 94 mm. Qual medida representa melhor o conjunto?',
      a: ['A média, 24 mm', 'A soma, 120 mm', 'A mediana, 7 mm', 'O máximo, 94 mm'], c: 2,
      x: 'Um único valor puxou a média para onde não há dado nenhum.', f: 'embrapa-estat', l: 'medidas de posição', b: 'a' },
    { n: 2, p: 'Desvio padrão de 10 e 25 amostras. O erro padrão da média é:',
      a: ['2', '10', '0,4', '250'], c: 0,
      x: 'Conta: 10 ÷ raiz de 25.', f: 'embrapa-estat', l: 'erro padrão da média' },
    { n: 3, p: 'Valor p de 0,04 significa que:',
      a: ['há 96% de chance de o tratamento ser mesmo bom.', 'a diferença é grande.', 'o experimento tem 4% de erro.', 'o resultado seria raro se não houvesse diferença.'], c: 3,
      x: 'Ele fala dos dados, supondo que não há efeito.', f: 'ime-pvalor', l: 'nível descritivo ou valor P' },
    { n: 4, p: 'Para comparar a produtividade média de quatro adubos, use:',
      a: ['três testes t seguidos', 'análise de variância', 'só o desvio padrão', 'qui-quadrado'], c: 1,
      x: 'Vários testes t aumentam a chance de achar diferença por acaso.', f: 'embrapa-estat', l: 'análise de variância' },
    { n: 5, p: 'Quer reduzir o erro padrão pela metade. Precisa de quantas vezes mais amostras?',
      a: ['2', '3', '4', '10'], c: 2,
      x: 'O erro cai com a raiz do número de amostras.', f: 'embrapa-estat', l: 'erro padrão da média', b: 'r' }] },

{ id: 'rdados', ids: ['dados-ambientais.r-importacao-e-limpeza-de-dados'], min: 8, conferido: '2026-12-23',
  ideia: 'A maior parte da análise é arrumar a tabela. Em R isso vira um roteiro que você roda de novo quando chega dado novo.',
  blocos: [
    ['Tabela arrumada', [
      'Cada **coluna** é uma variável. Cada **linha**, uma observação. Cada **célula**, um valor.',
      'Meses espalhados em 12 colunas? **pivot_longer()** transforma em uma coluna "mês" e uma "valor".']],
    ['As funções do dia a dia', [
      '**read_csv()** lê arquivo com vírgula. **read_csv2()** lê o padrão brasileiro: ponto e vírgula, com vírgula no decimal.',
      '**filter()** escolhe linhas. **select()** escolhe colunas.',
      '**mutate()** cria ou muda coluna.',
      '**group_by()** com **summarize()** resume por grupo.',
      'O sinal **|>** quer dizer "e depois".']]],
  codigo: { titulo: 'De um arquivo diário para a chuva de cada mês', texto: `library(tidyverse)

chuva <- read_csv2("chuva.csv", na = c("", "NA", "-999"))

por_mes <- chuva |>
  mutate(data = dmy(data)) |>
  group_by(ano = year(data), mes = month(data)) |>
  summarize(
    total   = sum(mm, na.rm = TRUE),
    faltas  = sum(is.na(mm)),
    .groups = "drop"
  )

write_csv(por_mes, "chuva_por_mes.csv")` },
  atencao: [
    '**Nunca edite o arquivo original.** Leia, arrume no código e salve outro.',
    'Falha costuma vir disfarçada: −999, 9999, traço ou zero. Avise no argumento **na**, ou a média vira lixo.',
    'Uma letra perdida no meio transforma a coluna inteira em texto. Veja os tipos com **glimpse()** logo depois de ler.',
    'Conte as falhas de cada mês. Um total baixo pode ser só dia sem leitura.'],
  caso: ['mean(chuva$mm) devolveu NA. O que houve, e como resolver?', 'Há pelo menos um valor faltando, e o R avisa em vez de inventar. Use mean(chuva$mm, na.rm = TRUE), mas antes conte as falhas com sum(is.na(chuva$mm)) para saber se a média ainda faz sentido.'],
  fontes: [['r4ds-importar', 'livro aberto (em inglês)'], ['r4ds-arrumar', 'pivot_longer e pivot_wider'], ['r4ds-faltantes', 'NA e códigos como 99'], ['r4ds-transformar', 'mutate']],
  questoes: [
    { n: 1, p: 'Um arquivo usa ponto e vírgula e vírgula decimal. Qual função lê direto?',
      a: ['read_csv()', 'read_csv2()', 'write_csv()', 'glimpse()'], c: 1,
      x: 'É o formato que o Excel em português costuma salvar.', f: 'r4ds-importar', l: 'read_csv2' },
    { n: 2, p: 'Em uma tabela arrumada, cada linha é:',
      a: ['uma variável', 'um gráfico', 'um arquivo', 'uma observação'], c: 3,
      x: 'As variáveis ficam nas colunas.', f: 'r4ds-arrumar', l: 'tidy data' },
    { n: 3, p: 'Qual função cria uma coluna nova?',
      a: ['mutate()', 'filter()', 'select()', 'library()'], c: 0,
      x: 'filter() trabalha com linhas, e select(), com colunas que já existem.', f: 'r4ds-transformar', l: 'mutate' },
    { n: 4, p: 'A estação grava −999 quando falha. Se você não avisar o R:',
      a: ['ele troca por zero.', 'ele apaga a linha.', 'a média fica absurda.', 'nada muda.'], c: 2,
      x: 'O número entra na conta como se fosse chuva.', f: 'r4ds-faltantes', l: 'valores fixos no lugar do vazio' },
    { n: 5, p: 'Por que arrumar no código, e não na planilha?',
      a: ['Porque a planilha não abre CSV.', 'Porque o R é mais bonito que o Excel.', 'Porque fica mais difícil de copiar.', 'Porque dá para repetir e conferir.'], c: 3,
      x: 'Daqui a seis meses, o roteiro ainda conta o que foi feito.', f: null, b: 'r' }] },

{ id: 'graficos', ids: ['dados-ambientais.visualizacao-de-dados', 'comunicacao-agro.visualizacao-de-dados-em-graficos'], min: 6, conferido: '2026-12-23',
  ideia: 'Um bom gráfico responde a uma pergunta em cinco segundos. Escolha a forma pela pergunta e tire tudo o que não ajuda.',
  blocos: [
    ['Antes de desenhar', [
      'Escreva a mensagem em uma frase. Ela é o **título**: "A vazão caiu 30% em dez anos" diz mais que "Vazão por ano".',
      'Pergunte quem vai ler e o que essa pessoa precisa decidir.']],
    ['O que não pode faltar', [
      'Título, nome dos eixos com **unidade**, fonte e período dos dados.',
      'Barra começa no **zero**, porque o olho compara o comprimento.',
      'Linha pode começar em outro valor, se isso estiver claro.']],
    ['Cor', [
      'Use uma cor para o que importa e cinza para o resto.',
      'Não dependa só de vermelho e verde: quem tem **daltonismo** não separa. Escreva o rótulo junto.']]],
  tabela: { titulo: 'Qual gráfico usar', cab: ['Você quer mostrar', 'Use'], linhas: [['Mudança no tempo', 'Linha'], ['Comparação entre categorias', 'Barra, em ordem de tamanho'], ['Relação entre duas medidas', 'Pontos (dispersão)'], ['Como os dados se espalham', 'Histograma ou boxplot'], ['Partes de um todo, com 2 ou 3 partes', 'Pizza'], ['Diferença entre lugares', 'Mapa']] },
  codigo: { titulo: 'Chuva por mês, em R', texto: `library(tidyverse)

por_mes <- read_csv("chuva_por_mes.csv")

ggplot(por_mes, aes(x = factor(mes), y = total)) +
  geom_col(fill = "#2F7D4F") +
  facet_wrap(~ ano) +
  labs(
    title   = "Quase toda a chuva cai entre outubro e março",
    x       = "Mês",
    y       = "Chuva (mm)",
    caption = "Fonte: ANA, Hidroweb"
  ) +
  theme_minimal()` },
  atencao: [
    'Dois eixos verticais no mesmo gráfico fazem qualquer coisa parecer relacionada. Faça dois gráficos.',
    'Efeito 3D distorce o tamanho. Nunca use em relatório técnico.',
    'Pizza com oito fatias não se lê. Troque por barra.'],
  caso: ['Um relatório mostra barras de 96 e 98 sacas com o eixo começando em 95. O que o leitor entende, e como corrigir?', 'Que uma é o triplo da outra, quando a diferença é de 2%. Comece o eixo no zero ou troque as barras por pontos com o valor escrito.'],
  fontes: [['ibge-graficos', 'quando usar cada um'], ['enap-graficos', 'eixos'], ['sbc-graficos', 'cores e daltonismo']],
  questoes: [
    { n: 1, p: 'Para mostrar a vazão de um rio em 30 anos, use:',
      a: ['pizza', 'linha', 'mapa', 'barra em 3D'], c: 1,
      x: 'Linha mostra tendência no tempo.', f: 'enap-graficos', l: 'gráfico de linha' },
    { n: 2, p: 'Por que a barra deve começar no zero?',
      a: ['Porque o zero é obrigatório por lei.', 'Porque economiza tinta.', 'Porque o olho compara o comprimento.', 'Porque o programa exige.'], c: 2,
      x: 'Cortar o eixo exagera a diferença.', f: 'sbc-graficos', l: 'item 6.4, eixo a partir do zero' },
    { n: 3, p: 'Qual título ajuda mais o leitor?',
      a: ['A outorga cresceu 40% em cinco anos', 'Gráfico 3', 'Dados de outorga', 'Outorga por ano no Estado, 2021 a 2026'], c: 0,
      x: 'Ele entrega a conclusão, e o gráfico comprova.', f: null, b: 'r' },
    { n: 4, p: 'Um mapa usa só verde e vermelho para bom e ruim. O problema é:',
      a: ['gastar muita cor.', 'ficar parecido com semáforo.', 'imprimir devagar.', 'excluir quem tem daltonismo.'], c: 3,
      x: 'Some rótulo, forma ou outra cor.', f: 'sbc-graficos', l: 'cores e daltonismo' },
    { n: 5, p: 'Para ver se adubo e produtividade andam juntos, use:',
      a: ['pontos (dispersão)', 'pizza', 'linha do tempo', 'tabela sem gráfico'], c: 0,
      x: 'Cada ponto é um talhão, e a nuvem mostra a relação.', f: 'enap-graficos', l: 'gráfico de dispersão' }] }
];
/* EOF:dados */
