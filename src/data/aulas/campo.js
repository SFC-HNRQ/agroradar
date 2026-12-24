// campo.js — aulas de campo: insumos, receituário e agricultura digital. Formato em docs/AULAS.md; fontes só pelo id de fontes.js.
export const AULAS_CAMPO = [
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
  fontes: [['lei-14785', 'arts. 2º a 11 e 52 a 57']],
  questoes: [
    { n: 1, p: 'Quem concede o registro de um agrotóxico para lavoura de soja?',
      a: ['O órgão federal da agricultura', 'O órgão federal da saúde', 'A secretaria estadual', 'O conselho de agronomia'], c: 0,
      x: 'Saúde e Meio Ambiente avaliam os riscos, mas o registro sai pela Agricultura.', f: 'lei-14785', l: 'arts. 4º e 5º' },
    { n: 2, p: 'Qual é o prazo de análise de um produto novo?',
      a: ['60 dias', '12 meses', '24 meses', '5 anos'], c: 2,
      x: 'Genéricos e equivalentes têm 12 meses. Produtos idênticos, 60 dias.', f: 'lei-14785', l: 'art. 3º' },
    { n: 3, p: 'Um produto apresenta risco inaceitável, mesmo com todas as medidas de controle. Ele:',
      a: ['pode ser vendido com tarja especial.', 'é liberado só para grandes propriedades.', 'recebe registro provisório de um ano.', 'não pode ser registrado.'], c: 3,
      x: 'Primeiro se avalia se a gestão de risco resolve. Se não resolve, não há registro.', f: 'lei-14785', l: 'art. 4º, § 3º' },
    { n: 4, p: 'Vender agrotóxico sem registro é:',
      a: ['infração punida só com advertência.', 'crime, com reclusão de 3 a 9 anos e multa.', 'permitido se o produto for registrado no exterior.', 'falta ética do vendedor, sem processo penal.'], c: 1,
      x: 'Isso inclui o contrabandeado, mesmo que tenha registro em outro país.', f: 'lei-14785', l: 'art. 56' },
    { n: 5, p: 'Qual lei rege hoje os agrotóxicos no Brasil?',
      a: ['Lei 7.802/1989, com alterações', 'Lei 9.605/1998, em capítulo próprio', 'Lei 15.070/2024, junto com os bioinsumos', 'Lei 14.785/2023, que revogou a de 1989'], c: 3,
      x: 'A 15.070/2024 cuida dos bioinsumos, em separado.', f: 'lei-14785', l: 'art. 65' }] },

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
  fontes: [['lei-14785', 'arts. 22, 39 e 41'], ['dec-4074', 'art. 1º, definição de intervalo de segurança']],
  questoes: [
    { n: 1, p: 'A receita agronômica pode ser emitida antes de a praga aparecer?',
      a: ['Não, precisa de foto do dano na lavoura.', 'Sim, como prevenção, por profissional habilitado.', 'Só em propriedade com menos de 4 módulos.', 'Só com autorização da prefeitura.'], c: 1,
      x: 'A lei de 2023 deixou isso escrito. A receita continua exigindo diagnóstico técnico.', f: 'lei-14785', l: 'art. 39, § 1º' },
    { n: 2, p: 'O usuário tem quanto tempo para devolver a embalagem vazia?',
      a: ['30 dias do uso', '6 meses da compra', '1 ano da compra', '5 anos da compra'], c: 2,
      x: 'A devolução inclui a tampa.', f: 'lei-14785', l: 'art. 41, § 2º' },
    { n: 3, p: 'Intervalo de segurança, ou carência, é o tempo entre:',
      a: ['a última aplicação e a colheita.', 'a compra e a primeira aplicação.', 'a aplicação e a volta do trabalhador à área.', 'duas aplicações do mesmo produto.'], c: 0,
      x: 'A volta do trabalhador à área é o intervalo de reentrada.', f: 'dec-4074', l: 'art. 1º, definição de intervalo de segurança' },
    { n: 4, p: 'A tríplice lavagem é exigida para a embalagem de produto que:',
      a: ['vem pronto para usar, em pó seco.', 'é aplicado só em semente.', 'tem registro há menos de um ano.', 'se dispersa em água.'], c: 3,
      x: 'A água da lavagem vai para o tanque, então nada se perde.', f: 'lei-14785', l: 'art. 41, § 4º' },
    { n: 5, p: 'Depois da devolução, quem responde pelo destino final das embalagens?',
      a: ['O produtor rural', 'Fabricante e comerciante', 'A prefeitura', 'O profissional que assinou a receita'], c: 1,
      x: 'O usuário cumpre a parte dele ao lavar e devolver no prazo.', f: 'lei-14785', l: 'art. 41, § 5º' }] },

{ id: 'precisao', ids: ['agtech-digital.agricultura-de-precisao'], min: 6, conferido: '2026-12-23',
  ideia: 'Um talhão não é igual por dentro. Agricultura de precisão é medir essa diferença e tratar cada parte como ela precisa, se compensar.',
  blocos: [
    ['É um jeito de gerir, e não uma máquina', [
      'O Ministério da Agricultura define como **gestão que leva em conta a variação do campo**, para ganhar mais e poluir menos.',
      'Dá para começar com GPS de celular, amostra de solo e caderno. A máquina cara vem depois, se vier.']],
    ['O ciclo', [
      '**Medir:** solo, planta e colheita, com a posição.',
      '**Entender:** por que aqui rende menos?',
      '**Agir:** dose diferente, correção no local ou outro uso para aquela parte.',
      '**Conferir:** o resultado pagou o custo?']],
    ['Duas formas de dividir', [
      '**Grade:** o talhão vira quadrados, com uma amostra composta em cada. Simples, mas cara se for fina.',
      '**Zona de manejo:** áreas que se comportam parecido por anos, vistas em mapas de colheita, solo e relevo.']]],
  tabela: { titulo: 'Que mapa responde o quê', cab: ['Mapa', 'Mostra'], linhas: [['Produtividade', 'Onde rendeu mais e menos'], ['Fertilidade', 'Onde corrigir e adubar'], ['Condutividade elétrica', 'Mudança de textura do solo'], ['NDVI', 'Onde a planta está diferente agora'], ['Altitude', 'Para onde a água e o adubo escorrem']] },
  atencao: [
    'Um ano de mapa de colheita não define zona. Junte **três ou mais**, porque a chuva muda tudo.',
    'Mapa bonito com poucas amostras engana. Entre os pontos, a cor é estimativa.',
    'Se o talhão é uniforme, taxa variável não paga. Meça antes de comprar.'],
  caso: ['Metade de um talhão precisa de 4 t/ha de calcário, e a outra metade não precisa de nada. A recomendação pela média é 2 t/ha. O que acontece?', 'Erra nos dois lados: falta em um e sobra no outro, com o mesmo gasto. Aplicando 4 t/ha só na metade certa, o calcário total é o mesmo e resolve o problema.'],
  fontes: [['mapa-ap', 'conceito e etapas'], ['embrapa-ap', 'amostragem e taxa variável'], ['embrapa-zonas', 'zonas de manejo']],
  questoes: [
    { n: 1, p: 'Agricultura de precisão é, antes de tudo:',
      a: ['ter um trator com piloto automático.', 'usar drone toda semana.', 'gerir conforme a variação do campo.', 'plantar com menos gente.'], c: 2,
      x: 'A máquina é meio. Sem variação medida, não há o que tratar diferente.', f: 'mapa-ap', l: 'definição de agricultura de precisão' },
    { n: 2, p: 'Zona de manejo é:',
      a: ['uma parte que se comporta de forma parecida.', 'o talhão mais perto da sede.', 'a área de preservação permanente do imóvel.', 'a faixa onde o trator vira.'], c: 0,
      x: 'Dentro dela, um mesmo tratamento serve.', f: 'embrapa-ap', l: 'zonas de manejo' },
    { n: 3, p: 'Quantos anos de mapa de colheita são recomendáveis para definir zonas?',
      a: ['Um só', 'Nenhum, basta a imagem', 'Dois dias', 'Três ou mais'], c: 3,
      x: 'Um ano atípico de chuva desenha a zona errada.', f: 'embrapa-zonas', l: 'zonas de manejo' },
    { n: 4, p: 'Qual vantagem a taxa variável traz quando há variação?',
      a: ['Dobra a produção em qualquer solo', 'Põe o insumo onde ele faz falta', 'Dispensa a análise de solo', 'Elimina o custo do adubo'], c: 1,
      x: 'Às vezes o gasto total é igual, mas o resultado melhora.', f: 'embrapa-ap', l: 'aplicação em taxa variável' },
    { n: 5, p: 'Um talhão tem fertilidade quase igual em todas as amostras. O melhor é:',
      a: ['comprar um distribuidor de taxa variável.', 'dobrar o número de amostras.', 'aplicar dose única.', 'dividir em dez zonas.'], c: 2,
      x: 'Sem variação, a tecnologia só acrescenta custo.', f: 'mapa-ap', l: 'variabilidade', b: 'a' }] },

{ id: 'sensores', ids: ['agtech-digital.sensores-e-iot-no-campo'], min: 6, conferido: '2026-12-23',
  ideia: 'Sensor bom é o que muda uma decisão. Antes de comprar, saiba qual pergunta ele responde e o que você fará com o número.',
  blocos: [
    ['O caminho do dado', [
      '**Sensor** mede. **Transmissão** leva: rádio de longo alcance (LoRa), celular ou satélite.',
      '**Plataforma** guarda e mostra. **Regra** transforma em ação: "passou de tal valor, irrigar".',
      'Sem a regra, sobra só um gráfico bonito.']],
    ['Instalar direito', [
      'Na **zona das raízes**, com o sensor bem encostado no solo, sem bolsão de ar.',
      'Em duas profundidades: a rasa diz **quando** irrigar, e a funda diz se passou **água demais**.',
      'Em um ponto que represente o talhão, longe de estrada, sulco e vazamento.']]],
  tabela: { titulo: 'Sensores de água no solo', cab: ['Sensor', 'Mede', 'Bom e ruim'], linhas: [['Tensiômetro', 'A força para a raiz tirar água', 'Barato e sem calibração; exige manutenção e não vai bem em solo muito seco'], ['Capacitivo (FDR)', 'Quanta água há', 'Preço médio e leitura contínua; precisa calibrar para o seu solo'], ['TDR', 'Quanta água há', 'O mais preciso e o mais caro']] },
  atencao: [
    'Um sensor mede **um ponto**. Em talhão que varia muito, ele não fala por todos.',
    'Sensor capacitivo sem calibração erra, principalmente em solo argiloso. Compare com amostra seca em estufa.',
    'Bateria, sinal e formiga derrubam mais projeto que o aparelho. Pergunte quem vai cuidar.',
    'Veja a cobertura de celular no talhão, e não na sede.'],
  caso: ['O sensor de 20 cm está seco e o de 60 cm está úmido. O que fazer?', 'Irrigação leve, só para repor a camada rasa. O fundo ainda tem água. Se os dois estivessem úmidos, era hora de parar, porque a água estaria descendo além da raiz e levando adubo.'],
  fontes: [['embrapa-sensores', 'profundidade e distância'], ['embrapa-irrigacao', 'comparação dos sensores']],
  questoes: [
    { n: 1, p: 'O tensiômetro mede:',
      a: ['a quantidade de adubo que há no solo.', 'a temperatura da folha.', 'a vazão da bomba.', 'a força para a raiz tirar água.'], c: 3,
      x: 'Por isso ele diz direto se a planta está em aperto.', f: 'embrapa-irrigacao', l: 'tensiômetro' },
    { n: 2, p: 'Qual sensor de umidade é o mais preciso e também o mais caro?',
      a: ['Capacitivo', 'TDR', 'Tensiômetro', 'Pluviômetro'], c: 1,
      x: 'O capacitivo fica no meio do caminho e pede calibração.', f: 'embrapa-irrigacao', l: 'sensores do tipo TDR' },
    { n: 3, p: 'Por que usar duas profundidades?',
      a: ['Para saber quando irrigar e se passou do ponto.', 'Para gastar menos bateria no aparelho.', 'Porque um dos sensores sempre acaba quebrando.', 'Para medir a chuva.'], c: 0,
      x: 'Água chegando embaixo da raiz é água e adubo perdidos.', f: 'embrapa-irrigacao', l: 'estações de controle e profundidade dos sensores' },
    { n: 4, p: 'O que falta quando o painel mostra o dado e ninguém age?',
      a: ['Mais sensores', 'Internet mais rápida', 'Uma regra de decisão', 'Outra cor no gráfico'], c: 2,
      x: 'Defina antes: com qual número, quem faz o quê.', f: null, b: 'r' },
    { n: 5, p: 'Antes de comprar sensores com transmissão por celular, verifique:',
      a: ['a cor da antena.', 'o sinal no talhão.', 'o sinal na sede.', 'a marca do trator.'], c: 1,
      x: 'Sede com sinal e lavoura sem sinal é comum.', f: null, b: 'r' }] },

{ id: 'drones', ids: ['agtech-digital.drones-e-imageamento-agricola'], min: 8, conferido: '2026-12-23',
  ideia: 'Drone enxerga o que o satélite não vê: planta por planta, no dia que você escolher. Mas tem regra para voar, e outra para pulverizar.',
  blocos: [
    ['Para mapear bem', [
      '**GSD** é o tamanho do pixel no chão. Voar mais baixo dá pixel menor, mais fotos e menos área por bateria.',
      '**Sobreposição** alta entre as fotos, perto de 75% na frente e 70% do lado, para o programa montar o mosaico.',
      '**Pontos de controle** no chão, com GPS preciso, deixam o mapa no lugar certo.',
      'Voe com sol alto e luz estável.']],
    ['Para voar (Anac, desde 16/06/2026)', [
      'O **RBAC 100** substituiu o RBAC-E 94. Agora vale o risco: categoria **Aberta**, **Específica** ou **Certificada**.',
      '**Aberta:** até 25 kg, à vista do piloto, até 120 m de altura e sem passar sobre quem não participa.',
      'Acima de 250 g, cadastre no **Sisant**. No uso profissional, a **prova teórica** passa a ser exigida em 1º/01/2027.']],
    ['O espaço aéreo e o rádio', [
      'Todo voo precisa de autorização no **Sarpas**, do Decea, mesmo dentro da fazenda.',
      'O controle precisa de homologação da **Anatel**.']],
    ['Para pulverizar (Mapa, Portaria 298/2021)', [
      'Registro no **Sipeagro**, inclusive do produtor que só usa na própria terra.',
      'Aplicador com 18 anos ou mais e curso **CAAR**, de 28 horas.',
      'Pelo menos **20 metros** de casas, animais, nascentes e áreas protegidas.',
      'Receita agronômica, bula e registro de cada aplicação.']]],
  atencao: [
    'Curso e apostila que falam em "classes 1, 2 e 3" ou "RBAC-E 94" estão **desatualizados**.',
    'O Ministério da Agricultura está revisando a Portaria 298. Veja se saiu outra.',
    'O produtor com drone próprio não pode prestar serviço ao vizinho. Para isso, precisa de registro como empresa.',
    'Regra de drone muda rápido. Confirme na Anac, no Decea e no Mapa antes de voar.'],
  caso: ['Você vai mapear um talhão, a trabalho, com um drone de 900 g. O que precisa estar em ordem?', 'Drone cadastrado no Sisant, rádio homologado pela Anatel, autorização no Sarpas, voo à vista e até 120 m, sem passar sobre pessoas. A partir de 2027, a prova teórica da Anac. O curso CAAR não, porque você não vai aplicar produto.'],
  fontes: [['anac-rbac100', 'RBAC 100 e categorias'], ['faep-drones', 'pulverização; a parte da Anac é anterior ao RBAC 100'], ['dronesense', 'resumo de uma empresa do setor, já com o RBAC 100'], ['port-mapa-298', 'de onde saiu uma das questões'], ['interagro-drones', 'introdução e conclusão']],
  questoes: [
    { n: 1, p: 'Qual norma da Anac vale para drones desde junho de 2026?',
      a: ['RBAC 100', 'RBAC-E 94', 'Portaria 298', 'ICA 100-12'], c: 0,
      x: 'O RBAC-E 94, de 2017, foi substituído.', f: 'anac-rbac100', l: 'notícia oficial de 16/06/2026' },
    { n: 2, p: 'Na categoria Aberta, a altura máxima é de:',
      a: ['30 m', '60 m', '120 m', '400 m'], c: 2,
      x: 'E sempre com o drone à vista do piloto.', f: 'anac-rbac100', l: 'categoria aberta' },
    { n: 3, p: 'Um produtor pulveriza só a própria lavoura com drone. Ele precisa de registro no Mapa?',
      a: ['Não, por ser dono da terra.', 'Só acima de 100 hectares.', 'Só se contratar piloto.', 'Sim, no Sipeagro.'], c: 3,
      x: 'O registro vale para quem aplica, em terra própria ou de terceiros.', f: 'port-mapa-298', l: 'registro no Sipeagro' },
    { n: 4, p: 'Qual distância mínima a pulverização com drone deve manter de casas e nascentes?',
      a: ['5 m', '20 m', '250 m', '500 m'], c: 1,
      x: 'A bula ou o Estado podem pedir mais.', f: 'port-mapa-298', l: 'distância mínima' },
    { n: 5, p: 'Voar mais baixo para mapear traz:',
      a: ['pixel menor e mais tempo de voo.', 'pixel maior e menos fotos.', 'mais área por bateria.', 'dispensa de autorização de voo.'], c: 0,
      x: 'O detalhe melhora, mas cada foto cobre menos chão.', f: 'interagro-drones', l: 'introdução e conclusão', b: 'a' }] },

{ id: 'decisao', ids: ['agtech-digital.dados-de-fazenda-e-apoio-a-decisao'], min: 6, conferido: '2026-12-23',
  ideia: 'Fazenda tem dado sobrando e resposta faltando. Comece pela decisão que precisa tomar e vá atrás só do que ela pede.',
  blocos: [
    ['Do dado à decisão', [
      '**Dado:** 62 sacas no talhão 4.',
      '**Informação:** o talhão 4 rendeu 15% menos que a média, pelo terceiro ano.',
      '**Decisão:** abrir trincheira, analisar o solo e refazer a conta de plantar ali.']],
    ['Registro que serve', [
      'Sempre com **data, lugar, quantidade e unidade**.',
      'O mesmo nome para o mesmo talhão, todo ano.',
      'Anotado na hora. De memória, no fim do mês, vira chute.']],
    ['Ferramentas gratuitas', [
      '**Zarc Plantio Certo:** época de plantio por município e solo, com risco de perda de 20%, 30% ou 40%.',
      '**WebAmbiente:** espécies nativas e estratégia para recompor vegetação.',
      '**AgroAPI:** dados da Embrapa para quem programa.']]],
  tabela: { titulo: 'Os números que mais decidem', cab: ['Indicador', 'Conta'], linhas: [['Custo por saca', 'Custo por hectare ÷ sacas por hectare'], ['Margem por hectare', '(Preço − custo por saca) × sacas por hectare'], ['Ponto de equilíbrio', 'Custo por hectare ÷ preço da saca'], ['Retorno', 'Ganho a mais ÷ gasto a mais']] },
  atencao: [
    'Dado do produtor é **dado pessoal** quando o identifica. Vale a LGPD: peça autorização, diga para que usa e guarde com cuidado.',
    'Leia o contrato da plataforma: de quem é o dado, e se dá para levar embora.',
    'Média da fazenda esconde o talhão que dá prejuízo. Separe.'],
  caso: ['O custo foi de R$ 5.400 por hectare, com 60 sacas por hectare e preço de R$ 110. Qual é o custo por saca, a margem e o ponto de equilíbrio?', 'Custo de R$ 90 por saca. Margem de R$ 1.200 por hectare: 20 reais em cada uma das 60 sacas. Equilíbrio em 49 sacas por hectare: 5.400 ÷ 110. Abaixo disso, o talhão paga para produzir.'],
  fontes: [['embrapa-zarc', 'risco climático por município'], ['embrapa-ater', 'lista de aplicativos gratuitos'], ['embrapa-lgpd', 'LGPD aplicada ao campo']],
  questoes: [
    { n: 1, p: 'Qual destas frases já é informação, e não só dado?',
      a: ['Choveu 12 mm.', 'O talhão 2 rendeu 20% menos que a média.', 'A temperatura foi de 31 °C.', 'O tanque tem 400 litros.'], c: 1,
      x: 'Ela compara, e por isso orienta.', f: null, b: 'r' },
    { n: 2, p: 'Custo de R$ 4.800 por hectare e 80 sacas por hectare. O custo por saca é:',
      a: ['R$ 48', 'R$ 80', 'R$ 38', 'R$ 60'], c: 3,
      x: 'Conta: 4.800 ÷ 80 sacas.', f: null, b: 'r' },
    { n: 3, p: 'O Zarc Plantio Certo ajuda a decidir:',
      a: ['quando plantar, conforme o risco climático.', 'qual trator comprar.', 'o preço de venda da safra.', 'o salário do operador.'], c: 0,
      x: 'Ele também conta para seguro e crédito rural.', f: 'embrapa-zarc', l: 'risco climático por data de plantio' },
    { n: 4, p: 'Uma empresa quer usar os dados de produtores identificados. Ela deve:',
      a: ['usar, porque dado de fazenda é público.', 'esperar cinco anos.', 'ter base legal e explicar o uso.', 'apagar só o telefone.'], c: 2,
      x: 'Se o dado identifica a pessoa, a LGPD vale.', f: 'embrapa-lgpd', l: 'bases legais' },
    { n: 5, p: 'Por onde começar um sistema de dados na fazenda?',
      a: ['Pelo sensor mais moderno que houver', 'Por guardar tudo o que der', 'Pela cor do painel', 'Pela decisão que falta tomar'], c: 3,
      x: 'A pergunta define o que medir. O contrário gera arquivo morto.', f: null, b: 'r' }] }
];
/* EOF:campo */
