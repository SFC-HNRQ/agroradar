// radar.js — as 3 categorias do Radar e os portais onde procurar. As vagas moram em src/data/vagas/.

export const CATEGORIAS_RADAR = [
  { id: 'concurso', nome: 'Concursos e provas', curto: 'Concursos', desc: 'Cargos públicos: editais abertos, previstos e pedidos de autorização.' },
  { id: 'estagio', nome: 'Estágios em empresas', curto: 'Estágios', desc: 'Programas de estágio e trainee, com o calendário de quando cada um costuma abrir.' },
  { id: 'universidade', nome: 'Universidade', curto: 'Universidade', desc: 'Bolsas, iniciação científica, extensão, intercâmbio, pós e estágios dentro da USP.' }
];

export const SUBTIPOS_UNIV = { bolsa: 'Bolsa', ic: 'Iniciação científica', extensao: 'Extensão e grupos', intercambio: 'Intercâmbio', pos: 'Pós-graduação', estagio: 'Estágio na USP' };

// Onde procurar (só links: o app nunca raspa estes sites).
export const PORTAIS_RADAR = {
  concurso: [
    { nome: 'PCI Concursos — Engenheiro Agrônomo', url: 'https://www.pciconcursos.com.br/vagas/engenheiro-agronomo' },
    { nome: 'Fastformat — cargos que aceitam Agronomia', url: 'https://fastformat.co/concursos/para/agronomia/' },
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
