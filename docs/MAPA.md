# Mapa do código

Gerado por `node tools/mapa-codigo.mjs` — não editar à mão. 139 módulos, 12197 linhas.

Regras do build: só `import { a } from './x.js'`, `export function|const|let|class`, nomes de topo únicos entre TODOS os módulos, cada arquivo termina com `/* EOF:<nome> */`, até 400 linhas (exceto src/data).

## Núcleo puro (sem DOM, testável no Node)

| Módulo | Linhas | Para quê | Exporta | Usado por |
| --- | --- | --- | --- | --- |
| core/agenda.js | 101 | junta tudo que tem data (prazos, provas, estudos, revisões, tarefas, metas) numa lista única. | TIPOS, itensDaAgenda, itensDoDia, conflitos, filaDoDia, resumoSemana | 6 |
| core/areas.js | 32 | resumo de cada área de concentração (ilha do mapa): domínio, horas que faltam, vagas, próximo tópico e trilhas | resumoDaArea, areasOrdenadas | 1 |
| core/arquivo.js | 44 | cópias automáticas (uma por dia, as últimas 8) e resumo de um backup para conferir antes de restaurar. | CHAVE_SNAPS, MAX_SNAPS, lerSnapshots, guardaSnapshot, escolheSnaps, resumoDoEstado, textoResumo, textoHa | 5 |
| core/aulas.js | 49 | liga tópico → aula → questão → fonte. É a única porta de entrada do conteúdo: as telas não leem os arquivos de | AULAS, VALE_DIAS, fonteDe, QUESTOES_PRONTAS, questaoProvada, aulaDe, questoesDaAula, topicosComQuestao, achaQuestao, todasQuestoes, aulaVelha | 13 |
| core/avisos.js | 76 | o que merece um aviso, quando, e com que palavras. Parte pura: a tela, o sino e a notificação do sistema leem  | TIPOS_AVISO, ANTECEDENCIAS, AVISOS_PADRAO, prefsAvisos, avisaPrazo, avisaProva, avisosAtuais, avisosNovos, marcaVistos, agendaDeAvisos | 4 |
| core/calmo.js | 76 | Hoje calmo: uma ação com porquê, primeiro passo de 2 min, saída digna ("Não hoje") e reentrada depois de dias  | DIAS_REENTRADA, MAX_REV_DIA, MOTIVOS_ADIA, ultimaAtividade, modoReentrada, iniciaReentrada, pesoDosTopicos, revisoesDoDia, adiadoHoje, adia, razoesDoItem, primeiroPasso | 4 |
| core/cripto-sync.js | 25 | cifra os dados com uma senha antes de mandá-los à nuvem (PBKDF2 + AES-GCM, do próprio navegador; sem bibliotec | cifraTexto, decifraTexto | 1 |
| core/ctx.js | 32 | monta o "contexto" que as telas e os motores leem: catálogo + edições do usuário, já mesclados. | oppsMescladas, montarContexto, oppsDoNo, topicosDoNo | 2 |
| core/cursos-vagas.js | 78 | links externos que você guarda em cada curso, e a ligação entre cursos e vagas (manual ou sugerida pelas trilh | MAX_LINKS_CURSO, MAX_VAGAS_CURSO, linksDoCurso, adicionaLinkCurso, removeLinkCurso, vinculosDoCurso, ligaCursoVaga, vagasSugeridasDoCurso, cursosDaVaga | 3 |
| core/cursos.js | 96 | estado dos cursos (quero, fazendo, feito), tempo dedicado, nível do currículo e bloco pronto para o currículo. | ESTADOS_CURSO, ROTULO_ESTADO, NIVEIS_CV, NOMES_CV, todosCursos, filtraCursos, pontosDoCurso, estadoDoCurso, marcaCurso, guardaLinkCertificado, registraMinutosCurso, cursosFeitos (+9) | 7 |
| core/diarios.js | 31 | monta a busca no Querido Diário (API pública) e converte a resposta em rascunhos de ficha. | API_DIARIOS, CIDADES_IBGE, PALAVRAS_DIARIOS, urlBusca, rascunhosDeResposta, semRepetidos, ehRascunhoValido | 2 |
| core/eventos.js | 62 | seus compromissos (aulas, eventos) com horário e repetição semanal, e a janela de estudo. | hhmm, minDeHHMM, JANELA_PADRAO, janelaIni, validaEvento, novoEvento, ocorrencias, ocupadoDoDia, posicionar, sobrepoe | 9 |
| core/ficha.js | 81 | a "ficha padrão" de oportunidade: valida, normaliza, acha duplicadas e cria o id. | similaridade, assinatura, slug, validaFicha, criaId, normalizaFicha, acharDuplicada, promptFicha, vencidasParaConferir | 4 |
| core/foco.js | 25 | o que a pessoa busca: áreas de foco (até 3), objetivos e a trilha que ela segue. Puxa trilhas, Hoje e Radar. | MAX_FOCOS, OBJETIVOS, focosDe, noEmFoco, oppEmFoco, alternaFoco, pesosDeObjetivo | 7 |
| core/graph.js | 37 | caminhos e pontes no grafo de campos (substitui o Cytoscape: só precisamos de busca em largura). | vizinhos, caminhoMaisCurto, pontesParaAlvo | 3 |
| core/ics.js | 71 | exporta a agenda como arquivo .ics (eventos de dia inteiro) para abrir no calendário do iPhone ou do PC. | gerarICS, lerICS | 2 |
| core/jogo.js | 139 | gamificação sóbria: só conta estudo de verdade (nunca abrir o app). Tudo é calculado do histórico; nada de ran | META_REGA_MIN, NIVEIS_H, NOMES_NIVEL, ACESSORIOS, LOJA_OURO, xpTotal, nivelXp, ouroGasto, ouroDisponivel, itensComprados, compraItem, minutosDoDia (+13) | 8 |
| core/layout.js | 74 | posições do mapa: pontos-satélite (vagas e tópicos) ao redor dos campos e contorno das nuvens. | hashMapa, posicoesDosNos, raioDoNo, janelaDoMapa, espalhar, nuvem | 6 |
| core/mapa-calc.js | 100 | o "cérebro" do mapa: demanda do mercado, lacunas, rota com custo em horas, habilidades e tempo. | abertas, oppsAbertasDoNo, nosDosAlvos, dominioEfetivo, minutosFaltando, demandaPorNo, lacunas, rota, forcaHabilidade, habilidades, tempo | 6 |
| core/mastery.js | 72 | domínio de cada tópico: registra estudo/questões e calcula o estágio (0 a 4) usado no mapa. | ESTAGIOS, dominio, estagio, registrarEstudo, registrarQuestoes, revisoesVencidas, minutosEstudados, dominioDoNo | 26 |
| core/merge3.js | 51 | mescla duas versões dos dados (deste aparelho e da nuvem) a partir da última versão em comum. | mescla3 | 1 |
| core/metas.js | 36 | metas com quantidade e prazo: divide em etapas semanais e diz se você está no ritmo. | novaMeta, etapasDaMeta, ritmoDaMeta, somarProgresso | 6 |
| core/planner.js | 142 | planejamento reverso: da data da prova para trás, respeitando a capacidade diária. | MARCOS, marcosDoEdital, gerarPlano, replanejar, concluiBloco, blocosDoDia, sobrecargaDoDia, agendarTopicos | 6 |
| core/prontidao.js | 36 | "onde estou e onde chego": cobertura por disciplina, ritmo real e projeção até a prova. | ritmoReal, minutosPossiveis, prontidaoDoAlvo, textoSituacao | 1 |
| core/prova.js | 58 | simulado no formato de um edital: reparte as questões pelas matérias, cuida do tempo e calcula a nota do jeito | N_RAPIDA, provasDe, provaDaVaga, planoDaProva, montaProva, notaDaProva, restanteProva, usoDaProva, relogioProva, duracaoCurta, leProva | 5 |
| core/questoes.js | 82 | banco de questões (importado de uma IA), simulado cronometrado e correção que alimenta a revisão espaçada. | MAX_BANCO, promptQuestoes, validaQuestoes, importaQuestoes, resumoDoBanco, montaSimulado, corrigeSimulado | 2 |
| core/radar-calc.js | 62 | as 3 categorias do radar, ciclo anual dos programas e encaixe com a sua formatura. | NOMES_MES, categoriaDaOpp, subtipoUniv, encaixeFormatura, mesNoCiclo, situacaoAgora, ETAPAS_CONCURSO, etapaConcurso, contagemPorCategoria | 3 |
| core/radar-saude.js | 41 | o que pede atenção no Radar: prazos que passaram, vagas para conferir de novo, links com problema, | DIAS_ATRASO_RADAR, chaveCurta, chaveDispensa, situacaoDoRelatorio, resumoRadar, dispensaChave | 4 |
| core/rapido.js | 54 | "criar evento digitando": entende frases como "prova 14h amanhã" ou "aula seg 8h-10h semanal". | leRapido | 1 |
| core/regras.js | 82 | o "Butler" do AgroRadar: regras quando → se → então, cada uma pode ser ligada ou desligada em Você. | COLUNAS, LIMITES, REGRAS, MODELOS, ativa, colunaDe, registraHistorico, programaDoOpp, mudaStatus, alertasPrazo, sugestoesEncerrar, novaEtiqueta | 6 |
| core/revisao.js | 33 | revisão semanal guiada: reúne o que olhar em cada passo e registra quando foi feita. | PASSOS, revisaoPendente, dadosDaRevisao, concluiRevisao | 3 |
| core/sanea.js | 95 | limpa o estado vindo de fora (disco, backup, localStorage): descarta o que não tem o formato esperado. | saneiaColecao, COLECOES_SANEADAS | 1 |
| core/score.js | 60 | aderência das vagas (0 a 100), prontidão por edital e urgência de prazos. | aderencia, urgencia, prontidaoEdital, diasAte, validaEdital | 12 |
| core/sessao.js | 29 | sessão de estudo com cronômetro. O tempo sai do relógio (não de um contador), então bloquear a tela ou fechar  | DURACOES, MIN_VALIDO, novaSessao, decorridoMs, restanteMs, pausaSessao, maisTempo, minutosDaSessao, relogio, crescimento, leSessao | 5 |
| core/srs.js | 51 | agendador de revisão espaçada no estilo FSRS 4.5 (implementação própria, simplificada). | SRS_W, RETENCAO_ALVO, newCard, retrievability, intervalo, review | 3 |
| core/store.js | 103 | estado do usuário (só o que ele alterou), salvamento, migração, backup e desfazer. | CHAVE_V6, FORMATO, SCHEMA, estadoInicial, normalizaEstado, carregar, salvar, exportarJSON, importarJSON, MAX_DESFAZER, criarHistorico, capturar (+2) | 8 |
| core/terreno.js | 117 | o "chão" do mapa: transforma os campos (pontos com raio de influência) em ilhas feitas de quadradinhos. | CELULA_TERRENO, calculaTerreno, posicionaEnfeites | 1 |
| core/treino.js | 50 | treino de questões com correção na hora: monta a lista, guarda acertos e erros por questão e avisa a revisão e | anotaQuestao, questoesErradas, placarQuestoes, montaMistura, novoTreino, placarTreino, fechaTreino, notaSugerida | 5 |
| core/trilhas-calc.js | 67 | estações de cada trilha (tópicos em ordem de pré-requisito), progresso, próxima estação e relevância. | DOMINIO_FIRME, ordenaPorPrereq, estacoesDaTrilha, resumoDaTrilha, trilhasOrdenadas, trilhaAtiva, estudoDeHoje | 11 |
| core/util.js | 55 | funções puras de apoio: segurança de HTML, datas ISO, ids. | esc, safeUrl, todayISO, isISO, addDays, daysBetween, weekday, mondayOf, monthStart, daysInMonth, fmtBR, fmtCurto (+10) | 71 |
| core/vaga-padrao.js | 8 | o valor de cada campo quando a vaga não diz nada. "hipotese" e "a-confirmar" são o padrão de propósito: verifi | VAGA_PADRAO | 1 |
| core/vagas.js | 13 | a lista única de oportunidades do app. Antes eram três listas e um remendo por cima; agora cada vaga mora em u | VAGAS, linkGenerico | 1 |

## Dados estáticos (catálogos e pesquisas)

| Módulo | Linhas | Para quê | Exporta | Usado por |
| --- | --- | --- | --- | --- |
| data/aulas/agua.js | 360 | aulas de água: política, comitês, planos, cobrança, outorga e hidrologia. Formato em docs/AULAS.md; fontes só  | AULAS_AGUA | 1 |
| data/aulas/campo.js | 236 | aulas de campo: insumos, receituário e agricultura digital. Formato em docs/AULAS.md; fontes só pelo id de fon | AULAS_CAMPO | 1 |
| data/aulas/dados.js | 142 | aulas de estatística, R e gráficos. Formato em docs/AULAS.md; fontes só pelo id de fontes.js. | AULAS_DADOS | 1 |
| data/aulas/geo.js | 288 | aulas de geoprocessamento e satélite. Formato em docs/AULAS.md; fontes só pelo id de fontes.js. | AULAS_GEO | 1 |
| data/aulas/gerais.js | 187 | aulas de matérias gerais de prova. Formato em docs/AULAS.md; fontes só pelo id de fontes.js. | AULAS_GERAIS | 1 |
| data/aulas/legislacao.js | 231 | aulas de legislação ambiental: licenciamento, EIA, infrações, crimes, Código Florestal e CAR. Formato em docs/ | AULAS_LEGISLACAO | 1 |
| data/aulas/poluicao.js | 160 | aulas de resíduos sólidos, qualidade do ar e clima. Formato em docs/AULAS.md; fontes só pelo id de fontes.js. | AULAS_POLUICAO | 1 |
| data/aulas/publico.js | 298 | aulas de setor público: saneamento, agências, licitações, administração e dados públicos. Formato em docs/AULA | AULAS_PUBLICO | 1 |
| data/aulas/qualidade.js | 271 | aulas de qualidade da água e esgoto. Formato em docs/AULAS.md; fontes só pelo id de fontes.js. | AULAS_QUALIDADE | 1 |
| data/aulas/solo.js | 207 | aulas de solo: áreas contaminadas, remediação e recuperação. Formato em docs/AULAS.md; fontes só pelo id de fo | AULAS_SOLO | 1 |
| data/catalog.js | 381 |  | APP_META, STORAGE_KEYS, ENUMS, MAP_NODE_IDS, PROFILE, DEFAULT_WEIGHTS, WEIGHT_LABELS, STATUSES, KANBAN_COLUMNS, CITY_DISTANCES_KM, DEFAULT_MONDAY_PORTALS, DEFAULT_SPECS, DEFAULT_ACADEMIC_TASKS, DEFAULT_ASSETS, TECHNICAL_DECISIONS | 16 |
| data/cursos.js | 178 | cursos, testes e certificações para o currículo, e os portais onde procurar mais. | AREAS_CURSO, CURSOS, PORTAIS, PASSOS_INGLES | 2 |
| data/editais.js | 86 | programas de editais. O primeiro é um MODELO DE DEMONSTRAÇÃO (dados fictícios); os outros são reais, lidos no  | EDITAIS | 2 |
| data/fontes-estado.js | 143 | escrito pelo robô (tools/fontes.mjs). Não edite à mão: rode Actions → Conferir fontes. | FONTES_ESTADO | 2 |
| data/fontes.js | 151 | registro único de todas as fontes do conteúdo de estudo. Aula, questão e edital apontam para o id daqui; nenhu | FONTES, NIVEL_DO_TIPO | 2 |
| data/map-data.js | 607 |  | CAREER_MAP | 1 |
| data/map-novos.js | 116 | ampliação do mapa (22/12/2026): três ilhas novas com carreiras fora do óbvio para quem faz Agronomia. | ILHAS_NOVAS, CAMPOS_NOVOS, LIGACOES_NOVAS | 1 |
| data/novidades.js | 10 | as até 3 novidades que o app mostra quando a versão muda. `versao` tem de ser a mesma do package.json (o check | NOVIDADES | 2 |
| data/radar-relatorio.js | 196 | GERADO por `npm run radar` (toda segunda, pelo GitHub; notícias, todo dia). Não edite à mão: a próxima rodada  | RADAR_RELATORIO | 1 |
| data/radar.js | 40 | as 3 categorias do Radar e os portais onde procurar. As vagas moram em src/data/vagas/. | CATEGORIAS_RADAR, SUBTIPOS_UNIV, PORTAIS_RADAR | 1 |
| data/topics.js | 172 | tópicos estudáveis ligados aos campos do mapa (nível 'tópicos'). Edite livremente: título, disciplina, tempo e | TOPICS, DISCIPLINAS | 2 |
| data/trilhas.js | 39 | trilhas de estudo: caminhos entre campos do mapa, ligados às 3 categorias do radar e às áreas de Cursos. | TRILHAS | 7 |
| data/vagas/concursos.js | 238 | concursos e provas. Uma vaga por item; o que falta aqui vem de src/core/vaga-padrao.js. Regras em docs/DADOS.m | VAGAS_CONCURSOS | 1 |
| data/vagas/estagios.js | 292 | estágios e trainees em empresas e órgãos. Uma vaga por item; o que falta aqui vem de src/core/vaga-padrao.js.  | VAGAS_ESTAGIOS | 1 |
| data/vagas/universidade.js | 162 | bolsas, pesquisa, extensão, intercâmbio e pós. Uma vaga por item; o que falta aqui vem de src/core/vaga-padrao | VAGAS_UNIVERSIDADE | 1 |

## Telas (devolvem HTML em texto)

| Módulo | Linhas | Para quê | Exporta | Usado por |
| --- | --- | --- | --- | --- |
| views/agenda-linha.js | 42 | a linha de um item com data (prazo, prova, estudo, evento), igual na Agenda, no resumo da semana e do mês e no | linhaAgenda, porHora, diasAgenda, agrupaDias | 2 |
| views/alvos.js | 91 | oportunidades, editais e triagem num só lugar. | promptEdital, viewAlvos | 2 |
| views/areas.js | 42 | áreas de concentração: escolher até 3 focos, ver como anda cada uma e abrir a folha da área. | viewAreas, painelArea, linhaTopico | 2 |
| views/assuntos.js | 37 | Quadro de assuntos: uma coluna por área, cada tópico como cartão com a plantinha do estágio. | viewAssuntos | 1 |
| views/aula.js | 58 | a aula curta de um tópico: ideia central, pontos, tabela, o que mudou, um caso para pensar e a fonte oficial. | negritos, corpoAula, botaoTreino, blocoAula, chipAula, listaDeAulas | 5 |
| views/avisos.js | 58 | a folha do sino: a lista de avisos e os ajustes (ligar, desligar e escolher), tudo no mesmo lugar. | painelAvisos, cartaoAvisosVoce | 2 |
| views/boas-vindas.js | 27 | três perguntas curtas que montam o app: o que você busca, em que áreas e quanto tempo tem. | RITMOS, capacidadeDoRitmo, ritmoAtual, cartaoBoasVindas, painelBoasVindas | 3 |
| views/caixa.js | 25 | Caixa de entrada: varredura semanal, fichas novas aguardando conferência e vagas para conferir de novo. | viewCaixa | 1 |
| views/calendario-grade.js | 68 | grade de horas (dia e semana) estilo Google Agenda: eventos posicionados, arrastar, linha do "agora". | H0, camadaDe, modoCal, itensVisiveis, gradeHoras | 4 |
| views/calendario.js | 68 | agenda com Dia, Semana, Mês e lista; mini-mês, camadas e avisos. Lê tudo da agenda do app. | CAMADAS, viewCalendario | 1 |
| views/categorias.js | 114 | as 3 categorias do radar: concursos, estágios em empresas e universidade. | cartaoRadar, linhaRadar, viewCategoria | 1 |
| views/cursos.js | 119 | aba Cursos: nível do currículo, próximos passos, trilha de inglês, catálogo com nota, portaisCursos e cursos s | viewCursos | 1 |
| views/estudar.js | 83 | revisões do dia, blocos do plano, estudo livre, questões e trilhas. | viewEstudar | 1 |
| views/hoje.js | 133 | tela inicial: o que fazer agora, em ordem, e como estou indo. | viewHoje | 1 |
| views/jogo.js | 54 | rega diária, horta de tópicos, conquistas e missões. Tudo some com o "modo sóbrio". | viewRegas, viewHorta, viewConquistas | 3 |
| views/mapa-modos.js | 59 | o painel ao lado do mapa: "você está aqui", destino com rota e o conteúdo de cada lente. | LENTES, horasTxt, lateral | 3 |
| views/mapa-svg.js | 134 | Mapa 3.0: ilhas por área com ícone, campos com anel de domínio, oportunidades por categoria (forma e cor), | COR_STATUS, COR_CAT, NOME_CAT, rNo, formaCat, caminhoMetro, desenhaMapa, miniMapa | 3 |
| views/mapa-terreno.js | 48 | o chão do Mapa: mar, águas rasas, ilhas em quadradinhos com praia e relevo, e enfeites em pixel art. | nivelZoomMapa, terrenoDoMapa, camadaTerreno | 3 |
| views/mapa.js | 68 | Mapa de oportunidades: três vistas (Mapa, Trilhas, Quadro de assuntos), lentes, filtro por categoria e busca. | achadosDaBusca, campoDoVoce, viewMapa | 2 |
| views/painel-cal.js | 38 | painéis do calendário: novo evento, evento, bloco de estudo. | formRapido, painelNovo, painelEvento, painelBloco | 2 |
| views/painel.js | 126 | painel de contexto à direita: detalhes de vaga, edital, campo do mapa ou dia. | viewPainel | 1 |
| views/prontidao.js | 24 | painel de prontidão por alvo: cobertura por disciplina e projeção até a prova. | viewProntidao | 1 |
| views/prova.js | 57 | simulado de edital: cartão na aba Prática, como é a prova na folha do edital e o resultado com a nota da banca | secaoProvas, blocoProva, resultadoDaProva | 3 |
| views/quadro.js | 52 | quadro estilo Trello: uma coluna por etapa, cartões que se arrastam e regras que ajudam. | viewQuadro | 1 |
| views/radar-painel.js | 55 | Radar → Atualizações: o que mudou desde a última conferência e o que pede uma decisão sua. | radarAnimado, viewAtualizacoes | 1 |
| views/ref.js | 27 | de onde saiu cada resposta, com link para abrir o material inteiro. Usado no treino, no simulado, na prova e n | PAGINA_FONTES, refDaQuestao, linhaFonte, linkFontes | 6 |
| views/revisao.js | 44 | assistente de revisão semanal (domingo, ~10 min), em 5 passos. | viewRevisao | 1 |
| views/sessao.js | 46 | sessão de estudo em tela cheia: um tópico, um relógio, uma plantinha crescendo. Minimiza para uma faixa sem pa | NOTAS_SESSAO, faixaSessao, viewSessao, viewSessaoFim, sessaoValida | 2 |
| views/simulado.js | 66 | banco de questões, importação por IA, prova cronometrada em tela cheia e correção. | viewBanco, questaoCorrigida, viewSimulado | 3 |
| views/sync-card.js | 29 | seção "Sincronizar com outros aparelhos" (Gist privado do GitHub, cifrado). Mostrada em Você. | viewSync | 1 |
| views/topico.js | 45 | folha de um tópico: como você está, estudar, onde procurar material, suas anotações e por que ele importa. | buscasDoTopico, blocoMaterial, painelTopico | 2 |
| views/treino.js | 46 | uma questão por vez, em tela cheia: responde, vê na hora se acertou e por quê. | viewTreino, cartaoTreinar | 2 |
| views/trilhas.js | 81 | trilhas de estudo desenhadas como linha de metrô: cada estação é um tópico, na ordem dos pré-requisitos. | metroSvg, metroLista, painelTrilha, viewTrilhas | 2 |
| views/voce.js | 85 | preferências: capacidade, dias indisponíveis, pesos, backup, calendário externo, tema e saúde dos dados. | viewVoce | 1 |

## Interface com DOM (sprites, gestos, armazenamento do navegador)

| Módulo | Linhas | Para quê | Exporta | Usado por |
| --- | --- | --- | --- | --- |
| ui/cache-ctx.js | 23 | guarda o contexto calculado e só recalcula quando os dados (ou o dia/minuto) mudam. | criaCacheCtx | 1 |
| ui/cal-ponteiro.js | 77 | gestos do calendário com o mouse: esticar a duração, arrastar numa faixa vazia para criar, fantasma ao mover e | criaPonteiro | 1 |
| ui/diagnostico.js | 32 | erros e tempos de tela guardados em memória; o relatório vira um texto curto para colar na conversa. | VERSAO_APP, iniciaDiagnostico, registraTempo, errosDiagnostico, relatorioDiagnostico | 1 |
| ui/disco-app.js | 59 | liga o salvamento em arquivo ao app: gravação automática, reconexão e o texto do indicador. | criaDisco | 1 |
| ui/disco.js | 38 | salvar direto num arquivo .json da sua pasta (Chrome e Edge). Em outros navegadores, só backup baixado. | discoSuportado, guardaHandle, lerHandle, esqueceHandle, escolheNovo, escolheExistente, permissao, grava, le | 1 |
| ui/faixa.js | 14 | aviso fixo no topo quando algo ameaça os dados (não some sozinho como o toast). | htmlFaixa | 1 |
| ui/kit.js | 27 | peças pequenas de HTML reutilizadas pelas telas (todas devolvem strings já escapadas). | kChip, kVazio, kSecao, kBotao, kAviso, kLinha, kInterruptor, kRecolhe, kPct | 31 |
| ui/morph.js | 63 | deixa o DOM existente igual ao HTML novo mexendo só no que mudou. | morphHtml | 1 |
| ui/novidade.js | 58 | avisa que há versão nova pronta e, depois de atualizar, mostra o que mudou. Nada disso entra nos dados do usuá | CHAVE_VERSAO_VISTA, htmlNovidade, decideNovidade, criaNovidade | 1 |
| ui/paleta.js | 75 | busca em todo o app (lupa no celular, Ctrl+K no PC): telas, vagas, campos, tópicos, cursos, trilhas e ajustes. | pontua, AJUSTES_BUSCA, itensPaleta, buscaPaleta, htmlBusca | 1 |
| ui/panzoom.js | 48 | arrastar e dar zoom no mapa (roda do mouse, botões e toque), sem biblioteca. | criarPanZoom | 1 |
| ui/push.js | 63 | notificação com o app fechado. O aparelho cria a própria chave e gera um "código": quem manda o sinal é o robô | ehIos, paginaDeSegredos, nomeDoSegredo, criaPush | 3 |
| ui/selo.js | 20 | número no ícone do app instalado (revisões e blocos de estudo que vencem hoje). Só onde o sistema permite; sen | pendentesDeHoje, atualizaSelo | 1 |
| ui/snaps.js | 53 | cópias automáticas no IndexedDB (fora do limite do localStorage, que guarda os dados principais). | criaSnaps | 1 |
| ui/sprites-jogo.js | 28 | pixel art da gamificação: planta murcha, gota de rega, guarda-chuva, bandeira, acessórios do Brotinho e selos. | spMoeda, spMurcho, spGota, spGuardaChuva, spBandeira, spSelo | 2 |
| ui/sprites-mapa.js | 48 | ícones em pixel art (8×8) das áreas do mapa e das trilhas, e o jeito de pôr um sprite dentro do SVG do mapa. | spArea, pxEm, DECOR_MAPA, simbolosMapa, tamanhoDecor | 8 |
| ui/sprites.js | 110 | todo o pixel art do app (lista fechada): Brotinho, ícones do menu, estágios de domínio e barra de blocos. | retangulos, desenha, spBrotinho, spBrotinhoVivo, spNum, spIcone, spEstagio, spBarra, NOMES_ESTAGIOS, COR_ESTAGIO | 26 |
| ui/sync.js | 88 | sincroniza os dados entre aparelhos por um Gist privado do GitHub, cifrado com uma senha que só a pessoa conhe | criaSync | 1 |
| ui/trava.js | 52 | só uma aba escreve por vez (evita uma aba antiga apagar o que a outra salvou). Batimento no localStorage. | criaTrava | 1 |

## Raiz: entrada e tabelas de ações

| Módulo | Linhas | Para quê | Exporta | Usado por |
| --- | --- | --- | --- | --- |
| acoes-avisos.js | 43 | sino, ajustes de aviso, notificação do aparelho e vaga em espera. | ACOES_AVISOS, MUDANCAS_AVISOS | 1 |
| acoes-caixa.js | 46 | ações da Caixa de entrada (fichas novas) e do banco de oportunidades. | ACOES_CAIXA | 1 |
| acoes-cal.js | 89 | ações do calendário: navegar, criar, arrastar, editar eventos, metas com progresso, janela de estudo, importar | ACOES_CAL, FORMS_CAL, MUDANCAS_CAL | 1 |
| acoes-calmo.js | 15 | "Não hoje", reentrada leve e "ver mais" da tela Hoje. | ACOES_CALMO | 1 |
| acoes-cursos.js | 32 | estado dos cursos, tempo, filtros, cursos próprios e bloco para o currículo. | ACOES_CURSOS, FORMS_CURSOS, MUDANCAS_CURSOS | 1 |
| acoes-dados.js | 44 | arquivo de dados, cópias automáticas e restauração com conferência. | ACOES_DADOS, MUDANCAS_DADOS | 1 |
| acoes-estudo.js | 75 | sessão de estudo, tópico, trilha seguida, áreas de foco e boas-vindas. | ACOES_ESTUDO, MUDANCAS_ESTUDO, FORMS_ESTUDO | 1 |
| acoes-jogo.js | 11 | escolhas da gamificação. | ACOES_JOGO, MUDANCAS_JOGO | 1 |
| acoes-mapa.js | 61 | ações do Mapa 2.0: modos, destino, rota no plano, busca e reposicionamento. | ACOES_MAPA, MUDANCAS_MAPA | 1 |
| acoes-nova.js | 9 | botões do cartão de versão nova e do bloco "Versão" em Você. | ACOES_NOVA | 1 |
| acoes-quadro.js | 46 | ações do quadro estilo Trello: mover cartões, etiquetas, arquivar, filtros e regras. | moveStatus, ACOES_QUADRO, FORMS_QUADRO, MUDANCAS_QUADRO | 1 |
| acoes-radar.js | 26 | ações do painel Radar → Atualizações: levar uma novidade para a Caixa, dispensar um aviso. | ACOES_RADAR | 1 |
| acoes-revisao.js | 11 | revisão semanal guiada. | ACOES_REVISAO | 1 |
| acoes-sim.js | 59 | importar questões, montar e corrigir simulados. | ACOES_SIM | 1 |
| acoes-sync.js | 14 | ações da sincronização (ligar, sincronizar agora, desligar). O trabalho pesado fica em ui/sync.js. | ACOES_SYNC, FORMS_SYNC | 1 |
| acoes-treino.js | 41 | treinar questões com correção na hora (do tópico, misturadas ou só as que errou). | ACOES_TREINO | 1 |
| actions.js | 156 | tudo que o usuário pode fazer. Cada ação muda o estado e devolve uma mensagem (ou nada). | ACOES, MUDANCAS, FORMS | 1 |
| main.js | 400 | liga tudo: estado, rotas por hash, eventos, atalhos, tema, toast e salvamento. |  | 0 |
