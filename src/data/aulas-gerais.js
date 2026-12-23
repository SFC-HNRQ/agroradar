// aulas-gerais.js — matérias gerais de concurso: português, lógica, administração pública, informática e dados públicos. Mesmo formato de aulas-leis.js, com mais questões por aula.
export const AULAS_GERAIS = [
{ id: 'portugues', ids: ['regulacao-publica.portugues-para-provas'], min: 8, conferido: '2026-12-23',
  ideia: 'A prova não quer que você decore a gramática. Ela repete uma dúzia de armadilhas, e quase todas se resolvem com um teste rápido.',
  blocos: [
    ['Crase em um teste', [
      'Troque a palavra feminina por uma masculina. Virou **ao**? Então tem crase: "fui **à** feira", porque "fui **ao** mercado".',
      'Nunca antes de verbo, de palavra masculina ou de "ela", "esta" e "você".',
      'Cidade: se você "volta **da**", vai "**à**". Se "volta **de**", vai "**a**". Volto de Piracicaba, vou a Piracicaba.']],
    ['Concordância', [
      '**Haver** no sentido de existir não vai para o plural: "havia três poços".',
      '**Fazer** contando tempo também não: "faz dez anos".',
      'Sujeito depois do verbo engana: "**chegaram** ontem os laudos".']],
    ['Vírgula', [
      'Nunca separe o sujeito do verbo nem o verbo do complemento.',
      'Com vírgulas, "que" explica e vale para **todos**. Sem vírgulas, restringe a **alguns**.']],
    ['Texto', [
      'Marque só o que o texto diz, e não o que você sabe do assunto.',
      'Cuidado com **sempre, nunca, todos e apenas**. Costumam tornar a frase errada.']]],
  tabela: { titulo: 'Palavras que ligam ideias', cab: ['Ideia', 'Palavras'], linhas: [['Oposição', 'mas, porém, contudo, entretanto'], ['Concessão', 'embora, ainda que, mesmo que'], ['Causa', 'porque, já que, visto que'], ['Conclusão', 'portanto, logo, assim'], ['Condição', 'se, caso, desde que']] },
  atencao: [
    '**Por que** (pergunta), **porque** (resposta), **por quê** (fim de frase) e **porquê** (o motivo, com artigo antes).',
    '**Mal** é o contrário de bem. **Mau** é o contrário de bom.',
    '**Implicar**, no sentido de causar, não pede "em": "o atraso implica multa".',
    'Banca FGV cobra mais interpretação. A FCC cobra mais regra. Treine as duas.'],
  caso: ['Corrija: "Fazem dois meses que os técnicos, visitaram à fazenda, e haviam muitos problemas."', '"Faz dois meses que os técnicos visitaram a fazenda, e havia muitos problemas." São quatro erros: fazer indicando tempo, vírgula entre sujeito e verbo, crase com verbo que não pede "a" e haver no sentido de existir.'],
  fontes: [['Manual de Redação da Presidência', 'https://www.gov.br/pt-br/servicos/consultar-o-manual-de-redacao-da-presidencia-da-republica', 'capítulos de concordância, regência e pontuação'], ['Assembleia de SP, manual de redação', 'https://www.al.sp.gov.br/arquivos/documentacao/estudos-e-manuais/ManualRA.pdf', 'capítulo 9, sobre crase']],
  questoes: [
    ['Em qual frase o acento de crase está correto?', ['O técnico foi à Piracicaba ontem.', 'A equipe chegou à nascente cedo.', 'Ele se referiu à ela no laudo.', 'O rio começou à subir de noite.'], 1, 'Teste: chegou ao rio, chegou à nascente. As outras têm cidade sem artigo, pronome e verbo.', 'Conceito de crase'],
    ['Qual frase segue a norma-padrão?', ['Haviam três poços sem outorga.', 'Fazem dez anos que não chove assim.', 'Havia três poços sem outorga.', 'Devem haver poços sem outorga.'], 2, 'Haver, no sentido de existir, fica no singular, e leva o auxiliar junto.', 'Conceito de concordância verbal'],
    ['Em qual frase o verbo concorda com o sujeito que vem depois dele?', ['Faltou, na coleta, duas amostras.', 'Chegou ontem os laudos do laboratório.', 'Sobrou na caixa três frascos vazios.', 'Foram feitas no local cinco medições.'], 3, 'Ponha na ordem direta: cinco medições foram feitas.', 'Conceito de concordância verbal'],
    ['Qual frase está de acordo com a regência da norma-padrão?', ['O atraso na entrega implica multa.', 'A empresa obedeceu o prazo da licença.', 'Os alunos assistiram a palestra inteira.', 'O fiscal preferiu ir do que esperar.'], 0, 'O certo nas outras: obedeceu ao prazo, assistiram à palestra, preferiu ir a esperar.', 'Conceito de regência verbal'],
    ['Em qual frase a vírgula está errada?', ['Em março, o nível do rio baixou.', 'O comitê de bacia, aprovou o plano.', 'O laudo, segundo o perito, está completo.', 'Choveu pouco, mas o poço não secou.'], 1, 'Ela separa o sujeito do verbo.', 'Conceito de pontuação'],
    ['"Choveu 80 mm; contudo, o solo continuou seco." A palavra que substitui "contudo" sem mudar o sentido é:', ['portanto', 'porque', 'entretanto', 'além disso'], 2, 'As duas marcam oposição.', 'Conceito de coesão textual'],
    ['"Embora o rio esteja limpo, ninguém nada nele." A palavra "embora" indica:', ['causa', 'condição', 'conclusão', 'concessão'], 3, 'Ela admite um fato que não impede o outro.', 'Conceito de coesão textual'],
    ['"Os produtores, que aderiram ao programa, receberam mudas." Com as vírgulas, entende-se que:', ['todos aderiram e receberam.', 'só uma parte dos produtores aderiu.', 'nenhum produtor recebeu as mudas.', 'os produtores vão aderir depois.'], 0, 'Entre vírgulas, a oração explica o grupo inteiro. Sem elas, separaria uma parte.', 'Conceito de orações adjetivas'],
    ['Em qual frase o "porquê" foi usado corretamente?', ['Não sei porque o poço secou.', 'O poço secou por que faltou chuva.', 'Ele explicou o porquê da multa.', 'Porquê o poço secou tão cedo?'], 2, 'Com artigo antes, é substantivo: junto e com acento.', 'Conceito de ortografia'],
    ['Complete: "O equipamento foi ___ instalado e deu ___ resultado."', ['mau, mal', 'mal, mau', 'mal, mal', 'mau, mau'], 1, 'Bem instalado, bom resultado. Troque pelo contrário e a dúvida acaba.', 'Conceito de ortografia'],
    ['Qual frase usa "cujo" ou "que" da forma correta?', ['O rio que a água dele é escura nasce aqui.', 'O rio cujo a água é escura nasce aqui.', 'O rio onde a água é escura nasce aqui dele.', 'O rio cuja água é escura nasce aqui.'], 3, '"Cujo" indica posse, concorda com o que vem depois e não aceita artigo.', 'Conceito de pronome relativo'],
    ['"Nem toda área reabilitada pode receber moradia." Dessa frase se conclui que:', ['alguma área reabilitada não pode.', 'nenhuma área reabilitada pode receber.', 'toda área reabilitada já tem moradia.', 'moradia é proibida em qualquer área.'], 0, '"Nem toda" nega o "toda". Basta uma que não possa.', 'Conceito de interpretação de texto'],
    ['A voz passiva de "O órgão multou a empresa" é:', ['A empresa multou o órgão.', 'A empresa foi multada pelo órgão.', 'O órgão tinha multado a empresa.', 'Multou-se o órgão pela empresa.'], 1, 'O objeto vira sujeito, e o tempo do verbo se mantém.', 'Conceito de vozes verbais'],
    ['Em qual frase a posição do pronome segue a norma-padrão?', ['Me enviaram o laudo do poço ontem.', 'Não enviaram-me o laudo ontem.', 'Nunca me enviaram o laudo.', 'Espero que enviem-me o laudo.'], 2, 'Palavra negativa puxa o pronome para antes do verbo, e frase não começa com ele.', 'Conceito de colocação pronominal'],
    ['Qual palavra está escrita conforme o Acordo Ortográfico?', ['idéia', 'vôo', 'heróico', 'saúde'], 3, 'As outras perderam o acento: ideia, voo e heroico.', 'Conceito de ortografia']] },

{ id: 'logica', ids: ['regulacao-publica.raciocinio-logico-para-provas'], min: 7, conferido: '2026-12-23',
  ideia: 'Lógica de concurso tem poucas regras. Quem sabe negar uma frase e inverter um "se... então" já acerta a maior parte.',
  blocos: [
    ['Negar sem errar', [
      '**Todo** A é B → **algum** A não é B. Nunca "nenhum".',
      '**Algum** A é B → **nenhum** A é B.',
      '**P e Q** → não P **ou** não Q. **P ou Q** → não P **e** não Q.',
      '**Se P, então Q** → P **e** não Q.']],
    ['Se... então', [
      '"Se chove, o rio sobe." O rio **não** subiu? Então **não** choveu. É a **contrapositiva**, sempre válida.',
      'O rio subiu? **Nada se conclui.** Pode ter sido uma comporta.',
      'Não choveu? Também não se conclui nada.']],
    ['Argumento ruim', [
      '**Falsa causa:** veio depois, logo foi por causa.',
      '**Ataque à pessoa:** critica quem fala, e não o que foi dito.',
      '**Generalização:** um caso vira regra.',
      '**Falso dilema:** finge que só há duas saídas.']],
    ['Resolver problemas', [
      '**Cinco porquês:** pergunte "por quê?" até chegar à causa que, corrigida, evita a repetição.',
      'Em conjuntos, comece sempre pela **interseção**.']]],
  tabela: { titulo: 'Quando a frase é falsa', cab: ['Frase', 'Só é falsa se'], linhas: [['P e Q', 'pelo menos uma for falsa'], ['P ou Q', 'as duas forem falsas'], ['Se P, então Q', 'P for verdadeira e Q, falsa'], ['P se e somente se Q', 'uma for verdadeira e a outra, falsa']] },
  atencao: [
    'Subir 20% e cair 20% **não** volta ao começo. Sobra 96%.',
    '"Só se" e "se" são diferentes. "Só entra se tiver senha" não garante que quem tem senha entra.',
    'Em regra de três, veja se as grandezas andam juntas ou ao contrário. Mais gente, menos dias.'],
  caso: ['Em um grupo de 50 produtores, 30 plantam milho, 25 plantam soja e 10 plantam os dois. Quantos não plantam nenhum?', '5. Comece pelos 10 que plantam os dois. Só milho: 20. Só soja: 15. Somando, 45 plantam algo. Restam 5.'],
  fontes: [['TJSP, apostila de raciocínio lógico', 'https://www.tjsp.jus.br/Download/EJUS/AVAS/Capacitacao/Apostila03RaciocinioLogico.pdf', 'proposições, sequências e problemas'], ['USP, texto de lógica', 'https://www.ime.usp.br/~dpdias/2012/MAT1513-10-Texto%20L%F3gica.pdf', 'condicional e contrapositiva']],
  questoes: [
    ['A negação de "Todo rio da bacia está limpo" é:', ['Nenhum rio da bacia está limpo.', 'Todo rio da bacia está sujo.', 'Algum rio da bacia não está limpo.', 'Algum rio da bacia está limpo.'], 2, 'Basta uma exceção para derrubar um "todo".', 'Conceito de lógica: negação'],
    ['"Se chove, o rio sobe." O rio não subiu. Então:', ['choveu, mas pouco.', 'não choveu.', 'vai chover amanhã.', 'nada se pode concluir.'], 1, 'É a contrapositiva: sem o efeito, não houve a causa.', 'Conceito de lógica: contrapositiva'],
    ['"Se a bomba liga, a luz acende." A luz acendeu. Sobre a bomba:', ['ela com certeza ligou.', 'ela com certeza não ligou.', 'ela está com defeito.', 'nada se pode concluir.'], 3, 'A luz pode ter acendido por outro motivo.', 'Conceito de lógica: condicional'],
    ['A negação de "O laudo é longo e claro" é:', ['O laudo não é longo ou não é claro.', 'O laudo não é longo e não é claro.', 'O laudo é curto e também é confuso.', 'O laudo é longo ou é claro.'], 0, 'Ao negar, o "e" vira "ou".', 'Conceito de lógica: leis de De Morgan'],
    ['Qual é o próximo número da sequência 2, 5, 11, 23, 47?', ['94', '95', '96', '71'], 1, 'Cada termo é o dobro do anterior mais 1.', 'Conceito de sequências'],
    ['De 40 imóveis, 22 têm nascente, 18 têm represa e 6 têm as duas. Quantos não têm nenhuma?', ['0', '4', '6', '12'], 2, 'Com alguma das duas: 22 + 18 − 6 = 34. Sobram 6.', 'Conceito de conjuntos'],
    ['Quatro técnicos fazem um cadastro em 6 dias. Oito técnicos, no mesmo ritmo, levam:', ['12 dias', '6 dias', '4 dias', '3 dias'], 3, 'O dobro de gente leva a metade do tempo. A proporção é inversa.', 'Conceito de regra de três'],
    ['Um preço subiu 20% e depois caiu 20%. Em relação ao início, ele está:', ['4% menor', 'igual ao que era', '4% maior', '20% menor'], 0, 'Conta: 1,20 × 0,80 = 0,96.', 'Conceito de porcentagem'],
    ['"O projeto está errado, porque quem o escreveu é jovem." Esse argumento é um caso de:', ['ataque à pessoa', 'falsa causa', 'generalização apressada', 'falso dilema'], 0, 'A idade do autor não diz nada sobre o projeto.', 'Conceito de falácias'],
    ['"Instalaram a antena e, no mês seguinte, o poço secou. A antena secou o poço." O erro é:', ['ataque à pessoa', 'falso dilema', 'falsa causa', 'apelo à maioria'], 2, 'Vir depois não é o mesmo que ser causado por.', 'Conceito de falácias'],
    ['A técnica dos cinco porquês serve para:', ['escolher os cinco responsáveis.', 'dividir a equipe em cinco partes.', 'aprovar um plano em cinco etapas.', 'chegar à causa de origem.'], 3, 'Corrigir só o sintoma faz o problema voltar.', 'Conceito de análise de causa raiz']] },

{ id: 'admpub', ids: ['regulacao-publica.administracao-publica-e-etica'], min: 8, conferido: '2026-12-23',
  ideia: 'Na vida privada, pode-se fazer tudo o que a lei não proíbe. No serviço público, só o que a lei permite. Quase toda a matéria nasce dessa frase.',
  blocos: [
    ['Os cinco princípios (art. 37)', [
      '**Legalidade:** só faz o que a lei autoriza.',
      '**Impessoalidade:** trata todos igual e não promove ninguém.',
      '**Moralidade:** não basta ser legal, tem de ser honesto.',
      '**Publicidade:** o que o Estado faz é público, em regra.',
      '**Eficiência:** bom resultado com o recurso que há.']],
    ['Direta e indireta', [
      '**Direta:** a própria União, os Estados e os municípios, com ministérios e secretarias.',
      '**Indireta:** autarquias, fundações públicas, empresas públicas e sociedades de economia mista.',
      'Passar tarefa a outro **órgão de dentro** é desconcentrar. Passar a outra **pessoa jurídica** é descentralizar.']],
    ['Os poderes', [
      '**De polícia:** limita o particular pelo bem de todos, como interditar uma obra.',
      '**Hierárquico:** dá ordens e revisa. **Disciplinar:** pune o servidor.',
      '**Regulamentar:** detalha a lei por decreto.']],
    ['Desfazer um ato', [
      '**Anular:** o ato é ilegal. **Revogar:** é legal, mas deixou de convir.',
      'A administração pode fazer os dois sozinha. É a **autotutela**. O juiz só anula.']]],
  tabela: { titulo: 'Quem é quem na indireta', cab: ['Entidade', 'O que é', 'Exemplo'], linhas: [['Autarquia', 'Direito público, faz atividade típica do Estado', 'Ibama, SP Águas'], ['Fundação pública', 'Patrimônio com um fim social', 'Funai, IBGE'], ['Empresa pública', 'Direito privado, capital todo público', 'Embrapa, Caixa'], ['Economia mista', 'Sociedade anônima, com sócios privados', 'Petrobras, Banco do Brasil']] },
  atencao: [
    'Desde 2021, **improbidade** exige **dolo**, a vontade de fazer o errado. Erro sem intenção não é mais improbidade, mas ainda pode ser punido de outro jeito.',
    '**Conflito de interesses** existe mesmo sem prejuízo e mesmo sem pagamento.',
    '**Eficácia** é cumprir a meta. **Eficiência** é gastar pouco para isso. **Efetividade** é mudar a realidade.',
    'Empregado de empresa pública também entra por concurso, embora siga a CLT.'],
  caso: ['Um fiscal ambiental dá consultoria, nas folgas e de graça, para uma empresa que ele fiscaliza. Há problema?', 'Sim. É conflito de interesses. Não importa que seja fora do horário, sem pagamento ou sem dano provado: a decisão dele deixa de ser isenta. Fere também a moralidade e a impessoalidade.'],
  fontes: [['Constituição Federal', 'https://www.planalto.gov.br/ccivil_03/Constituicao/Constituicao.htm', 'art. 37'], ['CGU, conflito de interesses', 'https://www.gov.br/cgu/pt-br/centrais-de-conteudo/publicacoes/integridade/arquivos/conflito-de-interesses_perguntas-e-respostas.pdf/@@download/file', 'Lei 12.813/2013 em perguntas e respostas'], ['Lei 8.429/1992, improbidade', 'https://www.planalto.gov.br/ccivil_03/leis/l8429.htm?hidemenu=true', 'art. 1º, com a mudança de 2021']],
  questoes: [
    ['Qual destes é um princípio escrito no caput do art. 37 da Constituição?', ['Eficiência', 'Lucratividade', 'Sigilo', 'Informalidade'], 0, 'Os cinco são legalidade, impessoalidade, moralidade, publicidade e eficiência.', 'Constituição, art. 37'],
    ['Um prefeito põe o próprio nome e foto na placa de uma obra. Ele fere, antes de tudo, a:', ['eficiência', 'impessoalidade', 'autotutela', 'hierarquia'], 1, 'A obra é do município, e a propaganda não pode promover pessoa.', 'Constituição, art. 37, § 1º'],
    ['Faz parte da administração indireta:', ['um ministério', 'uma secretaria do Estado', 'uma autarquia', 'a Câmara Municipal'], 2, 'Ministério e secretaria são órgãos da direta.', 'Conceito de administração pública'],
    ['A agência SP Águas é:', ['uma secretaria de governo.', 'uma empresa com sócios privados.', 'uma organização social.', 'uma autarquia de regime especial.'], 3, 'Tem personalidade própria, autonomia e diretores com mandato.', 'Lei Complementar SP 1.413/2024, art. 1º'],
    ['Um fiscal presta consultoria gratuita a uma empresa que ele fiscaliza. Isso é:', ['permitido, por ser de graça.', 'permitido, se for na folga dele.', 'problema só se houver denúncia.', 'conflito de interesses.'], 3, 'A falta de pagamento não devolve a isenção.', 'Lei 12.813/2013, art. 5º'],
    ['Pela autotutela, a administração pode:', ['anular os próprios atos ilegais.', 'criar crimes por decreto.', 'ignorar uma decisão judicial.', 'julgar as ações contra ela.'], 0, 'Ela não precisa esperar o juiz para corrigir o próprio erro.', 'Conceito de direito administrativo'],
    ['Um ato legal deixou de ser conveniente. A administração deve:', ['anulá-lo', 'revogá-lo', 'publicá-lo de novo', 'levá-lo ao juiz'], 1, 'Anular é para ato ilegal.', 'Conceito de direito administrativo'],
    ['Interditar uma obra que desmata sem licença é exercício do poder:', ['hierárquico', 'disciplinar', 'de polícia', 'regulamentar'], 2, 'Ele limita o particular em favor da coletividade.', 'Conceito de direito administrativo'],
    ['Desde a reforma de 2021, só há improbidade administrativa quando há:', ['erro de digitação no processo.', 'notícia do caso na imprensa.', 'prejuízo acima de um milhão.', 'intenção de agir errado.'], 3, 'A lei passou a exigir dolo.', 'Lei 8.429/1992, art. 1º'],
    ['Um programa plantou as 10 mil mudas da meta, mas a mata não voltou. Faltou:', ['eficácia', 'efetividade', 'legalidade', 'publicidade'], 1, 'A meta foi cumprida, mas a realidade não mudou.', 'Conceito de gestão pública'],
    ['Na análise SWOT, uma lei nova que favorece o trabalho do órgão é uma:', ['força', 'fraqueza', 'oportunidade', 'ameaça'], 2, 'Veio de fora e ajuda. Força seria algo de dentro.', 'Conceito de planejamento estratégico'],
    ['Prestar contas e responder pelas próprias decisões é o que se chama de:', ['accountability', 'desconcentração', 'discricionariedade', 'autarquia'], 0, 'Vai além de publicar: inclui explicar e sofrer consequências.', 'Conceito de governança pública']] },

{ id: 'digital', ids: ['regulacao-publica.lai-lgpd-e-informatica'], min: 8, conferido: '2026-12-23',
  ideia: 'Duas leis puxam para lados opostos: a de acesso manda abrir a informação do governo, e a de proteção manda guardar a das pessoas. A prova cobra a fronteira.',
  blocos: [
    ['Acesso à informação (Lei 12.527)', [
      '**Transparência ativa:** o órgão publica sem ninguém pedir. **Passiva:** responde a um pedido.',
      'Prazo de **20 dias**, com mais **10** se houver justificativa. Negou? Recurso em 10 dias.',
      'O órgão **não pode exigir o motivo** do pedido. E o serviço é gratuito, fora o custo da cópia.',
      'Sigilo máximo: **reservada** 5 anos, **secreta** 15 e **ultrassecreta** 25.']],
    ['Proteção de dados (Lei 13.709)', [
      '**Dado pessoal** identifica alguém. **Sensível** é o que pode gerar discriminação: saúde, religião, política, raça, biometria.',
      '**Controlador** decide. **Operador** executa. **Encarregado** atende o titular e a ANPD.',
      'Consentimento é só uma das bases. O órgão público usa mais a **política pública** e a **obrigação legal**.',
      'Peça só o necessário, para um fim informado.']],
    ['Segurança', [
      '**Phishing:** mensagem falsa que rouba senha com pressa ou medo.',
      '**Engenharia social:** engana a pessoa, e não o computador.',
      '**Duas etapas:** senha mais uma segunda prova, como um código no celular.',
      '**Cópia de segurança:** em outro lugar, e testada de vez em quando.']]],
  tabela: { titulo: 'Excel que mais cai', cab: ['Função', 'Faz'], linhas: [['SOMASE', 'Soma só o que atende a um critério'], ['CONT.SE', 'Conta quantos atendem a um critério'], ['SE', 'Devolve um valor ou outro, conforme o teste'], ['PROCV', 'Procura na primeira coluna e traz outra'], ['$D$1', 'Trava a célula ao copiar a fórmula']] },
  atencao: [
    'A **ANPD** virou agência em 2026. Material antigo ainda a chama de autoridade nacional.',
    'Órgão público pode levar advertência, bloqueio e eliminação de dados, mas **não a multa sobre faturamento**.',
    'Lei de Acesso e LGPD não se anulam. Salário de servidor é público, mas o endereço dele, não.',
    'Não cole dado de cidadão em ferramenta de inteligência artificial aberta.'],
  caso: ['Um cidadão pede a lista de outorgas concedidas em um rio. O órgão nega e alega a LGPD, porque há nomes. Está certo?', 'Não. Outorga é ato público, e a lista interessa a todos. O órgão entrega e protege só o que não é necessário, como CPF completo, telefone e endereço de casa. Negar tudo fere a Lei de Acesso, e cabe recurso em 10 dias.'],
  fontes: [['Lei 12.527/2011, acesso à informação', 'https://planalto.gov.br/ccivil_03/_ato2011-2014/2011/lei/l12527.htm', 'arts. 8º, 10, 11, 15 e 24'], ['Lei 13.709/2018, LGPD', 'https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/L13709compilado.htm', 'arts. 5º, 6º, 7º, 23 e 52']],
  questoes: [
    ['Qual é o prazo para um órgão responder a um pedido de informação?', ['5 dias, sem prorrogação', '10 dias, mais 5', '20 dias, mais 10', '60 dias, mais 30'], 2, 'A prorrogação precisa ser justificada.', 'Lei 12.527/2011, art. 11'],
    ['Um órgão exige que o cidadão explique por que quer um dado de interesse público. Pela lei, essa exigência é:', ['proibida', 'obrigatória', 'livre para cada órgão', 'válida só por escrito'], 0, 'Basta identificar-se e dizer qual informação deseja.', 'Lei 12.527/2011, art. 10, § 3º'],
    ['O sigilo máximo de uma informação ultrassecreta é de:', ['5 anos', '10 anos', '15 anos', '25 anos'], 3, 'Secreta tem 15, e reservada, 5.', 'Lei 12.527/2011, art. 24'],
    ['Publicar os gastos no site sem que ninguém tenha pedido é transparência:', ['passiva', 'ativa', 'reservada', 'facultativa'], 1, 'A passiva responde a um pedido.', 'Lei 12.527/2011, art. 8º'],
    ['Qual destes é um dado pessoal sensível?', ['Número do CPF', 'Endereço de casa', 'Resultado de exame de saúde', 'Placa do trator'], 2, 'Os sensíveis podem levar à discriminação.', 'Lei 13.709/2018, art. 5º, II'],
    ['Na LGPD, quem decide como e para que os dados serão usados é o:', ['operador', 'controlador', 'encarregado', 'titular'], 1, 'O operador trata os dados em nome dele.', 'Lei 13.709/2018, art. 5º, VI'],
    ['Um órgão público descumpriu a LGPD. A ANPD pode aplicar:', ['multa de 2% do faturamento.', 'prisão do dirigente do órgão.', 'advertência e bloqueio dos dados.', 'nada, pois a lei não vale para ele.'], 2, 'A multa sobre faturamento é só para empresas.', 'Lei 13.709/2018, art. 52, § 3º'],
    ['Um e-mail urgente, com link, pede que você confirme a senha do banco. Isso é:', ['phishing', 'backup', 'criptografia', 'nuvem'], 0, 'Pressa e medo são a isca. Entre pelo endereço oficial.', 'Conceito de segurança da informação'],
    ['O que a verificação em duas etapas acrescenta?', ['uma senha mais curta.', 'uma segunda prova de quem é.', 'um antivírus mais atualizado.', 'uma cópia de todos os arquivos.'], 1, 'Quem rouba só a senha ainda fica de fora.', 'Conceito de segurança da informação'],
    ['No Excel, com 50 na célula A1, a fórmula =SE(A1>50;"alto";"baixo") mostra:', ['alto', '50', 'erro', 'baixo'], 3, '50 não é maior que 50, então vale o segundo resultado.', 'Conceito de planilha eletrônica'],
    ['A fórmula =B2*$D$1 foi copiada uma linha para baixo. Ela virou:', ['=B2*$D$1', '=B3*$D$2', '=C2*$D$1', '=B3*$D$1'], 3, 'O cifrão trava a coluna e a linha de D1.', 'Conceito de planilha eletrônica'],
    ['Para somar só as vendas de milho em uma lista com várias culturas, use:', ['SOMASE', 'CONT.SE', 'MÉDIA', 'ARRED'], 0, 'CONT.SE contaria quantas vendas houve.', 'Conceito de planilha eletrônica'],
    ['Ao usar uma ferramenta aberta de inteligência artificial no trabalho, evite:', ['pedir ideias de título.', 'conferir a resposta na fonte.', 'pedir uma revisão de texto.', 'colar dados de cidadãos.'], 3, 'O texto pode ser guardado fora do controle do órgão.', 'Conceito de proteção de dados']] }
];
/* EOF:aulas-gerais */
