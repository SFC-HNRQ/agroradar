/* =====================================================================
   AgroRadar v5.0 — catalog.js
   Camada de dados estáticos, enums fechados e contrato com o Mapa.
   Ordem de carga no HTML:
     1) script catalog.js
     2) script map.js
     3) script principal em agroradar.html
   Funciona 100% offline via file:// (sem servidor, sem CORS).
   ===================================================================== */

export const APP_META = {
  projectName: "AgroRadar",
  version: "v5.0",
  catalogVersion: "2026.12.16-v5.0",
  createdAt: "2026-12-16",
  language: "pt-BR"
};

/* Chaves de persistência (v5 atual + migração completa de v2/v3/v4 com '-' e '_') */
export const STORAGE_KEYS = {
  v5: "agroradar_state_v5",
  v4: "agroradar_state_v4",
  v3: "agroradar_state_v3",
  legacyV2: "agroradar_state_v2",
  remoteCache: "agroradar_remote_catalog_cache_v5",
  legacyKeys: [
    "agroradar_state_v4",
    "agroradar-state-v4",
    "agroradar_state_v3",
    "agroradar-state-v3",
    "agroradar_state_v2"
  ]
};

/* Enums canônicos (contrato fechado entre catalog.js, map.js e agroradar.html) */
export const ENUMS = {
  kinds: ["vaga-aberta", "empregador-alvo", "concurso", "trainee", "bolsa", "pos-graduacao"],
  kindLabels: {
    "vaga-aberta": "Vaga Aberta",
    "empregador-alvo": "Empregador-Alvo",
    "concurso": "Concurso",
    "trainee": "Trainee",
    "bolsa": "Bolsa",
    "pos-graduacao": "Pós / Mestrado"
  },
  modalities: ["Presencial", "Híbrido", "Home Office"],
  verificationStatuses: ["verificado", "hipotese", "encerrado-recente"],
  phases: ["2027", "2028"],
  shifts: ["Manhã", "Flexível", "Integral"],
  tracks: [
    "Recursos Hídricos",
    "Fiscalização & Regulação",
    "Ecotoxicologia & Laboratório",
    "Consultoria & Geoprocessamento",
    "Florestal & SAF",
    "ESG & Sustentabilidade",
    "Finanças Verdes & Risco Climático",
    "Pesquisa & Pós-Graduação"
  ]
};

/* Contrato de 26 nós canônicos do Mapa de Possibilidades (usado em map.js) */
export const MAP_NODE_IDS = [
  "gestao-bacias", "outorga-hidrologia", "saneamento-qualidade", "limnologia-monitoramento",
  "restauracao-prad", "saf-agroecologia", "certificacao-eudr", "carbono-mrv",
  "ecotox-bpl", "regulatorio-insumos", "areas-contaminadas", "defesa-sanitaria",
  "sig-car", "sensoriamento-gee", "dados-ambientais", "agtech-digital",
  "licenciamento-fiscal", "regulacao-publica", "pericia-ambiental",
  "credito-esg", "seguro-risco", "governanca-esg",
  "mestrado-pesquisa", "pos-executiva", "ongs-internacional", "consultoria-propria",
  "fisco-aduana", "policia-defesa", "terras-povos", "controle-publico", "diplomacia-agro", "trading-originacao", "vendas-tecnicas", "qualidade-cafe", "georref-avaliacao", "docencia-tecnica", "verde-urbano", "comunicacao-agro"
];

/* Perfil do usuário */
export const PROFILE = {
  displayName: "",   // o nome fica só nos dados do usuário (Você → Seu perfil), nunca no código
  institution: "",
  graduationIso: "2027-12-15",
  creaEligibleAt: "2028-01-15",
  totalCreditsRequired: 270,
  city: "Piracicaba/SP",
  acceptedCities: ["Piracicaba", "Rio das Pedras", "Limeira", "Americana", "Rio Claro", "Paulínia", "Campinas", "Jaguariúna"],
  maxCommuteKm: 75,
  targetPay: 2000,
  availableShift: "Manhã",
  availableHoursPerWeek: 30,
  cnhStatus: "Categoria B (Jan/2027)",
  preferredTracks: [
    "Recursos Hídricos",
    "Fiscalização & Regulação",
    "Ecotoxicologia & Laboratório",
    "Consultoria & Geoprocessamento",
    "Florestal & SAF",
    "ESG & Sustentabilidade",
    "Finanças Verdes & Risco Climático",
    "Pesquisa & Pós-Graduação"
  ]
};

/* Pesos padrão da nota de aderência (0–100) */
export const DEFAULT_WEIGHTS = {
  pay: 25,
  schedule: 20,
  location: 15,
  track: 15,
  requirements: 15,
  concursoLink: 10
};

export const WEIGHT_LABELS = {
  pay: "Meta Salarial (≥ R$ 2.000/mês)",
  schedule: "Compatibilidade de Turno (Manhã/Flex 2027)",
  location: "Localização (Piracicaba/75 km ou Home Office)",
  track: "Aderência à Trilha / Áreas Exploradas",
  requirements: "Elegibilidade (Sem CREA em 2027)",
  concursoLink: "Alinhamento Estratégico (Concurso / Pós / Bolsa)"
};

/* Status e colunas do funil */
export const STATUSES = [
  "No Radar",
  "Preparando",
  "Inscrito",
  "Entrevista/Prova",
  "Aprovado",
  "Encerrada",
  "Descartada"
];

export const KANBAN_COLUMNS = [
  { id: "No Radar", label: "No Radar" },
  { id: "Preparando", label: "Preparando" },
  { id: "Inscrito", label: "Inscrito" },
  { id: "Entrevista/Prova", label: "Entrevista / Prova" },
  { id: "Aprovado", label: "Aprovado" },
  { id: "Finalizadas", label: "Encerrada / Descartada", statuses: ["Encerrada", "Descartada"] }
];

/* Cidades e distâncias a partir de Piracicaba/SP */
export const CITY_DISTANCES_KM = [
  { name: "Piracicaba", label: "Piracicaba/SP", km: 0 },
  { name: "Saltinho", label: "Saltinho/SP", km: 15 },
  { name: "Rio das Pedras", label: "Rio das Pedras/SP", km: 18 },
  { name: "Charqueada", label: "Charqueada/SP", km: 26 },
  { name: "Santa Bárbara d'Oeste", label: "Santa Bárbara d'Oeste/SP", km: 30 },
  { name: "Limeira", label: "Limeira/SP", km: 36 },
  { name: "Americana", label: "Americana/SP", km: 38 },
  { name: "Rio Claro", label: "Rio Claro/SP", km: 42 },
  { name: "Nova Odessa", label: "Nova Odessa/SP", km: 44 },
  { name: "Sumaré", label: "Sumaré/SP", km: 52 },
  { name: "Paulínia", label: "Paulínia/SP", km: 58 },
  { name: "Campinas", label: "Campinas/SP", km: 72 },
  { name: "Jaguariúna", label: "Jaguariúna/SP", km: 75 },
  { name: "Jundiaí", label: "Jundiaí/SP", km: 95 },
  { name: "São Carlos", label: "São Carlos/SP", km: 98 },
  { name: "São Paulo", label: "São Paulo/SP", km: 160 },
  { name: "Belo Horizonte", label: "Belo Horizonte/MG", km: 570 },
  { name: "Brasília", label: "Brasília/DF", km: 850 },
  { name: "Home Office", label: "Home Office", km: 0 }
];

/* Portais do checklist semanal de segunda-feira */
export const DEFAULT_MONDAY_PORTALS = [
  { id: "mon-ciee", label: "Portal CIEE (CETESB, Prefeitura Piracicaba, SEMIL, SEMAE)", url: "https://pp.ciee.org.br/" },
  { id: "mon-fealq-ipef", label: "FEALQ RH & IPEF (vagas e bolsas no campus ESALQ)", url: "https://fealq.org.br/rh/" },
  { id: "mon-lab-ong", label: "Mérieux NutriSciences (Piracicaba), Imaflora & Embrapa", url: "https://trabalheconosco.vagas.com.br/merieux-nutrisciences" },
  { id: "mon-pcj-semae", label: "Consórcio PCJ, Agência das Bacias PCJ & SEMAE", url: "https://agua.org.br/editais/" },
  { id: "mon-busca-7d", label: "Busca booleana 7d (Gupy + LinkedIn: Ambiental / QGIS / Hídricos)", url: "https://www.google.com/search?q=site:gupy.io+OR+site:linkedin.com/jobs+(%22Meio+Ambiente%22+OR+%22QGIS%22+OR+%22Recursos+H%C3%ADdricos%22)+est%C3%A1gio&tbs=qdr:w" },
  { id: "mon-pci", label: "PCI Concursos & Diário Oficial SP (Agronomia / Ambiental / Saneamento)", url: "https://www.pciconcursos.com.br/" },
  { id: "mon-pos-usp", label: "Editais de Pós-Graduação ESALQ / CENA / EESC / Unicamp / FAPESP", url: "https://www.esalq.usp.br/pg/" }
];

/* =====================================================================
   TRILHAS TÉCNICAS T1–T10 (T1–T8 preservadas + T9 Finanças + T10 Pós)
   ===================================================================== */
export const DEFAULT_SPECS = [
  {
    id: "T1",
    priority: "P1",
    pillar: "Geoprocessamento & Dados",
    title: "T1 · Geoprocessamento, SIG (QGIS, CAR/SICAR) & Google Earth Engine",
    window: "Jan–Abr/2027",
    impact: "Diferencial imediato para estágios remotos e presenciais em consultoria, Imaflora, Agência PCJ, AgTechs e concursos.",
    sources: "QGIS Docs, INPE/MapBiomas, SICAR, Google Earth Engine",
    mapNodes: ["sig-car", "sensoriamento-gee", "agtech-digital"],
    steps: [
      { text: "Dominar delimitação automática de bacias hidrográficas e rede de drenagem a partir de MDE no QGIS", done: false },
      { text: "Executar cruzamento vetorial de APP, Reserva Legal e uso do solo (MapBiomas) para análise de CAR/SICAR", done: false },
      { text: "Gerar 2 mapas temáticos profissionais (bacia hidrográfica local) em PDF para o portfólio", done: false },
      { text: "Concluir script introdutório no Google Earth Engine (série temporal NDVI / uso do solo)", done: false },
      { text: "Publicar portfólio visual (GitHub Pages / Notion / LinkedIn) com link no currículo", done: false }
    ]
  },
  {
    id: "T2",
    priority: "P1",
    pillar: "Recursos Hídricos & Legislação",
    title: "T2 · Legislação Ambiental & Recursos Hídricos (SEMIL/SP, CONAMA & Lei 9.433)",
    window: "Jan–Jun/2027",
    impact: "Núcleo central para SP Águas, PCJ, SEMAE, CETESB, ANA e ARSESP.",
    sources: "Lei 9.433/97, Lei SP 7.663/91, Decreto 8.468/76, CONAMA 357/05 e 430/11",
    mapNodes: ["gestao-bacias", "outorga-hidrologia", "regulacao-publica", "saneamento-qualidade"],
    steps: [
      { text: "Dominar Política Nacional (Lei 9.433/97) e Política Estadual SP (Lei 7.663/91) de Recursos Hídricos", done: false },
      { text: "Revisar critérios de outorga, vazão de referência (Q7,10) e cobrança pelo uso da água (PCJ)", done: false },
      { text: "Estudar enquadramento de corpos d'água (CONAMA 357/05) e lançamento de efluentes (CONAMA 430/11)", done: false },
      { text: "Resolver 40 questões FGV/Vunesp/Cebraspe sobre legislação hídrica e saneamento (Lei 14.026/20)", done: false }
    ]
  },
  {
    id: "T3",
    priority: "P1",
    pillar: "Laboratório & Regulatório",
    title: "T3 · Ecotoxicologia, ISO/IEC 17025, BPL & Lei 14.785/2023 (Agrotóxicos)",
    window: "Fev–Jun/2027",
    impact: "Conecta sua publicação científica + formação técnica com Mérieux, CROs, Syngenta/Corteva, IBAMA e MAPA.",
    sources: "Lei 14.785/2023, Manuais IBAMA/ANVISA, ABNT NBR ISO/IEC 17025, Princípios BPL/INMETRO",
    mapNodes: ["ecotox-bpl", "regulatorio-insumos", "defesa-sanitaria"],
    steps: [
      { text: "Revisar protocolos de bioensaios aquáticos/terrestres (CL50, CE50, CENO) e avaliação de risco ambiental", done: false },
      { text: "Dominar fundamentos de Boas Práticas de Laboratório (BPL) e requisitos da ISO/IEC 17025", done: false },
      { text: "Mapear mudanças da nova Lei de Agrotóxicos (Lei 14.785/2023) e papéis de MAPA, IBAMA e ANVISA", done: false }
    ]
  },
  {
    id: "T4",
    priority: "P2",
    pillar: "Dados & Estatística",
    title: "T4 · R & Ciência de Dados Ambientais (Vinculada ao TCC)",
    window: "Mar–Ago/2027",
    impact: "Acelera o TCC, diferencia seu currículo para AgTechs/seguro climático e fortalece mestrado FAPESP.",
    sources: "R for Data Science, tidyverse/ggplot2, ANA Hidroweb",
    mapNodes: ["dados-ambientais", "limnologia-monitoramento", "mestrado-pesquisa"],
    steps: [
      { text: "Estruturar pipeline reprodutível em R (limpeza, estatística e gráficos ggplot2) dos dados do TCC", done: false },
      { text: "Automatizar análise de séries históricas de vazão/chuva (Hidroweb/ANA)", done: false },
      { text: "Versionar scripts e figuras reprodutíveis no GitHub como vitrine técnica", done: false }
    ]
  },
  {
    id: "T5",
    priority: "P2",
    pillar: "Química Ambiental & Solos",
    title: "T5 · Química Ambiental, Solos, Áreas Contaminadas & Resíduos",
    window: "Mai–Set/2027",
    impact: "Destrava consultorias de áreas contaminadas (ERM/Ramboll/Geoklock), CETESB e mestrado em Solos/CENA.",
    sources: "DD 038/2017 CETESB, Valores Orientadores Solo/Água Subterrânea, CONAMA 420/09",
    mapNodes: ["areas-contaminadas", "ecotox-bpl", "limnologia-monitoramento"],
    steps: [
      { text: "Estudar etapas do Gerenciamento de Áreas Contaminadas (Avaliação Preliminar, Confirmatória, Detalhada e Remediação)", done: false },
      { text: "Revisar dinâmica de sorção, lixiviação e destino ambiental de contaminantes no solo e água", done: false },
      { text: "Consultar lista de Valores Orientadores CETESB e normas de amostragem de solo/água subterrânea", done: false }
    ]
  },
  {
    id: "T6",
    priority: "P2",
    pillar: "Licenciamento & Restauração",
    title: "T6 · Licenciamento Ambiental, EIA/RIMA, Código Florestal & Restauração (SMA 32/2014)",
    window: "Jun–Out/2027",
    impact: "Base obrigatória para consultorias ambientais, prefeituras, CETESB, IBAMA e perícia ambiental.",
    sources: "Lei 12.651/12, LC 140/11, CONAMA 001/86 e 237/97, Resolução SMA 32/2014",
    mapNodes: ["licenciamento-fiscal", "restauracao-prad", "pericia-ambiental", "consultoria-propria"],
    steps: [
      { text: "Mapear competências da LC 140/2011 e ritos de LP, LI, LO e licenciamento simplificado em SP", done: false },
      { text: "Dominar APP, Reserva Legal, PRA e parâmetros de monitoramento de restauração (SMA 32/2014)", done: false },
      { text: "Montar roteiro modelo de laudo técnico / parecer ambiental (útil para consultoria e perícia)", done: false }
    ]
  },
  {
    id: "T7",
    priority: "P3",
    pillar: "Carbono & ESG",
    title: "T7 · Carbono, ESG, RenovaBio & Rastreabilidade (EUDR)",
    window: "Jul–Nov/2027",
    impact: "Alta empregabilidade em Raízen, Klabin, Imaflora, WayCarbon e Trainees 2028.",
    sources: "GHG Protocol Brasil, RenovaCalc/ANP, Regulamento Europeu EUDR, IFRS S1/S2",
    mapNodes: ["carbono-mrv", "certificacao-eudr", "governanca-esg"],
    steps: [
      { text: "Compreender Escopos 1, 2 e 3 (GHG Protocol) e fundamentos de projetos de carbono florestal/solo (MRV)", done: false },
      { text: "Entender CBIOs (RenovaBio), certificação Bonsucro/FSC e exigências de rastreabilidade EUDR", done: false }
    ]
  },
  {
    id: "T8",
    priority: "P3",
    pillar: "Concursos Públicos",
    title: "T8 · Núcleo Tronco de Concursos (Bloco FGV & Bloco Cebraspe/Vunesp)",
    window: "Ago/2027–2028",
    impact: "Garante pontuação competitiva nas disciplinas básicas e discursivas dos grandes concursos de 2028.",
    sources: "CF/88 Art. 225, Lei 14.133/21, provas FGV / Cebraspe / Vunesp",
    mapNodes: ["licenciamento-fiscal", "regulacao-publica", "defesa-sanitaria", "pericia-ambiental"],
    steps: [
      { text: "Revisar Português técnico, Direito Administrativo (atos, poderes, Lei 14.133/21) e Constitucional Ambiental", done: false },
      { text: "Treinar 1 estudo de caso discursivo (30 linhas) a cada 15 dias sobre temas ambientais e hídricos", done: false },
      { text: "Fazer simulados cronometrados com provas anteriores (SP Águas, IBAMA, ANA, CETESB)", done: false }
    ]
  },
  {
    id: "T9",
    priority: "P3",
    pillar: "Finanças Verdes & Risco",
    title: "T9 · Crédito Rural Sustentável, Risco Socioambiental & Seguro Climático",
    window: "Set/2027–2028",
    impact: "Abre a porta de um território de altos salários (bancos agro, tradings, seguradoras e fundos verdes) com sua base de CAR/SIG.",
    sources: "Manual de Crédito Rural (BCB), Taxonomia Sustentável Brasileira, ZARC/MAPA",
    mapNodes: ["credito-esg", "seguro-risco", "governanca-esg"],
    steps: [
      { text: "Entender impedimentos socioambientais do Crédito Rural (Resolução BCB/CMN: CAR, embargos IBAMA, sobreposição UC/TI)", done: false },
      { text: "Estudar funcionamento do ZARC (Zoneamento Agrícola de Risco Climático) e seguros paramétricos", done: false },
      { text: "Mapear indicadores ESG exigidos por bancos (IFRS S2 / riscos climáticos físicos e de transição)", done: false }
    ]
  },
  {
    id: "T10",
    priority: "P3",
    pillar: "Pós-Graduação & Pesquisa",
    title: "T10 · Preparação para Mestrado, Proficiência em Inglês & Submissão FAPESP",
    window: "Mai–Nov/2027",
    impact: "Mantém aberta a via acadêmica de alto nível (CENA/ESALQ/EESC/Unicamp) com bolsa competitiva e bônus salarial em concursos.",
    sources: "Normas FAPESP MS/BEPE, Centro de Línguas FFLCH/USP, editais CPG",
    mapNodes: ["mestrado-pesquisa", "pos-executiva", "ongs-internacional"],
    steps: [
      { text: "Obter certificado de proficiência em inglês aceito pelos PPGs da USP/Unicamp", done: false },
      { text: "Estruturar pré-projeto de mestrado conectando os resultados do TCC a uma lacuna clara", done: false },
      { text: "Manter Lattes 100% atualizado (artigo publicação científica + apresentações em simpósio + extensão)", done: false }
    ]
  }
];

/* Pendências acadêmicas */
export const DEFAULT_ACADEMIC_TASKS = [
  { id: "acad-aac", text: "Formalizar horas de AAC (bolsas PUB já cumpridas) na Seção de Graduação", deadline: "2027-01-31", tag: "Urgente Jan/27", done: false },
  { id: "acad-tcc", text: "Confirmar análise e escopo do TCC com seu orientador", deadline: "2027-01-31", tag: "Urgente Jan/27", done: false },
  { id: "acad-cnh", text: "Concluir exames e emitir CNH Categoria B (Detran-SP)", deadline: "2027-01-31", tag: "Jan/2027", done: false },
  { id: "acad-grade", text: "Confirmar grade 2027/1 (obrigatórias à tarde + manhãs livres + PRGs p/ 270 créditos)", deadline: "2027-02-15", tag: "Matrícula", done: false },
  { id: "acad-colacao", text: "Defender TCC, fechar estágio obrigatório e colar grau na ESALQ/USP", deadline: "2027-12-15", tag: "Dez/2027", done: false },
  { id: "acad-crea", text: "Protocolar registro definitivo no CREA-SP (Engenheiro Agrônomo)", deadline: "2028-01-20", tag: "Jan/2028", done: false }
];

/* Ativos de candidatura */
export const DEFAULT_ASSETS = [
  { id: "asset-cv", text: "Currículo 1 página otimizado para ATS (Ambiental, Recursos Hídricos, Ecotoxicologia & SIG)", done: false },
  { id: "asset-linkedin", text: "Perfil LinkedIn atualizado com headline, palavras-chave e Open to Work configurado", done: false },
  { id: "asset-lattes", text: "Currículo Lattes atualizado (publicação científica internacional + apresentações em simpósio)", done: false },
  { id: "asset-qgis", text: "Portfólio visual com 2 mapas técnicos gerados no QGIS (CAR / APP / Bacia PCJ)", done: false },
  { id: "asset-refs", text: "Cartas de referência alinhadas com orientadores (pedir com 30 dias de antecedência)", done: false },
  { id: "asset-english", text: "Pitch de 2 min em inglês + comprovante de proficiência (trainees, ONGs e mestrado)", done: false }
];

/* Decisões técnicas auditadas (somente recursos presentes na v5.0) */
export const TECHNICAL_DECISIONS = [
  {
    id: "DEC-01",
    topic: "Arquitetura modular em 3 arquivos offline (catalog.js + map.js + agroradar.html)",
    decision: "Separar catálogo de dados, motor visual do Mapa de Possibilidades e interface principal em 3 arquivos na mesma pasta.",
    benefit: "Evita truncamento, aumenta rastreabilidade e roda via file:// sem servidor ou dependências externas."
  },
  {
    id: "DEC-02",
    topic: "Contratos fechados e vínculo Mapa <-> Radar",
    decision: "Padronizar ENUMS fechados (modality, kind, verificationStatus, tracks) e mapNodes vinculados aos IDs canônicos de MAP_NODE_IDS.",
    benefit: "Elimina bugs de filtro (como Home Office vs. Remoto) e garante navegação direta entre o Mapa e as vagas do Radar."
  },
  {
    id: "DEC-03",
    topic: "Persistência Sparse Overlay com migração v2/v3/v4 -> v5",
    decision: "Salvar apenas diferenças do usuário (oppOverlay, customOpps, exploredNodes, checklists e notas) lendo chaves antigas com '-' e '_'.",
    benefit: "Permite expandir catalog.js no futuro sem apagar edições já feitas no navegador."
  },
  {
    id: "DEC-04",
    topic: "Motor de Aderência Calibrável + Áreas Exploradas no Mapa",
    decision: "Manter 6 critérios ponderáveis (0–50 pts) e permitir que áreas marcadas como 'Quero explorar' no Mapa ganhem destaque no Radar.",
    benefit: "Transforma o Mapa de Possibilidades em ferramenta prática de decisão conectada ao funil."
  }
];

/* Exposição explícita em window */
/* EOF:catalog */
