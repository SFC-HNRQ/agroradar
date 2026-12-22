// radar.js — pesquisa de 20/12/2026: oportunidades novas nas 3 categorias do radar, ciclos anuais e portais.
// Regras: só entra o que tem fonte; o que não foi conferido na fonte oficial fica como "hipotese".
// "ciclo" = meses em que o programa costuma abrir/fechar (1–12). "formatura" = janela de formatura exigida (AAAA-MM).

export const CATEGORIAS_RADAR = [
  { id: 'concurso', nome: 'Concursos e provas', curto: 'Concursos', desc: 'Cargos públicos: editais abertos, previstos e pedidos de autorização.' },
  { id: 'estagio', nome: 'Estágios em empresas', curto: 'Estágios', desc: 'Programas de estágio e trainee, com o calendário de quando cada um costuma abrir.' },
  { id: 'universidade', nome: 'Universidade', curto: 'Universidade', desc: 'Bolsas, iniciação científica, extensão, intercâmbio, pós e estágios dentro da USP.' }
];

export const SUBTIPOS_UNIV = { bolsa: 'Bolsa', ic: 'Iniciação científica', extensao: 'Extensão e grupos', intercambio: 'Intercâmbio', pos: 'Pós-graduação', estagio: 'Estágio na USP' };

const BASE_RADAR = { phase: '2027', modality: 'Presencial', payMin: null, payMax: null, payConfidence: 'a-confirmar', payDisplay: '', opensAt: null, deadline: null, examDate: null, recurrence: '', shift: 'Flexível', hoursPerWeek: null, requiresCREA: false, banca: '', searchQuery: '', checklist: [], status: 'No Radar', notes: '', lastVerified: '2026-12-20' };
const opR = o => Object.assign({}, BASE_RADAR, o, { checklist: (o.checklist || []).map(t => ({ text: t, done: false })) });

export const RADAR_OPPS = [
  // ——— CONCURSOS E PROVAS ———
  opR({ id: '2027-itu-agronomo', categoria: 'concurso', etapa: 'aberto', kind: 'concurso', verificationStatus: 'verificado', sourceUrl: 'https://www.agrobase.com.br/concursos/2026/prefeitura-itu-sp-concurso-002-2026/', track: 'Fiscalização & Regulação', mapNodes: ['licenciamento-fiscal', 'regulacao-publica'],
    org: 'Prefeitura de Itu/SP — Concurso 002/2026 (IGECS)', role: 'Engenheiro Agrônomo (1 vaga + cadastro reserva) · também há Engenheiro Ambiental', payMin: 4936, payMax: 4936, payConfidence: 'oficial', payDisplay: 'R$ 4.936,01 · 40 h',
    opensAt: '2026-11-27', deadline: '2027-02-15', examDate: '2027-03-21', recurrence: 'Inscrição até 15/02/2027 às 16h em igecs.org.br, taxa R$ 74. Prova objetiva prevista para 21/03/2027.', shift: 'Integral', hoursPerWeek: 40, city: 'Itu/SP', distanceKm: 95, requiresCREA: true, banca: 'IGECS',
    pitch: 'Prova perto de casa e com cadastro reserva: serve de treino real e pode convocar depois da formatura (dez/2027), se a validade alcançar.', checklist: ['Ler no edital se o registro no CREA é exigido na posse e qual a validade do concurso', 'Decidir a inscrição até 15/02/2027'] }),
  opR({ id: '2027-aged-ma-fiscal', categoria: 'concurso', etapa: 'aberto', kind: 'concurso', verificationStatus: 'hipotese', sourceUrl: 'https://www.monsterconcursos.com.br/blog/concurso-aged-ma-ma-2027-p17328', track: 'Fiscalização & Regulação', mapNodes: ['defesa-sanitaria', 'regulacao-publica'],
    org: 'AGED-MA — Agência Estadual de Defesa Agropecuária do Maranhão (FCC)', role: 'Fiscal Estadual Agropecuário — Engenheiro Agrônomo (132 vagas no total do edital)', payMax: 5794, payDisplay: 'até R$ 5.794,62 (Fiscal)',
    opensAt: '2027-01-05', deadline: '2027-02-04', examDate: '2027-04-11', recurrence: 'Inscrições 05/01 a 04/02/2027; prova 11/04/2027 (FCC). Fonte secundária: conferir o edital oficial.', shift: 'Integral', hoursPerWeek: 40, city: 'São Luís/MA', distanceKm: 2700, requiresCREA: true, banca: 'FCC',
    pitch: 'Longe de casa, mas é defesa agropecuária pela FCC, a mesma banca da CETESB: útil para conhecer o estilo e o conteúdo de fiscalização.', checklist: ['Conferir edital oficial na FCC'] }),
  opR({ id: '2027-mma-analista', categoria: 'concurso', etapa: 'pedido', kind: 'concurso', verificationStatus: 'hipotese', sourceUrl: 'https://folha.qconcursos.com/n/concursos-federais-2027-pedidos', phase: '2028', track: 'Fiscalização & Regulação', mapNodes: ['licenciamento-fiscal', 'governanca-esg'],
    org: 'MMA — Ministério do Meio Ambiente (pedido para 2027)', role: 'Analista Ambiental (400 vagas pedidas ao MGI)', recurrence: 'Pedido de 400 vagas de analista ambiental para 2027, ainda sem autorização (dez/2026).', shift: 'Integral', city: 'Brasília/DF', distanceKm: 1000,
    pitch: 'Mesma família de cargo do IBAMA e ICMBio: o estudo de legislação ambiental serve para os três.' }),
  opR({ id: '2027-cnu-3', categoria: 'concurso', etapa: 'previsto', kind: 'concurso', verificationStatus: 'hipotese', sourceUrl: 'https://www.novaconcursos.com.br/portal/noticias/cnu-2027-decisao-inicio-do-ano/', phase: '2028', track: 'Fiscalização & Regulação', mapNodes: ['regulacao-publica', 'licenciamento-fiscal'],
    org: 'CNU 3 — Concurso Nacional Unificado (2027)', role: 'Vários cargos federais de nível superior (2 a 3 mil vagas previstas)', recurrence: 'Governo decide no início de 2027 se haverá a 3ª edição. A validade do CNU 2024 foi prorrogada até 06/03/2027.', shift: 'Integral', city: 'Prova em várias cidades', distanceKm: 0,
    pitch: 'Se sair, pode reunir cargos do MAPA e da área ambiental numa prova só. Vale acompanhar a decisão de fevereiro/março.', checklist: ['Acompanhar anúncio do MGI no 1º trimestre de 2027'] }),
  opR({ id: '2027-apta-pesquisador', categoria: 'concurso', etapa: 'sem-previsao', kind: 'concurso', verificationStatus: 'hipotese', sourceUrl: 'https://jcconcursos.com.br/noticia/concursos/concurso-secretaria-da-agricultura-sp-emenda-ao-projeto-de-lei-do-orcamento-preve-novas-selecoes-138220', phase: '2028', track: 'Pesquisa & Pós-Graduação', mapNodes: ['mestrado-pesquisa', 'defesa-sanitaria'],
    org: 'APTA / IAC — Secretaria de Agricultura de SP', role: 'Pesquisador Científico (sem edital; último em 2023 pela Vunesp)', recurrence: 'Há pressão por concurso (déficit de ~900 pesquisadores), mas sem previsão oficial. Em 2026 o governo convocou aprovados do concurso anterior.', shift: 'Integral', city: 'Campinas/SP', distanceKm: 70,
    pitch: 'Combina com a trilha de pesquisa e mestrado. Costuma pedir pós-graduação: é alvo de médio prazo.' }),

  // ——— ESTÁGIOS EM EMPRESAS ———
  opR({ id: '2027-corteva-estagio', categoria: 'estagio', kind: 'vaga-aberta', verificationStatus: 'verificado', sourceUrl: 'https://www.ciadeestagios.com.br/vagas/corteva/', track: 'Ecotoxicologia & Laboratório', mapNodes: ['regulatorio-insumos', 'ecotox-bpl', 'agtech-digital'],
    org: 'Corteva Agriscience — Programa de Estágio 2027', role: 'Estágio em Produção e P&D (Cosmópolis), Meio Ambiente e Segurança (Socorro), Agronomia (Formosa/GO) e áreas corporativas (Campinas)', payMin: 2200, payMax: 2200, payConfidence: 'oficial', payDisplay: 'R$ 2.200 + benefícios',
    deadline: '2026-12-23', recurrence: 'Inscrições até 23/12/2026 pela Cia de Estágios. Requisito: a partir do 2º ano da graduação.', ciclo: { abre: 11, fecha: 12, nota: 'Abre em novembro e fecha antes do Natal.' }, formatura: { de: null, ate: null, nota: 'Pede só estar a partir do 2º ano.' },
    shift: 'Flexível', hoursPerWeek: 30, city: 'Cosmópolis/SP', distanceKm: 50, banca: 'Cia de Estágios',
    pitch: 'Está aberto agora e Cosmópolis fica a ~50 km. P&D e Produção conversam com sua base em laboratório e regulatório.', checklist: ['Inscrever-se até 23/12/2026', 'Escolher a vaga de Cosmópolis (P&D) ou Socorro (Meio Ambiente)'] }),
  opR({ id: '2027-raizen-acelerar', curto: 'Raízen Acelerar', categoria: 'estagio', kind: 'vaga-aberta', verificationStatus: 'hipotese', sourceUrl: 'https://www.estagiotrainee.com/post/programa-estagio-acelerar-raizen-2027', track: 'ESG & Sustentabilidade', mapNodes: ['governanca-esg', 'carbono-mrv'],
    org: 'Raízen — Programa de Estágio Acelerar 2027', role: 'Estágio no negócio de combustíveis (São Paulo, Piracicaba ou Paulínia)', payMin: 3300, payMax: 3300, payConfidence: 'a-confirmar', payDisplay: 'R$ 3.300 + benefícios (fonte secundária)',
    recurrence: 'Formatura entre dez/2027 e dez/2028; inglês avançado; vivência em empresa júnior, liga, intercâmbio ou centro acadêmico. A fonte se contradiz sobre estar aberto: confira na Raízen.', ciclo: { abre: 10, fecha: 12, nota: 'Ciclo de fim de ano para começar no 1º semestre.' }, formatura: { de: '2027-12', ate: '2028-12' },
    shift: 'Manhã', hoursPerWeek: 30, city: 'Piracicaba/SP', distanceKm: 0, banca: 'Raízen',
    pitch: 'Sua formatura (dez/2027) entra na janela e tem vaga em Piracicaba. O ponto fraco é o inglês avançado: é o motivo para priorizar o inglês na aba Cursos.', checklist: ['Confirmar no site da Raízen se as inscrições ainda estão abertas', 'Fazer o EF SET para saber seu nível de inglês'] }),
  opR({ id: '2027-cepea-estagio', categoria: 'universidade', sub: 'estagio', kind: 'vaga-aberta', verificationStatus: 'verificado', sourceUrl: 'https://www.agrobase.com.br/estagios/02-vagas-de-estagio-custos-pecuarios-e-insumos-pecuarios-piracicaba-sp/', track: 'Pesquisa & Pós-Graduação', mapNodes: ['dados-ambientais', 'credito-esg'],
    org: 'Cepea (ESALQ/USP) — 2 vagas de estágio', role: 'Estágio em Custos Pecuários (Agronomia a partir do 7º semestre, 20 h) ou Insumos Pecuários (12 h)', payDisplay: 'bolsa não informada',
    opensAt: '2026-12-16', recurrence: 'Publicado em 16/12/2026, sem prazo informado: candidate-se logo.', shift: 'Flexível', hoursPerWeek: 20, city: 'Piracicaba/SP', distanceKm: 0, banca: 'Cepea',
    pitch: 'Dentro do campus, aberto agora e com análise de dados de mercado: bom para o currículo de estágio corporativo e para a trilha de dados.', checklist: ['Candidatar-se pelo Agrobase', 'Preparar 3 linhas sobre Excel e análise de dados no currículo'] }),
  opR({ id: '2027-bayer-ciclo', curto: 'Bayer · estágio', categoria: 'estagio', kind: 'empregador-alvo', verificationStatus: 'verificado', sourceUrl: 'https://www5.iqsc.usp.br/2026/programa-de-estagio-2027-na-bayer/', track: 'Ecotoxicologia & Laboratório', mapNodes: ['regulatorio-insumos', 'ecotox-bpl'],
    org: 'Bayer — Programa de Estágio (ciclo anual)', role: 'Estágio em vagas Agro e de laboratório (SP, São José dos Campos, Santa Cruz das Palmeiras)', payMin: 2100, payMax: 2100, payConfidence: 'oficial', payDisplay: 'R$ 2.100 (ciclo 2027)',
    recurrence: 'O ciclo 2027 fechou em 05/10/2026. Pedia a partir do 3º semestre, 30 h e 1 ano de disponibilidade.', ciclo: { abre: 9, fecha: 10, nota: 'Abre em setembro, fecha no começo de outubro.' }, formatura: { de: null, ate: null, nota: 'Pede ao menos 1 ano de disponibilidade: depois de dez/2027 você já estará formado.' },
    city: 'São Paulo/SP', distanceKm: 160, banca: 'Cia de Talentos',
    pitch: 'O estágio não fecha mais com sua formatura, mas o ciclo vale como aviso: o trainee da Bayer (para formados) costuma abrir na mesma época.' }),
  opR({ id: '2028-bayer-trainee', curto: 'Bayer · trainee', categoria: 'estagio', kind: 'trainee', verificationStatus: 'hipotese', sourceUrl: 'https://www.canalrural.com.br/vagas-de-emprego/bayer-abre-inscricoes-para-trainee-com-salario-de-quase-r-19-mil-veja-como-se-inscrever', phase: '2028', track: 'ESG & Sustentabilidade', mapNodes: ['regulatorio-insumos', 'agtech-digital'],
    org: 'Bayer — Trainee (para recém-formados)', role: 'Trainee 2028 (o de 2027 pagava quase R$ 19 mil)', payDisplay: 'ciclo 2027: perto de R$ 19 mil',
    recurrence: 'Trainee é para quem já se formou ou se forma até o início do programa: o ciclo do 2º semestre de 2027 é o seu.', ciclo: { abre: 8, fecha: 10, nota: 'Trainees grandes costumam abrir entre agosto e outubro.' }, formatura: { de: null, ate: '2027-12', nota: 'Formados até o início do programa.' },
    city: 'São Paulo/SP', distanceKm: 160, banca: 'Bayer',
    pitch: 'Seu primeiro alvo pós-formatura no setor privado. Prepare inglês e um case até agosto de 2027.' }),
  opR({ id: '2027-syngenta-ciclo', categoria: 'estagio', kind: 'empregador-alvo', verificationStatus: 'verificado', sourceUrl: 'https://www.syngenta.com.br/syngenta-abre-30-vagas-de-estagio-no-brasil-0', track: 'Ecotoxicologia & Laboratório', mapNodes: ['regulatorio-insumos', 'agtech-digital'],
    org: 'Syngenta — Programa de Estágio (ciclo anual)', role: 'Estágio em Paulínia, Holambra, São Paulo, Ribeirão Preto e outras', payDisplay: 'até R$ 2.170 (anúncio de SP)',
    recurrence: 'O ciclo de out/2026 pedia formatura a partir de jun/2028 e estudo noturno ou EAD.', ciclo: { abre: 9, fecha: 10, nota: 'Abre em setembro/outubro.' }, formatura: { de: '2028-06', ate: null },
    city: 'Paulínia/SP', distanceKm: 55, banca: 'Syngenta',
    pitch: 'Não encaixa com sua formatura de dez/2027, mas vale acompanhar vagas avulsas e o trainee.' }),
  opR({ id: '2027-slc-estagio', categoria: 'estagio', kind: 'empregador-alvo', verificationStatus: 'verificado', sourceUrl: 'https://www.canalrural.com.br/vagas-de-emprego/slc-agricola-abre-inscricoes-para-programa-de-estagio-2027-veja-como-se-candidatar/', track: 'Consultoria & Geoprocessamento', mapNodes: ['agtech-digital', 'saf-agroecologia'],
    org: 'SLC Agrícola — Estágio obrigatório nas fazendas', role: 'Estágio de 6 meses em fazendas (MT, MS, BA, GO, MA, PI, PA, MG), morando na fazenda',
    recurrence: 'Ciclo 2027 fechou em 30/09/2026: pedia formatura entre dez/2027 e jul/2028 e estágio obrigatório no 1º semestre de 2027.', ciclo: { abre: 9, fecha: 9, nota: 'Abre e fecha em setembro.' }, formatura: { de: '2027-12', ate: '2028-07' },
    shift: 'Integral', city: 'Fazendas no Centro-Oeste e Nordeste', distanceKm: 1000, banca: 'Eureca',
    pitch: 'O perfil encaixava com você (estágio obrigatório e formatura em dez/2027). Fica de modelo: programas de estágio obrigatório fecham em setembro.' }),
  opR({ id: '2027-vylor-estagio', categoria: 'estagio', kind: 'empregador-alvo', verificationStatus: 'verificado', sourceUrl: 'https://www.ciadeestagios.com.br/vagas/vylor/', track: 'Consultoria & Geoprocessamento', mapNodes: ['agtech-digital'],
    org: 'Vylor — Programa de Estágio (Agro)', role: 'Estágio obrigatório em Agronomia (Alphaville/SP e outras)', payMin: 2920, payMax: 2920, payConfidence: 'oficial', payDisplay: 'R$ 2.920 (Agro)',
    recurrence: 'Ciclo 2027 fechou em 06/12/2026. A trilha Agro pede estar na fase do estágio obrigatório (até 6 meses).', ciclo: { abre: 11, fecha: 12, nota: 'Novembro a começo de dezembro.' },
    city: 'Barueri/SP', distanceKm: 150, banca: 'Cia de Estágios',
    pitch: 'Uma das melhores bolsas para estágio obrigatório. Marque novembro de 2027 só se o seu obrigatório ainda não estiver feito.' }),
  opR({ id: '2027-johndeere-estagio', categoria: 'estagio', kind: 'empregador-alvo', verificationStatus: 'verificado', sourceUrl: 'https://www.ciadeestagios.com.br/programas/johndeere', track: 'Consultoria & Geoprocessamento', mapNodes: ['agtech-digital'],
    org: 'John Deere — Programa de Estágio (Indaiatuba/SP)', role: 'Estágio em Engenharia Agronômica e Agrícola e áreas corporativas', payMin: 2400, payMax: 2400, payConfidence: 'oficial', payDisplay: 'R$ 2.400 (Eng. Agronômica)',
    recurrence: 'Inscrições do ciclo 2027 encerradas. Pedia conclusão a partir de jun/2027, 6 h por dia, Excel e inglês.', ciclo: { abre: 9, fecha: 10, nota: 'Mês exato a confirmar.' }, formatura: { de: '2027-06', ate: null },
    shift: 'Manhã', hoursPerWeek: 30, city: 'Indaiatuba/SP', distanceKm: 75, banca: 'Cia de Estágios',
    pitch: 'Encaixa com sua formatura e fica perto. Acompanhe vagas avulsas no site da Cia de Estágios.' }),
  opR({ id: '2027-bunge-estagio', categoria: 'estagio', kind: 'empregador-alvo', verificationStatus: 'verificado', sourceUrl: 'https://www.estagiotrainee.com/post/programa-estagio-bunge-2027', track: 'ESG & Sustentabilidade', mapNodes: ['credito-esg', 'governanca-esg'],
    org: 'Bunge — Programa de Estágio 2027', role: 'Estágio em 11 estados, inclusive São Paulo e Santos', recurrence: 'Pede formatura entre jun/2028 e jun/2029.', ciclo: { abre: 11, fecha: 12, nota: 'Sem prazo publicado.' }, formatura: { de: '2028-06', ate: '2029-06' },
    city: 'São Paulo/SP', distanceKm: 160, banca: 'Across',
    pitch: 'Não encaixa com dez/2027. Fica como referência de empresa para o trainee.' }),
  opR({ id: '2027-suzano-estagio', categoria: 'estagio', kind: 'empregador-alvo', verificationStatus: 'hipotese', sourceUrl: 'https://www.suzano.com.br/', track: 'Florestal & SAF', mapNodes: ['restauracao-prad', 'certificacao-eudr'],
    org: 'Suzano — Estágio Superior (1º semestre de 2027)', role: 'Estágio em operações florestais, meio ambiente e áreas industriais', recurrence: 'Notícia de inscrições abertas para o 1º semestre de 2027. Não consegui abrir a página: confira requisitos e prazo.', ciclo: { abre: 11, fecha: 12 },
    city: 'Limeira/SP', distanceKm: 40, banca: 'Suzano',
    pitch: 'Tem unidade em Limeira (~40 km) e combina com a trilha florestal e de certificação.', checklist: ['Abrir a página da Suzano e conferir formatura exigida e prazo'] }),

  // ——— UNIVERSIDADE ———
  opR({ id: '2027-pibic-usp', curto: 'PIBIC / PIBITI', categoria: 'universidade', sub: 'ic', kind: 'bolsa', verificationStatus: 'verificado', sourceUrl: 'https://prpi.usp.br/wp-content/uploads/sites/1239/2026/04/Edital-PIBIC-2026_2027_final.pdf', track: 'Pesquisa & Pós-Graduação', mapNodes: ['mestrado-pesquisa'],
    org: 'USP — PIBIC e PIBITI (iniciação científica CNPq)', role: 'Bolsa de iniciação científica ou tecnológica com um orientador da ESALQ', payMin: 700, payMax: 700, payConfidence: 'oficial', payDisplay: 'R$ 700/mês por 12 meses',
    recurrence: 'Quem inscreve é o orientador, pelo sistema Atena. Ciclo 2026/27: 15/05 a 03/06/2026. O próximo deve seguir o mesmo calendário.', ciclo: { abre: 5, fecha: 6, nota: 'Combine com o orientador até abril.' },
    city: 'Piracicaba/SP', distanceKm: 0, banca: 'Pró-Reitoria de Pesquisa',
    pitch: 'Iniciação científica pesa no currículo e abre a porta do mestrado. Comece a conversar com um orientador em março de 2027.', checklist: ['Listar 3 professores da ESALQ ligados a água, solos ou geotecnologia', 'Mandar e-mail a um deles até março de 2027'] }),
  opR({ id: '2027-fapesp-ic', curto: 'FAPESP · IC', categoria: 'universidade', sub: 'ic', kind: 'bolsa', verificationStatus: 'verificado', sourceUrl: 'https://agencia.fapesp.br/', track: 'Pesquisa & Pós-Graduação', mapNodes: ['mestrado-pesquisa'],
    org: 'FAPESP — Iniciação Científica e vagas em projetos', role: 'Bolsa de IC FAPESP (fluxo contínuo, pedida com o orientador) e vagas de IC em projetos já aprovados',
    recurrence: 'Fluxo contínuo. A Agência FAPESP publica vagas de IC com prazo, inclusive na USP de Piracicaba.', ciclo: { abre: 1, fecha: 12, nota: 'O ano todo.' },
    city: 'Piracicaba/SP', distanceKm: 0, banca: 'FAPESP',
    pitch: 'Bolsa mais valorizada que a do CNPq. Vigie a Agência FAPESP por vagas em Piracicaba.' }),
  opR({ id: '2027-intercambio-usp', curto: 'Intercâmbio USP', categoria: 'universidade', sub: 'intercambio', kind: 'bolsa', verificationStatus: 'hipotese', sourceUrl: 'https://jornal.usp.br/?p=787614', track: 'Pesquisa & Pós-Graduação', mapNodes: ['ongs-internacional', 'mestrado-pesquisa'],
    org: 'USP — Intercâmbio internacional de graduação (PRIP / Mundus)', role: 'Semestre em universidade parceira; bolsas USP e Santander em editais separados',
    recurrence: 'Editais de cada unidade saem cerca de 6 meses antes do semestre (ex.: inscrição em agosto para jan–abr). Pede ao menos 40% dos créditos.', ciclo: { abre: 2, fecha: 8, nota: 'Dois ciclos: por volta de março e de agosto.' },
    city: 'Exterior', distanceKm: null, banca: 'PRIP/USP',
    pitch: 'Com formatura em dez/2027 a janela está apertada. Uma escola de verão ou um curso curto em inglês pode dar o mesmo sinal no currículo.' }),
  opR({ id: '2027-gepura', curto: 'GEPURA e GEFLA', categoria: 'universidade', sub: 'extensao', kind: 'bolsa', verificationStatus: 'hipotese', sourceUrl: 'https://www.esalq.usp.br/esalqshow/wp-content/uploads/2026/02/Lista-Grupos-v20-02-26-1.pdf', track: 'Recursos Hídricos', mapNodes: ['outorga-hidrologia', 'gestao-bacias'],
    org: 'GEPURA e GEFLA — grupos da ESALQ (água; floresta e água)', role: 'Participação em grupo de extensão e estudo (uso racional da água; extensão florestal e hídrica)',
    recurrence: 'Processos seletivos costumam ocorrer no começo de cada semestre. Confira nas redes de cada grupo.', ciclo: { abre: 2, fecha: 3, nota: 'Também em agosto.' },
    city: 'Piracicaba/SP', distanceKm: 0, banca: 'ESALQ',
    pitch: 'Reforça a trilha de recursos hídricos e conta como "liderança e grupos estudantis", item que a Raízen pede.' }),
  opR({ id: '2027-esalq-clima', curto: 'Esalq-Clima', categoria: 'universidade', sub: 'extensao', kind: 'bolsa', verificationStatus: 'hipotese', sourceUrl: 'https://www.esalq.usp.br/esalqshow/wp-content/uploads/2026/02/Lista-Grupos-v20-02-26-1.pdf', track: 'Consultoria & Geoprocessamento', mapNodes: ['dados-ambientais', 'carbono-mrv'],
    org: 'Esalq-Clima e GESPINS — grupos de dados e modelagem', role: 'Grupo de climatologia e modelagem agrícola; grupo de espectroscopia e instrumentação',
    recurrence: 'Seleção no começo do semestre (confirmar).', ciclo: { abre: 2, fecha: 3, nota: 'Também em agosto.' },
    city: 'Piracicaba/SP', distanceKm: 0, banca: 'ESALQ',
    pitch: 'Ponte direta para a trilha de dados e geotecnologia, que as agtechs e as tradings procuram.' }),
  opR({ id: '2027-esalq-jr', curto: 'Empresas juniores', categoria: 'universidade', sub: 'extensao', kind: 'bolsa', verificationStatus: 'hipotese', sourceUrl: 'https://www.esalq.usp.br/esalqshow/wp-content/uploads/2026/02/Lista-Grupos-v20-02-26-1.pdf', track: 'Consultoria & Geoprocessamento', mapNodes: ['consultoria-propria', 'governanca-esg'],
    org: 'Esalq Jr. Consultoria, EJEA e Adeca — empresas juniores e consultoria', role: 'Projetos reais de consultoria para produtores e empresas',
    recurrence: 'Processo seletivo semestral (confirmar datas).', ciclo: { abre: 2, fecha: 3, nota: 'Também em agosto.' },
    city: 'Piracicaba/SP', distanceKm: 0, banca: 'ESALQ',
    pitch: 'Empresa júnior é um dos requisitos citados pela Raízen e conta muito em entrevistas de estágio corporativo.' }),
  opR({ id: '2027-paces', curto: 'PACES e GEPANP', categoria: 'universidade', sub: 'extensao', kind: 'bolsa', verificationStatus: 'hipotese', sourceUrl: 'https://www.esalq.usp.br/esalqshow/wp-content/uploads/2026/02/Lista-Grupos-v20-02-26-1.pdf', track: 'ESG & Sustentabilidade', mapNodes: ['governanca-esg', 'saf-agroecologia'],
    org: 'PACES, GEPANP e ARARA — grupos de sustentabilidade e áreas protegidas', role: 'Grupos de agricultura sustentável, áreas naturais protegidas e resgate ambiental',
    recurrence: 'Seleção no começo do semestre (confirmar).', ciclo: { abre: 2, fecha: 3, nota: 'Também em agosto.' },
    city: 'Piracicaba/SP', distanceKm: 0, banca: 'ESALQ',
    pitch: 'Bom para as trilhas de ESG e de restauração.' }),
  opR({ id: '2027-agtech-fellowship', categoria: 'universidade', sub: 'extensao', kind: 'bolsa', verificationStatus: 'hipotese', sourceUrl: 'https://www.esalq.usp.br/boletim/sites/default/files/clipping/Convite-Esalq-Fellowship-AgTechGarage.pdf', track: 'Consultoria & Geoprocessamento', mapNodes: ['agtech-digital', 'dados-ambientais'],
    org: 'AgTech Garage — Esalq Fellowship (Piracicaba)', role: 'Programa de aproximação entre alunos da ESALQ e startups do hub',
    recurrence: 'Convite divulgado pelo Boletim ESALQ; a data da próxima turma não foi encontrada.', city: 'Piracicaba/SP', distanceKm: 0, banca: 'AgTech Garage',
    pitch: 'Porta de entrada para estágio em agtech na própria cidade.' })
];

// Correções em oportunidades que já existiam (fonte: pesquisa de 20/12/2026).
export const RADAR_PATCH = {
  // Páginas de carreira que saíram do ar (404 em 21/12/2026): o link passa a ser a página inicial da instituição.
  '2027-06': { sourceUrl: 'https://www.imaflora.org/' }, '2027-08': { sourceUrl: 'https://www.tetratech.com/' }, '2027-10-12-esg': { sourceUrl: 'https://www.waycarbon.com/' },
  '2027-03': { sourceUrl: 'https://www.comitespcj.org.br/' }, // o endereço antigo da Agência PCJ não existe mais; este é o site oficial dos Comitês PCJ
  '2028-pos-eesc-ambiental': { sourceUrl: 'https://ppg-sea.eesc.usp.br/' }, '2027-cro-iso17025': { sourceUrl: 'https://www.eurofins.com.br/' }, '2028-pos-unicamp-feagri': { sourceUrl: 'https://www.feagri.unicamp.br/' },
  '2026-spaguas-edital': { deadlineHora: '18:00' }, // hora publicada no edital (inscrição até 21/12/2026 às 18h)
  '2026-cetesb-edital-01-2026-fc-analista-ambiental-engen': { verificationStatus: 'verificado', lastVerified: '2026-12-21', etapa: 'aberto', status: 'No Radar', sourceUrl: 'https://www.concursosfcc.com.br/', deadline: '2027-01-11', deadlineHora: '23:59', examDate: '2027-03-07', payMin: 12023, payMax: 12023, payConfidence: 'a-confirmar', payDisplay: 'R$ 12.023,52 (Analista Ambiental – Eng. Agronômica)', banca: 'FCC', requiresCREA: true,
    pitch: 'Inscrições reabertas: vão até 11/01/2027, às 23h59, no site da FCC (o prazo antigo era 14/12). Prova em 07/03/2027. São 3 vagas para Engenharia Agronômica: confira no edital em quais cidades.',
    checklist: [{ text: 'Ler no edital a exigência de diploma e CREA na posse (sua formatura é em dez/2027)', done: false }, { text: 'Inscrever-se no site da FCC até 11/01/2027 às 23h59 (taxa de R$ 90 para nível superior; boleto até 12/01)', done: false }, { text: 'Conferir as retificações de 15/12/2026 no conteúdo programático', done: false }],
    recurrence: 'Edital de nov/2026: 107 vagas, 3 de Analista Ambiental em Piracicaba. Retificação de 15/12/2026 prorrogou a inscrição e mudou a prova de 21/02 para 07/03/2027 (conferido em vários portais de concurso em 21/12/2026; o documento oficial está no site da FCC).' },
  '2026-policia-cientifica-de-sp-perito-criminal-area-de': { etapa: 'sem-previsao' },
  '2028-mapa': { etapa: 'pedido', recurrence: 'MAPA pediu 2.839 vagas para 2027 (1.211 de Auditor Fiscal Federal Agropecuário). Em 18/12/2026 ainda aguardava autorização do MGI; pode entrar no CNU 3.' },
  '2027-pub-papfe-usp': { curto: 'PUB (bolsas USP)', ciclo: { abre: 8, fecha: 8, nota: 'Alunos escolhem até 3 projetos de 1 a 15 de agosto, no JúpiterWeb.' } },
  '2027-klabin-piracicaba': { curto: 'Klabin', ciclo: { abre: 11, fecha: 1, nota: 'O Programa de Estágio 2027 estava aberto em dez/2026.' }, recurrence: 'A página de carreiras da Klabin anunciava o Programa de Estágio 2027 aberto em dez/2026 (sem requisitos publicados).' },
  '2027-fealq-agro': { categoria: 'universidade', sub: 'estagio' },
  '2027-16': { sourceUrl: 'https://www.raizen.com.br/', curto: 'Raízen · Piracicaba', ciclo: { abre: 10, fecha: 12, nota: 'Ver Raízen Acelerar.' } }
};

// Onde procurar (só links: o app nunca raspa estes sites).
export const PORTAIS_RADAR = {
  concurso: [
    { nome: 'PCI Concursos — Engenheiro Agrônomo', url: 'https://www.pciconcursos.com.br/vagas/engenheiro-agronomo' },
    { nome: 'Agrobase Concursos — Agronomia', url: 'https://www.agrobase.com.br/concursos/vagas/agronomia/' },
    { nome: 'Fundação Carlos Chagas (FCC)', url: 'https://www.concursosfcc.com.br/' },
    { nome: 'Vunesp', url: 'https://www.vunesp.com.br/' },
    { nome: 'FGV Conhecimento — concursos', url: 'https://conhecimento.fgv.br/concursos' },
    { nome: 'Concurso Nacional Unificado (MGI)', url: 'https://www.gov.br/gestao/pt-br/concursonacional' }
  ],
  estagio: [
    { nome: 'Cia de Estágios — programas abertos', url: 'https://www.ciadeestagios.com.br/' },
    { nome: 'Agrobase Estágios', url: 'https://www.agrobase.com.br/estagios/' },
    { nome: 'CIEE', url: 'https://portal.ciee.org.br/' },
    { nome: 'Eureca', url: 'https://eureca.me/' },
    { nome: 'Busca no LinkedIn: estágio agronomia SP', url: 'https://www.linkedin.com/jobs/search/?keywords=est%C3%A1gio%20agronomia&location=S%C3%A3o%20Paulo' },
    { nome: 'Busca no Gupy: estágio agronomia', url: 'https://portal.gupy.io/job-search/term=est%C3%A1gio%20agronomia' }
  ],
  universidade: [
    { nome: 'Boletim ESALQ (vagas e editais do campus)', url: 'https://www.esalq.usp.br/boletim/' },
    { nome: 'JúpiterWeb (PUB e bolsas USP)', url: 'https://uspdigital.usp.br/jupiterweb/' },
    { nome: 'Mundus (intercâmbio USP)', url: 'https://uspdigital.usp.br/mundus/' },
    { nome: 'Agência FAPESP (vagas de IC e bolsas)', url: 'https://agencia.fapesp.br/' },
    { nome: 'Pró-Reitoria de Pesquisa e Inovação USP', url: 'https://prpi.usp.br/' },
    { nome: 'Plataforma Lattes (currículo exigido em IC)', url: 'https://lattes.cnpq.br/' }
  ]
};
/* EOF:radar */
