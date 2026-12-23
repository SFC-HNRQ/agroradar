// aulas-gestao.js — aulas de licitações, agências reguladoras e áreas contaminadas. Mesmo formato de aulas-leis.js.
const CETESBGAC = 'https://cetesb.sp.gov.br/areas-contaminadas/wp-content/uploads/sites/17/2025/08/';
const DEC59263 = ['Decreto SP 59.263/2013', 'https://www.al.sp.gov.br/repositorio/legislacao/decreto/2013/decreto-59263-05.06.2013.html'];

export const AULAS_GESTAO = [
{ id: 'licita', ids: ['regulacao-publica.licitacoes-e-contratos-lei-14-133', 'controle-publico.licitacoes-e-contratos-lei-14-133'], min: 8, conferido: '2026-12-23',
  ideia: 'O governo não compra de quem quer. Licitar é a regra. Contratar direto é exceção, só nos casos que a lei descreve e com justificativa por escrito.',
  blocos: [
    ['As fases, na ordem', [
      '**1.** Preparatória. **2.** Edital. **3.** Propostas e lances. **4.** Julgamento. **5.** Habilitação. **6.** Recursos. **7.** Homologação.',
      'Primeiro se escolhe a melhor proposta e só depois se conferem os documentos do vencedor. O edital pode **inverter**, com motivo.',
      'A forma **eletrônica** é a preferida.']],
    ['Contratar sem licitar', [
      '**Inexigibilidade (art. 74):** não dá para competir. Fornecedor exclusivo, artista consagrado, serviço técnico de notória especialização.',
      '**Dispensa (art. 75):** daria para competir, mas a lei autoriza não fazer. Valor baixo, emergência, licitação sem interessados.',
      'Na emergência, o contrato dura no máximo **1 ano**, sem prorrogação.']],
    ['O contrato', [
      '**Serviço contínuo:** até 5 anos, prorrogáveis até o total de 10.',
      '**Mudança de quantidade:** a empresa é obrigada a aceitar até 25% a mais ou a menos. Em reforma, o acréscimo vai a 50%.',
      '**Garantia:** até 5% do valor, ou 10% com justificativa.']],
    ['Onde entra o meio ambiente', [
      'Desenvolvimento sustentável é um dos princípios da lei.',
      'O edital pode passar o **licenciamento ambiental** para a empresa contratada.',
      'Se a licença fica com o órgão, a licença prévia tem de sair **antes do edital**.',
      'Produto reciclado, reciclável ou biodegradável pode ter margem de preferência.']]],
  tabela: { titulo: 'As cinco modalidades', cab: ['Modalidade', 'Para quê'], linhas: [['Pregão', 'Bem ou serviço comum, com padrão de mercado'], ['Concorrência', 'Obra, engenharia e o que é especial'], ['Concurso', 'Trabalho técnico, científico ou artístico, com prêmio'], ['Leilão', 'Vender bens a quem pagar mais'], ['Diálogo competitivo', 'Problema novo, sem solução pronta no mercado']] },
  atencao: [
    'Tomada de preços e convite **não existem mais**. Apostila que os traz é da Lei 8.666, já revogada.',
    'O valor não define a modalidade. O que define é o **tipo de objeto**.',
    'Dispensa por valor em 2026: abaixo de **R$ 130.984,20** para obras e engenharia, e de **R$ 65.492,11** para o resto. Os valores mudam **todo 1º de janeiro**: confira os novos no portal de contratações (PNCP).',
    'A Lei 15.471, de julho de 2026, mexeu no art. 75. Leia o texto atual no Planalto antes da prova.'],
  caso: ['Um órgão contratou análises de água por R$ 60 mil em março, sem licitar. Em agosto, quer outras análises do mesmo tipo por R$ 30 mil. Pode dispensar de novo?', 'Não. Vale a soma do ano para o mesmo ramo: R$ 90 mil, acima do limite de R$ 65.492,11. Dividir para caber é fracionamento, e é ilegal. O caminho era planejar o ano e fazer um pregão.'],
  fontes: [['Lei 14.133/2021', 'https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2021/lei/l14133.htm', 'arts. 5º, 17, 28 a 33, 74, 75, 106, 107 e 125'], ['Decreto 12.807/2025', 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/decreto/d12807.htm', 'valores de 2026']],
  questoes: [
    ['Um órgão vai comprar 40 computadores com especificação comum de mercado. A modalidade é:', ['concurso', 'pregão', 'leilão', 'diálogo competitivo'], 1, 'Bem comum, com padrão que o mercado conhece.', 'Lei 14.133, art. 29'],
    ['Os limites de valor para dispensa de licitação são atualizados:', ['só por nova lei do Congresso', 'a cada troca de governo', 'quando o órgão pedir', 'todo 1º de janeiro'], 3, 'A atualização anual segue a inflação e sai publicada no portal de contratações.', 'Lei 14.133, art. 182'],
    ['Dividir uma compra em partes para caber no limite da dispensa é:', ['uma economia permitida pela lei.', 'uma etapa normal do pregão.', 'fracionamento, e é proibido.', 'um tipo de credenciamento.'], 2, 'Somam-se as compras do mesmo ramo feitas no ano.', 'Lei 14.133, art. 75, § 1º'],
    ['Só uma empresa fornece certo equipamento, e isso está provado. A contratação direta se dá por:', ['inexigibilidade', 'dispensa por emergência', 'leilão', 'dispensa por valor'], 0, 'Sem concorrente, a disputa é impossível.', 'Lei 14.133, art. 74, I'],
    ['Entre estas fases, qual vem primeiro na ordem normal da lei?', ['Homologação', 'Recursos', 'Habilitação', 'Julgamento'], 3, 'Os documentos só são conferidos depois de escolhida a proposta.', 'Lei 14.133, art. 17']] },

{ id: 'agencias', ids: ['regulacao-publica.agencias-reguladoras-e-regulacao-d'], min: 7, conferido: '2026-12-23',
  ideia: 'Quem opera água e esgoto quase sempre está sozinho na cidade. A agência existe para fazer o papel da concorrência: cobrar qualidade e segurar o preço.',
  blocos: [
    ['O que torna uma agência independente', [
      'É uma **autarquia de regime especial**: não recebe ordem do ministério nem da secretaria.',
      'Os diretores têm **mandato de 5 anos**, em datas diferentes e sem recondução. Não saem porque o governo não gostou de uma decisão.',
      'Depois de sair, passam **6 meses** sem trabalhar no setor. É a quarentena.',
      'Decisões importantes são **colegiadas**, em reunião pública.']],
    ['Antes de criar uma regra', [
      '**Análise de Impacto Regulatório:** qual é o problema, quais são as saídas e quanto custa cada uma.',
      '**Consulta pública:** a minuta fica aberta a sugestões. Nas agências federais, por pelo menos **45 dias**.',
      '**Audiência pública:** o debate, com sessão marcada.']],
    ['No saneamento', [
      'O **município** é o titular do serviço. Em região metropolitana, decide junto com o Estado.',
      'A **ANA** não fixa a conta de água da cidade. Ela edita **normas de referência** para os reguladores locais.',
      'Quem segue as normas tem acesso a dinheiro federal. Quem não segue pode ficar sem.']]],
  tabela: { titulo: 'Quem faz o quê em São Paulo', cab: ['Órgão', 'Papel'], linhas: [['ANA', 'Rios federais e normas de referência do saneamento'], ['SP Águas', 'Outorga, fiscalização e segurança de barragens nos rios do Estado'], ['Arsesp', 'Regula saneamento, energia e gás, por lei ou convênio'], ['Ares-PCJ', 'Regula o saneamento de cidades da região de Piracicaba e Campinas'], ['CETESB', 'Licença e fiscalização ambiental. Não é agência reguladora']] },
  atencao: [
    'O **DAEE** virou a agência **SP Águas** pela Lei Complementar 1.413, de 2024. Edital antigo ainda cita o DAEE.',
    'A lista federal agora tem **12** agências. A de proteção de dados (ANPD) entrou em 2026.',
    'No Estado, a consulta pública tem outro prazo: documentos disponíveis com pelo menos 15 dias de antecedência.',
    '**Captura** é quando a agência passa a servir a quem deveria fiscalizar. Mandato, quarentena e reunião pública existem para evitar isso.'],
  caso: ['A tarifa de água da sua cidade subiu 18%, e um vereador diz que a culpa é da ANA. Ele está certo?', 'Não. Quem aprova a tarifa é o regulador local, como a Arsesp, a Ares-PCJ ou uma agência municipal. A ANA só publica diretrizes gerais. O caminho é pedir ao regulador a nota técnica do reajuste.'],
  fontes: [['Lei 13.848/2019, agências reguladoras', 'https://planalto.gov.br/ccivil_03/_ato2019-2022/2019/lei/l13848.htm', 'arts. 2º a 10 e 42'], ['Lei Complementar SP 1.413/2024', 'https://www.al.sp.gov.br/repositorio/legislacao/lei.complementar/2024/compilacao-lei.complementar-1413-23.09.2024.html', 'agências do Estado e a SP Águas']],
  questoes: [
    ['O que impede o governo de trocar um diretor de agência por discordar de uma decisão?', ['O mandato fixo', 'A sede fora da capital', 'O concurso público', 'A taxa de fiscalização'], 0, 'Ele só perde o cargo nos casos escritos na lei.', 'Lei 13.848/2019, art. 3º'],
    ['No saneamento, o papel da ANA é:', ['fixar a tarifa de cada cidade.', 'operar estações de esgoto.', 'editar normas de referência.', 'multar consumidor em atraso.'], 2, 'A tarifa é assunto do regulador local.', 'Lei 9.984/2000, art. 4º-A'],
    ['A agência SP Águas nasceu da transformação de qual órgão?', ['CETESB', 'DAEE', 'Arsesp', 'Fundação Florestal'], 1, 'Ela herdou a outorga e a fiscalização dos rios do Estado.', 'Lei Complementar SP 1.413/2024, art. 66'],
    ['A Análise de Impacto Regulatório é feita:', ['depois da norma, para conferir o efeito.', 'só quando há denúncia na ouvidoria.', 'no fim do mandato dos diretores.', 'antes de criar a norma.'], 3, 'Ela serve para escolher a saída, e não para justificar a escolhida.', 'Lei 13.848/2019, art. 6º'],
    ['Qual é o prazo mínimo da consulta pública nas agências federais?', ['10 dias', '45 dias', '90 dias', '180 dias'], 1, 'Prazo menor só em caso urgente e com motivo.', 'Lei 13.848/2019, art. 9º, § 2º']] },

{ id: 'contam', ids: ['areas-contaminadas.contaminacao-de-solo-e-aguas-subte'], min: 7, conferido: '2026-12-23',
  ideia: 'O contaminante não fica parado: gruda no solo, evapora, dissolve ou boia. Saber em qual dessas formas ele está diz onde procurar e como tirar.',
  blocos: [
    ['As quatro formas', [
      '**Retida:** grudada no solo. Mais forte com argila e matéria orgânica.',
      '**Vapor:** no ar entre os grãos. Pode subir e entrar em casas.',
      '**Dissolvida:** na água subterrânea. Forma a **pluma**, que anda.',
      '**Livre:** o produto puro, sem se misturar com a água.']],
    ['Boia ou afunda', [
      '**LNAPL**, mais leve que a água: gasolina e diesel. Param perto do nível d\'água.',
      '**DNAPL**, mais pesado: solventes como o tricloroeteno. Atravessam a água e se juntam sobre camadas menos permeáveis. São os mais difíceis de achar e de tirar.']],
    ['Como a pluma anda', [
      '**Advecção:** vai junto com a água.',
      '**Dispersão:** se espalha e dilui pelo caminho.',
      '**Retardamento:** o que gruda no solo anda mais devagar que a água.',
      '**Biodegradação:** micróbios quebram o produto, com ou sem oxigênio.']]],
  tabela: { titulo: 'Os três valores da CETESB', cab: ['Valor', 'Quer dizer'], linhas: [['Referência de qualidade', 'Solo limpo ou água natural'], ['Prevenção', 'Acima dele, a qualidade pode piorar. Hora de monitorar e controlar'], ['Intervenção', 'Acima dele, pode haver risco à saúde. Hora de investigar e agir']] },
  atencao: [
    'O valor de intervenção do solo muda com o uso: agrícola, residencial ou industrial.',
    'A lista em vigor é a da **Decisão de Diretoria 125/2021/E**. Muito material ainda usa a de 2016.',
    'Degradar nem sempre melhora. O tricloroeteno vai virando outros produtos, e um deles, o **cloreto de vinila**, causa câncer.',
    'Retardamento não some com o contaminante. Só atrasa a chegada.'],
  caso: ['A água subterrânea anda 30 m por ano. O solo tem densidade de 1,6 kg/L, porosidade de 0,4 e coeficiente de distribuição (Kd) de 0,5 L/kg. Em quantos anos a pluma chega a um poço a 100 m?', 'Em 10 anos. O fator de retardamento é 1 + (1,6 × 0,5) ÷ 0,4 = 3. A pluma anda a um terço da água: 10 m por ano. A conta ignora dispersão, então a borda pode chegar antes.'],
  fontes: [['CETESB, manual, capítulo 1', CETESBGAC + 'Cap-1-Introducao-ao-Gerenciamento-de-Areas-Contaminadas.pdf', 'seção 1.5, transporte de contaminantes'], ['CETESB, valores orientadores, vigência', 'https://cetesb.sp.gov.br/wp-content/uploads/2022/09/DD-009-2022-E-I-Valores-Orientadores-prazo.pdf', 'quando passou a valer a lista de 2021'], [DEC59263[0], DEC59263[1], 'art. 3º, definições']],
  questoes: [
    ['A gasolina que vaza de um tanque e chega ao lençol tende a:', ['afundar até a rocha.', 'ficar perto do nível d\'água.', 'se misturar toda com a água.', 'grudar só na areia grossa.'], 1, 'Ela é mais leve que a água, um LNAPL.', 'CETESB, manual, seção 1.5'],
    ['Por que o tricloroeteno em fase livre é tão difícil de localizar?', ['Porque evapora inteiro em um dia de sol.', 'Porque só existe em solo argiloso.', 'Porque fica boiando sobre o lençol freático.', 'Porque afunda e se junta em camadas fundas.'], 3, 'É um DNAPL: segue o relevo das camadas menos permeáveis, e não o fluxo da água.', 'CETESB, manual, seção 1.5'],
    ['Uma amostra passou do valor de intervenção. Isso indica:', ['solo limpo, sem nada a fazer.', 'erro certo do laboratório.', 'possível risco à saúde.', 'multa automática ao dono.'], 2, 'O valor usa um cenário geral. O risco real vem da avaliação de risco.', 'Decreto SP 59.263/2013, art. 3º'],
    ['Solo com mais argila e matéria orgânica costuma:', ['segurar mais o contaminante.', 'deixar tudo passar direto.', 'transformar metal em gás.', 'impedir qualquer análise.'], 0, 'É a sorção, medida pelo Kd.', 'CETESB, manual, seção 1.5'],
    ['O fator de retardamento é 4, e a água anda 20 m por ano. A pluma anda:', ['80 m por ano', '20 m por ano', '5 m por ano', '4 m por ano'], 2, 'Basta dividir a velocidade da água pelo fator.', 'CETESB, manual, seção 1.5']] },

{ id: 'gac', ids: ['areas-contaminadas.gerenciamento-de-areas-contaminada'], min: 8, conferido: '2026-12-23',
  ideia: 'O gerenciamento é uma escada. Cada degrau responde a uma pergunta, muda a sigla da área e diz se é preciso subir o próximo.',
  blocos: [
    ['Identificar', [
      '**1. Avaliação preliminar:** há motivo para suspeitar? Histórico, visita e entrevista, em geral sem coletar solo.',
      '**2. Investigação confirmatória:** a contaminação existe? Primeiras amostras.',
      '**3. Investigação detalhada:** qual é o tamanho e para onde vai?',
      '**4. Avaliação de risco:** faz mal a alguém?']],
    ['Reabilitar', [
      '**5. Plano de intervenção:** o que fazer, com que meta e prazo. Pede garantia de pelo menos **125%** do custo.',
      '**6. Execução** da remediação e dos controles.',
      '**7. Monitoramento para encerramento:** em regra, **2 anos** com a meta mantida.',
      '**8. Termo de reabilitação** para o uso declarado.']],
    ['Quem responde', [
      'Respondem **juntos** quem causou, o dono do terreno, quem ocupa e quem se beneficia.',
      'Comprar um terreno contaminado é comprar o problema.',
      'Com perigo à vida ou à saúde, o responsável avisa **na hora** a CETESB e a Secretaria da Saúde.']]],
  tabela: { titulo: 'As siglas, na ordem', cab: ['Sigla', 'A área está'], linhas: [['AP', 'Com potencial de contaminação, pela atividade'], ['AS', 'Suspeita, com indícios'], ['ACI', 'Contaminada, sob investigação'], ['ACRi', 'Contaminada, com risco confirmado'], ['ACRe', 'Em remediação'], ['ACRu', 'Em reutilização, com outro uso planejado'], ['AME', 'Em monitoramento para encerramento'], ['AR', 'Reabilitada para o uso declarado']] },
  atencao: [
    'O manual da CETESB ganhou a **3ª edição** em 2025. A de 2001 está superada.',
    'Desde 2024, os relatórios vão à CETESB em **três blocos**: identificação, diagnóstico e intervenção (Decisão de Diretoria 056/2024/E).',
    '**Reabilitada não é limpa.** Uma área AR para uso industrial não serve para casa nem horta.',
    'A contaminação vai para a **matrícula do imóvel**. Consulte antes de comprar.'],
  caso: ['Uma construtora comprou um terreno onde funcionou um posto. A investigação achou benzeno acima do valor de intervenção. O posto fechou há 15 anos. Quem paga, e qual é a sigla?', 'A sigla é ACI. A construtora responde, por ser dona, e pode cobrar depois de quem causou. Ela precisa fazer a investigação detalhada e a avaliação de risco. Para erguer prédio ali, o plano de reutilização passa pela CETESB antes da obra.'],
  fontes: [[DEC59263[0], DEC59263[1], 'arts. 3º, 18, 19, 45 e 52'], ['CETESB, manual, capítulo 1', CETESBGAC + 'Cap-1-Introducao-ao-Gerenciamento-de-Areas-Contaminadas.pdf', 'etapas e siglas'], ['CETESB, Decisão de Diretoria 056/2024/E', 'https://cetesb.sp.gov.br/wp-content/uploads/2024/07/DD-056-2024-E-Agrupamento-em-blocos-etapas-gerenciamento-areas-contaminadas.pdf', 'os três blocos']],
  questoes: [
    ['Qual etapa se baseia em histórico, visita e entrevista?', ['Avaliação preliminar', 'Investigação detalhada', 'Avaliação de risco', 'Plano de intervenção'], 0, 'Ela aponta os pontos onde valerá a pena coletar.', 'CETESB, manual, capítulo 1'],
    ['A investigação confirmatória achou benzeno acima do valor de intervenção. A área passa a ser:', ['AP, com potencial', 'ACI, sob investigação', 'AR, reabilitada', 'AME, em monitoramento'], 1, 'O risco ainda não foi avaliado, por isso não é ACRi.', 'Decreto SP 59.263/2013, art. 28'],
    ['Quem pode ser cobrado pela remediação de um terreno?', ['Apenas quem causou a poluição', 'Apenas a prefeitura da cidade', 'Apenas a CETESB, com seu fundo', 'Também o dono atual'], 3, 'A responsabilidade é solidária.', 'Decreto SP 59.263/2013, art. 18'],
    ['Atingida a meta de remediação, o monitoramento para encerramento dura, em regra, ao menos:', ['3 meses', '6 meses', '2 anos', '10 anos'], 2, 'A CETESB pode aumentar ou reduzir esse prazo.', 'Decreto SP 59.263/2013, art. 52'],
    ['Uma área com sigla AR é aquela que:', ['voltou a ser igual ao que era antes.', 'é segura para o uso declarado.', 'pode receber qualquer uso no futuro.', 'nunca mais terá nenhuma restrição.'], 1, 'Mudou o uso, muda a conta do risco.', 'Decreto SP 59.263/2013, art. 3º']] },

{ id: 'riscoac', ids: ['areas-contaminadas.investigacao-confirmatoria-e-avali'], min: 8, conferido: '2026-12-23',
  ideia: 'Concentração alta não é o mesmo que risco. Só há risco quando existe um caminho entre o contaminante e uma pessoa ou outro bem a proteger.',
  blocos: [
    ['Duas investigações, duas perguntas', [
      '**Confirmatória: tem ou não tem?** Poucos pontos, nos lugares mais suspeitos. Um resultado acima do valor de intervenção, ou fase livre, já confirma.',
      '**Detalhada: quanto, até onde e para onde?** Desenha a pluma em três dimensões e mede como a água anda.']],
    ['Modelo conceitual', [
      'É o desenho da história: fonte, solo, água, caminhos e quem pode ser atingido.',
      'Nasce na avaliação preliminar e é **refeito a cada etapa**. Se um dado novo não cabe no desenho, o desenho está errado.']],
    ['O caminho de exposição', [
      '**Fonte → caminho → ponto de contato → pessoa.** Faltou um elo, não há exposição.',
      'As entradas são três: **ingestão, inalação e contato com a pele**.',
      'Conte também o caminho possível no futuro, como alguém furar um poço.']],
    ['A conta', [
      '**Não cancerígeno:** quociente = dose ÷ dose de referência. Aceitável até **1**.',
      '**Cancerígeno:** risco = dose × fator de carcinogenicidade. Aceitável até **1 em 100 mil**.',
      'Somam-se as substâncias e as vias, com os dois grupos separados.']]],
  atencao: [
    'A concentração máxima aceitável (**CMA**) é a conta do risco feita ao contrário. Ela vira a **meta** da remediação.',
    'Passar do padrão de potabilidade já basta para a área ser ACRi, mesmo que a conta do risco dê baixo.',
    'Poço mal instalado liga uma camada contaminada a uma limpa. A investigação pode piorar o problema.',
    'Criança não é adulto pequeno: come mais solo e pesa menos. A planilha da CETESB calcula separado.'],
  caso: ['Moradores bebem água de um poço. Para uma substância, a dose diária é 0,006 mg/kg, e a de referência, 0,004. Para outra, cancerígena, a dose é 0,0002, e o fator, 0,02. Quais são os resultados?', 'O quociente da primeira é 1,5, acima de 1: inaceitável. O risco da segunda é 0,000004, ou 4 em 1 milhão, abaixo de 1 em 100 mil: aceitável. Uma já basta para a área ser ACRi. O primeiro passo é parar o uso do poço.'],
  fontes: [['CETESB, manual, capítulo 8', CETESBGAC + 'Cap-8-Avaliacao-de-Risco.pdf', 'fórmulas e níveis aceitáveis'], ['CETESB, manual, capítulo 6', CETESBGAC + 'Cap-6-Investigacao-Confirmatoria.pdf', 'plano e classificação'], ['CETESB, manual, capítulo 7', CETESBGAC + 'Cap-7-Investigacao-Detalhada.pdf', 'o terceiro modelo conceitual']],
  questoes: [
    ['Para haver risco à saúde em uma área contaminada, é preciso ter:', ['só uma concentração muito alta.', 'só gente morando no terreno.', 'um laudo médico dos vizinhos.', 'fonte, caminho e receptor.'], 3, 'Tirar um desses elos já controla o risco.', 'CETESB, manual, capítulo 8'],
    ['A dose é 0,009 e a dose de referência é 0,003. O quociente de risco e a conclusão são:', ['0,33, aceitável', '3, aceitável', '3, inaceitável', '27, inaceitável'], 2, 'Para não cancerígenos, o limite é 1.', 'CETESB, manual, capítulo 8'],
    ['Qual é o risco aceitável para substâncias cancerígenas?', ['1 em 100 mil', '1 em 1.000', '1 em 10 milhões', '1 em 100'], 0, 'É o valor de 10 elevado a menos 5.', 'Resolução Conama 420/2009'],
    ['Para que serve a concentração máxima aceitável (CMA)?', ['Medir a chuva da área', 'Dar a meta da remediação', 'Calcular a multa da empresa', 'Escolher o laboratório'], 1, 'É a concentração que deixa o risco exatamente no limite.', 'CETESB, manual, capítulo 8'],
    ['A investigação detalhada serve para:', ['descobrir quem era o antigo dono.', 'dizer se há ou não contaminação.', 'medir a pluma e seu movimento.', 'emitir o termo de reabilitação.'], 2, 'Se existe contaminação, a confirmatória já respondeu.', 'CETESB, manual, capítulo 7']] },

{ id: 'remed', ids: ['areas-contaminadas.tecnicas-de-remediacao'], min: 7, conferido: '2026-12-23',
  ideia: 'Não existe a melhor técnica. Existe a que combina com o contaminante, com o solo e com o prazo. Quase sempre se usa mais de uma, em sequência.',
  blocos: [
    ['Quatro tipos de medida', [
      '**Tratamento:** destrói ou retira o contaminante.',
      '**Contenção:** isola, com barreira ou cobertura.',
      '**Controle de engenharia:** corta o caminho, como ventilar por baixo de um prédio.',
      '**Controle institucional:** restringe o uso, como proibir poço.']],
    ['Três perguntas para escolher', [
      '**Evapora?** Se sim, dá para puxar com ar.',
      '**O solo deixa passar?** Areia ajuda quase todas as técnicas. Argila trava quase todas.',
      '**Onde está?** Solo seco, água ou fase livre pedem coisas diferentes.']],
    ['A sequência comum', [
      '**1.** Tirar as pessoas do perigo. **2.** Remover a fonte e a fase livre. **3.** Tratar o solo e a pluma. **4.** Acompanhar até a meta.']]],
  tabela: { titulo: 'As técnicas mais cobradas', cab: ['Técnica', 'Boa para, e onde trava'], linhas: [['Extração de vapores', 'O que evapora, acima da água. Trava em argila'], ['Injeção de ar (air sparging)', 'O que evapora, dentro da água. Trava em camadas de argila'], ['Extração multifásica', 'Fase livre, vapor e água juntos. Trava em água muito funda'], ['Bombear e tratar', 'Segurar a pluma. Demora, e a concentração pode voltar'], ['Oxidação química', 'Pontos muito contaminados. O próprio solo gasta oxidante'], ['Barreira reativa', 'Pluma que passa por ela. Não trata a fonte'], ['Biorremediação', 'Combustíveis e alguns solventes. Depende das condições para os micróbios'], ['Atenuação natural monitorada', 'Pluma estável, sem ninguém exposto. Exige prova e acompanhamento']] },
  atencao: [
    '**Atenuação natural monitorada não é "não fazer nada".** É preciso provar com dados que a massa está caindo.',
    '**Efeito rebote:** ao desligar o bombeamento, a concentração pode subir, porque o que estava preso no solo volta para a água.',
    'Injetar ar sem recolher os vapores pode empurrá-los para dentro de casas. Por isso vem junto com a extração.',
    'Escavar e levar para aterro resolve rápido, mas só muda o problema de lugar.'],
  caso: ['Um posto em solo arenoso tem 30 cm de gasolina boiando sobre a água, a 4 m de fundo, e cheiro em um prédio vizinho. Qual é a ordem do que fazer?', 'Primeiro o prédio: medir explosividade, ventilar e avisar a CETESB e a Saúde. Depois, extração multifásica, que tira a gasolina livre, o vapor e a água. Em seguida, extração de vapores no solo. Com a fonte retirada e a pluma encolhendo, atenuação natural monitorada até a meta.'],
  fontes: [['CETESB, manual, capítulo 15', CETESBGAC + 'Cap-15-Medidas-de-Intervencao-em-Areas-Contaminadas.pdf', 'cada técnica, com limites'], ['CETESB, manual, capítulo 9', CETESBGAC + 'Cap-9-Elaboracao-do-Plano-de-Intervencao.pdf', 'como escolher e fixar metas']],
  questoes: [
    ['Vapores de gasolina em solo arenoso, acima do nível d\'água. A técnica mais direta é:', ['extração de vapores', 'barreira reativa', 'solidificação com cimento', 'bombeamento da água'], 0, 'O produto evapora, e a areia deixa o ar circular.', 'CETESB, manual, capítulo 15'],
    ['O bombeamento foi desligado, e a concentração na água voltou a subir. Isso se chama:', ['efeito rebote', 'atenuação natural', 'retardamento', 'intrusão de vapor'], 0, 'O contaminante preso no solo volta aos poucos para a água.', 'CETESB, manual, capítulo 15'],
    ['Proibir a abertura de poços na região de uma pluma é uma medida de:', ['tratamento no local', 'contenção', 'controle de engenharia', 'controle institucional'], 3, 'Ela muda o uso, e não o contaminante.', 'CETESB, manual, capítulo 9'],
    ['Antes de injetar oxidante em toda a área, o certo é:', ['dobrar a dose por segurança.', 'fazer um teste piloto.', 'fechar os poços de medição.', 'esperar o monitoramento final.'], 1, 'O próprio solo consome oxidante, e a dose só se descobre testando.', 'CETESB, manual, capítulo 15'],
    ['A barreira reativa permeável age sobre:', ['o vapor dentro das casas.', 'o tanque que está vazando.', 'a pluma que passa por ela.', 'todo o solo do terreno.'], 2, 'A água atravessa o material reativo e sai tratada.', 'CETESB, manual, capítulo 15']] }
];
/* EOF:aulas-gestao */
