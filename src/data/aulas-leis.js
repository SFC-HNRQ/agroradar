// aulas-leis.js — aulas de legislação ambiental. As normas foram conferidas no texto oficial na data de `conferido`; ver docs/AULAS.md.
// Questão: [enunciado, alternativas, posição da correta, comentário, artigo]. Em texto, **assim** vira negrito.
const PLAN = 'https://www.planalto.gov.br/ccivil_03/';

export const AULAS_LEIS = [
{ id: 'licenca', ids: ['licenciamento-fiscal.licenciamento-ambiental-lc-140-201'], min: 8, conferido: '2026-12-23',
  ideia: 'Quem usa recurso natural ou pode poluir precisa de licença, e um único ente decide: União, Estado ou Município.',
  blocos: [
    ['Quem licencia (LC 140/2011)', [
      '**Um só ente** licencia cada empreendimento. Os outros podem opinar, mas a opinião não obriga (art. 13).',
      '**União:** obra em dois ou mais Estados ou na fronteira com outro país, no mar territorial, em terra indígena, em unidade de conservação federal (menos APA), militar ou nuclear (art. 7º, XIV).',
      '**Município:** impacto local, conforme a lista do conselho estadual, e unidade de conservação municipal, menos APA (art. 9º, XIV).',
      '**Estado:** o que sobra (art. 8º, XIV). Em São Paulo, o órgão é a CETESB.']],
    ['Supletiva ou subsidiária', [
      '**Supletiva:** um ente substitui o outro. Exemplo: o Município não tem órgão capacitado nem conselho, e o Estado assume (art. 15).',
      '**Subsidiária:** um ente ajuda o outro, e só quando é chamado (art. 16).']],
    ['Prazos que caem em prova', [
      'O órgão perdeu o prazo? A licença **não** sai por silêncio. O que se abre é a atuação supletiva (art. 14, § 3º).',
      'A renovação se pede com **120 dias** de antecedência. Assim, a licença fica prorrogada até a decisão (art. 14, § 4º).']]],
  tabela: { titulo: 'Os tipos de licença (Lei 15.190/2025)', cab: ['Licença', 'Para quê', 'Validade'], linhas: [
    ['LP', 'Aprova o local e a concepção, no planejamento', '3 a 6 anos'], ['LI', 'Autoriza a obra', '3 a 6 anos'], ['LO', 'Autoriza o funcionamento', '5 a 10 anos'],
    ['LAU', 'Tudo em uma etapa', '5 a 10 anos'], ['LAC', 'Adesão a condições que o órgão já fixou', '5 a 10 anos'], ['LOC', 'Regulariza quem opera sem licença', '5 a 10 anos'], ['LAE', 'Empreendimento estratégico', '5 a 10 anos']] },
  atencao: [
    'Material anterior a 2026 está desatualizado: a Lei 15.190/2025 vale desde 04/02/2026 e já foi alterada pelas Leis 15.269 e 15.300, de 2025.',
    'As ADIs 7913, 7916 e 7919 questionam essa lei no STF. Antes da prova, veja se houve decisão.',
    'Cultivo agrícola e pecuária extensiva, semi-intensiva ou intensiva de pequeno porte dispensam licença se o imóvel estiver regular, ou se regularizando, no CAR (art. 9º). Derrubar vegetação nativa continua pedindo autorização.'],
  caso: ['Uma estrada nova vai passar por São Paulo e Minas Gerais. Quem licencia?', 'A União, pelo Ibama, porque a obra passa por dois Estados (LC 140, art. 7º, XIV, e). São Paulo e Minas podem se manifestar, sem obrigar o Ibama a seguir.'],
  fontes: [['Lei Complementar 140/2011', PLAN + 'leis/lcp/lcp140.htm', 'arts. 7º a 9º e 13 a 17'], ['Lei 15.190/2025, licenciamento', PLAN + '_ato2023-2026/2025/lei/l15190.htm', 'arts. 3º a 9º e 22']],
  questoes: [
    ['Uma indústria vai se instalar em uma Área de Proteção Ambiental (APA) federal, com impacto em um só Estado. A APA, sozinha, leva o licenciamento para a União?', ['Sim, toda unidade de conservação federal é do Ibama.', 'Não: a APA é exceção, e valem os outros critérios da lei.', 'Sim, desde que o Município também concorde com isso.', 'Não, porque atividade dentro de APA dispensa licença.'], 1, 'A lei dá à União as unidades de conservação federais, exceto as APAs.', 'LC 140/2011, art. 7º, XIV, d'],
    ['O órgão ambiental não decidiu o pedido de licença dentro do prazo. O que acontece?', ['A licença é considerada concedida.', 'O pedido é arquivado e precisa ser refeito.', 'O empreendedor pode operar por 120 dias.', 'Nada é concedido, mas outro ente pode atuar no lugar.'], 3, 'O atraso não gera aprovação tácita. Ele abre a competência supletiva.', 'LC 140/2011, art. 14, § 3º'],
    ['Com que antecedência mínima se pede a renovação para a licença ficar prorrogada até a decisão?', ['30 dias', '60 dias', '120 dias', '180 dias'], 2, 'São 120 dias antes do vencimento, na LC 140 e na Lei 15.190.', 'LC 140/2011, art. 14, § 4º'],
    ['Pela Lei 15.190/2025, a Licença por Adesão e Compromisso (LAC) cabe para atividade de:', ['pequeno ou médio porte e baixo ou médio potencial poluidor.', 'qualquer porte, desde que o empreendedor assine o termo.', 'grande porte, quando o projeto é declarado estratégico.', 'pequeno porte dentro de terra indígena homologada.'], 0, 'Porte e potencial poluidor precisam caber na faixa ao mesmo tempo. A lei ainda lista onde a LAC é proibida.', 'Lei 15.190/2025, art. 22'],
    ['Qual é a diferença entre atuação supletiva e subsidiária?', ['Supletiva é da União; subsidiária é do Município.', 'Na supletiva um ente substitui o outro; na subsidiária, ajuda.', 'Supletiva vale para multa; subsidiária vale para licença.', 'As duas são iguais, e a lei usa os nomes como sinônimos.'], 1, 'A subsidiária depende de pedido do ente responsável. A supletiva ocorre quando falta órgão, conselho ou decisão.', 'LC 140/2011, art. 2º, II e III']] },

{ id: 'eia', ids: ['licenciamento-fiscal.eia-rima-e-estudos-ambientais'], min: 7, conferido: '2026-12-23',
  ideia: 'O EIA é o estudo técnico completo. O RIMA conta o resultado em linguagem que qualquer pessoa entende.',
  blocos: [
    ['Quando e quem faz', [
      'É exigido quando a atividade pode causar **significativa degradação**, antes da Licença Prévia (Lei 15.190, art. 19).',
      'Quem faz é uma equipe habilitada, com responsabilidade técnica registrada (art. 34). Quem paga é o **empreendedor** (art. 53).',
      'Há pelo menos **uma audiência pública** antes da decisão, com o EIA e o RIMA disponíveis 45 dias antes (art. 40).']],
    ['As quatro partes do EIA (CONAMA 1/1986, art. 6º)', [
      '**Diagnóstico** da área de influência: meio físico, meio biológico e meio socioeconômico.',
      '**Análise dos impactos** do projeto e das alternativas: positivos e negativos, diretos e indiretos, temporários e permanentes, cumulativos.',
      '**Medidas mitigadoras** dos impactos negativos.',
      '**Programa de acompanhamento** e monitoramento.']],
    ['Duas regras que mais caem (art. 5º)', [
      'O estudo compara todas as alternativas de tecnologia e de local, inclusive a de **não fazer** o projeto.',
      'A área de influência sempre considera a **bacia hidrográfica**.']]],
  atencao: [
    'Mitigar é diminuir o impacto. Compensar é dar algo em troca do que não dá para evitar.',
    'A Licença Prévia com EIA tem até 10 meses de análise. Com outros estudos, 6 meses (Lei 15.190, art. 47).',
    'Nem todo licenciamento pede EIA. Para impacto menor existem estudos mais simples.'],
  caso: ['O EIA de uma barragem analisou só o terreno da obra. O que está errado?', 'A área de influência. Ela inclui quem é afetado de forma direta e indireta, e tem de considerar a bacia hidrográfica (CONAMA 1/1986, art. 5º, III).'],
  fontes: [['Resolução CONAMA 1/1986', 'https://conama.mma.gov.br/?option=com_sisconama&task=arquivo.download&id=745', 'arts. 5º, 6º e 9º'], ['Lei 15.190/2025, licenciamento', PLAN + '_ato2023-2026/2025/lei/l15190.htm', 'arts. 19, 34, 40 e 47']],
  questoes: [
    ['Qual destas alternativas o EIA é obrigado a comparar com o projeto?', ['A de menor custo de construção.', 'A que gera mais empregos na cidade.', 'A de não executar o projeto.', 'A que usa só tecnologia nacional.'], 2, 'A hipótese de não fazer é o ponto de comparação de todas as outras.', 'CONAMA 1/1986, art. 5º, I'],
    ['Quem paga o Estudo de Impacto Ambiental?', ['O empreendedor.', 'O órgão licenciador.', 'O Ministério Público.', 'O fundo municipal de meio ambiente.'], 0, 'O custo do estudo é de quem quer a licença.', 'Lei 15.190/2025, art. 53'],
    ['Flora e fauna entram em qual parte do diagnóstico ambiental?', ['Meio físico', 'Meio socioeconômico', 'Programa de monitoramento', 'Meio biológico'], 3, 'O meio físico trata de solo, água, ar e clima. O socioeconômico, de uso do solo, população e patrimônio.', 'CONAMA 1/1986, art. 6º, I'],
    ['Sobre a audiência pública do EIA, na Lei 15.190/2025:', ['é opcional e só ocorre se o prefeito pedir.', 'ocorre pelo menos uma vez, antes da decisão sobre a Licença Prévia.', 'acontece depois da Licença de Operação, para prestar contas.', 'substitui o RIMA quando a comunidade é pequena.'], 1, 'A consulta vem antes da decisão, quando ainda dá para mudar o projeto.', 'Lei 15.190/2025, art. 40'],
    ['Um impacto pequeno que se soma ao de outros empreendimentos vizinhos é chamado de:', ['reversível', 'temporário', 'cumulativo', 'benéfico'], 2, 'O EIA tem de mostrar as propriedades cumulativas e sinérgicas dos impactos.', 'CONAMA 1/1986, art. 6º, II']] },

{ id: 'sancoes', ids: ['licenciamento-fiscal.infracoes-e-sancoes-ambientais-lei'], min: 8, conferido: '2026-12-23',
  ideia: 'A mesma conduta pode gerar três respostas ao mesmo tempo: sanção do órgão ambiental, processo criminal e obrigação de reparar o dano.',
  blocos: [
    ['O que é e quem autua', [
      'É toda ação ou omissão que viola as regras de uso, proteção e recuperação do ambiente (Lei 9.605, art. 70).',
      'Autuam os órgãos ambientais do Sisnama e as Capitanias dos Portos.']],
    ['As sanções mais cobradas', [
      '**Advertência:** infração leve, com multa de até R$ 1.000 (Decreto 6.514, art. 5º).',
      '**Multa simples:** de R$ 50 a R$ 50 milhões (Lei 9.605, art. 75).',
      '**Multa diária:** quando a infração continua no tempo. Para de correr com a regularização.',
      '**Embargo, apreensão, demolição e suspensão** da atividade também estão na lista do art. 72.']],
    ['Quem repete paga mais', [
      'Nova infração em até 5 anos: multa em **triplo** se for a mesma, em **dobro** se for outra (Decreto 6.514, art. 11).']]],
  tabela: { titulo: 'O processo federal, passo a passo', cab: ['Etapa', 'Prazo'], linhas: [['Defesa', '20 dias da ciência do auto'], ['Alegações finais', '10 dias após a instrução'], ['Julgamento', '30 dias (atraso não anula)'], ['Pagar ou recorrer', '5 dias para pagar com 30% de desconto; 20 dias para recorrer']] },
  atencao: [
    'Converter a multa em serviço ambiental dá desconto de 35% a 60%, mas **não paga o dano**: a reparação continua devida (Decreto 6.514, arts. 141 e 143).',
    'O órgão tem 5 anos para apurar. Processo parado por mais de 3 anos é arquivado (art. 21).',
    'Desde 2024, incêndio em vegetação nativa custa R$ 10.000 por hectare (art. 58-A), e descumprir embargo vai de R$ 10 mil a R$ 10 milhões (art. 79).',
    'Estados e Municípios têm processo próprio. Confira os prazos do órgão que autuou.'],
  caso: ['Um produtor teve uma multa por desmatamento confirmada em julgamento. Dois anos depois, é autuado por poluir um córrego, com multa de R$ 10.000. Quanto vai pagar?', 'R$ 20.000. A infração é outra e aconteceu dentro de 5 anos, então a multa nova dobra. Se fosse desmatamento de novo, triplicaria.'],
  fontes: [['Decreto 6.514/2008, texto compilado', PLAN + '_ato2007-2010/2008/decreto/d6514compilado.htm', 'arts. 3º a 11, 113 a 129 e 139 a 148'], ['Lei 9.605/1998', PLAN + 'leis/l9605.htm', 'arts. 70 a 76']],
  questoes: [
    ['Qual é a faixa geral da multa ambiental na Lei 9.605/1998?', ['De R$ 500 a R$ 5 milhões', 'De R$ 1.000 a R$ 10 milhões', 'De R$ 5.000 a R$ 100 milhões', 'De R$ 50 a R$ 50 milhões'], 3, 'O regulamento detalha o valor de cada infração dentro dessa faixa.', 'Lei 9.605/1998, art. 75'],
    ['Autuado por um órgão federal, em quantos dias você pode apresentar defesa?', ['20 dias', '5 dias', '10 dias', '45 dias'], 0, 'São 20 dias contados da ciência do auto de infração.', 'Decreto 6.514/2008, art. 113'],
    ['Repetir a mesma infração ambiental dentro de cinco anos leva a multa a ser aplicada em:', ['valor igual, com advertência', 'dobro', 'triplo', 'dez vezes o valor'], 2, 'O triplo vale para a mesma infração. O dobro vale para infração diferente.', 'Decreto 6.514/2008, art. 11'],
    ['Sobre converter a multa em serviços ambientais, é correto dizer que:', ['quita também o dano causado pela infração.', 'não dispensa de reparar o dano causado.', 'vale até para infração que causou morte de pessoa.', 'pode ser pedida a qualquer momento, mesmo na cobrança.'], 1, 'A conversão troca a multa por serviço. O dano é outra obrigação, devida por inteiro.', 'Decreto 6.514/2008, arts. 139 a 143'],
    ['A advertência é a sanção para:', ['infração de menor lesividade, com multa de até R$ 1.000.', 'qualquer infração cometida pela primeira vez.', 'desmatamento de até um hectare em área protegida.', 'quem confessa a infração antes do julgamento.'], 0, 'O que define é a gravidade, medida pelo valor da multa, e não ser a primeira vez.', 'Decreto 6.514/2008, art. 5º']] },

{ id: 'florestal', ids: ['licenciamento-fiscal.codigo-florestal-lei-12-651-12'], min: 8, conferido: '2026-12-23',
  ideia: 'APP protege um lugar sensível, como beira de rio e nascente. Reserva Legal protege uma porcentagem do imóvel rural.',
  blocos: [
    ['Outras APPs do art. 4º', [
      '**Nascente perene:** raio de 50 m.',
      '**Lago natural:** 100 m na zona rural (50 m se tiver até 20 ha) e 30 m na zona urbana.',
      '**Encosta** com mais de 45°, **altitude** acima de 1.800 m e **manguezal** inteiro.',
      '**Topo de morro** com 100 m ou mais de altura e inclinação média acima de 25°.',
      '**Vereda:** 50 m a partir do solo brejoso. **Borda de chapada:** 100 m.']],
    ['Reserva Legal mínima (art. 12)', [
      'Na Amazônia Legal: **80%** em floresta, **35%** em cerrado e **20%** em campos gerais.',
      'No resto do país: **20%**.']],
    ['O que pode', [
      'Mexer em APP só por utilidade pública, interesse social ou baixo impacto (art. 8º).',
      'A Reserva Legal pode ter manejo sustentável, com a vegetação de pé (art. 17).',
      'Quem desmatou APP tem de recompor, e a obrigação **passa para quem compra** o imóvel (art. 7º).']]],
  tabela: { titulo: 'APP na beira de rio', cab: ['Largura do rio', 'Faixa em cada margem'], linhas: [['Menos de 10 m', '30 m'], ['10 a 50 m', '50 m'], ['50 a 200 m', '100 m'], ['200 a 600 m', '200 m'], ['Mais de 600 m', '500 m']] },
  atencao: [
    'A faixa se mede da borda da calha do leito regular, e não de onde chega a cheia.',
    'Rio que seca em parte do ano (intermitente) tem APP. O que só corre durante a chuva (efêmero) não tem.',
    '**22 de julho de 2008** é a data que separa a área rural consolidada, com regras mais brandas de recomposição.',
    'O STF julgou vários pontos deste Código (ADC 42 e ADIs 4.901, 4.902, 4.903 e 4.937). Leia o resumo da decisão antes da prova.'],
  caso: ['Um sítio tem um córrego de 6 m de largura e uma nascente perene. Quais são as APPs?', '30 m em cada margem do córrego e raio de 50 m na nascente. Se o uso for anterior a 22/07/2008, a faixa a recompor pode ser menor (art. 61-A).'],
  fontes: [['Lei 12.651/2012, Código Florestal', PLAN + '_ato2011-2014/2012/lei/l12651.htm', 'arts. 3º, 4º, 7º, 8º, 12 e 17']],
  questoes: [
    ['Um rio tem 120 m de largura. Qual é a faixa de APP em cada margem?', ['30 m', '50 m', '100 m', '200 m'], 2, 'Rio de 50 a 200 m de largura tem faixa de 100 m.', 'Lei 12.651/2012, art. 4º, I'],
    ['Um imóvel rural fica em área de floresta na Amazônia Legal. Qual é a Reserva Legal mínima, em regra?', ['80%', '50%', '35%', '20%'], 0, 'O 35% é para cerrado na Amazônia Legal. O 20% é para campos gerais e para o resto do país.', 'Lei 12.651/2012, art. 12'],
    ['Qual data separa a área rural consolidada?', ['5 de outubro de 1988', '25 de maio de 2012', '31 de dezembro de 2017', '22 de julho de 2008'], 3, 'Ocupação anterior a 22/07/2008 pode seguir as regras especiais de recomposição.', 'Lei 12.651/2012, art. 3º, IV'],
    ['A faixa de APP de um rio é medida a partir:', ['do ponto mais alto que a cheia alcança.', 'da borda da calha do leito regular.', 'do eixo central do rio.', 'da cerca mais próxima da margem.'], 1, 'O leito regular é a calha por onde a água corre normalmente ao longo do ano.', 'Lei 12.651/2012, art. 4º, I'],
    ['Alguém compra uma fazenda com APP desmatada pelo dono anterior. O comprador:', ['não responde, pois não foi ele quem desmatou.', 'responde só se sabia do desmatamento.', 'assume a obrigação de recompor a vegetação.', 'pode manter o uso por mais vinte anos.'], 2, 'A obrigação acompanha o imóvel quando ele muda de dono.', 'Lei 12.651/2012, art. 7º, § 2º']] },

{ id: 'car', ids: ['sig-car.car-sicar-app-e-reserva-legal'], min: 8, conferido: '2026-12-23',
  ideia: 'O CAR é o cadastro eletrônico obrigatório de todo imóvel rural. Mostra onde ficam APP, Reserva Legal e área em uso, mas não prova quem é o dono.',
  blocos: [
    ['O que entra no cadastro (art. 29)', [
      'Dados do proprietário ou possuidor e do imóvel.',
      'Planta com o perímetro, a vegetação nativa, as APPs, as áreas consolidadas e a Reserva Legal. É aqui que o SIG entra.']],
    ['Para que serve', [
      'É **condição para aderir ao PRA**, o programa que regulariza o passivo (art. 59).',
      'O banco exige o CAR para dar **crédito agrícola** (art. 78-A).',
      'Reserva Legal registrada no CAR dispensa a averbação no cartório (art. 18).']],
    ['O caminho da regularização', [
      'Inscrição no CAR, análise do órgão e notificação.',
      'O dono tem **1 ano** para pedir adesão ao PRA e assina um termo de compromisso.',
      'Cumprido o termo, as multas antigas são convertidas em serviço ambiental (art. 59, § 5º).']],
    ['Falta Reserva Legal? (art. 66)', [
      'Dá para **recompor** em até 20 anos (um décimo a cada 2 anos), **deixar regenerar** ou **compensar** em outra área do mesmo bioma.',
      'Imóvel de até 4 módulos fiscais: vale a vegetação que existia em 22/07/2008 (art. 67).']]],
  tabela: { titulo: 'Beira de rio em área consolidada: quanto recompor (art. 61-A)', cab: ['Tamanho do imóvel', 'Faixa'], linhas: [['Até 1 módulo fiscal', '5 m'], ['Mais de 1 até 2', '8 m'], ['Mais de 2 até 4', '15 m'], ['Mais de 4', '20 a 100 m, conforme o PRA']] },
  atencao: [
    'Inscrito não quer dizer aprovado. O dado é declarado pelo dono, e o órgão ainda analisa.',
    'Para ter direito ao PRA, a lei pediu inscrição até 31/12/2023 (acima de 4 módulos) ou 31/12/2025 (até 4 módulos). Veja se saiu nova prorrogação (art. 29, § 4º).',
    'A APP pode contar dentro da Reserva Legal, desde que não sirva para abrir área nova (art. 15).'],
  caso: ['Um imóvel de 3 módulos fiscais tem pasto até a beira do córrego desde 1995. Quanto recompor?', '15 m em cada margem: o uso é anterior a 22/07/2008 e o imóvel tem entre 2 e 4 módulos. Sem uso consolidado, seriam os 30 m do art. 4º.'],
  fontes: [['Lei 12.651/2012, Código Florestal', PLAN + '_ato2011-2014/2012/lei/l12651.htm', 'arts. 15, 29, 59, 61-A, 66 e 67'], ['Decreto 7.830/2012, Sicar e PRA', 'https://planalto.gov.br/CCIVIL_03/_Ato2011-2014/2012/Decreto/D7830.htm', 'arts. 5º a 9º']],
  questoes: [
    ['Sobre o Cadastro Ambiental Rural, é correto dizer que:', ['é obrigatório e não serve como prova de propriedade.', 'é opcional para quem tem menos de 4 módulos fiscais.', 'substitui a escritura quando o órgão aprova.', 'só vale para imóvel com área desmatada.'], 0, 'É um registro ambiental. Quem prova a propriedade é a matrícula no cartório.', 'Lei 12.651/2012, art. 29'],
    ['Um imóvel de 1 módulo fiscal tem uso consolidado na beira de um córrego. Quantos metros precisa recompor?', ['30 m', '15 m', '8 m', '5 m'], 3, 'Até 1 módulo são 5 m. A faixa cresce com o tamanho do imóvel.', 'Lei 12.651/2012, art. 61-A, § 1º'],
    ['Depois de notificado pelo órgão, o dono tem quanto tempo para pedir adesão ao PRA?', ['30 dias', '1 ano', '2 anos', '20 anos'], 1, 'O prazo de 1 ano conta da notificação, depois que o órgão valida o cadastro.', 'Lei 12.651/2012, art. 59, § 2º'],
    ['Para compensar Reserva Legal em outro lugar, a área precisa:', ['ficar no mesmo município e ser do mesmo dono.', 'ser maior que a área que falta, em qualquer bioma.', 'ter a mesma extensão e ficar no mesmo bioma.', 'estar plantada com pelo menos metade de exóticas.'], 2, 'Em outro Estado, ela ainda precisa estar em área definida como prioritária.', 'Lei 12.651/2012, art. 66, § 6º'],
    ['Quando a APP pode ser contada dentro da Reserva Legal?', ['Sempre, sem nenhuma condição.', 'Só em imóvel com mais de 4 módulos fiscais.', 'Nunca, porque são áreas com funções diferentes.', 'Quando não abre área nova, está conservada e há CAR.'], 3, 'A APP continua com a proteção dela, mesmo quando entra na conta.', 'Lei 12.651/2012, art. 15']] },

{ id: 'crimes', ids: ['pericia-ambiental.lei-9605-crimes-ambientais', 'policia-defesa.lei-de-crimes-ambientais-lei-9-605'], min: 8, conferido: '2026-12-23',
  ideia: 'A Lei 9.605/1998 pune pessoas e empresas que lesam o ambiente. As penas sobre animais e sobre operar sem licença ficaram maiores em 2025 e 2026.',
  blocos: [
    ['Regras gerais', [
      'Quem sabe do crime, podia impedir e não impede também responde, como diretor, gerente e técnico (art. 2º).',
      'A **empresa** responde quando o crime vem de decisão de quem a representa e em benefício dela. Isso não livra as pessoas (art. 3º).',
      'A **ação penal é pública incondicionada:** o Ministério Público não depende de queixa (art. 26).']]],
  tabela: { titulo: 'Os crimes que mais aparecem', cab: ['Conduta', 'Pena'], linhas: [
    ['Matar, caçar ou vender animal silvestre sem autorização (art. 29)', 'Reclusão de 2 a 5 anos e multa'], ['Maus-tratos a cães e gatos (art. 32, § 1º-A)', 'Reclusão de 2 a 5 anos e multa'], ['Incêndio em floresta ou outra vegetação (art. 41)', 'Reclusão de 2 a 4 anos e multa'],
    ['Poluição que afeta a saúde ou mata animais (art. 54)', 'Reclusão de 1 a 4 anos e multa'], ['Obra ou atividade sem licença (art. 60)', 'Detenção de 6 meses a 2 anos, multa ou as duas'], ['Servidor que dá licença contra as normas (art. 67)', 'Detenção de 1 a 3 anos e multa'], ['Laudo ou estudo falso, até por omissão (art. 69-A)', 'Reclusão de 3 a 6 anos e multa']] },
  atencao: [
    'A Lei 15.587/2026 mudou o art. 29 e parte do art. 32. Resumo antigo ainda fala em detenção de 6 meses a 1 ano para caça.',
    'A Lei 15.190/2025 aumentou a pena de operar sem licença e acabou com a forma culposa do art. 67: agora só com intenção.',
    'A prova cobra a lei vigente na data que o edital indicar. Procure essa data antes de decorar penas.'],
  caso: ['Um consultor assina um estudo que esconde uma nascente para a obra ser aprovada. Isso é crime?', 'Sim. Estudo, laudo ou relatório falso ou enganoso no licenciamento é crime, inclusive por omissão (art. 69-A). Por isso, na dúvida, o laudo registra o que não foi possível verificar.'],
  fontes: [['Lei 9.605/1998, texto atualizado', PLAN + 'leis/l9605.htm', 'arts. 2º, 3º, 26, 29, 32, 41, 54, 60, 67 e 69-A']],
  questoes: [
    ['A diretoria manda despejar resíduo no rio para economizar. Quem pode ser punido pelo crime?', ['Só o funcionário que abriu a válvula.', 'Só a empresa, porque foi ela quem lucrou.', 'A empresa e também as pessoas que participaram.', 'Ninguém, se a multa administrativa já foi paga.'], 2, 'A responsabilidade da empresa não exclui a das pessoas físicas.', 'Lei 9.605/1998, art. 3º'],
    ['Nos crimes da Lei 9.605/1998, a ação penal é:', ['pública incondicionada.', 'privada, movida por quem sofreu o dano.', 'pública, mas depende de representação da vítima.', 'cabível só depois do fim do processo administrativo.'], 0, 'O Ministério Público pode agir sem esperar queixa de ninguém.', 'Lei 9.605/1998, art. 26'],
    ['Depois da Lei 15.190/2025, operar atividade poluidora sem licença tem pena de:', ['reclusão de 3 a 9 anos e multa.', 'detenção de 6 meses a 2 anos, multa ou as duas.', 'detenção de 1 a 6 meses, multa ou as duas.', 'multa administrativa, sem punição penal.'], 1, 'Um a seis meses era a pena antiga. A lei nova ainda prevê aumento quando a atividade exigia EIA.', 'Lei 9.605/1998, art. 60'],
    ['Apresentar no licenciamento um estudo ambiental enganoso, até por omissão:', ['é só falta ética, julgada pelo conselho profissional.', 'gera apenas a devolução do estudo para correção.', 'só é crime se a obra chegar a ser construída.', 'é crime previsto na própria Lei 9.605.'], 3, 'O art. 69-A alcança estudo, laudo e relatório falso ou enganoso.', 'Lei 9.605/1998, art. 69-A'],
    ['Com a Lei 15.587/2026, caçar animal silvestre sem autorização passou a ter pena de:', ['detenção de 6 meses a 1 ano e multa.', 'prestação de serviços à comunidade.', 'reclusão de 2 a 5 anos e multa.', 'reclusão de 8 a 12 anos e multa.'], 2, 'A detenção de 6 meses a 1 ano era o texto anterior.', 'Lei 9.605/1998, art. 29']] }
];
/* EOF:aulas-leis */
