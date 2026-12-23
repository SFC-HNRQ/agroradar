// aulas-agua.js — aulas de recursos hídricos, hidrologia e qualidade da água. Mesmo formato de aulas-leis.js; ver docs/AULAS.md.
const LEI9433 = ['Lei 9.433/1997, texto atualizado', 'https://www2.camara.leg.br/legin/fed/lei/1997/lei-9433-8-janeiro-1997-374778-normaatualizada-pl.html'];
const INDICES = ['CETESB, Índices de Qualidade das Águas', 'https://repositorio.cetesb.sp.gov.br/server/api/core/bitstreams/082c95e3-2e0b-424c-bbec-fab8c4aa8c00/content'];
const CONAMA357A = 'https://www.gov.br/ibama/pt-br/assuntos/fiscalizacao-e-protecao-ambiental/emergencias-ambientais/manchasdeoleo/arquivos/2023/res_conama_357_2005_classificacao_corpos_agua_rtfcda_altrd_res_393_2007_397_2008_410_2009_430_2011.pdf';
const KOIDE = ['ANA, Curvas de permanência e vazões mínimas', 'https://arquivos.ana.gov.br/imprensa/eventosprojetos/20140925_OUsoDeCurvasDePermanenciaVazoesMinimasECurvasDeRecessaoParaQuantificacaoDeFluxosDeBase-SergioKoide.pdf'];
const NURMA = ['ESALQ/USP, balanço hídrico de cidades brasileiras', 'http://www.leb.esalq.usp.br/leb/nurma.html'];

export const AULAS_AGUA = [
{ id: 'pnrh', ids: ['gestao-bacias.politica-nacional-de-recursos-hidr'], min: 7, conferido: '2026-12-23',
  ideia: 'A água é um bem público, limitado e com valor econômico. A lei organiza quem pode usar, quanto e por qual preço, bacia por bacia.',
  blocos: [
    ['Os seis fundamentos (art. 1º)', [
      'A água é **bem de domínio público**.',
      'É recurso **limitado e com valor econômico**.',
      'Na escassez, a prioridade é **consumo humano e dessedentação de animais**.',
      'A gestão garante **usos múltiplos**: cidade, lavoura, indústria, energia, navegação, lazer.',
      'A **bacia hidrográfica** é a unidade de gestão.',
      'A gestão é **descentralizada e participativa**: governo, usuários e comunidades.']],
    ['Os seis instrumentos (art. 5º)', [
      '**Planos** de recursos hídricos.',
      '**Enquadramento** dos rios em classes.',
      '**Outorga** do direito de uso.',
      '**Cobrança** pelo uso.',
      '**Compensação** a municípios.',
      '**Sistema de informações**.']],
    ['De quem é o rio', [
      '**Da União:** passa por mais de um Estado, faz divisa entre Estados ou com outro país.',
      '**Do Estado:** nasce e termina dentro dele. A água subterrânea também é estadual.']]],
  atencao: [
    'A Lei 15.269/2025 mudou objetivos e diretrizes: entraram segurança hídrica e energética e o incentivo a obras de acumulação. Resumo anterior a 2026 não traz isso.',
    'Desde 2017, aproveitar a água da chuva também é objetivo da política (art. 2º, IV).',
    'Irrigação e indústria **não** estão na prioridade da escassez. É a troca que a prova mais faz.'],
  caso: ['Em uma seca forte, a água do rio não dá para a cidade, para o gado e para um pivô de irrigação. Quem vem primeiro?', 'A cidade e o gado: consumo humano e dessedentação de animais têm prioridade (art. 1º, III). A outorga do pivô pode ser suspensa enquanto durar a escassez.'],
  fontes: [[LEI9433[0], LEI9433[1], 'arts. 1º a 5º']],
  questoes: [
    ['Na escassez, a lei dá prioridade a quais usos da água?', ['Consumo humano e irrigação de alimentos', 'Consumo humano e dessedentação de animais', 'Geração de energia e abastecimento', 'Indústria de alimentos e hospitais'], 1, 'A irrigação não entra, mesmo quando produz alimento.', 'Lei 9.433/1997, art. 1º, III'],
    ['Qual é a unidade territorial da gestão da água?', ['O município', 'O Estado', 'O bioma', 'A bacia hidrográfica'], 3, 'A água segue o relevo, e não a divisa política. Por isso a gestão é por bacia.', 'Lei 9.433/1997, art. 1º, V'],
    ['Qual destes é instrumento da Política Nacional de Recursos Hídricos?', ['Outorga do direito de uso', 'Licença de Operação', 'Reserva Legal', 'Zoneamento urbano'], 0, 'Licença, Reserva Legal e zoneamento vêm de outras leis, embora conversem com esta.', 'Lei 9.433/1997, art. 5º'],
    ['Um rio nasce em Minas Gerais e passa por São Paulo. De quem é o domínio?', ['De Minas Gerais, onde nasce', 'De cada município que ele corta', 'Da União', 'Do comitê da bacia'], 2, 'Rio que banha mais de um Estado é da União, e a outorga cabe à ANA, que pode delegar.', 'Constituição, art. 20, III'],
    ['O que a Lei 15.269/2025 incluiu na política?', ['A privatização dos rios estaduais', 'A segurança hídrica e energética', 'O fim da cobrança para a agricultura', 'A gestão por município, no lugar da bacia'], 1, 'Ela mexeu nos objetivos e nas diretrizes. Os fundamentos continuam os mesmos.', 'Lei 9.433/1997, arts. 2º e 3º']] },

{ id: 'comites', ids: ['gestao-bacias.comites-e-agencias-de-bacia', 'regulacao-publica.governanca-de-recursos-hidricos-no'], min: 6, conferido: '2026-12-23',
  ideia: 'O comitê é onde governo, usuários e sociedade decidem sobre a água da bacia. A agência de água é o braço técnico que executa.',
  blocos: [
    ['O que o comitê faz (art. 38)', [
      'Debate e articula quem atua na bacia.',
      'Decide **conflitos em primeira instância** administrativa.',
      '**Aprova o plano** da bacia e acompanha a execução.',
      'Cria os mecanismos de **cobrança** e sugere os valores.']],
    ['Quem tem cadeira (art. 39)', [
      'União, Estados, Municípios, usuários da água e entidades civis da bacia.',
      'Os governos, somados, ficam com **no máximo metade** dos votos.']],
    ['A agência de água (arts. 41 a 44)', [
      'É a secretaria executiva do comitê: faz estudos, cadastro de usuários e balanço hídrico, e elabora o plano.',
      'Só pode ser criada se já existir comitê e se a **cobrança pagar a conta** (art. 43).']]],
  tabela: { titulo: 'Quem faz o quê', cab: ['Órgão', 'Papel'], linhas: [['Conselho Nacional', 'Regras gerais e última instância entre conselhos estaduais'], ['Conselho Estadual', 'Regras no Estado e recurso das decisões dos comitês'], ['Comitê de bacia', 'Decide na bacia'], ['Agência de água', 'Executa e dá apoio técnico'], ['ANA e órgão estadual', 'Concedem outorga e fiscalizam']] },
  atencao: [
    'Comitê **não concede outorga**. Quem concede é a ANA, nos rios da União, ou o órgão do Estado.',
    'O comitê pode atuar em uma bacia inteira, em uma sub-bacia ou em um grupo de bacias vizinhas (art. 37). Exemplo: os Comitês PCJ, dos rios Piracicaba, Capivari e Jundiaí.'],
  caso: ['Duas indústrias disputam a água do mesmo trecho de rio. Quem decide primeiro?', 'O comitê da bacia, que arbitra em primeira instância administrativa (art. 38). Quem discordar recorre ao conselho de recursos hídricos.'],
  fontes: [[LEI9433[0], LEI9433[1], 'arts. 33 a 44']],
  questoes: [
    ['Quem aprova o plano de recursos hídricos da bacia?', ['A agência de água', 'O comitê de bacia', 'A assembleia legislativa', 'O Ministério Público'], 1, 'A agência elabora, e o comitê aprova.', 'Lei 9.433/1997, art. 38, III'],
    ['Nos comitês, os representantes dos governos podem somar no máximo:', ['um quarto dos membros', 'um terço dos membros', 'dois terços dos membros', 'metade dos membros'], 3, 'O limite garante peso para usuários e sociedade civil.', 'Lei 9.433/1997, art. 39, § 1º'],
    ['Qual destas funções não é do comitê?', ['Conceder a outorga de uso', 'Aprovar o plano da bacia', 'Arbitrar conflitos pelo uso', 'Sugerir valores de cobrança'], 0, 'A outorga é ato do poder público: ANA ou órgão estadual.', 'Lei 9.433/1997, arts. 14 e 38'],
    ['O que é preciso para criar uma agência de água?', ['Lei federal própria para cada bacia', 'Pelo menos dez anos de comitê', 'Comitê e cobrança que a sustente', 'Rio que passe por dois Estados'], 2, 'Sem dinheiro garantido pela cobrança, a agência não se mantém.', 'Lei 9.433/1997, art. 43'],
    ['Um conflito pela água dentro da bacia é decidido primeiro:', ['pelo juiz da comarca.', 'pelo comitê de bacia.', 'pelo Conselho Nacional.', 'pela prefeitura onde fica o rio.'], 1, 'É a primeira instância administrativa. Nada impede ir à Justiça.', 'Lei 9.433/1997, art. 38, II']] },

{ id: 'planos', ids: ['gestao-bacias.planos-de-bacia-e-enquadramento'], min: 6, conferido: '2026-12-23',
  ideia: 'O plano de bacia diz quanta água existe, quem usa e o que fazer nos próximos anos. O enquadramento diz que qualidade cada trecho deve ter.',
  blocos: [
    ['O que o plano traz (art. 7º)', [
      '**Diagnóstico** da situação atual.',
      '**Cenários** de crescimento da população e das atividades.',
      '**Balanço** entre a água disponível e a demanda, com os conflitos possíveis.',
      '**Metas**, programas e projetos.',
      '**Prioridades** para outorga e diretrizes para cobrança.',
      'Áreas que precisam de **restrição** de uso.']],
    ['Em que escala (art. 8º)', ['Por bacia, por Estado e para o País. São planos de **longo prazo**.']],
    ['Como o enquadramento é decidido', [
      'A agência de água propõe ao comitê, que encaminha ao conselho de recursos hídricos (art. 44).',
      'As classes vêm da legislação ambiental, hoje a CONAMA 357/2005 (art. 10).',
      'Para enquadrar bem: que uso queremos aqui, como o rio está e quanto custa chegar lá.']]],
  atencao: [
    'Outorga e licença têm de respeitar o plano e a classe do rio. É assim que o papel vira decisão.',
    'Enquadrar numa classe exigente sem plano para tratar esgoto não limpa o rio. A meta precisa de obra e prazo.',
    'No Estado de São Paulo, é o plano da bacia que propõe a vazão de referência para a outorga (Lei estadual 16.337/2016).'],
  caso: ['O comitê quer que um trecho sirva para banho, mas hoje ele recebe esgoto sem tratamento. O que o plano precisa ter?', 'A meta (classe 2, que permite contato primário), metas intermediárias com prazo e o programa de tratamento de esgoto que faz a qualidade chegar lá, com o custo e a fonte do dinheiro.'],
  fontes: [[LEI9433[0], LEI9433[1], 'arts. 6º a 10 e 44'], ['Resolução CONAMA 357/2005, com alterações', CONAMA357A, 'arts. 2º e 38']],
  questoes: [
    ['Os planos de recursos hídricos são feitos em quais escalas?', ['Bacia, Estado e País', 'Município, região e Estado', 'Bioma, bacia e município', 'Só por bacia hidrográfica'], 0, 'Cada escala orienta a outra. A da bacia é a mais próxima do usuário.', 'Lei 9.433/1997, art. 8º'],
    ['Qual item faz parte do conteúdo mínimo do plano?', ['Lista de multas aplicadas na bacia', 'Projeto executivo das barragens', 'Balanço entre oferta e demanda', 'Contrato com a empresa de saneamento'], 2, 'O balanço mostra se vai faltar água, e quando.', 'Lei 9.433/1997, art. 7º'],
    ['As classes usadas no enquadramento são definidas:', ['por cada comitê, do zero.', 'pela agência de água.', 'pelo plano municipal de saneamento.', 'pela legislação ambiental.'], 3, 'O comitê escolhe a classe do trecho, mas a régua é a mesma no país.', 'Lei 9.433/1997, art. 10'],
    ['Quem propõe o enquadramento ao comitê?', ['O Ministério Público', 'A agência de água', 'A câmara municipal', 'O maior usuário da bacia'], 1, 'O comitê avalia e encaminha ao conselho de recursos hídricos.', 'Lei 9.433/1997, art. 44'],
    ['Para que o enquadramento saia do papel, o mais importante é:', ['escolher sempre a classe mais limpa.', 'repetir a classe do rio vizinho.', 'proibir todo uso na bacia.', 'ter meta, prazo e recurso.'], 3, 'Sem isso, a classe vira só uma intenção.', 'CONAMA 357/2005, art. 38']] },

{ id: 'cobranca', ids: ['gestao-bacias.cobranca-pelo-uso-da-agua'], min: 6, conferido: '2026-12-23',
  ideia: 'A cobrança é um preço pelo uso de um bem público. Ela existe para mostrar que a água tem valor e para pagar a recuperação da própria bacia.',
  blocos: [
    ['Para que serve (art. 19)', [
      'Reconhecer que a água tem valor econômico.',
      'Incentivar o **uso racional**.',
      'Juntar dinheiro para os programas do plano da bacia.']],
    ['O que se cobra (arts. 20 e 21)', [
      'Os usos **sujeitos a outorga**: captar, consumir e lançar efluente.',
      '**Captação:** o volume retirado do rio ou do aquífero.',
      '**Consumo:** o que não volta para o rio.',
      '**Lançamento:** a carga poluente, medida em kg de DBO.']],
    ['Para onde vai (art. 22)', [
      'Prioridade para a **bacia onde foi arrecadado**.',
      'O custeio do Sistema fica limitado a **7,5%** do total.']]],
  tabela: { titulo: 'Exemplo real: preços básicos nas Bacias PCJ em 2026, em R$', cab: ['Uso', 'Rio da União', 'Rio paulista'], linhas: [['Captação, por m³', '0,0226', '0,0127'], ['Consumo, por m³', '0,0455', '0,0255'], ['Lançamento, por kg de DBO', '0,2271', '0,1274'], ['Transposição, por m³', '0,0341', 'não há']] },
  atencao: [
    'Cobrança **não é imposto nem conta de água**. A conta de água paga o serviço de tratar e entregar.',
    'O comitê sugere os valores. Nos rios da União a ANA publica o preço, e em São Paulo ele sai em decreto.',
    'O preço básico ainda é multiplicado por coeficientes, conforme o tipo de uso. Confira o valor do ano no site da agência da bacia.'],
  caso: ['Uma indústria capta 100.000 m³ por ano de um rio da União nas Bacias PCJ e devolve 80.000 m³. Sem os coeficientes e sem contar a carga de DBO, quanto paga?', 'R$ 3.170. Captação: 100.000 × 0,0226 = R$ 2.260. Consumo: 20.000 × 0,0455 = R$ 910. Repare como devolver água ao rio diminui a conta.'],
  fontes: [['Agência das Bacias PCJ, valores da cobrança', 'https://agencia.baciaspcj.org.br/instrumento-de-gesto/cobranca-pelo-uso-da-agua/', 'preços e regras do ano'], [LEI9433[0], LEI9433[1], 'arts. 19 a 22']],
  questoes: [
    ['A cobrança pelo uso da água é:', ['um imposto federal sobre propriedades com rio.', 'a tarifa paga à companhia de saneamento.', 'um preço pelo uso de um bem público.', 'uma multa para quem gasta demais.'], 2, 'Por isso ela não segue as regras de tributo e nasce de um pacto no comitê.', 'Lei 9.433/1997, art. 19'],
    ['Na cobrança, "consumo" quer dizer:', ['a água que não volta para o rio.', 'toda a água retirada do rio.', 'a água bebida pelas pessoas.', 'o esgoto lançado sem tratamento.'], 0, 'É a diferença entre o que se capta e o que se devolve.', 'Agência das Bacias PCJ'],
    ['Quais usos podem ser cobrados?', ['Todos, até o de uma caixa d\'água de casa', 'Só os da indústria', 'Só os de quem polui', 'Os sujeitos a outorga'], 3, 'A lei federal liga a cobrança à outorga. Confira a regra da sua bacia.', 'Lei 9.433/1997, art. 20'],
    ['Onde o dinheiro arrecadado deve ser aplicado, com prioridade?', ['No orçamento geral da União', 'Na bacia em que foi gerado', 'Na bacia mais pobre do Estado', 'No fundo nacional de saúde'], 1, 'Quem paga vê o resultado no rio que usa.', 'Lei 9.433/1997, art. 22'],
    ['Uma fábrica passa a tratar melhor o efluente e a devolver mais água. A conta dela:', ['não muda, pois depende só da captação.', 'sobe, porque lança um volume maior.', 'cai, no consumo e na DBO.', 'deixa de existir.'], 2, 'É o incentivo ao uso racional funcionando.', 'Lei 9.433/1997, arts. 19 e 21']] },

{ id: 'chuva', ids: ['outorga-hidrologia.ciclo-hidrologico-e-precipitacao'], min: 6, conferido: '2026-12-23',
  ideia: 'A chuva que cai na bacia evapora, infiltra ou escorre. Entender essa divisão explica a enchente de hoje e a seca de agosto.',
  blocos: [
    ['O caminho da água', [
      '**Interceptação:** parte da chuva para nas folhas e evapora.',
      '**Infiltração:** entra no solo. Alimenta a planta e recarrega o aquífero.',
      '**Escoamento superficial:** corre por cima e chega rápido ao rio. É o que faz a cheia.',
      '**Escoamento de base:** água subterrânea que sai aos poucos no rio. É o que mantém o rio vivo na seca.',
      '**Evapotranspiração:** a volta para a atmosfera, pelo solo e pelas plantas.']],
    ['Medindo a chuva', [
      '**1 mm** de chuva é 1 litro por metro quadrado, ou **10 m³ por hectare**.',
      '**Intensidade** é a chuva pelo tempo, em mm por hora. Chuva forte e curta escorre mais que chuva fina e longa.',
      '**Tempo de retorno:** a chuva de 100 anos tem 1% de chance de acontecer **em cada ano**.']],
    ['O que muda a divisão', [
      'Mata e palhada: mais infiltração, enxurrada menor.',
      'Solo compactado, pasto degradado e asfalto: mais enxurrada, menos recarga.']]],
  tabela: { titulo: 'Tipos de chuva', cab: ['Tipo', 'Como se forma', 'Como é'], linhas: [['Convectiva', 'Ar quente que sobe', 'Forte, curta e local; típica do verão'], ['Frontal', 'Encontro de massas de ar', 'Mais longa e sobre área grande'], ['Orográfica', 'Ar que sobe a serra', 'Frequente na encosta, como na Serra do Mar']] },
  atencao: [
    'Chuva de 100 anos pode cair dois anos seguidos. O número é chance, não calendário.',
    'Rio que seca logo depois da chuva é sinal de pouca infiltração na bacia.'],
  caso: ['Choveram 40 mm em uma área de 5 hectares. Quantos m³ de água caíram? E se 30% escorreu?', '2.000 m³: 40 mm × 10 m³ por hectare × 5 ha. Escorreram 600 m³, e o resto infiltrou, ficou nas plantas ou evaporou.'],
  fontes: [KOIDE.concat('rio, aquífero e escoamento de base'), NURMA.concat('chuva e temperatura mês a mês')],
  questoes: [
    ['Uma chuva de 25 mm em 1 hectare equivale a:', ['25 m³', '250 m³', '2.500 m³', '25.000 m³'], 1, 'Cada milímetro são 10 m³ por hectare.', 'Conceito de hidrologia'],
    ['O que mantém o rio correndo na estação seca?', ['O escoamento superficial', 'A interceptação pelas folhas', 'A evapotranspiração', 'O escoamento de base'], 3, 'É a água que infiltrou meses antes e sai devagar do aquífero.', 'Conceito de hidrologia'],
    ['Uma chuva com tempo de retorno de 50 anos tem qual chance de ocorrer em um ano?', ['2%', '5%', '20%', '50%'], 0, 'A chance anual é 1 dividido pelo tempo de retorno.', 'Conceito de hidrologia'],
    ['Um pasto foi compactado pelo gado. O que aumenta na próxima chuva forte?', ['A infiltração', 'A recarga do aquífero', 'O escoamento superficial', 'A interceptação'], 2, 'Com menos poros grandes, a água não entra e escorre, levando solo junto.', 'Conceito de hidrologia'],
    ['A chuva de verão no fim da tarde, forte e curta, costuma ser:', ['frontal', 'convectiva', 'orográfica', 'ciclônica'], 1, 'O chão aquece o ar, que sobe, esfria e chove ali mesmo.', 'Conceito de meteorologia']] },

{ id: 'vazao', ids: ['outorga-hidrologia.vazoes-de-referencia-q7-10'], min: 7, conferido: '2026-12-23',
  ideia: 'Para repartir a água, conta-se com o que o rio tem na seca, e não na média. A vazão de referência é esse número.',
  blocos: [
    ['As duas mais usadas', [
      '**Q7,10:** a menor vazão média de **7 dias seguidos**, com tempo de retorno de **10 anos**. Em cada ano, a chance de o rio ficar abaixo dela é de 10%.',
      '**Q95:** a vazão que o rio iguala ou supera em **95% do tempo**. Sai da curva de permanência.']],
    ['Como se chega à Q7,10', [
      'Pegue a série de vazões diárias, de preferência com muitos anos.',
      'Em cada ano, ache a menor média de 7 dias seguidos.',
      'Ajuste uma distribuição estatística a esses mínimos e leia o valor de 10 anos.',
      'Sem medição no local, usa-se **regionalização**: estima-se pela área da bacia e pela chuva.']],
    ['Como vira limite', [
      'Em São Paulo, a regra clássica é: se as captações somam mais de **50% da vazão de referência**, a bacia é **crítica** e passa a ter gerenciamento especial.',
      'Cada Estado tem o seu critério. Minas Gerais trabalha com 30% ou 50% da Q7,10. Nos rios da União, vale a regra da ANA.']]],
  atencao: [
    'A Lei paulista 9.034/1994, citada em quase todo material sobre a Q7,10, foi **revogada** pela Lei 16.337/2016. Agora vale a vazão de referência proposta no plano de cada bacia.',
    'A Q7,10 costuma ser **menor** que a Q95. Em São Paulo, ela fica perto da Q98.',
    'Para os rios da União, a referência é a Resolução ANA 236/2024. O antigo "70% da Q95" ainda aparece em apostilas.'],
  caso: ['Um rio tem Q7,10 de 200 L/s e já há 90 L/s outorgados. Pelo critério de 50%, cabe um pedido novo de 20 L/s?', 'Não. Metade de 200 são 100 L/s, e só restam 10. Dá para pedir menos, captar em horário combinado, reservar água da cheia ou buscar outra fonte.'],
  fontes: [KOIDE.concat('Q7,10, Q90 e Q95'), ['Lei paulista 9.034/1994 (revogada)', 'https://www.al.sp.gov.br/repositorio/legislacao/lei/1994/lei-9034-27.12.1994.html', 'arts. 13 e 14, para entender a regra dos 50%'], ['Resolução ANA 236/2024', 'https://www.gov.br/ana/pt-br/legislacao/resolucoes/resolucoes-regulatorias/2024/236', 'outorga em rios da União']],
  questoes: [
    ['A Q7,10 é a menor vazão média de:', ['10 dias, com retorno de 7 anos', '7 meses, com retorno de 10 anos', '7 dias, com retorno de 10 anos', '7 anos, medida em 10 pontos'], 2, 'O 7 são os dias. O 10 é o tempo de retorno, em anos.', 'ANA, vazões mínimas'],
    ['Q95 é a vazão que o rio:', ['iguala ou supera em 95% do tempo.', 'atinge em 95 dias do ano.', 'supera só em 5% do tempo.', 'tem em 95% da sua extensão.'], 0, 'Em 5% do tempo o rio fica abaixo dela.', 'ANA, curva de permanência'],
    ['Por que a outorga usa uma vazão baixa como referência?', ['Porque a vazão média é difícil de medir.', 'Porque a lei proíbe captar na cheia.', 'Para aumentar a arrecadação da cobrança.', 'Para ter água também na seca.'], 3, 'Quem distribui a vazão média deixa o rio sem água nos meses secos.', 'Conceito de gestão da água'],
    ['Um rio paulista tem Q7,10 de 400 L/s. Pela regra dos 50%, a bacia fica crítica quando as captações passam de:', ['40 L/s', '200 L/s', '380 L/s', '400 L/s'], 1, 'Metade de 400. Acima disso, entra o gerenciamento especial.', 'Regra dos 50% da vazão de referência'],
    ['Não existe medição de vazão no local do projeto. O que se usa?', ['A vazão do maior rio do Estado', 'A média de chuva do último mês', 'O valor informado pelo vizinho', 'A regionalização de vazões'], 3, 'Ela estima a vazão a partir da área da bacia, da chuva e de estações vizinhas.', 'ANA, vazões mínimas']] },

{ id: 'balanco', ids: ['outorga-hidrologia.balanco-hidrico'], min: 7, conferido: '2026-12-23',
  ideia: 'Balanço hídrico é a conta da água: o que entra, o que sai e o que fica guardado. No solo, ele diz quando falta e quando sobra.',
  blocos: [
    ['As siglas da conta', [
      '**P:** chuva. **ETP:** quanto a planta perderia se não faltasse água.',
      '**CAD:** quanta água o solo consegue guardar para a planta, em mm.',
      '**ARM:** quanto está guardado agora. **ETR:** quanto a planta perdeu de verdade.',
      '**DEF:** a falta (ETP menos ETR). **EXC:** a sobra, que só existe com o solo cheio.']],
    ['Como ler', [
      'Choveu **mais** que a ETP: o solo enche até a CAD. O que passar vira excedente e alimenta rio e aquífero.',
      'Choveu **menos** que a ETP: a planta tira do solo. Quanto mais seco, mais difícil tirar.',
      'O método mais usado é o de **Thornthwaite e Mather (1955)**.']],
    ['Na bacia inteira', [
      'Chuva = evapotranspiração + vazão do rio, mais ou menos o que mudou no armazenamento.',
      'Em muitos anos, a mudança no armazenamento quase se anula.']]],
  tabela: { titulo: 'Um mês seco, passo a passo (CAD de 100 mm, solo cheio no início)', cab: ['Conta', 'Valor'], linhas: [['Chuva (P)', '30 mm'], ['ETP', '90 mm'], ['P menos ETP', '−60 mm'], ['Água que sobra no solo (ARM)', '55 mm'], ['Água que saiu do solo', '45 mm'], ['ETR: 30 da chuva + 45 do solo', '75 mm'], ['Deficiência: 90 − 75', '15 mm']] },
  atencao: [
    'A CAD não é a chuva do mês. Ela depende do solo e da profundidade da raiz: arenoso guarda menos, argiloso bem estruturado guarda mais.',
    'Balanço com valores médios de muitos anos mostra o clima. Para decidir a irrigação de hoje, use o balanço do período atual.',
    'Chuva alta no mês pode esconder um veranico. Refaça a conta por dez dias.'],
  caso: ['Em janeiro choveram 250 mm, a ETP foi 130 mm e o solo começou cheio. Qual é o excedente?', '120 mm: 250 − 130. Com o solo já na CAD, tudo o que passa da ETP sobra. É essa água que recarrega o aquífero e enche o rio.'],
  fontes: [NURMA.concat('tabelas prontas, com CAD de 100 mm'), ['Embrapa Cerrados, balanço de Planaltina', 'https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1140495/1/Doc-389.pdf', 'exemplo completo com gráfico']],
  questoes: [
    ['CAD, no balanço hídrico, é:', ['a água que o solo guarda para a planta.', 'a chuva total do mês mais chuvoso.', 'a água que evapora de um tanque.', 'a vazão mínima do rio da região.'], 0, 'Depende do tipo de solo e da profundidade das raízes.', 'Thornthwaite e Mather (1955)'],
    ['O excedente hídrico só aparece quando:', ['a temperatura cai.', 'a planta está em floração.', 'o solo já está cheio, na CAD.', 'a chuva é menor que a ETP.'], 2, 'Antes disso, a sobra de chuva vai encher o solo.', 'Thornthwaite e Mather (1955)'],
    ['A ETP do mês foi 120 mm e a ETR foi 85 mm. A deficiência é de:', ['205 mm', '85 mm', '120 mm', '35 mm'], 3, 'Deficiência é ETP menos ETR.', 'Thornthwaite e Mather (1955)'],
    ['Dois solos recebem a mesma chuva. Em qual a planta sofre primeiro no veranico?', ['No argiloso e profundo', 'No arenoso e raso', 'Nos dois ao mesmo tempo', 'No que tem mais palhada'], 1, 'Com CAD menor, a reserva acaba antes.', 'Conceito de física do solo'],
    ['Para decidir a irrigação desta semana, o melhor é um balanço:', ['com a média de 30 anos.', 'feito uma vez por ano.', 'do período atual, dia a dia ou por dez dias.', 'da cidade vizinha, no mês passado.'], 2, 'A média de muitos anos descreve o clima, e não a lavoura de hoje.', 'Conceito de manejo da irrigação']] },

{ id: 'outorga', ids: ['outorga-hidrologia.processo-de-outorga-de-direito-de'], min: 7, conferido: '2026-12-23',
  ideia: 'Outorga é a autorização para usar uma quantidade de água, em um lugar, por um tempo. Ela dá direito de uso, e não a posse da água.',
  blocos: [
    ['O que precisa de outorga (art. 12)', [
      'Captar água de rio, lago ou represa.',
      'Tirar água de **poço**.',
      '**Lançar efluente**, tratado ou não.',
      'Gerar energia e fazer obra que mude o regime do rio, como barragem.']],
    ['O que dispensa', [
      'Pequenos núcleos rurais e **usos insignificantes** (art. 12, § 1º).',
      'No Estado de São Paulo, insignificante é até **25 m³ por dia** de rio e até **15 m³ por dia** de poço.']],
    ['Prazo e perda', [
      'Vale por até **35 anos**, com renovação (art. 16).',
      'Pode ser suspensa se ficar **3 anos seguidos sem uso**, se o usuário descumprir as condições, em calamidade ou para atender uso prioritário (art. 15).']],
    ['Passo a passo', [
      'Descubra de quem é o rio: União ou Estado.',
      'Calcule a demanda e compare com o que está disponível na seca.',
      'Peça ao órgão certo: **ANA** nos rios da União; em São Paulo, a **SP Águas**.',
      'Depois de outorgado, meça e respeite a vazão.']]],
  atencao: [
    'A **SP Águas** é a agência que sucedeu o **DAEE**. As portarias antigas do DAEE continuam sendo citadas.',
    'Dispensa de outorga não é dispensa de cadastro. O uso insignificante também se declara.',
    'Outorga e licença ambiental são pedidos diferentes. Uma obra pode precisar das duas.',
    'Usar água sem outorga dá advertência, embargo ou multa de R$ 100 a R$ 50 milhões (art. 50).'],
  caso: ['Um sítio paulista tira 20 m³ por dia de um córrego estadual. Precisa de outorga? E se fosse de um poço?', 'Do córrego, não: está abaixo de 25 m³ por dia, mas precisa declarar o uso à SP Águas. Do poço, sim: o limite para água subterrânea é de 15 m³ por dia.'],
  fontes: [[LEI9433[0], LEI9433[1], 'arts. 11 a 18, 49 e 50'], ['SP Águas, quem está isento de outorga', 'https://www.daee.sp.gov.br/site/isencaodeoutorga/', 'limites do Estado de São Paulo'], ['Resolução ANA 236/2024', 'https://www.gov.br/ana/pt-br/legislacao/resolucoes/resolucoes-regulatorias/2024/236', 'rios da União']],
  questoes: [
    ['Quem tem outorga é dono da água?', ['Sim, durante o prazo da outorga.', 'Não, tem só o direito de usar.', 'Sim, se o rio nasce no terreno dele.', 'Só quando paga a cobrança em dia.'], 1, 'A água é inalienável. A outorga não vende nada.', 'Lei 9.433/1997, art. 18'],
    ['Qual é o prazo máximo de uma outorga?', ['5 anos', '10 anos', '20 anos', '35 anos'], 3, 'Ela pode ser renovada.', 'Lei 9.433/1997, art. 16'],
    ['Uma outorga ficou três anos seguidos sem ser usada. O que pode acontecer?', ['Ela pode ser suspensa.', 'Ela dobra de volume.', 'Ela passa para o vizinho.', 'Nada, até o fim do prazo.'], 0, 'Água reservada e sem uso impede que outra pessoa produza.', 'Lei 9.433/1997, art. 15, II'],
    ['Lançar efluente tratado em um rio exige outorga?', ['Não, porque já foi tratado.', 'Só se o rio for da União.', 'Sim, é um dos usos da lei.', 'Só em época de seca.'], 2, 'O lançamento ocupa parte da capacidade do rio de diluir.', 'Lei 9.433/1997, art. 12, III'],
    ['Em São Paulo, quem analisa a outorga em rio estadual?', ['A SP Águas', 'A CETESB', 'O Ibama', 'O comitê de bacia'], 0, 'Ela sucedeu o DAEE. A CETESB cuida da licença ambiental.', 'SP Águas']] },

{ id: 'param', ids: ['saneamento-qualidade.parametros-de-qualidade-da-agua'], min: 7, conferido: '2026-12-23',
  ideia: 'Cada parâmetro conta uma parte da história da água. Lidos juntos, eles apontam a origem do problema.',
  blocos: [
    ['DBO e DQO', [
      '**DBO:** oxigênio que os microrganismos gastam para degradar a matéria orgânica em 5 dias, a 20 °C.',
      '**DQO:** oxigênio gasto por um oxidante químico. Pega também o que não é biodegradável, por isso é **maior ou igual** à DBO.',
      'DQO muito acima da DBO sugere efluente industrial, difícil de tratar por via biológica.']],
    ['Como ler o conjunto', [
      'DBO alta, OD baixo e coliformes altos: **esgoto** doméstico.',
      'Turbidez alta depois da chuva: **erosão** na bacia.',
      'Fósforo e nitrogênio altos com água verde: **eutrofização**, por adubo, esgoto ou dejeto animal.',
      'Condutividade que sobe de repente: entrada de sais ou de efluente.']]],
  tabela: { titulo: 'O que cada um mostra', cab: ['Parâmetro', 'O que mede', 'Por que importa'], linhas: [['OD', 'Oxigênio dissolvido', 'Abaixo de 2 a 3 mg/L, muitos peixes morrem'], ['pH', 'Acidez', 'Muda a toxicidade da amônia e dos metais'], ['Turbidez', 'Partículas em suspensão', 'Tira luz e encarece o tratamento'], ['Fósforo', 'Nutriente', 'Costuma ser o que libera a floração de algas'], ['E. coli', 'Contaminação fecal', 'Indica risco de doença'], ['Temperatura', 'Calor', 'Água quente segura menos oxigênio']] },
  atencao: [
    'E. coli é **indicador**: mostra que houve fezes, e com elas pode haver vírus, bactérias e parasitas.',
    'Uma medida isolada engana. O oxigênio muda ao longo do dia: sobe com a luz e cai de madrugada.',
    'Água transparente não é água limpa. Nitrato, agrotóxico e metal não têm cor.'],
  caso: ['Num córrego, a DBO passou de 2 para 18 mg/L, o OD caiu de 7 para 2 e a E. coli disparou, tudo entre dois pontos separados por 500 metros. Qual é a suspeita?', 'Lançamento de esgoto sem tratamento entre os dois pontos. O próximo passo é percorrer o trecho, achar a entrada e coletar logo acima e logo abaixo dela.'],
  fontes: [['Resolução CONAMA 357/2005, com alterações', CONAMA357A, 'arts. 14 a 17, com os limites por classe'], INDICES.concat('como os parâmetros viram índice')],
  questoes: [
    ['Qual combinação aponta para esgoto doméstico?', ['pH neutro e turbidez baixa', 'OD alto e fósforo baixo', 'Temperatura baixa e condutividade baixa', 'DBO alta, OD baixo e E. coli alta'], 3, 'A matéria orgânica consome o oxigênio, e a E. coli mostra a origem fecal.', 'Conceito de qualidade da água'],
    ['Na mesma amostra, a DQO em relação à DBO é:', ['sempre menor.', 'maior ou igual.', 'sempre a metade.', 'sem nenhuma relação.'], 1, 'O oxidante químico ataca o biodegradável e parte do que não é.', 'Conceito de qualidade da água'],
    ['Que nutriente costuma controlar a floração de algas em água doce?', ['Fósforo', 'Cálcio', 'Sódio', 'Ferro'], 0, 'Por isso ele é o alvo principal para conter a eutrofização.', 'CETESB, índice do estado trófico'],
    ['Por que água mais quente preocupa?', ['Porque aumenta a turbidez.', 'Porque elimina a E. coli.', 'Porque segura menos oxigênio.', 'Porque deixa o pH neutro.'], 2, 'E ainda acelera o consumo de oxigênio pelos organismos.', 'Conceito de qualidade da água'],
    ['A E. coli na água indica:', ['excesso de fertilizante.', 'presença de metal pesado.', 'erosão nas margens.', 'contaminação por fezes.'], 3, 'Ela vive no intestino de animais de sangue quente.', 'Conceito de qualidade da água']] },

{ id: 'esgoto', ids: ['saneamento-qualidade.tratamento-de-esgoto-e-efluentes'], min: 7, conferido: '2026-12-23',
  ideia: 'Tratar esgoto é tirar o que é grosso, depois o que decanta, depois o que está dissolvido e, por fim, os nutrientes e os micróbios.',
  blocos: [
    ['As etapas', [
      '**Preliminar:** grade e caixa de areia. Protege as bombas.',
      '**Primário:** decantação. Tira parte dos sólidos.',
      '**Secundário:** microrganismos comem a matéria orgânica. É onde a DBO mais cai. Exemplos: lagoas, reator anaeróbio e lodos ativados.',
      '**Terciário:** tira nitrogênio e fósforo e desinfeta.']],
    ['Lagoa ou lodos ativados?', [
      '**Lagoas:** simples e baratas de operar, mas ocupam muita área. Combinam com cidade pequena e propriedade rural.',
      '**Lodos ativados:** ocupam pouco espaço e tratam muito bem, mas gastam energia e exigem operador.',
      '**Reator anaeróbio:** gasta pouca energia e gera biogás. Precisa de uma etapa depois dele.']],
    ['O lodo', ['Todo tratamento gera **lodo**, que precisa de destino. Tratado e analisado, ele pode ir para o solo agrícola, conforme norma.']]],
  tabela: { titulo: 'Condições para lançar no rio (CONAMA 430/2011)', cab: ['Item', 'Limite'], linhas: [['pH', '5 a 9'], ['Temperatura', 'menos de 40 °C, sem mudar o rio em mais de 3 °C'], ['Sólidos que sedimentam', 'até 1 mL/L em 1 hora'], ['DBO de efluente em geral', 'remover pelo menos 60%'], ['DBO de esgoto sanitário', 'até 120 mg/L, ou remover 60%']] },
  atencao: [
    'Cumprir o limite do efluente não basta: ele também não pode tirar o rio da classe dele.',
    'Misturar água limpa para diluir o efluente antes de lançar é proibido.',
    'O Conama discute uma revisão da Resolução 430. Antes de uma prova ou projeto, veja se a nova já saiu.',
    'O órgão estadual pode exigir mais do que a norma federal.'],
  caso: ['O esgoto entra na estação com DBO de 300 mg/L e sai com 90. Qual é a eficiência? Cumpre a CONAMA 430?', '70%: (300 − 90) ÷ 300. Cumpre a condição da DBO, porque está abaixo de 120 mg/L. Falta conferir se o rio continua dentro da classe depois da mistura.'],
  fontes: [['Resolução CONAMA 430/2011', 'https://conama.mma.gov.br/?option=com_sisconama&task=arquivo.download&id=627', 'arts. 3º, 5º, 16 e 21'], ['Resolução CONAMA 357/2005, com alterações', CONAMA357A, 'classes do rio que recebe']],
  questoes: [
    ['Em qual etapa a DBO mais diminui?', ['Preliminar', 'Primária', 'Secundária', 'Na grade de entrada'], 2, 'São os microrganismos que consomem a matéria orgânica dissolvida.', 'Conceito de tratamento de esgoto'],
    ['A DBO entra com 400 mg/L e sai com 100. A eficiência é de:', ['75%', '25%', '40%', '300%'], 0, 'Conta: (400 − 100) ÷ 400.', 'Conceito de tratamento de esgoto'],
    ['Uma cidade pequena tem muita área e pouco dinheiro para operar. O sistema mais indicado tende a ser:', ['lodos ativados.', 'filtração por membranas.', 'só gradeamento.', 'lagoas de estabilização.'], 3, 'A lagoa troca energia e operador por área.', 'Conceito de tratamento de esgoto'],
    ['Pela CONAMA 430, o pH do efluente lançado deve ficar entre:', ['6 e 7', '5 e 9', '2 e 12', '7 e 10'], 1, 'Fora disso, o efluente precisa ser neutralizado antes.', 'CONAMA 430/2011, art. 16'],
    ['Um efluente dentro dos limites pode ser barrado?', ['Não, o limite já garante o direito.', 'Só se vier de indústria.', 'Sim, se piorar a classe do rio.', 'Só durante a noite.'], 2, 'Valem as duas condições: a do efluente e a do rio.', 'CONAMA 430/2011, art. 5º']] },

{ id: 'limno', ids: ['limnologia-monitoramento.ecossistemas-aquaticos-continentai'], min: 7, conferido: '2026-12-23',
  ideia: 'Rio e lago funcionam de jeitos diferentes. No rio, a água renova. No lago, o que entra fica, e por isso ele sofre mais com nutriente.',
  blocos: [
    ['Rio e lago', [
      '**Lótico:** água corrente, como rio e riacho. A comida vem muito da margem: folha, galho e inseto.',
      '**Lêntico:** água parada, como lago e represa. A base são as algas.',
      '**Represa** fica no meio do caminho: parece rio na entrada e lago perto da barragem.']],
    ['Camadas do lago', [
      'No calor, a água quente fica em cima e a fria embaixo: é a **estratificação térmica**.',
      'O fundo fica sem contato com o ar e pode perder o oxigênio.',
      'Quando esfria ou venta forte, as camadas se misturam, e o que estava no fundo sobe.']],
    ['Eutrofização, em quatro passos', [
      'Chega nutriente demais, sobretudo **fósforo**.',
      'As algas explodem, e a água fica verde.',
      'As algas morrem, e a decomposição **gasta o oxigênio**.',
      'Peixes morrem. Cianobactérias podem soltar **toxina**.']]],
  tabela: { titulo: 'Índice do Estado Trófico (IET) em reservatórios, CETESB', cab: ['IET', 'Estado', 'Como é'], linhas: [['Até 47', 'Ultraoligotrófico', 'Água muito limpa e pobre em nutriente'], ['47 a 52', 'Oligotrófico', 'Limpa'], ['52 a 59', 'Mesotrófico', 'Intermediária'], ['59 a 63', 'Eutrófico', 'Rica em nutriente'], ['63 a 67', 'Supereutrófico', 'Floração frequente'], ['Acima de 67', 'Hipereutrófico', 'Usos comprometidos']] },
  atencao: [
    'O IET da CETESB usa **fósforo total e clorofila a**. O fósforo mostra o potencial, e a clorofila mostra a resposta.',
    'Mata na beira do rio faz sombra, segura barranco, filtra enxurrada e alimenta a vida na água. Tirar a mata muda o rio inteiro.',
    'Cianobactéria não é alga verdadeira. É bactéria que faz fotossíntese.'],
  caso: ['Uma represa cercada de granjas amanhece com peixes mortos, e a água está verde. À tarde o oxigênio estava ótimo. O que houve?', 'Eutrofização. De dia, as algas produzem oxigênio. À noite só respiram, junto com os decompositores, e o oxigênio despenca de madrugada. A solução é cortar a entrada de fósforo, e não só colocar aerador.'],
  fontes: [INDICES.concat('estado trófico e vida aquática')],
  questoes: [
    ['Um riacho de água corrente é um ambiente:', ['lêntico', 'lótico', 'bentônico', 'limnético'], 1, 'Lêntico é o de água parada, como lago e represa.', 'CONAMA 357/2005, art. 2º'],
    ['O IET usado pela CETESB é calculado com:', ['fósforo total e clorofila a.', 'pH e temperatura.', 'DBO e coliformes.', 'turbidez e condutividade.'], 0, 'A transparência ficou de fora porque muda também com a argila.', 'CETESB, índice do estado trófico'],
    ['Por que peixes morrem de madrugada em represa eutrofizada?', ['Porque a água esfria demais.', 'Porque as algas ficam tóxicas no escuro.', 'Porque o pH volta ao normal.', 'Porque falta fotossíntese à noite.'], 3, 'À noite todo mundo respira e ninguém repõe.', 'Conceito de limnologia'],
    ['Na estratificação térmica do verão, a camada do fundo tende a:', ['receber mais luz.', 'ficar mais quente que a de cima.', 'perder oxigênio.', 'evaporar primeiro.'], 2, 'Sem mistura com a superfície, o oxigênio gasto não volta.', 'Conceito de limnologia'],
    ['Para conter a eutrofização, o que resolve na origem?', ['Cortar a entrada de fósforo.', 'Soltar mais peixes.', 'Aumentar a sombra no meio do lago.', 'Coletar amostras todo dia.'], 0, 'Aerador e peixe tratam o sintoma.', 'Conceito de limnologia']] },

{ id: 'iqa', ids: ['limnologia-monitoramento.indices-de-qualidade-da-agua-iqa'], min: 6, conferido: '2026-12-23',
  ideia: 'O IQA resume nove medidas em uma nota de 0 a 100. É ótimo para comunicar, mas não vê agrotóxico nem metal pesado.',
  blocos: [
    ['Como se calcula', [
      'Cada parâmetro ganha uma nota de 0 a 100, lida em uma curva.',
      'As notas são elevadas ao peso de cada um e **multiplicadas**. Por ser produto, um resultado muito ruim derruba o índice.',
      'Faltou **um** dos nove? O IQA não pode ser calculado.']],
    ['As faixas em São Paulo', [
      '**Ótima:** acima de 79. **Boa:** acima de 51 até 79.',
      '**Regular:** acima de 36 até 51. **Ruim:** acima de 19 até 36. **Péssima:** até 19.']],
    ['O que ele não vê', [
      'Metais pesados, agrotóxicos, cianobactérias e substâncias que causam mutação.',
      'Para abastecimento, a CETESB usa também o **IAP**, que inclui metais e cianobactérias. Para a vida aquática, usa o **IVA**. Agrotóxico pede análise própria.']]],
  tabela: { titulo: 'Os nove parâmetros e os pesos', cab: ['Parâmetro', 'Peso'], linhas: [['Oxigênio dissolvido', '0,17'], ['Coliformes', '0,15'], ['pH', '0,12'], ['DBO', '0,10'], ['Nitrogênio total', '0,10'], ['Fósforo total', '0,10'], ['Variação de temperatura', '0,10'], ['Turbidez', '0,08'], ['Resíduo total', '0,08']] },
  atencao: [
    'O índice nasceu nos Estados Unidos, em 1970, pensando em **abastecimento público**. IQA bom não quer dizer água potável.',
    'As faixas mudam entre Estados. O mesmo 75 é "boa" em São Paulo e pode ter outro nome em Minas. Diga sempre qual tabela usou.',
    'Índice não substitui o laudo. Para saber o que está errado, olhe parâmetro por parâmetro.'],
  caso: ['Um rio com IQA 68 passa por uma região de uso intenso de agrotóxico. Dá para dizer que é seguro para captar?', 'Não. O IQA é "boa" na faixa de São Paulo, mas não mede agrotóxico. É preciso analisar as substâncias usadas na região. Nem o IAP cobre isso.'],
  fontes: [INDICES.concat('IQA, IAP, IVA e IET, com fórmulas')],
  questoes: [
    ['Qual parâmetro tem o maior peso no IQA?', ['Turbidez', 'pH', 'Oxigênio dissolvido', 'Fósforo total'], 2, 'Peso 0,17. Os coliformes vêm logo depois, com 0,15.', 'CETESB, IQA'],
    ['Falta o resultado de um dos nove parâmetros. O IQA:', ['usa a média dos outros oito.', 'não pode ser calculado.', 'fica automaticamente ruim.', 'usa o valor do ano anterior.'], 1, 'Os nove entram no produto.', 'CETESB, IQA'],
    ['Um IQA de 45, na tabela de São Paulo, é:', ['ótima', 'boa', 'ruim', 'regular'], 3, 'Regular vai de 36 a 51.', 'CETESB, IQA'],
    ['O que o IQA não enxerga?', ['Agrotóxicos e metais pesados', 'Esgoto doméstico', 'Falta de oxigênio', 'Água turva'], 0, 'Para isso existem outros índices e análises próprias.', 'CETESB, IQA'],
    ['Por que o IQA é um produto, e não uma média simples?', ['Porque a conta fica mais rápida.', 'Para dar sempre nota maior.', 'Para dispensar os pesos.', 'Para uma nota péssima pesar.'], 3, 'Na média, oito notas boas esconderiam uma nota crítica.', 'CETESB, IQA']] },

{ id: 'amostra', ids: ['limnologia-monitoramento.amostragem-e-monitoramento-ambient'], min: 7, conferido: '2026-12-23',
  ideia: 'O melhor laboratório não conserta amostra mal coletada. Planejar, coletar e conservar direito vale mais que o aparelho.',
  blocos: [
    ['Que tipo de amostra', [
      '**Simples:** uma coleta, naquele instante. Obrigatória para oxigênio dissolvido, óleos e graxas e microbiologia.',
      '**Composta:** várias coletas misturadas, para representar um período. Boa para efluente que varia ao longo do dia.',
      '**Integrada:** coletas quase ao mesmo tempo em vários pontos ou profundidades.']],
    ['Na beira do rio', [
      'Colete de **0 a 30 cm** abaixo da superfície, longe da margem e de onde a água fica parada.',
      'Fique abaixo do ponto em que o efluente **já se misturou** ao rio, a não ser que ele seja o alvo.',
      'Não toque o lado de dentro do frasco nem da tampa.',
      'Meça pH, temperatura, OD e condutividade **no campo**, em uma porção separada.']],
    ['Depois da coleta', [
      'Guarde no gelo e longe do sol. O frasco de **OD não vai para a geladeira**.',
      'Metais são conservados com ácido nítrico.',
      'Preencha a **ficha de coleta**: ponto com GPS, data, hora, chuva nas últimas 24 horas, medidas e quem coletou.']],
    ['Como saber se deu certo', [
      '**Branco de campo:** água pura que passa por tudo. Se der resultado, houve contaminação.',
      '**Duplicata:** duas amostras seguidas do mesmo ponto. Mostra a variação da coleta.']]],
  atencao: [
    'Cada análise tem frasco, conservante e **prazo máximo** próprios. Combine com o laboratório antes de sair.',
    'O guia nacional da ANA e da CETESB ganhou a 2ª edição em 2023. Prefira a nova.',
    'Para acompanhar um rio, repita o mesmo ponto, com o mesmo método, em época seca e chuvosa. Sem isso, não dá para comparar.'],
  caso: ['Uma indústria lança efluente que varia muito durante o dia. Você precisa medir DBO e E. coli. Que amostra faz?', 'Duas. Para a DBO, uma amostra composta ao longo do turno. Para a E. coli, amostra simples em frasco esterilizado, porque microbiologia não aceita mistura.'],
  fontes: [['Guia nacional de coleta e preservação de amostras', 'https://repositorio.cetesb.sp.gov.br/server/api/core/bitstreams/bee35dfc-e725-41c9-9f6c-463c8e065967/content', '1ª edição, para ler agora'], ['2ª edição do guia, de 2023', 'https://biblioteca.ana.gov.br/sophia_web/acervo/detalhe/102373', 'versão mais nova, no acervo da ANA']],
  questoes: [
    ['Para analisar E. coli, a amostra deve ser:', ['composta de 24 horas.', 'simples, em frasco esterilizado.', 'integrada em toda a largura do rio.', 'congelada logo após a coleta.'], 1, 'Misturar ou congelar muda a contagem.', 'Guia ANA/CETESB, tipos de amostra'],
    ['A que profundidade se coleta a amostra de superfície?', ['Exatamente na película da água', 'A 2 metros', 'De 0 a 30 cm', 'Encostado no fundo'], 2, 'Perto do fundo, o sedimento entra no frasco.', 'Guia ANA/CETESB, coleta em rio'],
    ['O branco de campo serve para:', ['detectar contaminação na coleta.', 'calibrar o medidor de pH.', 'substituir a duplicata.', 'aumentar o volume da amostra.'], 0, 'Água pura que volta com resultado denuncia o processo.', 'Guia ANA/CETESB, controle de qualidade'],
    ['Onde se mede o oxigênio dissolvido, de preferência?', ['No laboratório, após 48 horas', 'Em amostra composta', 'Em amostra refrigerada', 'No campo, na hora da coleta'], 3, 'O valor muda rápido. Se for para o laboratório, precisa ser fixado no local.', 'Guia ANA/CETESB, ensaios de campo'],
    ['Por que anotar a chuva das últimas 24 horas?', ['Para calcular o preço da análise.', 'Porque a chuva muda a turbidez.', 'Porque a lei proíbe coletar depois de chuva.', 'Para escolher a cor do frasco.'], 1, 'Sem essa informação, um pico de turbidez parece problema novo.', 'Guia ANA/CETESB, ficha de coleta']] },

{ id: 'bio', ids: ['limnologia-monitoramento.bioindicadores-aquaticos'], min: 6, conferido: '2026-12-23',
  ideia: 'A análise química é uma foto. Os bichos que vivem no rio são o filme: eles contam o que passou por ali nos últimos meses.',
  blocos: [
    ['Quem conta a história', [
      '**Macroinvertebrados do fundo:** larvas de inseto, minhocas e moluscos. Ficam no lugar, vivem meses e são fáceis de coletar.',
      '**Fitoplâncton:** algas e cianobactérias. Respondem rápido aos nutrientes.',
      '**Peixes:** mostram o conjunto, mas nadam para longe do problema.']],
    ['Sensíveis e tolerantes', [
      '**Sensíveis:** efeméridas, plecópteros e tricópteros, o grupo **EPT**. Somem quando a água piora.',
      '**Tolerantes:** larvas vermelhas de Chironomus e minhocas aquáticas. Aguentam pouco oxigênio.',
      'Muita espécie, sem nenhuma mandando: ambiente bom. Pouca espécie, com uma dominando: ambiente alterado.']],
    ['Como vira número', [
      'A CETESB junta riqueza de espécies, diversidade, proporção de tolerantes e número de sensíveis no **ICB**, o índice da comunidade do fundo.',
      'O **IVA** combina substâncias tóxicas, oxigênio, pH, toxicidade e estado trófico para dizer se a água protege a vida aquática.']]],
  tabela: { titulo: 'Lendo o fundo do rio', cab: ['O que você acha', 'O que sugere'], linhas: [['Muitos EPT e várias espécies', 'Água boa e fundo preservado'], ['EPT raros, muitas espécies tolerantes', 'Alteração moderada'], ['Quase só Chironomus e minhocas', 'Muita matéria orgânica e pouco oxigênio'], ['Nada vivo', 'Condição extrema ou tóxica']] },
  atencao: [
    'Compare sempre com um **trecho de referência** parecido e preservado. Riacho de areia tem naturalmente menos bichos que riacho de pedra.',
    'Bioindicador diz que há problema, mas não diz qual substância. Ele e a química se completam.',
    'Coletar fauna silvestre pede autorização. Veja no Sisbio antes de sair a campo.'],
  caso: ['As análises químicas de um riacho deram normais, mas no fundo só há larvas vermelhas de Chironomus. Em quem você acredita?', 'Nos dois. A água estava boa na hora da coleta, mas os bichos mostram que falta oxigênio com frequência, talvez por descarga à noite ou em fim de semana. Vale coletar em outros horários.'],
  fontes: [INDICES.concat('ICB, IVA e fitoplâncton')],
  questoes: [
    ['Qual é a vantagem dos bioindicadores sobre a análise química pontual?', ['Dizem o nome da substância.', 'Custam sempre mais barato.', 'Mostram o efeito acumulado no tempo.', 'Dispensam ir ao campo.'], 2, 'O bicho estava lá no dia em que você não coletou.', 'Conceito de biomonitoramento'],
    ['Quais organismos são sensíveis à poluição orgânica?', ['Efeméridas, plecópteros e tricópteros', 'Larvas de Chironomus', 'Minhocas aquáticas', 'Cianobactérias'], 0, 'É o grupo EPT. Os outros aguentam ou até gostam do excesso.', 'Conceito de biomonitoramento'],
    ['Um trecho com uma única espécie dominante indica, em geral:', ['ambiente em ótimo estado.', 'ambiente alterado.', 'água potável.', 'erro de identificação.'], 1, 'Poucos aguentam a condição, e quem aguenta toma o espaço.', 'CETESB, ICB'],
    ['O que é preciso para interpretar a comunidade do fundo?', ['Saber o preço do terreno', 'Usar só o maior exemplar', 'Coletar sempre no mesmo minuto', 'Comparar com um trecho de referência'], 3, 'Sem referência, você confunde o tipo do rio com o impacto.', 'Conceito de biomonitoramento'],
    ['O IVA, da CETESB, avalia a água para:', ['banho e natação.', 'proteção da vida aquática.', 'irrigação de hortaliças.', 'uso em caldeira.'], 1, 'O abastecimento tem outro índice, o IAP.', 'CETESB, IVA']] }
];
/* EOF:aulas-agua */
