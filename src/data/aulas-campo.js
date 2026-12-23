// aulas-campo.js — aulas de água, saneamento, insumos, recuperação e SIG. Mesmo formato e mesma conferência de aulas-leis.js.
const PLANC = 'https://www.planalto.gov.br/ccivil_03/';
const CONAMA357 = 'https://www.gov.br/ibama/pt-br/assuntos/fiscalizacao-e-protecao-ambiental/emergencias-ambientais/manchasdeoleo/arquivos/2023/res_conama_357_2005_classificacao_corpos_agua_rtfcda_altrd_res_393_2007_397_2008_410_2009_430_2011.pdf';

export const AULAS_CAMPO = [
{ id: 'enquadra', ids: ['saneamento-qualidade.enquadramento-de-corpos-d-agua-con'], min: 7, conferido: '2026-12-23',
  ideia: 'Enquadrar é escolher a meta de qualidade de um trecho de rio, conforme o uso que se quer dar à água. Não é um retrato de como ele está hoje.',
  blocos: [
    ['Como ler os números', [
      '**DBO** mede a matéria orgânica. Quanto maior, mais suja a água.',
      '**OD** é o oxigênio dissolvido. Quanto menor, pior para os peixes.',
      'Os limites valem na **vazão de referência** do rio (art. 10).']],
    ['Regras que mais caem', [
      'São 13 classes: 5 de água doce, 4 de salobra e 4 de salina (art. 3º).',
      'Água doce ainda sem enquadramento é tratada como **classe 2**, salvo se a qualidade atual for melhor (art. 42).',
      'Na **classe especial** não se lança efluente nenhum, nem tratado (art. 32).',
      'Se o rio está pior que a meta, o enquadramento traz metas intermediárias e uma final, obrigatórias (art. 38).']]],
  tabela: { titulo: 'Água doce: uso, DBO e OD', cab: ['Classe', 'Uso mais exigente', 'DBO até', 'OD a partir de'], linhas: [['Especial', 'Consumo só com desinfecção', 'natural', 'natural'], ['1', 'Consumo com tratamento simples; hortaliça comida crua', '3 mg/L', '6 mg/L'], ['2', 'Consumo com tratamento convencional; banho; peixe de criação', '5 mg/L', '5 mg/L'], ['3', 'Consumo com tratamento convencional ou avançado; gado', '10 mg/L', '4 mg/L'], ['4', 'Navegação e paisagem', 'sem limite', 'mais de 2 mg/L']] },
  atencao: [
    'Banho e natação cabem nas classes 1 e 2. Na 3, só contato secundário, como pescar da margem.',
    'A regra de lançamento de efluente foi atualizada pela Resolução CONAMA 430/2011. Estude as duas juntas.'],
  caso: ['A amostra de um rio de classe 2 deu DBO de 8 mg/L e OD de 4,5 mg/L. Ele cumpre a meta?', 'Não. A classe 2 aceita DBO de até 5 e exige OD de pelo menos 5. Esses números só caberiam na classe 3.'],
  fontes: [['Resolução CONAMA 357/2005, com alterações', CONAMA357, 'arts. 3º, 4º, 10, 14 a 17, 32, 38 e 42']],
  questoes: [
    ['Um rio de água doce ainda não foi enquadrado. Em regra, ele é tratado como classe:', ['especial', '1', '2', '4'], 2, 'Se a qualidade atual for melhor que a da classe 2, vale a classe mais rigorosa.', 'CONAMA 357/2005, art. 42'],
    ['Um rio de classe 1 precisa ter oxigênio dissolvido de pelo menos:', ['6 mg/L', '5 mg/L', '4 mg/L', '2 mg/L'], 0, 'A exigência cai conforme a classe: 6, 5, 4 e mais de 2.', 'CONAMA 357/2005, art. 14'],
    ['Um efluente tratado com 98% de eficiência pode ser lançado em água de classe especial?', ['Sim, acima de 95% de eficiência.', 'Sim, com outorga da agência de água.', 'Sim, fora do período de seca.', 'Não, nem depois de tratado.'], 3, 'A classe especial não recebe efluente, seja qual for o tratamento.', 'CONAMA 357/2005, art. 32'],
    ['O enquadramento de um rio representa:', ['a média de qualidade medida nos últimos anos.', 'a meta de qualidade para os usos pretendidos.', 'o volume que cada usuário pode captar.', 'a lista de indústrias autorizadas na bacia.'], 1, 'É um objetivo a alcançar ou manter, e por isso orienta licença, outorga e obra.', 'CONAMA 357/2005, art. 2º, XX'],
    ['Irrigar alface, que cresce rente ao chão e é comida crua, pede água de classe:', ['4, porque a planta filtra', '3, com sol forte', '2, em qualquer caso', '1, ou melhor'], 3, 'O contato direto com o alimento cru exige uma das classes mais limpas.', 'CONAMA 357/2005, art. 4º']] },

{ id: 'saneamento', ids: ['saneamento-qualidade.marco-legal-do-saneamento-lei-11-4'], min: 6, conferido: '2026-12-23',
  ideia: 'Saneamento são quatro serviços, o titular é o Município e a meta é atender quase todo mundo até o fim de 2033.',
  blocos: [
    ['Os quatro serviços (art. 3º)', ['Água potável.', 'Esgoto: coleta e tratamento.', 'Limpeza urbana e resíduos sólidos.', 'Drenagem da água da chuva nas cidades.']],
    ['Quem manda no serviço (art. 8º)', [
      '**Município** ou Distrito Federal, quando o interesse é local.',
      '**Estado junto com os Municípios**, quando eles dividem instalações, como em região metropolitana.']],
    ['Metas (art. 11-B)', [
      '**99%** da população com água potável e **90%** com coleta e tratamento de esgoto até 31/12/2033.',
      'Se a conta não fecha, o prazo pode ir até 1º/01/2040, com aprovação do regulador.']],
    ['Plano e regulação', [
      'O plano municipal tem diagnóstico, metas de curto, médio e longo prazo, programas, ações de emergência e avaliação. Revisão no máximo a cada **10 anos** (art. 19).',
      'A **ANA** edita normas de referência, e a agência reguladora aplica (art. 25-A).']]],
  atencao: [
    'Drenagem também é saneamento. É a pegadinha mais comum.',
    'A Lei 14.026/2020 reformou o texto de 2007. Use sempre a versão compilada.',
    'Captar água e lançar esgoto no rio ainda depende de outorga de direito de uso.'],
  caso: ['Uma cidade tem 99% das casas com água e 60% com esgoto coletado e tratado. Já cumpriu a meta?', 'Só a da água. No esgoto faltam 30 pontos para os 90% até o fim de 2033.'],
  fontes: [['Lei 11.445/2007, texto compilado', PLANC + '_ato2007-2010/2007/lei/l11445compilado.htm', 'arts. 2º, 3º, 8º, 11-B, 19 e 21 a 25-A']],
  questoes: [
    ['Qual destes também é serviço de saneamento básico na lei?', ['Arborização de ruas e praças', 'Drenagem da água da chuva nas cidades', 'Controle de pragas em residências', 'Vigilância da qualidade do ar'], 1, 'Os quatro são água, esgoto, resíduos e drenagem.', 'Lei 11.445/2007, art. 3º'],
    ['Quais são as metas de atendimento para 31/12/2033?', ['100% com água e 100% com esgoto', '95% com água e 95% com esgoto', '90% com água e 99% com esgoto', '99% com água e 90% com esgoto'], 3, 'No esgoto, os 90% contam coleta e tratamento.', 'Lei 11.445/2007, art. 11-B'],
    ['Em um serviço de interesse local, quem é o titular do saneamento?', ['O Município', 'O Estado', 'A ANA', 'A empresa que opera a rede'], 0, 'A empresa presta o serviço. A titularidade continua sendo do Município.', 'Lei 11.445/2007, art. 8º'],
    ['O plano municipal de saneamento deve ser revisto em prazo de no máximo:', ['2 anos', '5 anos', '10 anos', '20 anos'], 2, 'A reforma de 2020 passou o limite para 10 anos.', 'Lei 11.445/2007, art. 19, § 4º'],
    ['Quem edita as normas de referência nacionais para a regulação do saneamento?', ['Ibama', 'ANA', 'Conama', 'Ministério da Saúde'], 1, 'As agências locais e estaduais regulam. A ANA dá a referência comum.', 'Lei 11.445/2007, art. 25-A']] },

{ id: 'tarifas', ids: ['regulacao-publica.contratos-e-tarifas-de-saneamento'], min: 6, conferido: '2026-12-23',
  ideia: 'Quem não faz parte da administração do Município só presta o serviço com licitação e contrato de concessão.',
  blocos: [
    ['O contrato (arts. 10 e 11)', [
      'Precisa de **licitação** e **contrato de concessão**. Convênio, contrato de programa e outros instrumentos precários são proibidos.',
      'O contrato traz as metas de 2033 e metas intermediárias, para dar para cobrar no caminho.',
      'A empresa pode subdelegar até **25%** do valor do contrato (art. 11-A).']],
    ['Quando o serviço pode ser cortado (art. 40)', [
      'Emergência, conserto, fraude na ligação, recusa em instalar o medidor e falta de pagamento.',
      'Falta de pagamento e recusa do medidor pedem **aviso de pelo menos 30 dias**.']],
    ['Ligação à rede (art. 45)', ['Existe rede na rua? O imóvel urbano é **obrigado** a se ligar a ela.']]],
  tabela: { titulo: 'Como cada serviço é cobrado (art. 29)', cab: ['Serviço', 'Cobrança'], linhas: [['Água e esgoto', 'Tarifa ou taxa'], ['Resíduos sólidos', 'Taxa ou tarifa, conforme o regime'], ['Drenagem', 'Tributo, inclusive taxa, ou tarifa']] },
  atencao: [
    'Taxa é tributo, criada por lei. Tarifa é preço do serviço.',
    'Contrato de programa aparece muito em material anterior a 2020. Para novas prestações, ele não é mais aceito.'],
  caso: ['A prefeitura quer passar o serviço de água à companhia do Estado por convênio, sem licitação. Pode?', 'Não. A companhia não faz parte da administração do Município, então é preciso licitação e contrato de concessão (art. 10).'],
  fontes: [['Lei 11.445/2007, texto compilado', PLANC + '_ato2007-2010/2007/lei/l11445compilado.htm', 'arts. 10 a 11-B, 29, 40 e 45']],
  questoes: [
    ['Uma empresa de fora da administração municipal vai assumir a água da cidade. O que é preciso?', ['Convênio aprovado pela câmara', 'Contrato de programa com o Estado', 'Licitação e contrato de concessão', 'Decreto do prefeito com prazo de 5 anos'], 2, 'A lei proíbe instrumentos precários para essa situação.', 'Lei 11.445/2007, art. 10'],
    ['Cortar a água por falta de pagamento exige aviso com antecedência mínima de:', ['30 dias', '10 dias', '48 horas', '90 dias'], 0, 'O mesmo prazo vale para quem recusa a instalação do medidor.', 'Lei 11.445/2007, art. 40'],
    ['Quanto do valor do contrato a prestadora pode subdelegar?', ['Nada', 'Até 25%', 'Até 50%', 'O valor todo'], 1, 'Passar disso esvaziaria a licitação que escolheu a empresa.', 'Lei 11.445/2007, art. 11-A'],
    ['Há rede pública de esgoto na rua. O dono de um imóvel urbano:', ['pode manter a fossa se ela for nova.', 'se liga só se a tarifa for menor.', 'precisa de autorização dos vizinhos.', 'é obrigado a se ligar à rede.'], 3, 'A ligação protege todo mundo: esgoto fora da rede acaba no solo e no rio.', 'Lei 11.445/2007, art. 45'],
    ['Qual destas situações permite interromper o serviço?', ['Venda do imóvel para outra pessoa', 'Reclamação repetida do usuário', 'Recusa em instalar o medidor, após aviso', 'Atraso de um dia no pagamento da conta'], 2, 'Sem medidor não há como cobrar o consumo de forma correta.', 'Lei 11.445/2007, art. 40']] },

{ id: 'registro', ids: ['regulatorio-insumos.registro-de-defensivos-agricolas-l'], min: 7, conferido: '2026-12-23',
  ideia: 'Nenhum agrotóxico pode ser feito, vendido ou usado sem registro federal. A Agricultura registra; Saúde e Meio Ambiente avaliam os riscos.',
  blocos: [
    ['Quem faz o quê (arts. 4º a 7º)', [
      '**Agricultura (Mapa):** registra agrotóxicos e produtos técnicos.',
      '**Saúde (Anvisa):** avalia o risco à saúde e define os limites de resíduo no alimento.',
      '**Meio Ambiente (Ibama):** avalia o risco ao ambiente e registra os **produtos de controle ambiental**, usados em mata nativa e em ambiente aquático.']],
    ['O limite', [
      'Produto com **risco inaceitável**, mesmo com medidas de gestão, não pode ser registrado (art. 4º, § 3º).']],
    ['Estados e Municípios (arts. 9º e 10)', [
      'Estados podem ter regras sobre uso, comércio, armazenamento e transporte interno, e fiscalizam.',
      'Municípios podem complementar as regras de uso e armazenamento.']],
    ['Punições', [
      'Multa de R$ 2 mil a R$ 2 milhões, em dobro na reincidência (art. 55).',
      'Produzir, vender ou usar produto **sem registro:** reclusão de 3 a 9 anos e multa (art. 56).']]],
  tabela: { titulo: 'Prazo para o governo analisar (art. 3º)', cab: ['Pedido', 'Prazo'], linhas: [['Produto novo', '24 meses'], ['Genérico ou equivalente', '12 meses'], ['Produto idêntico', '60 dias'], ['Registro temporário para pesquisa (RET)', '30 dias']] },
  atencao: [
    'A Lei 7.802/1989 foi **revogada**. Muita apostila ainda ensina por ela.',
    'Bioinsumo tem lei própria, a 15.070/2024, que tirou os biológicos desta.'],
  caso: ['Uma empresa quer um herbicida para controlar planta invasora dentro de uma represa. Quem registra?', 'O Meio Ambiente, pelo Ibama. É um produto de controle ambiental, porque o uso é em ambiente aquático, e não em lavoura.'],
  fontes: [['Lei 14.785/2023, agrotóxicos', PLANC + '_ato2023-2026/2023/lei/l14785.htm', 'arts. 2º a 11 e 52 a 57']],
  questoes: [
    ['Quem concede o registro de um agrotóxico para lavoura de soja?', ['O órgão federal da agricultura', 'O órgão federal da saúde', 'A secretaria estadual', 'O conselho de agronomia'], 0, 'Saúde e Meio Ambiente avaliam os riscos, mas o registro sai pela Agricultura.', 'Lei 14.785/2023, arts. 4º e 5º'],
    ['Qual é o prazo de análise de um produto novo?', ['60 dias', '12 meses', '24 meses', '5 anos'], 2, 'Genéricos e equivalentes têm 12 meses. Produtos idênticos, 60 dias.', 'Lei 14.785/2023, art. 3º'],
    ['Um produto apresenta risco inaceitável, mesmo com todas as medidas de controle. Ele:', ['pode ser vendido com tarja especial.', 'é liberado só para grandes propriedades.', 'recebe registro provisório de um ano.', 'não pode ser registrado.'], 3, 'Primeiro se avalia se a gestão de risco resolve. Se não resolve, não há registro.', 'Lei 14.785/2023, art. 4º, § 3º'],
    ['Vender agrotóxico sem registro é:', ['infração punida só com advertência.', 'crime, com reclusão de 3 a 9 anos e multa.', 'permitido se o produto for registrado no exterior.', 'falta ética do vendedor, sem processo penal.'], 1, 'Isso inclui o contrabandeado, mesmo que tenha registro em outro país.', 'Lei 14.785/2023, art. 56'],
    ['Qual lei rege hoje os agrotóxicos no Brasil?', ['Lei 7.802/1989, com alterações', 'Lei 9.605/1998, em capítulo próprio', 'Lei 15.070/2024, junto com os bioinsumos', 'Lei 14.785/2023, que revogou a de 1989'], 3, 'A 15.070/2024 cuida dos bioinsumos, em separado.', 'Lei 14.785/2023, art. 65']] },

{ id: 'receita', ids: ['vendas-tecnicas.receituario-agronomico-e-uso-corre'], min: 6, conferido: '2026-12-23',
  ideia: 'Agrotóxico só sai da loja com receita de profissional habilitado, e a embalagem vazia volta em até um ano.',
  blocos: [
    ['A receita agronômica (art. 39)', [
      'É emitida por **profissional legalmente habilitado**.',
      'Pode ser **preventiva**, antes de a praga aparecer, e pode recomendar mistura em tanque.',
      'Nasce do **diagnóstico:** o profissional confirma o alvo e define produto, dose, época e modo de aplicar.']],
    ['A embalagem vazia (art. 41)', [
      'O usuário devolve em até **1 ano da compra**, com a tampa, onde comprou ou em ponto de coleta.',
      'Produto que se mistura com água pede **tríplice lavagem** antes.',
      'Depois disso, o destino final é com o **fabricante e o comerciante**.']],
    ['Uso correto no campo', [
      '**Intervalo de segurança (carência):** tempo entre a última aplicação e a colheita. Protege quem come.',
      '**Intervalo de reentrada:** tempo até poder entrar na área sem equipamento de proteção. Protege quem trabalha.',
      '**Deriva:** gota que o vento leva para fora do alvo. Gota fina, vento e barra alta pioram.']]],
  atencao: [
    'Carência e reentrada são prazos diferentes. A bula traz os dois.',
    'Quem assina a receita assume responsabilidade técnica. Confira sua atribuição e a exigência de ART no CREA do seu Estado.'],
  caso: ['Um produtor comprou o produto em 10 de março de 2026 e usou tudo em abril. Até quando devolve as embalagens?', 'Até 10 de março de 2027. O prazo de um ano conta da compra, não do uso.'],
  fontes: [['Lei 14.785/2023, agrotóxicos', PLANC + '_ato2023-2026/2023/lei/l14785.htm', 'arts. 22, 39 e 41']],
  questoes: [
    ['A receita agronômica pode ser emitida antes de a praga aparecer?', ['Não, precisa de foto do dano na lavoura.', 'Sim, como prevenção, por profissional habilitado.', 'Só em propriedade com menos de 4 módulos.', 'Só com autorização da prefeitura.'], 1, 'A lei de 2023 deixou isso escrito. A receita continua exigindo diagnóstico técnico.', 'Lei 14.785/2023, art. 39, § 1º'],
    ['O usuário tem quanto tempo para devolver a embalagem vazia?', ['30 dias do uso', '6 meses da compra', '1 ano da compra', '5 anos da compra'], 2, 'A devolução inclui a tampa.', 'Lei 14.785/2023, art. 41, § 2º'],
    ['Intervalo de segurança, ou carência, é o tempo entre:', ['a última aplicação e a colheita.', 'a compra e a primeira aplicação.', 'a aplicação e a volta do trabalhador à área.', 'duas aplicações do mesmo produto.'], 0, 'A volta do trabalhador à área é o intervalo de reentrada.', 'Conceito técnico, conferido na bula'],
    ['A tríplice lavagem é exigida para a embalagem de produto que:', ['vem pronto para usar, em pó seco.', 'é aplicado só em semente.', 'tem registro há menos de um ano.', 'se dispersa em água.'], 3, 'A água da lavagem vai para o tanque, então nada se perde.', 'Lei 14.785/2023, art. 41, § 4º'],
    ['Depois da devolução, quem responde pelo destino final das embalagens?', ['O produtor rural', 'Fabricante e comerciante', 'A prefeitura', 'O profissional que assinou a receita'], 1, 'O usuário cumpre a parte dele ao lavar e devolver no prazo.', 'Lei 14.785/2023, art. 41, § 5º']] },

{ id: 'prad', ids: ['restauracao-prad.projeto-de-recuperacao-de-areas-de'], min: 7, conferido: '2026-12-23',
  ideia: 'O PRAD é o projeto que diz como, com quê e até quando uma área degradada volta a cumprir sua função, e como provar que ela voltou.',
  blocos: [
    ['O que não pode faltar', [
      '**Diagnóstico:** o que degradou a área e como ela está.',
      '**Objetivo:** onde se quer chegar e qual ecossistema serve de referência.',
      '**Método, cronograma e manutenção.**',
      '**Indicadores** para acompanhar, como cobertura do solo, número de espécies e de mudas regenerando.']],
    ['Primeiro, tire a causa', ['Gado, fogo, erosão e capim agressivo derrubam qualquer plantio. Cercar e controlar vem antes da muda.']],
    ['Métodos aceitos em APP (Código Florestal, art. 61-A, § 13)', [
      'Regeneração natural, plantio de nativas ou os dois juntos.',
      'Na pequena propriedade familiar, plantio de exóticas misturadas com nativas em até 50% da área.']],
    ['Regras do Ibama (IN 14/2024)', [
      'Notificado, o responsável tem **90 dias** para apresentar o PRAD.',
      'A execução leva 4 anos, prorrogáveis por mais 4, com relatórios de monitoramento e um de conclusão.']]],
  tabela: { titulo: 'Qual método escolher', cab: ['Situação', 'Caminho'], linhas: [['Solo bom e mata por perto', 'Isolar e conduzir a regeneração'], ['Capim dominante e poucas mudas', 'Controlar o capim e enriquecer'], ['Solo raspado ou compactado', 'Recuperar o solo e depois plantar']] },
  atencao: [
    '**Recuperar** é levar a uma condição não degradada, que pode ser diferente da original. **Restaurar** é chegar o mais perto possível da original (Lei 9.985/2000, art. 2º).',
    'A IN 14/2024 substituiu a IN 4/2011, que ainda aparece em modelos prontos.',
    'O órgão do seu Estado pode ter roteiro próprio. Confira antes de escrever.'],
  caso: ['Um pasto abandonado fica ao lado de uma mata grande, e já nascem mudas nativas no meio do capim. Precisa plantar tudo?', 'Provavelmente não. Isole a área, controle o capim e conduza as mudas que já vieram. Plante só onde a regeneração falhar. Sai mais barato e costuma ter mais espécies locais.'],
  fontes: [['Instrução Normativa Ibama 14/2024', 'https://www.ibama.gov.br/component/legislacao/?view=legislacao&legislacao=139412', 'texto completo'], ['Lei 12.651/2012, Código Florestal', PLANC + '_ato2011-2014/2012/lei/l12651.htm', 'art. 61-A, § 13'], ['Lei 9.985/2000', PLANC + 'leis/l9985.htm', 'art. 2º, XIII e XIV']],
  questoes: [
    ['Na Lei 9.985/2000, recuperação e restauração diferem porque a recuperação:', ['só vale para áreas de mineração.', 'usa apenas espécies exóticas.', 'pode chegar a uma condição diferente da original.', 'dispensa acompanhamento depois do plantio.'], 2, 'A restauração mira a condição mais próxima possível da original.', 'Lei 9.985/2000, art. 2º, XIII e XIV'],
    ['Qual é o primeiro passo ao recuperar uma área degradada?', ['Eliminar a causa, como gado, fogo ou erosão.', 'Comprar as mudas para plantar na chuva.', 'Adubar a área inteira com a mesma dose.', 'Pedir a conversão da multa.'], 0, 'Sem tirar a causa, a área volta a degradar e o dinheiro do plantio se perde.', 'Princípio técnico da recuperação'],
    ['Pela IN Ibama 14/2024, quem é notificado tem quanto tempo para apresentar o PRAD?', ['15 dias', '30 dias', '4 anos', '90 dias'], 3, 'Quatro anos é o prazo de execução, que pode ser prorrogado por mais quatro.', 'IN Ibama 14/2024'],
    ['Uma área com solo preservado, ao lado de mata nativa, tende a pedir:', ['terraplenagem e plantio em área total.', 'condução da regeneração natural.', 'plantio de eucalipto em linha.', 'troca do solo superficial.'], 1, 'A mata vizinha fornece semente e fauna, e o solo ainda guarda banco de sementes.', 'Princípio técnico da restauração'],
    ['Para que servem os indicadores de monitoramento do PRAD?', ['Para calcular o valor da multa.', 'Para dispensar o relatório de conclusão.', 'Para mostrar se a área está voltando e corrigir a tempo.', 'Para definir quem é o dono do imóvel.'], 2, 'É o indicador que transforma "parece que está melhorando" em prova.', 'IN Ibama 14/2024']] },

{ id: 'sig', ids: ['sig-car.fundamentos-de-sig-e-sistemas-de-c'], min: 7, conferido: '2026-12-23',
  ideia: 'Toda informação no SIG tem um lugar. Se o sistema de coordenadas estiver errado, o mapa sai deslocado e a área sai errada.',
  blocos: [
    ['Dois tipos de dado', [
      '**Vetor:** pontos, linhas e polígonos com tabela. Exemplo: o limite de uma fazenda.',
      '**Raster:** uma grade de pixels. Exemplos: imagem de satélite e modelo de altitude.']],
    ['Duas formas de dizer onde fica', [
      '**Geográficas:** latitude e longitude, em graus. Boas para localizar.',
      '**UTM:** em metros. Boas para medir distância e área. O mundo é dividido em 60 fusos de 6 graus.',
      'São Paulo cai nos fusos **22 e 23**. Piracicaba fica no 23 Sul.']],
    ['Datum: a base de tudo', [
      'O oficial no Brasil é o **SIRGAS2000**, o único desde 25/02/2015.',
      'Dado antigo em **SAD 69** aparece uns 65 metros fora do lugar se for lido como SIRGAS2000.',
      'O WGS 84, do GPS, é compatível com o SIRGAS2000 para o uso comum.']],
    ['Escala', ['Em 1:50.000, 1 cm no mapa são 500 m no terreno.']]],
  tabela: { titulo: 'Códigos para achar no QGIS', cab: ['Sistema', 'Código EPSG'], linhas: [['SIRGAS2000, em graus', '4674'], ['SIRGAS2000 / UTM 22 Sul', '31982'], ['SIRGAS2000 / UTM 23 Sul', '31983'], ['WGS 84, em graus', '4326']] },
  atencao: [
    '**Definir** o sistema só informa qual é. **Reprojetar** recalcula as coordenadas. Trocar um pelo outro estraga o dado.',
    'Medir área com a camada em graus dá número sem sentido. Passe para UTM antes.'],
  caso: ['Você abre o limite de uma fazenda e ele aparece uns 65 metros fora da imagem de satélite. Qual é a causa mais provável?', 'O arquivo está em SAD 69 e foi lido como SIRGAS2000. Defina o sistema de origem certo e depois reprojete.'],
  fontes: [['IBGE, Introdução ao SIG com QGIS', 'https://geoftp.ibge.gov.br/metodos_e_outros_documentos_de_referencia/outros_documentos_tecnicos/introducao_sig_qgis/Introducao_ao_ambiente_SIG_QGIS_2edicao.pdf', 'capítulo 2, com exercícios'], ['IBGE, Noções Básicas de Cartografia', 'https://biblioteca.ibge.gov.br/visualizacao/livros/liv8595_v1.pdf', 'escala e projeções']],
  questoes: [
    ['Para calcular a área de um talhão em hectares, o melhor é usar a camada em:', ['graus, com latitude e longitude.', 'UTM, no fuso certo.', 'qualquer sistema, pois o SIG corrige sozinho.', 'escala 1:50.000.'], 1, 'Em UTM a unidade é o metro, e a distorção dentro do fuso é pequena.', 'IBGE, Introdução ao SIG com QGIS'],
    ['Qual é o referencial geodésico oficial do Brasil?', ['SAD 69', 'Córrego Alegre', 'WGS 84', 'SIRGAS2000'], 3, 'Adotado em 2005, é o único oficial desde 2015.', 'IBGE, Resolução PR 1/2005'],
    ['Em um mapa na escala 1:50.000, 4 cm equivalem a:', ['200 m', '500 m', '2 km', '20 km'], 2, 'Cada centímetro vale 500 m. Quatro valem 2.000 m.', 'IBGE, Noções Básicas de Cartografia'],
    ['Um modelo digital de altitude, com um valor em cada célula, é um dado:', ['raster', 'vetorial de pontos', 'vetorial de polígonos', 'de tabela, sem posição'], 0, 'Grade de células com valor é raster, como uma imagem.', 'IBGE, Introdução ao SIG com QGIS'],
    ['Reprojetar uma camada é:', ['mudar as cores para combinar com o mapa.', 'só trocar o nome do sistema no arquivo.', 'aumentar a resolução da imagem.', 'recalcular as coordenadas para outro sistema.'], 3, 'Trocar só o nome é definir o sistema, e só serve quando a informação estava errada ou faltando.', 'IBGE, Introdução ao SIG com QGIS']] }
];
/* EOF:aulas-campo */
