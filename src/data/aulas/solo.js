// solo.js — aulas de solo: áreas contaminadas, remediação e recuperação. Formato em docs/AULAS.md; fontes só pelo id de fontes.js.
export const AULAS_SOLO = [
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
  fontes: [['gac-1', 'seção 1.5, transporte de contaminantes'], ['cetesb-dd-9', 'quando passou a valer a lista de 2021'], ['dec-sp-59263', 'art. 3º, definições'], ['ufrj-remediacao', 'confirma o que o manual diz'], ['ufsc-remediacao', 'confirma o que o manual diz'], ['bm-agua-subterranea', 'confirma o que o manual diz']],
  questoes: [
    { n: 1, p: 'A gasolina que vaza de um tanque e chega ao lençol tende a:',
      a: ['afundar até a rocha.', 'ficar perto do nível d\'água.', 'se misturar toda com a água.', 'grudar só na areia grossa.'], c: 1,
      x: 'Ela é mais leve que a água, um LNAPL.', f: 'gac-1', l: 'seção 1.5', v: 'ufrj-remediacao' },
    { n: 2, p: 'Por que o tricloroeteno em fase livre é tão difícil de localizar?',
      a: ['Porque evapora inteiro em um dia de sol.', 'Porque só existe em solo argiloso.', 'Porque fica boiando sobre o lençol freático.', 'Porque afunda e se junta em camadas fundas.'], c: 3,
      x: 'É um DNAPL: segue o relevo das camadas menos permeáveis, e não o fluxo da água.', f: 'gac-1', l: 'seção 1.5', v: 'ufsc-remediacao' },
    { n: 3, p: 'Uma amostra passou do valor de intervenção. Isso indica:',
      a: ['solo limpo, sem nada a fazer.', 'erro certo do laboratório.', 'possível risco à saúde.', 'multa automática ao dono.'], c: 2,
      x: 'O valor usa um cenário geral. O risco real vem da avaliação de risco.', f: 'dec-sp-59263', l: 'art. 3º' },
    { n: 4, p: 'Solo com mais argila e matéria orgânica costuma:',
      a: ['segurar mais o contaminante.', 'deixar tudo passar direto.', 'transformar metal em gás.', 'impedir qualquer análise.'], c: 0,
      x: 'É a sorção, medida pelo Kd.', f: 'gac-1', l: 'seção 1.5', v: 'bm-agua-subterranea' },
    { n: 5, p: 'O fator de retardamento é 4, e a água anda 20 m por ano. A pluma anda:',
      a: ['80 m por ano', '20 m por ano', '5 m por ano', '4 m por ano'], c: 2,
      x: 'Basta dividir a velocidade da água pelo fator.', f: 'bm-agua-subterranea', l: 'coeficiente de retardamento', b: 'r' }] },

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
  fontes: [['dec-sp-59263', 'arts. 3º, 18, 19, 45 e 52'], ['gac-1', 'etapas e siglas'], ['cetesb-dd-56', 'os três blocos'], ['conama-420', 'confirma o que o manual diz']],
  questoes: [
    { n: 1, p: 'Qual etapa se baseia em histórico, visita e entrevista?',
      a: ['Avaliação preliminar', 'Investigação detalhada', 'Avaliação de risco', 'Plano de intervenção'], c: 0,
      x: 'Ela aponta os pontos onde valerá a pena coletar.', f: 'gac-1', l: 'seção 1.2, item 4', v: 'conama-420', m: '2026-12-23' },
    { n: 2, p: 'A investigação confirmatória achou benzeno acima do valor de intervenção. A área passa a ser:',
      a: ['AP, com potencial', 'ACI, sob investigação', 'AR, reabilitada', 'AME, em monitoramento'], c: 1,
      x: 'O risco ainda não foi avaliado, por isso não é ACRi.', f: 'dec-sp-59263', l: 'art. 28' },
    { n: 3, p: 'Quem pode ser cobrado pela remediação de um terreno?',
      a: ['Apenas quem causou a poluição', 'Apenas a prefeitura da cidade', 'Apenas a CETESB, com seu fundo', 'Também o dono atual'], c: 3,
      x: 'A responsabilidade é solidária.', f: 'dec-sp-59263', l: 'art. 18' },
    { n: 4, p: 'Atingida a meta de remediação, o monitoramento para encerramento dura, em regra, ao menos:',
      a: ['3 meses', '6 meses', '2 anos', '10 anos'], c: 2,
      x: 'A CETESB pode aumentar ou reduzir esse prazo.', f: 'dec-sp-59263', l: 'art. 52' },
    { n: 5, p: 'Uma área com sigla AR é aquela que:',
      a: ['voltou a ser igual ao que era antes.', 'é segura para o uso declarado.', 'pode receber qualquer uso no futuro.', 'nunca mais terá nenhuma restrição.'], c: 1,
      x: 'Mudou o uso, muda a conta do risco.', f: 'dec-sp-59263', l: 'art. 3º' }] },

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
  fontes: [['gac-8', 'fórmulas e níveis aceitáveis'], ['gac-6', 'plano e classificação'], ['gac-7', 'o terceiro modelo conceitual'], ['conama-420', 'confirma o que o manual diz'], ['dec-sp-59263', 'art. 3º, XXI']],
  questoes: [
    { n: 1, p: 'Para haver risco à saúde em uma área contaminada, é preciso ter:',
      a: ['só uma concentração muito alta.', 'só gente morando no terreno.', 'um laudo médico dos vizinhos.', 'fonte, caminho e receptor.'], c: 3,
      x: 'Tirar um desses elos já controla o risco.', f: 'gac-8', l: 'seção 8.2, itens 1.1.2 e 1.1.3', v: 'conama-420', m: '2026-12-23' },
    { n: 2, p: 'A dose é 0,009 e a dose de referência é 0,003. O quociente de risco e a conclusão são:',
      a: ['0,33, aceitável', '3, aceitável', '3, inaceitável', '27, inaceitável'], c: 2,
      x: 'Para não cancerígenos, o limite é 1.', f: 'gac-8', l: 'quociente de risco', b: 'r' },
    { n: 3, p: 'Qual é o risco aceitável para substâncias cancerígenas?',
      a: ['1 em 100 mil', '1 em 1.000', '1 em 10 milhões', '1 em 100'], c: 0,
      x: 'É o valor de 10 elevado a menos 5.', f: 'conama-420', l: 'art. 6º, XIV' },
    { n: 4, p: 'Para que serve a concentração máxima aceitável (CMA)?',
      a: ['Medir a chuva da área', 'Dar a meta da remediação', 'Calcular a multa da empresa', 'Escolher o laboratório'], c: 1,
      x: 'É a concentração que deixa o risco exatamente no limite.', f: 'gac-8', l: 'seção 8.2, item 1.1.8', m: '2026-12-23' },
    { n: 5, p: 'A investigação detalhada serve para:',
      a: ['descobrir quem era o antigo dono.', 'dizer se há ou não contaminação.', 'medir a pluma e seu movimento.', 'emitir o termo de reabilitação.'], c: 2,
      x: 'Se existe contaminação, a confirmatória já respondeu.', f: 'dec-sp-59263', l: 'art. 3º, XXI' }] },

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
  fontes: [['gac-15', 'cada técnica, com limites'], ['gac-9', 'como escolher e fixar metas'], ['ufsc-remediacao', 'confirma o que o manual diz'], ['dec-sp-59263', 'art. 3º, XXII'], ['ufrj-remediacao', 'confirma o que o manual diz']],
  questoes: [
    { n: 1, p: 'Vapores de gasolina em solo arenoso, acima do nível d\'água. A técnica mais direta é:',
      a: ['extração de vapores', 'barreira reativa', 'solidificação com cimento', 'bombeamento da água'], c: 0,
      x: 'O produto evapora, e a areia deixa o ar circular.', f: 'gac-15', l: 'seção 15.2, item 3.1.3', v: 'ufsc-remediacao', m: '2026-12-23' },
    { n: 2, p: 'O bombeamento foi desligado, e a concentração na água voltou a subir. Isso se chama:',
      a: ['efeito rebote', 'atenuação natural', 'retardamento', 'intrusão de vapor'], c: 0,
      x: 'O contaminante preso no solo volta aos poucos para a água.', f: 'gac-15', l: 'seção 15.2, item 3.1.5', v: 'ufsc-remediacao', m: '2026-12-23' },
    { n: 3, p: 'Proibir a abertura de poços na região de uma pluma é uma medida de:',
      a: ['tratamento no local', 'contenção', 'controle de engenharia', 'controle institucional'], c: 3,
      x: 'Ela muda o uso, e não o contaminante.', f: 'dec-sp-59263', l: 'art. 3º, XXII' },
    { n: 4, p: 'Antes de injetar oxidante em toda a área, o certo é:',
      a: ['dobrar a dose por segurança.', 'fazer um teste piloto.', 'fechar os poços de medição.', 'esperar o monitoramento final.'], c: 1,
      x: 'O próprio solo consome oxidante, e a dose só se descobre testando.', f: 'gac-15', l: 'seção 15.2, item 3.1.11', v: 'ufsc-remediacao', m: '2026-12-23' },
    { n: 5, p: 'A barreira reativa permeável age sobre:',
      a: ['o vapor dentro das casas.', 'o tanque que está vazando.', 'a pluma que passa por ela.', 'todo o solo do terreno.'], c: 2,
      x: 'A água atravessa o material reativo e sai tratada.', f: 'gac-15', l: 'seção 15.2, item 3.1.14', v: 'ufrj-remediacao', m: '2026-12-23' }] },

{ id: 'prad', ids: ['restauracao-prad.projeto-de-recuperacao-de-areas-de'], min: 7, conferido: '2026-12-23',
  ideia: 'O PRAD é o projeto que diz como, com quê e até quando uma área degradada volta a cumprir sua função, e como provar que ela voltou.',
  blocos: [
    ['O que não pode faltar', [
      '**Diagnóstico:** o que degradou a área e como ela está.',
      '**Objetivo:** onde se quer chegar e qual ecossistema serve de referência.',
      '**Método, cronograma e manutenção.**',
      '**Indicadores** para acompanhar, como cobertura do solo, número de espécies e de mudas regenerando.']],
    ['Primeiro, tire a causa', [
      'Gado, fogo, erosão e capim agressivo derrubam qualquer plantio. Cercar e controlar vem antes da muda.']],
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
  fontes: [['in-ibama-14', 'texto completo'], ['lei-12651', 'art. 61-A, § 13'], ['lei-9985', 'art. 2º, XIII e XIV'], ['embrapa-recomposicao', 'isolamento dos fatores de degradação'], ['icmbio-savana', 'potencial de regeneração natural']],
  questoes: [
    { n: 1, p: 'Na Lei 9.985/2000, recuperação e restauração diferem porque a recuperação:',
      a: ['só vale para áreas de mineração.', 'usa apenas espécies exóticas.', 'pode chegar a uma condição diferente da original.', 'dispensa acompanhamento depois do plantio.'], c: 2,
      x: 'A restauração mira a condição mais próxima possível da original.', f: 'lei-9985', l: 'art. 2º, XIII e XIV' },
    { n: 2, p: 'Qual é o primeiro passo ao recuperar uma área degradada?',
      a: ['Eliminar a causa, como gado, fogo ou erosão.', 'Comprar as mudas para plantar na chuva.', 'Adubar a área inteira com a mesma dose.', 'Pedir a conversão da multa.'], c: 0,
      x: 'Sem tirar a causa, a área volta a degradar e o dinheiro do plantio se perde.', f: 'embrapa-recomposicao', l: 'isolamento dos fatores de degradação' },
    { n: 3, p: 'Pela IN Ibama 14/2024, quem é notificado tem quanto tempo para apresentar o PRAD?',
      a: ['15 dias', '30 dias', '4 anos', '90 dias'], c: 3,
      x: 'Dá para pedir até mais 90 dias, com justificativa. A execução tem outro prazo: quatro anos, que podem virar oito.', f: 'in-ibama-14', l: 'art. 14', m: '2026-12-23' },
    { n: 4, p: 'Uma área com solo preservado, ao lado de mata nativa, tende a pedir:',
      a: ['terraplenagem e plantio em área total.', 'condução da regeneração natural.', 'plantio de eucalipto em linha.', 'troca do solo superficial.'], c: 1,
      x: 'A mata vizinha fornece semente e fauna, e o solo ainda guarda banco de sementes.', f: 'embrapa-recomposicao', l: 'regeneração natural sem manejo' },
    { n: 5, p: 'Para que servem os indicadores de monitoramento do PRAD?',
      a: ['Para calcular o valor da multa.', 'Para dispensar o relatório de conclusão.', 'Para mostrar se a área está voltando e corrigir a tempo.', 'Para definir quem é o dono do imóvel.'], c: 2,
      x: 'É o indicador que transforma "parece que está melhorando" em prova.', f: 'in-ibama-14', l: 'art. 34, § 1º', v: 'embrapa-recomposicao', m: '2026-12-23' }] }
];
/* EOF:solo */
