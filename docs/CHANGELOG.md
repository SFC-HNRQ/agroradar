# 7.16.0 — Calendário que serve no celular
**Prazo e prova sumiam no celular:** na semana e no mês, tudo que não tinha hora ficava escondido em telas estreitas. Agora a semana traz a lista de prazos acima da grade, e o mês marca cada dia com quadradinhos e lista as datas embaixo.
**Agenda primeiro:** no celular o calendário abre na lista dos próximos 30 dias. O mini mês saiu, e os filtros foram para o fim da tela. "Mais para a frente" mostra os próximos prazos e provas depois disso.
**Um toque a menos:** a data em Hoje abre o calendário; do dia se abre a vaga; "Novo" aceita escrever "prova 14h amanhã".
**Vaga com inscrição encerrada** ganhou etiqueta, e a data de conferência saiu do formato 2026-12-20.
**Radar, Cursos e Prática no celular:** salário e cidade sem corte, cursos sugeridos sem repetir no catálogo, e seis blocos recolhidos viraram três. "Plano de hoje" vazio leva à escolha da prova.
**Questões:** as 77 que só tinham o assunto confirmado ganharam um trecho literal. Das 329, 272 têm o trecho que sustenta a resposta, 2 foram lidas à mão, 25 são conhecimento da área com texto de apoio e 30 são conta ou dedução.
**8 fontes novas**, entre elas uma aula de balanço hídrico da ESALQ, o comunicado 39 da Embrapa e a ANA. São 139 no total, e o robô abre 125.
**Aula de SIG:** entrou a recomendação do IBGE para medir áreas com mais de 50 km de extensão.

# 7.15.1 — Nenhuma questão sem conferência
**As 35 questões "confira à mão" foram resolvidas.** O trecho foi achado em fonte aberta em 33 delas; as outras 2 foram lidas no texto oficial, com a data anotada.
**Segunda fonte:** quando o site oficial recusa robô (manual da CETESB, Ibama), a resposta mostra a fonte oficial e outra, aberta, que confirma.
**Fontes novas:** Conama 420/2009, relatório de vazões do Serviço Geológico, manual do QGIS, manual de redação do Comitê do Rio Doce, guia do Banco Mundial sobre água subterrânea e outras. São 131 no total, e o robô abre 117.
**Robô:** aceita links candidatos para teste antes de entrarem no registro, e um dia ruim de um site não apaga a leitura boa.

# 7.15.0 — Fontes que você pode conferir
**Cada resposta diz de onde saiu**, com link: treino, simulado, prova e aula. Separa o que está escrito na fonte do que é conhecimento da área ou conta.
**Documento oficial de fontes:** 124 fontes e as 329 questões, uma por uma, em https://sfc-hnrq.github.io/agroradar/fontes.html. É gerado dos mesmos dados do app.
**Robô de fontes:** toda terça abre os links, procura no texto o trecho que sustenta cada resposta e avisa se uma lei mudou.
**Dados reorganizados:** registro único de fontes, questões com número fixo, aulas por assunto e lista única de vagas. A crítica completa está em `docs/DADOS.md`.
**24 vagas perderam o selo "verificado"**, porque o link só abria a página inicial da instituição. Nenhuma saiu do Radar.
**3 aulas novas e 43 questões** (54 aulas e 329 questões): resíduos sólidos, qualidade do ar, leis do clima, e português com 30 questões. O simulado da CETESB agora cobra os três assuntos.
**Mapa:** as faixas de salário avisam que são estimativa.

# 7.14.0 — Simulado de edital real
**Dois editais de verdade:** SP Águas (FGV, 70 questões, 4 h) e CETESB, Engenharia Agronômica (FCC, 60 questões). Cada um tem versão rápida, de 20 questões, e prova inteira.
**Tela de prova:** cheia, com relógio, marcar para rever, mapa das questões e pausa. Fechar o app não perde a prova.
**Nota como a banca dá:** mínimo por bloco na SP Águas e média com peso na CETESB. Mostra a matéria mais fraca, o que estudar primeiro e a comparação com a última vez.
**4 aulas novas e 51 questões** (51 aulas e 286 questões): português, raciocínio lógico, administração pública e ética, e acesso à informação com LGPD e informática.
**Ligado ao resto:** botão na ficha da vaga, na folha do edital, na busca e no bloco de simulado do plano. Marcar a vaga como Inscrito passa a usar o edital real.

# 7.13.0 — Trilha Concurso ambiental de SP completa
**6 aulas novas e 30 questões** (47 aulas e 235 questões no total): licitações e contratos, agências reguladoras, contaminação de solo e água, gerenciamento de áreas contaminadas, investigação e avaliação de risco, e técnicas de remediação.
**A trilha Concurso ambiental de SP tem aula nos 20 tópicos.** A aula de licitações serve também a Controle Público.
**Conteúdo atualizado:** 3ª edição do manual de áreas contaminadas da CETESB (2025), relatórios em três blocos (2024), valores de licitação de 2026 e SP Águas no lugar do DAEE.
**Visual:** "R$" não se separa mais do número na quebra de linha.

# 7.12.0 — Trilha de geotecnologia e agro digital completa
**14 aulas novas e 70 questões** (41 aulas e 205 questões no total): QGIS, delimitação de bacias, princípios de sensoriamento remoto, NDVI, Google Earth Engine, MapBiomas, estatística, R, séries do Hidroweb, gráficos, agricultura de precisão, sensores, drones e dados de fazenda.
**A trilha Geotecnologia e agro digital tem aula nos 16 tópicos.** A aula de gráficos serve também a Comunicação Agro.
**Código na aula.** Earth Engine e R aparecem formatados, com botão "Copiar código".
**Conteúdo já atualizado para 2026:** RBAC 100 da Anac no lugar do RBAC-E 94 (junho), cotas mensais do Earth Engine (abril) e Coleção 11 do MapBiomas (agosto).
**Conserto interno:** o empacotador confundia a palavra "import" dentro de um texto com um import de verdade.

# 7.11.0 — Trilha de recursos hídricos completa
**14 aulas novas e 70 questões** (27 aulas e 135 questões no total): Política Nacional de Recursos Hídricos, comitês e agências, planos de bacia, cobrança (com os preços de 2026 das Bacias PCJ), ciclo da água e chuva, vazões de referência, balanço hídrico, outorga, parâmetros de qualidade, tratamento de esgoto, ecossistemas aquáticos, IQA, amostragem e bioindicadores.
**A trilha Recursos hídricos e saneamento tem aula nos 16 tópicos.** Concurso ambiental de SP passou de 5 para 14 de 20.
**Prática:** botão "Da minha trilha" e aulas agrupadas por área. A lista de trilhas mostra quantas aulas cada uma tem.
**Consertos:** a porcentagem na lista de trilhas tinha ganhado uma caixa de fundo na 7.10.0; número e unidade não se separam mais nas tabelas.
**Conferência:** a pena do laudo falso (Lei 9.605, art. 69-A) e as definições de recuperação e restauração (Lei 9.985, art. 2º) foram relidas no texto oficial e estavam certas.

# 7.10.0 — Aulas curtas e questões com resposta na hora
**13 aulas (14 tópicos).** Ideia central, pontos, tabela, o que mudou, um caso para pensar e o link da fonte oficial, com a data em que foi conferida. Temas: licenciamento (com a Lei 15.190/2025), EIA/RIMA, sanções, Código Florestal, CAR, crimes ambientais (com as mudanças de 2026), enquadramento de rios, saneamento, tarifas, registro de defensivos, receituário, PRAD e fundamentos de SIG.
**65 questões.** Uma por vez, com a explicação e o artigo assim que responde. A primeira resposta é a que vale.
**Caderno de erros.** O que errou fica em Estudar → Prática → "O que errei" até acertar. Em tópico já estudado, o erro também adianta a revisão.
**Dentro da sessão de estudo** a aula já aparece aberta, e o resultado das questões sugere como responder "Como foi?".
**Prática** começa por "Treinar questões" e pela lista de aulas. O simulado com tempo funciona sem importar nada; trazer questões da IA virou opção.
**Consertos:** no resultado do simulado, a alternativa certa aparecia riscada; o nome do link de estudo deixou de ser obrigatório; a busca por um tópico abre a folha dele, e não o mapa.

# 7.9.0 — Sessão de estudo, áreas de foco e telas curtas
**Sessão de estudo.** "Estudar 25 min" (ou 15, ou 50) abre uma tela com cronômetro e uma planta que cresce. O tempo sai do relógio: bloquear a tela ou fechar o app não estraga a conta. Dá para pausar, minimizar numa faixa e pedir mais 10 minutos. No fim, quatro respostas marcam a próxima revisão e fecham o bloco do plano.
**Folha do tópico.** Tocar em qualquer tópico mostra como você está, onde estudar (buscas prontas de vídeo, apostila e questões), seus links e anotações, o que vem antes e quem pede aquilo. "Já sei este tópico" marca como firme sem precisar fingir estudo.
**Trilha que você segue.** Uma trilha aberta por vez, com a próxima estação no alto; as outras viraram uma lista.
**Áreas de foco.** A aba Assuntos virou Áreas: vagas, tópicos firmes e um botão de foco (até 3). O foco puxa a trilha sugerida, o estudo de hoje, o destaque no mapa e a ordem do Radar.
**Primeira vez.** Três perguntas (o que busca, áreas, tempo) montam a trilha e o ritmo. Também em Você.
**Telas curtas no celular.** Altura no iPhone 12 simulado, em telas: Concursos 13,2 para 5,0; Estágios 10,3 para 4,2; Universidade 11,6 para 4,8; Trilha 10,1 para 2,4; Cursos 13,1 para 3,0; Você 9,6 para 1,7. O Radar mostra uma linha por vaga, 5 por grupo, com o prazo mais perto primeiro. Nada foi tirado: calendário, filtros e o resto abrem com um toque.
**Hoje** começa pela ação; o placar do jogo vem depois.

# 7.8.0 — Avisos com botão de desligar e vaga em espera
**Sino.** No alto de cada tela (na barra lateral no PC), com o número do que é novo. Reúne prazos de inscrição, provas de quem já se inscreveu, revisões do dia e notícias da área. Tocar abre a vaga.
**Ajustes na mesma folha.** Interruptor geral, quatro tipos e a antecedência (7, 3, 1 dia ou no dia). O interruptor geral também fica em Você e na busca ("desligar avisos"). Desligado, somem o número do sino, o do ícone, os alertas de Hoje e a notificação do aparelho.
**Notificação com o app fechado (opcional, por aparelho).** O aparelho cria a própria chave e um código, que a pessoa guarda uma vez nos segredos do GitHub. O robô `Avisos` manda só um sinal nos dias com data perto e às segundas; o texto é montado dentro do aparelho.
**Vaga em espera.** Interruptor na ficha da vaga e botão no aviso. A vaga sai de Hoje, dos avisos e das sugestões, e fica recolhida no fim da lista do Radar. A CETESB já vem assim.

# 7.7.0 — Busca no celular, abertura na hora e aviso de versão nova
**Busca em todo o app.** Uma lupa no alto de cada tela do celular e um botão "Buscar" na barra do PC (Ctrl+K continua). Acha vagas, campos, tópicos e, agora, cursos, trilhas e ajustes. Aceita palavras fora de ordem e cidade ("estágio piracicaba"). Vazia, sugere os prazos mais próximos.
**Abre na hora.** O app abre da cópia guardada e procura versão nova por trás. Antes, com internet ruim, esperava até 3 segundos.
**Aviso de versão nova.** Um cartão mostra o que mudou e atualiza com um toque. Quando só os dados do radar mudam, o aviso é menor. Em Você → Diagnóstico há "Procurar atualização" e "O que mudou".
**Tocar na aba ativa volta ao topo.**
**Consertos:** meses do calendário dos programas em uma linha no iPhone; marcadores do cartão "Agora" alinhados; dica de atalho de teclado some no celular; caixa de seleção alinhada ao texto; nome cortado ganha reticências; faixa do relógio acompanha o tema escuro; descrição e ícone da página para o navegador.

# 7.6.0 — Mapa maior: carreiras fora do óbvio e notícias no Radar
**Mapa de 26 para 38 campos, de 7 para 10 áreas.** Três ilhas novas: Carreiras de Estado (Fisco & Aduana, Polícia & Defesa, Terras & Povos, Controle & MP, Diplomacia Agro), Mercado & Comercial (Trading & Grãos, Vendas Técnicas, Café & Alimentos) e Ofício & Ensino (Georref & Avaliação, Docência Técnica, Verde Urbano, Comunicação Agro). Com ícones, enfeites, 23 ligações e 48 tópicos de estudo.
**Radar com 13 oportunidades novas**, entre elas a Receita Federal (aberta até 04/02/2027 às 16h), PF perito, TCU, diplomacia, Sefaz-SP, Funai, FAB, Etec, perito do TJSP, trainees da Cargill e da Amaggi e estágio nos EUA. MP-SP e MPU com dados atualizados.
**Notícias da sua área.** O robô lê, todo dia, manchetes públicas de sites de concurso e agro e mostra, no Radar, só as que batem com o seu perfil, com link para a fonte. Nada vira vaga sozinho. Antes, o robô só conferia o que já estava cadastrado, e por isso não viu o edital da Receita.
**Aderência mais honesta.** Prova que começa do zero (fisco, diplomacia, controle externo) baixa a nota, mesmo com salário alto.
**Mapa mais legível.** Os pontos das vagas não cobrem mais os nomes; botões numa faixa própria no PC; o mini-mapa só aparece com zoom; nomes das áreas legíveis no escuro; no celular, o "−" chega até o mapa inteiro, centralizado, e a busca centraliza no lugar certo.
**Desempenho.** O posicionamento dos pontos ficou de 4 a 7 vezes mais rápido.
**3 trilhas novas** (11 no total) e o curso Q Grader (64 no total).

# 7.5.0 — Prazo com hora, Cursos enxuto e radar sem alarme falso
**Prazo com hora.** Vagas podem ter `deadlineHora` (hora de Brasília). Passou da hora, a vaga sai da fila de Hoje e o painel mostra "encerrou hoje". Antes, a SP Águas (18h) seguia como "o prazo é hoje" às 22h. Sem hora conhecida, o app pede para conferir no edital.
**CETESB corrigida.** O texto dizia "inscrições encerradas", mas o prazo foi prorrogado: inscrição até 11/01/2027 às 23h59, prova em 07/03/2027.
**Aba Cursos enxuta.** Busca (sem acento), três seletores no lugar de 19 botões e 8 cursos por vez. No iPhone a página caiu de 35,5 mil para 8,7 mil pixels de altura.
**Blocos que não fecham.** "Meus links", "Vagas ligadas" e "Cursos que ajudam" continuam abertos depois de guardar ou ligar algo (defeito da 7.3.0).
**Sugestões melhores** entre curso e vaga: contam os campos do mapa em comum, e a vaga recebe cursos de áreas diferentes (antes vinham sempre os testes de inglês).
**Radar confere links de cursos** toda semana; o resultado aparece no selo de cada curso.
**Radar sem alarme falso.** Site que nunca respondeu ao robô (gov.br e outros) vai para "conferir à mão", não para "quebrado". Duas rodadas na mesma semana contam uma vez. Sete páginas de carreira com erro 404 agora apontam para a página inicial da instituição; a pós da EESC/USP e a Agência PCJ ganharam o endereço certo. A data do relatório segue o horário de Brasília.
**Legibilidade.** O aviso de XP no escuro ficou legível; o aviso do rodapé não cobre mais as abas no celular. A auditoria de acessibilidade passou de 44 para 56 combinações (painel da vaga, blocos abertos e aviso de XP).

# 7.4.0 — Fase 6: acabamento e acessibilidade
**Acessibilidade conferida com axe-core** em 44 combinações (11 telas × PC e iPhone × claro e escuro), sem nenhum problema grave. Corrigido: campos sem nome (filtros, status da vaga, tópico, área, custo, data), cores com pouco contraste (dias fora do mês, selos bloqueados, etiquetas de prazo e estudo), a tabela de ciclos com papéis corretos de linha e célula, áreas roláveis que agora recebem o foco do teclado (quadro e grade de horários), nomes dos campos do mapa e das estações da trilha que batem com o texto visível, e a trilha que não esconde mais os botões dentro de uma imagem. A auditoria roda no CI (`npm run a11y`).
**Números do jogo em pixel.** Nível, XP, ouro e pontos do currículo usam dígitos desenhados em pixel art (3 × 5). A fonte Pixelify Sans foi testada e descartada: nela o 5 parece um S.
**Papel.** Fundo com grão leve de papel (ladrilho de 96 px, claro e escuro). Some se o sistema pedir mais contraste.
**Dithering.** A barra de blocos mostra o bloco incompleto em xadrez de pixels, em vez de arredondar.
**Brotinho pisca** na tela Hoje de vez em quando (desligado se o sistema pedir menos movimento).
**Campos** sem tipo e de hora e link ganharam o mesmo estilo dos demais (no escuro, ficavam brancos).

# 7.3.0 — Cursos com links, vagas ligadas e mais certificados
**Meus links por curso.** Em cada curso há um bloco recolhido "Meus links": você guarda o nome e o endereço (só https) de vagas, editais ou certificados seus. Até 20 por curso; ficam sincronizados entre aparelhos.
**Vagas ligadas.** Cada curso tem um bloco recolhido "Vagas ligadas": você liga uma vaga do radar ao curso, e o app sugere vagas das trilhas que usam a área do curso. O painel da vaga tem o mesmo bloco "Cursos que ajudam", nos dois sentidos.
**Certificados à vista.** Cursos novos mostram, na lista, o certificado que se ganha e o que ele prova (participação, prova ou credencial).
**Base ampliada (19 novos, 63 no total)**, achados em busca na web em 21/12/2026 e marcados como "portal" (as páginas não foram lidas uma a uma): FSA Credential (IFRS), CFA Sustainable Investing, GRI Academy, UN CC:Learn, MBA USP/Esalq em ESG, Rainforest Alliance (norma de agricultura sustentável), FSC (cadeia de custódia), NASA ARSET (sensoriamento remoto), Esri ArcGIS Pro Associate, SENAR EAD (agricultura de precisão), DELE/SIELE (espanhol), Wageningen (água e drenagem; manejo de solo) no edX, PROFÁGUA (mestrado em recursos hídricos), FAO eLearning (solo), Embrapa e-Campo, PMI CAPM, CAAR e CCAA (aviação agrícola, MAPA).
**Nova área "Solo e produção agrícola"** no filtro do catálogo.
**Cuidados:** valores, prazos e taxas mudam; o app não mostra preço como garantido. Cursos sem página conferida ficam com a marca "portal".
**Técnico:** `state.cursoLinks` e `state.cursoVinculos` (saneados, e mesclados como unidades atômicas por curso). Testes novos em `tests/cursos-vagas.test.mjs`.

# 7.2.0 — Mapa com chão de verdade
**Ilhas de quadradinhos.** Cada área virou uma ilha desenhada em células de 8 unidades: costa recortada, praia, relevo no miolo (com dithering), sombra deslocada e águas rasas em volta, sobre um mar de cor própria (claro e escuro). Saiu a mancha translúcida.
**Enfeites em pixel art** (3 por área: lago e juncos, pedras e cristal, árvores e flor, casinha e bandeira, frasco e bolhas, moedas, livros e capelo) e ondas e barquinho no mar, sempre longe dos campos, dos rótulos e das vagas.
**Névoa no chão.** Quando o jogo está ligado, a terra de um campo ainda não explorado fica esmaecida e "ganha cor" conforme você estuda ou abre o campo.
**Rota em linha de metrô de verdade:** trechos só na horizontal, vertical e a 45 graus.
**Detalhe por zoom.** Longe, só as ilhas, os números e os rótulos das áreas; perto, tudo e os enfeites nítidos. O mini-mapa mostra o mar e as ilhas.
**Celular:** o zoom inicial agora centraliza a ilha do destino (antes mostrava muito mar vazio) e o rótulo da ilha desvia do Brotinho.
**Desempenho:** a forma das ilhas é calculada uma vez (arrays tipados, ~9 ms) e guardada; é aquecida logo depois da abertura. Troca para o Mapa no teste de iPhone: 166 a 204 ms.
**Testes:** `tests/terreno.test.mjs` (9).

# 7.1.0 — Radar vivo
**Comando semanal `npm run radar`.** Confere os links das vagas abertas e dos portais da Varredura da semana (um pedido por vez em cada site, respeitando robots.txt; LinkedIn, Gupy, Indeed e links de busca nunca são consultados), avisa de página quebrada (só após duas falhas seguidas, ou 404/410) e de página que mudou (ignora as que mudam toda semana), busca pistas nos diários oficiais e grava `src/data/radar-relatorio.js` e `tools/radar-estado.json`.
**Workflow "Radar semanal".** Segunda 06h17 de Brasília, ou na hora em Actions → Run workflow: roda o comando, confere que o app continua íntegro, grava o relatório e manda republicar.
**Radar → Atualizações.** Radar animado (varredura em passos, 3 voltas, respeita "reduzir movimento"), prazo que passou, link com problema, página que mudou, conferir de novo (saiu da Caixa) e novidades dos diários com "Levar para a Caixa" / "Ignorar". Avisos dispensados voltam se a causa mudar e sincronizam entre aparelhos.
**O robô nunca cria vaga sozinho:** tudo que ele acha entra como rascunho em hipótese.
**Testes:** `tests/radar-vivo.test.mjs` (12) e roteiro novo no smoke.

# 7.0.0 — Fase 5 do AgroRadar 7: sincronização entre aparelhos
**Gist privado do GitHub, cifrado.** Em Você → "Sincronizar com outros aparelhos": cola uma chave do GitHub (só com a permissão "gist") e uma senha. Os dados são cifrados no aparelho (PBKDF2 + AES-256-GCM, do próprio navegador) antes de subir; o GitHub guarda só texto ilegível. A mesma chave e a mesma senha nos outros aparelhos.
**Mescla em três vias** (`src/core/merge3.js`): compara este aparelho, a nuvem e a última versão em comum. Mudanças em itens diferentes se juntam; apagar vale, a menos que o outro lado tenha mudado o item; no mesmo ponto vale o lado mais recente. Cartões de repetição espaçada são tratados como unidade (campos de dois aparelhos não se misturam).
**Segurança contra perda.** Antes de aceitar dados de fora, guarda uma cópia ("antes de sincronizar"). Aparelho vazio (instalou agora ou o navegador apagou tudo) recebe a nuvem e nunca propaga "apagar". Se a pessoa mexer durante a espera da rede, a sincronização adia e refaz. Dados da nuvem de versão mais nova do app são recusados.
**Quando sincroniza.** Ao abrir, ao voltar para o app (se passou mais de 1 min), ao sair, 20 s depois de cada mudança e no botão "Sincronizar agora". A chave e a senha ficam só neste aparelho (nunca nos dados, backups ou diagnóstico).
**Testes.** `tests/merge3.test.mjs`, `tests/sync.test.mjs` (GitHub simulado, dois aparelhos) e, em `tests/web.mjs`, o caminho completo no navegador.

# 6.9.0 — Fase 4 do AgroRadar 7: web app de verdade
**Funciona sem internet.** A versão web (`dist/web`) ganhou um service worker (`sw.js`): guarda o app, abre sem rede e, com rede, busca a versão nova (espera até 3 s, depois usa a guardada). Não existe no arquivo único aberto por duplo clique.
**Cópia contínua dos dados.** Além das cópias diárias, o estado atual é espelhado no IndexedDB 2,5 s depois de cada mudança. Se o navegador apagar o localStorage (o iPhone faz isso com sites sem uso), o app abre vazio, acha o espelho e leva para a tela "Conferir antes de restaurar"; nada é trocado sem confirmação.
**Armazenamento protegido.** O app pede ao navegador que não apague os dados (`storage.persist`) e mostra o resultado em Você.
**Backup pelo Compartilhar.** Em Você, "Enviar backup (Compartilhar)" abre o menu do iPhone com o arquivo `.json` (Arquivos, iCloud Drive, AirDrop, e-mail). Só conta como backup feito se a pessoa concluir o envio.
**Selo no ícone.** Número de revisões e blocos de estudo que vencem hoje, onde o sistema permite. No iPhone, o selo costuma exigir a permissão de notificações, que ainda não pedimos (fica para a fase das notificações).
**Testes.** `tests/web.mjs` (parte de `npm run all`): service worker, app sem internet, Compartilhar e selo. A fumaça cobre a recuperação pelo espelho.

# 6.8.0 — Fase 3 do AgroRadar 7: casca para iPhone
**5 abas.** Hoje, Radar, Mapa, Estudar e Você. Cursos virou uma seção de Estudar (Trilhas, Cursos, Assuntos, Prática) e o Calendário abre a partir de Hoje, com a aba Hoje marcada. Os endereços `#/cursos` e `#/calendario` continuam funcionando. Atalhos: 1 a 5 as abas, 6 o Calendário.
**Trilhas e Assuntos saíram do Mapa** e foram para Estudar. O Mapa ficou só com o mapa.
**Contraste.** Novos tokens de texto sobre fundo suave (`--okt`, `--wnt`, `--act`): os chips verde, âmbar e terracota estavam em 4,3, 3,9 e 4,1:1 no claro (mínimo 4,5). `tests/contraste.test.mjs` passou a cobrir esses pares.
**Medidas do iPhone.** Toques de 44 pt, campos com fonte 16, largura 390 sem rolagem lateral, áreas seguras e `dvh`. As seis telas passam nos portões de medidas em modo estrito.
**Folha inferior.** O detalhe da vaga e do campo do mapa sobe de baixo, com fundo escurecido; tocar fora fecha.
**Mapa no celular.** Janela mais alta, já aproximada no seu campo, zoom com os dois dedos, só os botões + e −, lentes numa faixa rolável.
**Radar no celular.** Três categorias num seletor grande; Todas, Quadro e Caixa como chips.
**Trilhas no celular.** Lista vertical de estações (linhas de 48 pt); só uma trilha mostra as estações por vez.
**Você.** O estado "Salvo neste aparelho" saiu da barra e ficou num cartão no topo de Você, com o botão de backup. Avisos graves continuam na faixa do topo.
**Tempo de troca.** Teto de regressão de 250 ms em CPU 4× (meta continua 50 ms; ainda não atingida). Confirmar no iPhone de verdade.

# 6.7.0 — Fase 1 do AgroRadar 7: motor fluido
**Atualização incremental da tela.** Em vez de apagar e refazer a tela inteira a cada ação, o app compara com o que já está na tela e muda só o que mudou (`src/ui/morph.js`, sem biblioteca). O campo em que você digita, o foco, a rolagem interna e o resto continuam no lugar. Na troca de aba a tela nova ainda é montada do zero; o mapa também.
**Contexto em cache.** Os cálculos do dia (`montarContexto`) só rodam de novo quando os dados mudam (`src/ui/cache-ctx.js`; chave = carimbo dos dados + dia + minuto). Digitar na busca não recalcula nada.
**Transição entre abas.** Fusão curta de 120 ms onde o navegador suporta (View Transitions) e a pessoa não pediu menos movimento; no resto, troca direta.
**Trava entre abas com Web Locks.** O navegador garante uma só aba dona, sem a janela de 2 s do batimento antigo (que deixava duas abas abertas ao mesmo tempo se passassem juntas). "Editar por aqui" toma a trava e avisa a aba antiga na hora. Onde não há Web Locks, continua o batimento no localStorage.
**Correções.** Atalhos numéricos (1 a 7) funcionam também com uma caixa de seleção em foco (antes só funcionavam porque a tela era recriada). Campos que já existiam voltam ao valor do HTML a cada tela, como antes, exceto o que você está digitando.
**Medição.** `npm run iphone` mede a troca até a tela nova estar no DOM e pintada, e as ações dentro da mesma tela ("Ver mais" em Hoje, digitar na busca do Radar; limite 60 ms em CPU 4× mais lenta). Medido: Hoje "Ver mais" caiu de ~65 ms para ~30 ms; busca ~17 ms (já era leve). A troca de aba continua entre 30 e 200 ms nas telas pesadas (Estudar, Cursos): o gargalo é o tamanho da tela (layout), não o redesenho; isso entra na Fase 3 (telas menores, listas sob demanda).

# 6.6.0 — Fase 0 do AgroRadar 7: fundação
**Versão web instalável.** O build gera também `dist/web/` (página, manifesto e ícones do Brotinho para iPhone e PC). O Chrome a considera instalável. O arquivo único `dist/agroradar.html` continua.
**Portões de iPhone.** `npm run iphone` mede cada tela no tamanho do iPhone 12 (largura, alvos de toque, fonte de campos, tempo de troca, erros) e aponta o elemento que estoura a largura. No modo estrito, reprova o envio.
**Relatório de diagnóstico.** Em Você → Diagnóstico: copia um texto com versão, tela, tempos por aba, espaço usado e erros, sem dados pessoais, para colar na conversa.
**Mapa do código.** `docs/MAPA.md`, gerado a cada `npm run all`, resume os 82 módulos para as próximas sessões.
**GitHub pronto.** Verificação automática a cada envio (Chromium e WebKit) e publicação no GitHub Pages; falta só o repositório. Passo a passo em `docs/PUBLICAR.md`.

# 6.5.0 — Radar em 3 categorias + Mapa de oportunidades 3.0
**Radar (antigo Alvos).** Três abas: Concursos e provas, Estágios em empresas e Universidade. Concursos são agrupados por etapa (aberto, abre em breve, previsto ou pedido, sem previsão). Estágios e Universidade têm um calendário do ano mostrando quando cada programa costuma abrir, com cor de encaixe com sua formatura (dez/2027). Cada categoria tem portais de busca (só links).
**Pesquisa de 20/12/2026.** 24 oportunidades novas e 7 correções, como CETESB (cargo de agrônomo, inscrições até 11/01/2027 segundo fonte secundária), Prefeitura de Itu (até 15/02), Corteva (até 23/12), Cepea na ESALQ (publicada em 16/12), Raízen Acelerar, ciclos de Bayer, Syngenta, SLC, Vylor, John Deere, Bunge e Suzano, PIBIC, FAPESP, intercâmbio USP, grupos de extensão da ESALQ, MAPA, MMA e CNU 3 (pedidos ou previstos). O que não foi conferido na fonte oficial está marcado como hipótese.
**Mapa 3.0.** Ilhas por área com ícone em pixel art e contagem de vagas. Campos com anel do que você já estudou e número de oportunidades. Oportunidades com forma e cor por categoria (quadrado = concurso, círculo = estágio, triângulo = universidade) e filtro por categoria. As ligações ficam escondidas e acendem ao passar o mouse. O destino vira uma rota em linha de metrô, e o Brotinho marca "você está aqui". As lentes (Visão geral, Onde estudar, Prazos, Habilidades) ficam num seletor só.
**Trilhas de estudo.** 8 trilhas desenhadas como metrô: estações são tópicos em ordem de pré-requisito, na cor do estágio da plantinha, com a próxima estação marcada, cursos que ajudam, vagas por categoria e "Pôr a trilha no plano".
**Quadro de assuntos.** Uma coluna por área, cada tópico como cartão com a plantinha do estágio; filtro "só o que falta firmar"; clique leva a Estudar.
**Correção importante.** Desde a 6.2.2 o saneamento de dados descartava o progresso dos cursos ao reabrir o app, e o XP de curso concluído não contava. Corrigido, com teste de regressão.

# 6.4.0 — Ciclo 3: Hoje calmo (com a gamificação mantida)
**Hoje com uma ação.** O cartão "Agora" traz um item com até 3 razões ("o prazo é em 1 dia", "seu domínio está em 40%", "cai no edital X, prova em 84 dias"), um primeiro passo de 2 minutos e o botão "Não hoje" com motivo de um toque (cansado, sem tempo, não faz sentido agora). Embaixo, no máximo 2 itens em "Depois" e um aviso. O resto (outros avisos, 14 dias, prontidão, semana, metas) fica em "Ver mais". Cabe em 1366×768 sem rolagem.
**Plano que esquece.** Bloco passado não feito some no replanejamento, e não existe mais "atrasado", "ficou para trás", "N itens na fila", "+18" nem "Revisões (12)". Revisões vencidas: no máximo 3 por dia, as de maior peso no edital primeiro.
**Reentrada.** Parado há 3 dias ou mais, Hoje dá boas-vindas e oferece "Começar leve": 3 dias com um bloco curto por dia.
**Selos que não somem.** Selo ganho fica guardado com a data. Selo novo aparece na animação de XP.
**Prontidão em contagem.** "8 de 15 tópicos com domínio de 70% ou mais" no lugar de porcentagem.
Ficou para depois: triagem em 3 faixas no lugar da aderência 0-100, e Alvos com 2 sub-abas.

# 6.3.0 — Ciclo 2 da auditoria + XP e ouro
**Correções.** Vagas próprias agora respondem a status, checklist e notas (antes ficavam congeladas). Errar nunca aumenta o domínio: erro em tópico novo só registra o erro, e "Errei" limita o domínio a 0,3. O planejador respeita a capacidade do dia contando os blocos fixados e mantidos (antes passava de 90 para 136-152 min). Concluir bloco tem um caminho só e registra o estudo uma vez. "Adicionar rota ao plano" não duplica mais blocos nem metas, e a meta da rota avança pelos tópicos concluídos.
**Desfazer.** Pilha de até 20 passos (para qualquer ação que salva) e atalho Ctrl+Z. Esc num campo de notas salva antes de fechar o painel.
**Outros.** Prompt de ficha alinhado ao validador (link oficial ou rascunho). Proteções contra vaga/trilha inexistente. Copiar avisa se o clipboard falhar. Prontidão mostra faixa de 10 pontos e diz que é estimativa. A verificação do projeto agora acusa ação repetida (havia `cal-nav`, `cal-modo` e `meta` duplicadas).
**XP e ouro (gamificação).** Nível de XP, XP total e ouro aparecem em Hoje. XP vem de minutos de estudo, questões acertadas, cursos concluídos e metas feitas; 1 ouro a cada 10 XP. Ao ganhar XP sobe um "+N XP" animado (e aviso de nível novo). Loja de ouro em Você: faixa dourada e coroa para o Brotinho. Continua valendo o modo sóbrio.

# 6.2.2 — Ciclo 1 da auditoria: integridade dos dados
**Nada some em silêncio.** Se os dados salvos estiverem ilegíveis, o app não volta mais para uma versão antiga sem avisar: guarda o texto em quarentena, não salva nada novo e oferece restaurar a cópia automática mais recente, baixar o texto ou começar vazio.
**Versões futuras.** Dados com `schemaVersion` maior que o do app abrem somente leitura. Chaves desconhecidas passam a ser preservadas ao abrir, salvar, importar e exportar (a 6.2.0 e anteriores ainda as apagam).
**Uma aba edita por vez.** Trava com batimento no navegador; a outra aba fica somente leitura com botão "Editar por aqui".
**Avisos fixos no topo** (não somem sozinhos): navegador sem armazenamento, falha ao salvar (cota), dados corrompidos, versão futura e somente leitura. O indicador "Salvo" passa a refletir isso.
**Cópias automáticas no IndexedDB**, fora do limite do localStorage onde ficam os dados principais; as cópias antigas migram sozinhas.
**Dados saneados** ao abrir/importar: itens com formato inválido são descartados e contados; datas bloqueadas são validadas e escapadas no HTML (corrige injeção por backup malicioso).
**Apagar tudo** pede para digitar "apagar" e guarda uma cópia antes. Ao abrir, se o arquivo no disco for mais novo que o navegador, o app propõe restaurá-lo. Copiar para a área de transferência avisa se falhar.

# 6.2.1
**Aba Cursos (nova).** 44 cursos, testes e certificações (13 de inglês, mais geotecnologias, dados, gestão ambiental e EHS, água, florestal, clima, legislação e carreira), cada um com "o que agrega", nota de 0 a 10 do AgroRadar, custo, prazo sugerido e origem do dado (página conferida, portal oficial ou link de busca). Trilha de inglês em 4 passos, 14 portais, filtros, cursos próprios e botão que copia o bloco "Cursos e Certificações" para o currículo.
**Gamificação.** Cada curso concluído soma pontos ao nível do currículo (6 níveis); o tempo dedicado entra na rega diária e nas horas do Brotinho; 3 selos novos (primeiro certificado, três cursos, inglês em dia) e uma missão semanal de curso.
**Atalhos.** Cursos é a tela 5; Calendário passa a 6 e Você a 7.

# 6.2.0
**Vagas.** SP Águas (inscrição até 21/12, 18h) e IPA-SP (até 22/12) corrigidos; novas fichas em hipótese: CETESB 01/2026, Polícia Científica de SP (perito, próximo concurso), PC-TO Perito Oficial e Perícia Oficial MA. 5 tópicos de perícia ambiental.
**Seus dados.** Cópias automáticas (8) no navegador, pedido de armazenamento persistente, arquivo no disco (File System Access, Chrome/Edge), indicador "Salvo", restauração com confirmação e cópia "antes de restaurar".
**Prontidão e revisão semanal.** Aba Prontidão (ritmo real x necessário até a prova) e assistente de revisão em 5 passos.
**Gamificação sóbria (com modo sóbrio).** Rega diária (25 min), guarda-chuva semanal, horta de tópicos com planta murcha, Brotinho por horas com 5 acessórios, 12 selos, 3 missões semanais, bandeiras e névoa no mapa, trilha pontilhada na rota. Só conta estudo real.
**Calendário fluido.** Animação de troca de semana, rolagem preservada, esticar duração, arrastar em faixa vazia para criar, fantasma de 15 min ao mover, linha do agora ao vivo, bloco atual pulsando, barra de progresso do dia, criar digitando ("prova 14h amanhã"), atalho N.
**Banco de questões.** Importação por JSON de IA com validação, simulado cronometrado, correção; erros voltam para a revisão espaçada.

# 6.1.0
**Oportunidades padronizadas.** Ficha única de vaga (validação em português, `hipotese` por padrão), Caixa de entrada com "conferir de novo", detecção de duplicadas, varredura semanal de portais (abertura manual), exportação de novidades, `npm run merge` (ficha conferida → catálogo) e `npm run feed` (Querido Diário → rascunhos; não testado com a rede real).
**Calendário tipo Google Agenda.** Grade Dia/Semana/Mês/Agenda, eventos com hora e repetição semanal, arrastar para mover, blocos de estudo posicionados dentro da sua janela de estudo e desviando de eventos, metas com quantidade e ritmo, importação/exportação .ics, camadas por tipo, atalhos d/w/m/a/t.
**Quadro estilo Trello.** Colunas por etapa, arrastar cartões, etiquetas, arquivar, filtros, atividade, limite de 5 em Preparando e 5 automações que se ligam/desligam em Você.
**Mapa 2.0.** Nuvens de vagas e de conhecimento, cinco modos (Explorar, Lacunas, Rota, Habilidades, Tempo), rota com custo em horas e "Adicionar ao plano", busca, minimapa, campos arrastáveis e destino.
**Acabamento.** Brotinho com 4 expressões, busca rápida Ctrl+K, densidade compacta, contraste testado.

# 6.0.0
Reescrita: 6 telas integradas (Hoje, Alvos, Mapa, Estudar, Calendário, Você), plano reverso, revisão espaçada, mapa de tópicos, .ics, backup, desfazer, tema claro/escuro, migração da v5.
