// cursos.js — cursos, testes e certificações para o currículo, e os portais onde procurar mais.
// `nota` (0 a 10) é uma avaliação editorial do AgroRadar para o SEU perfil (relevância para as vagas-alvo, reconhecimento, custo-benefício, esforço): discorde e edite à vontade.
// `fonte`: 'conferido' = a página foi aberta em 20/12/2026; 'portal' = o portal é oficial, mas valor, datas e turmas precisam ser confirmados; 'busca' = link de busca, escolha o curso você mesmo.
// Nada aqui é inscrição feita: confirme preço, prazo e validade no site antes de pagar.
export const AREAS_CURSO = [
  ['ingles', 'Inglês'], ['geo', 'Geotecnologias'], ['dados', 'Dados'], ['gestao', 'Gestão ambiental e EHS'], ['agua', 'Água e saneamento'],
  ['florestal', 'Florestal e restauração'], ['clima', 'Clima e carbono'], ['lei', 'Legislação e perícia'], ['carreira', 'Carreira e projetos']
];

const C = (id, area, titulo, org, url, custo, horas, nota, quando, fonte, agrega) => ({ id, area, titulo, org, url, custo, horas, nota, quando, fonte, agrega });

export const CURSOS = [
  // Inglês (foco principal)
  C('ef-set', 'ingles', 'EF SET: teste de inglês com certificado', 'EF', 'https://www.ef.com/wwpt/certificados-ingles/efset/', 'gratis', '50 min', 9, 'agora', 'conferido',
    'Mede seu nível no padrão CEFR (A1 a C2) em cerca de 50 minutos, de graça, e o resultado pode ir para o LinkedIn. Só avalia leitura e audição, não fala nem escrita. Faça primeiro: troca "intermediário" do currículo por um nível comprovado.'),
  C('toefl-ibt', 'ingles', 'TOEFL iBT', 'ETS', 'https://www.ets.org/toefl', 'pago', 'prova ~2 h', 8.5, 'depois', 'portal',
    'Prova mais procurada no Brasil e muito pedida em mestrado, doutorado e intercâmbio. Vale 2 anos, então só compensa fazer perto de usar (pós-graduação, bolsa no exterior, vaga em multinacional). Confira o valor e a exigência do seu destino.'),
  C('ielts', 'ingles', 'IELTS (Academic ou General Training)', 'British Council / IDP / Cambridge', 'https://ielts.org', 'pago', 'prova ~2 h 45', 8.5, 'depois', 'portal',
    'Aceito no Reino Unido, Canadá, Austrália e Europa. A fala é com um examinador, o que ajuda a treinar conversa de verdade. O General Training costuma ser o pedido em estágios na Europa. Confirme valor e validade.'),
  C('cambridge-b2', 'ingles', 'Cambridge B2 First', 'Cambridge English', 'https://www.cambridgeenglish.org/br/', 'pago', 'prova ~3,5 h', 8, 'depois', 'portal',
    'Certificado reconhecido por empresas e universidades, que cobra as quatro habilidades. Bom alvo para daqui a alguns meses, depois de medir seu nível no EF SET. Confira datas e valor no site.'),
  C('linguaskill', 'ingles', 'Cambridge Linguaskill', 'Cambridge English', 'https://www.cambridgeenglish.org/br/exams-and-tests/linguaskill/', 'pago', 'prova ~1 a 2 h', 7.5, 'depois', 'portal',
    'Teste adaptativo, mais rápido e flexível que o B2 First, pensado para empresas e seleção. Confirme onde fazer e quanto custa.'),
  C('duolingo-det', 'ingles', 'Duolingo English Test', 'Duolingo', 'https://englishtest.duolingo.com', 'pago', 'prova ~1 h', 7, 'depois', 'portal',
    'Feito em casa, resultado rápido e mais barato que os outros. Nem toda universidade ou empresa aceita: confira com o destino antes de pagar.'),
  C('british-council-learn', 'ingles', 'LearnEnglish (British Council)', 'British Council', 'https://learnenglish.britishcouncil.org', 'gratis', '20 min por dia', 8, 'agora', 'portal',
    'Gramática, vocabulário, listening e leitura por nível CEFR, de graça. Ótimo para criar rotina de 20 minutos por dia e subir um nível antes da prova.'),
  C('bbc-learning', 'ingles', 'BBC Learning English', 'BBC', 'https://www.bbc.co.uk/learningenglish', 'gratis', '10 a 15 min por dia', 7.5, 'agora', 'portal',
    'Episódios curtos com vocabulário do dia a dia e notícias. Bom para ouvido e para vocabulário de trabalho.'),
  C('coursera-career-english', 'ingles', 'Inglês para carreira: currículo, entrevista e LinkedIn', 'Coursera (busca)', 'https://www.coursera.org/search?query=english%20for%20career%20development', 'misto', 'varia', 8, 'agora', 'busca',
    'Cursos de inglês aplicado a candidatura: escrever currículo e carta, passar em entrevista e se apresentar. Dá para assistir de graça em muitos; o certificado costuma ser pago.'),
  C('escrita-cientifica', 'ingles', 'Escrita científica em inglês', 'Coursera / edX (busca)', 'https://www.coursera.org/search?query=scientific%20writing', 'misto', 'varia', 8, 'ate-formar', 'busca',
    'Você já publicou: este passo deixa o texto mais limpo e prepara mestrado e novos artigos. Escolha um curso com atividades corrigidas por colegas.'),
  C('conversacao', 'ingles', 'Conversação 1 a 1 (Preply, Cambly, italki)', 'Preply', 'https://preply.com', 'pago', '30 a 60 min por semana', 7.5, 'agora', 'portal',
    'O EF SET não mede fala, e entrevistas pedem fala. Uma aula por semana com um professor resolve isso melhor que app. Compare preços nos três sites.'),
  C('artigos-semanais', 'ingles', 'Hábito: 1 artigo científico por semana em inglês', 'Google Scholar', 'https://scholar.google.com', 'gratis', '1 h por semana', 7.5, 'agora', 'portal',
    'Você já lê artigos. Anote 10 termos novos por artigo (qualidade da água, ecotoxicologia, SAF) e use no seu resumo e entrevistas.'),
  C('ingles-tecnico-ambiental', 'ingles', 'Inglês técnico: ciência ambiental e sustentabilidade', 'Coursera / edX (busca)', 'https://www.coursera.org/search?query=sustainability%20environmental%20science', 'misto', 'varia', 7.5, 'ate-formar', 'busca',
    'Fazer um curso de meio ambiente já em inglês treina vocabulário e ainda gera certificado da área. Mata dois coelhos.'),
  // Geotecnologias
  C('esri-mooc', 'geo', 'MOOCs da Esri (ArcGIS) com certificado', 'Esri', 'https://esri.com/training/mooc', 'gratis', '4 a 6 semanas', 8.5, 'agora', 'conferido',
    'Gratuitos e no seu ritmo, com certificado de conclusão e prática no ArcGIS. Em 20/12/2026 havia turmas com inscrição até 10/02/2027 (análise espacial) e 24/02/2027 (geoapps). ArcGIS aparece em muitas vagas de consultoria.'),
  C('qgis-manual', 'geo', 'QGIS: manual de treinamento oficial', 'QGIS.org', 'https://docs.qgis.org/latest/pt_BR/docs/training_manual/', 'gratis', 'varia', 8.5, 'agora', 'portal',
    'Você tem QGIS básico. O manual oficial leva ao nível intermediário (camadas, análise, mapas finais) e é o que o mercado ambiental mais usa. Pratique com a bacia do bacia local.'),
  C('gee', 'geo', 'Google Earth Engine: tutoriais oficiais', 'Google', 'https://developers.google.com/earth-engine/tutorials', 'gratis', 'varia', 8, 'ate-formar', 'portal',
    'Sensoriamento remoto em escala, muito usado em monitoramento de uso do solo, carbono e CAR. Combina com seu interesse em dados e programação assistida.'),
  C('mapbiomas', 'geo', 'MapBiomas: treinamentos e dados de uso do solo', 'MapBiomas', 'https://brasil.mapbiomas.org', 'gratis', 'varia', 8, 'ate-formar', 'portal',
    'Dados e capacitações sobre cobertura e uso da terra. Citar MapBiomas no currículo mostra que você conhece a base usada por órgãos e consultorias.'),
  C('geo-ita', 'geo', 'Geoprocessamento aplicado (ITA, Coursera)', 'ITA / Coursera', 'https://www.coursera.org/learn/geo-aplicado', 'misto', 'varia', 6.5, 'depois', 'portal',
    'Curso de uma instituição conhecida. Abra a página, veja o programa e decida se acrescenta algo além do QGIS e do ArcGIS.'),
  // Dados
  C('google-data-r', 'dados', 'Análise de dados com programação em R (Google, Coursera)', 'Google / Coursera', 'https://www.coursera.org/learn/analise-de-dados-com-programacao-em-r', 'misto', '4 semanas (~10 h por semana)', 8, 'ate-formar', 'conferido',
    'Em português, nível iniciante, parte do certificado profissional de Data Analytics do Google. O certificado exige pagar a experiência de certificado; o valor não aparece na página. R é a ferramenta de dados de quem trabalha com experimento e qualidade da água.'),
  C('curso-r', 'dados', 'R em português: materiais do Curso-R', 'Curso-R', 'https://curso-r.com', 'gratis', 'varia', 8.5, 'agora', 'portal',
    'Material livre de R e tidyverse em português. Use para tratar a série histórica do bacia local e mostrar um gráfico seu na entrevista.'),
  C('ms-learn', 'dados', 'Excel e análise de dados: Microsoft Learn', 'Microsoft', 'https://learn.microsoft.com/pt-br/training/', 'gratis', 'varia', 7.5, 'agora', 'portal',
    'Trilhas gratuitas de Excel avançado, tabelas dinâmicas e Power Query. Você declara Excel intermediário: passar para avançado é ganho rápido para vagas de consultoria e EHS.'),
  C('pl-300', 'dados', 'Power BI Data Analyst (PL-300)', 'Microsoft', 'https://learn.microsoft.com/pt-br/credentials/certifications/data-analyst-associate/', 'misto', 'preparo ~40 h', 7.5, 'depois', 'portal',
    'Preparo gratuito no Microsoft Learn; a prova de certificação é paga. Pesa em vagas de EHS e meio ambiente corporativo com indicadores.'),
  C('datacamp', 'dados', 'DataCamp: trilhas de R e Python', 'DataCamp', 'https://www.datacamp.com/pt/category/r', 'misto', 'varia', 7, 'depois', 'portal',
    'Plataforma de prática guiada. Boa para quem aprende fazendo; confira o que fica grátis antes de assinar.'),
  // Gestão ambiental e EHS
  C('auditor-iso14001', 'gestao', 'Auditor interno ISO 14001 (com 45001, se possível)', 'BSI, DNV, TÜV SÜD, LRQA e outros', 'https://www.bsigroup.com/siteassets/pdf/pt-br/products-and-services/catalogo-de-treinamento---bsi-brasil-1.pdf', 'pago', 'curso de poucos dias', 9, 'ate-formar', 'portal',
    'É o certificado que mais abre porta em meio ambiente corporativo, EHS e consultoria. Compare turmas e valores em mais de uma certificadora; peça certificado com carga horária e norma citada.'),
  C('iso-17025', 'gestao', 'ISO/IEC 17025: requisitos para laboratórios', 'Busca no Google', 'https://www.google.com/search?q=curso+ISO+17025+laborat%C3%B3rio+certificado', 'pago', 'varia', 7, 'depois', 'busca',
    'Você trabalha com análise de água e ecotoxicologia em laboratório. Entender 17025 abre vagas em laboratório de ensaio e em consultoria analítica.'),
  C('seguranca-campo', 'gestao', 'Primeiros socorros, NR-31 e noções de CIPA para trabalho de campo', 'SENAR / CNA', 'https://www.cnabrasil.org.br/senar', 'misto', 'varia', 7, 'ate-formar', 'portal',
    'Quem faz inventário e coleta em campo é muito perguntado sobre segurança. Cursos do SENAR costumam ser baratos ou gratuitos; confirme o que a sua região oferece.'),
  C('cnh', 'gestao', 'CNH categoria B (se ainda não tiver)', 'Detran', '', 'pago', 'varia', 8, 'agora', 'busca',
    'Muitas vagas de campo, inventário e consultoria ambiental pedem CNH. Não é curso, mas pesa na triagem. Se já tem, escreva no currículo.'),
  // Água e saneamento
  C('ana-capacitacao', 'agua', 'ANA Capacitação: cursos EaD gratuitos de recursos hídricos', 'Agência Nacional de Águas', 'https://capacitacao.ana.gov.br', 'gratis', 'varia por curso', 9, 'agora', 'conferido',
    'Cursos gratuitos e autoinstrucionais da ANA, como instrumentos de gestão de águas subterrâneas e resíduos sólidos. Alinha com concursos (ANA, SP Águas) e consultoria hídrica. Veja quais turmas estão abertas.'),
  C('ibama-ev', 'agua', 'Escola Virtual do Ibama', 'Ibama', 'https://escolavirtual.ibama.gov.br', 'gratis', 'varia por curso', 8.5, 'agora', 'conferido',
    'Gratuita para o cidadão, com videoaulas e estudos de caso sobre gestão ambiental, fiscalização, licenciamento e qualidade ambiental. Certificado pela plataforma em até 30 dias úteis, segundo a página oficial.'),
  C('ana-residuos', 'agua', 'ANA: curso gratuito sobre resíduos sólidos', 'Agência Nacional de Águas', 'https://www.gov.br/ana/pt-br/assuntos/noticias-e-eventos/noticias/estao-abertas-as-inscricoes-para-o-curso-gratuito-sobre-residuos-solidos', 'gratis', 'varia', 7.5, 'agora', 'portal',
    'Notícia oficial de inscrições para curso gratuito. Confirme se a turma ainda está aberta; se não, procure a próxima no portal da ANA.'),
  C('evg-enap', 'agua', 'Escola Virtual de Governo (ENAP): cursos gratuitos com certificado', 'ENAP', 'https://www.escolavirtual.gov.br', 'gratis', 'varia por curso', 8, 'agora', 'portal',
    'Centenas de cursos gratuitos (ética, integridade, gestão de projetos, dados, comunicação). Cai bem para quem mira concurso e órgão público.'),
  // Florestal e restauração
  C('saberes-floresta', 'florestal', 'Saberes da Floresta (Serviço Florestal Brasileiro)', 'Serviço Florestal Brasileiro', 'https://saberes.florestal.gov.br', 'gratis', 'varia por curso', 8.5, 'agora', 'portal',
    'Plataforma de aprendizagem virtual sobre temas florestais do governo federal. Casa com inventário florestal, CAR e restauração.'),
  C('restauracao-prad', 'florestal', 'Restauração ecológica e PRAD', 'Busca no Google', 'https://www.google.com/search?q=curso+restaura%C3%A7%C3%A3o+ecol%C3%B3gica+PRAD+online+certificado', 'misto', 'varia', 8.5, 'ate-formar', 'busca',
    'Recuperação de áreas degradadas é uma das áreas-alvo do seu currículo e tem muita vaga em consultoria. Prefira curso de universidade, instituto ou rede de restauração, com projeto prático.'),
  C('codigo-florestal', 'florestal', 'Direito ambiental e novo Código Florestal (gratuito)', 'Unieducar', 'https://unieducar.org.br/catalogo/curso-gratis/atualizacao-juridica-direito-ambiental-e-o-novo-codigo-florestal-gratuito', 'gratis', 'varia', 6, 'depois', 'portal',
    'Gratuito, mas o certificado é de entidade privada e pesa menos que os da ANA, Ibama e ENAP. Serve para estudar CAR e Reserva Legal; priorize os oficiais primeiro.'),
  C('saf-curso', 'florestal', 'Sistemas agroflorestais: curso com certificado', 'Busca no Google', 'https://www.google.com/search?q=curso+sistemas+agroflorestais+online+certificado', 'misto', 'varia', 7, 'ate-formar', 'busca',
    'Você já implanta SAF. Um certificado formaliza o que sabe e ajuda em vagas de restauração, orgânicos e certificação.'),
  C('inventario-florestal', 'florestal', 'Inventário florestal: amostragem e análise', 'Busca no Google', 'https://www.google.com/search?q=curso+invent%C3%A1rio+florestal+online+certificado', 'misto', 'varia', 7, 'ate-formar', 'busca',
    'Você tem campo em 3 campanhas. Um curso de análise (volume, estimativa, erro de amostragem) sobe seu nível de auxiliar para analista.'),
  // Clima e carbono
  C('ghg-fgv', 'clima', 'Programa Brasileiro GHG Protocol: formações de inventário de emissões', 'FGV EAESP', 'https://eaesp.fgv.br/centros/centro-estudos-sustentabilidade/projetos/programa-brasileiro-ghg-protocol', 'pago', '16 h na turma de 2022', 8.5, 'depois', 'conferido',
    'Padrão de inventário de gases de efeito estufa usado por empresas no Brasil. A turma de 2022 de "Gestão de Emissões e Precificação de Carbono" custou R$ 1.440 por pessoa (16 h) e tinha vagas com desconto para estudantes; veja as formações atuais.'),
  C('carbono-coursera', 'clima', 'Mercado de carbono e mudança do clima', 'Coursera / edX (busca)', 'https://www.coursera.org/search?query=carbon%20markets%20climate', 'misto', 'varia', 7.5, 'ate-formar', 'busca',
    'Carbono, EUDR e ESG aparecem nos seus alvos do mapa. Um curso introdutório em inglês também treina o vocabulário.'),
  C('gri-esg', 'clima', 'Relatórios ESG e GRI Standards', 'Busca no Google', 'https://www.google.com/search?q=GRI+Standards+curso+gratuito+certificado', 'misto', 'varia', 7, 'depois', 'busca',
    'Para meio ambiente corporativo e crédito rural ESG. Veja se a GRI e outras organizações oferecem trilha gratuita antes de pagar.'),
  // Legislação e perícia
  C('cetesb-licenciamento', 'lei', 'Licenciamento ambiental em São Paulo (CETESB)', 'CETESB', 'https://cetesb.sp.gov.br', 'misto', 'varia', 8.5, 'ate-formar', 'portal',
    'Licenciamento é um dos seus alvos e o concurso CETESB 01/2026 está no radar. Procure a área de cursos e treinamentos do órgão; combine com o curso do Ibama.'),
  C('pericia-ambiental', 'lei', 'Perícia ambiental e criminalística', 'Busca no Google', 'https://www.google.com/search?q=curso+per%C3%ADcia+ambiental+criminal%C3%ADstica+online', 'pago', 'varia', 7, 'depois', 'busca',
    'Liga com seu interesse em Polícia Científica e perícia oficial. Cuidado com curso caro: prefira os de universidades ou institutos reconhecidos.'),
  // Carreira e projetos
  C('gestao-projetos', 'carreira', 'Gestão de projetos (Google ou ENAP)', 'Coursera / ENAP (busca)', 'https://www.coursera.org/search?query=project%20management', 'misto', 'varia', 7, 'depois', 'busca',
    'Você capta e estrutura projetos no GEPURA. Um certificado de gestão de projetos valida isso para consultoria.'),
  C('sebrae', 'carreira', 'Cursos online gratuitos do Sebrae', 'Sebrae', 'https://www.sebrae.com.br', 'gratis', 'varia', 6.5, 'depois', 'portal',
    'Finanças, projetos e empreendedorismo, de graça. Útil para o papel de tesoureiro e se um dia você abrir consultoria.'),
  C('linkedin-perfil', 'carreira', 'Perfil do LinkedIn completo, com publicações e projetos', 'LinkedIn', 'https://www.linkedin.com', 'gratis', '2 h', 8, 'agora', 'portal',
    'Recrutador pesquisa antes de chamar. Coloque o artigo, o Herbário Virtual, o EF SET e os cursos concluídos. O link também entra no currículo.')
];

export const PORTAIS = [
  ['Coursera', 'https://www.coursera.org', 'misto', 'Cursos de universidades e empresas. Muitos dão para assistir de graça; o certificado costuma ser pago.'],
  ['edX', 'https://www.edx.org', 'misto', 'Cursos de universidades como MIT e Harvard, em inglês.'],
  ['Escola Virtual de Governo (ENAP)', 'https://www.escolavirtual.gov.br', 'gratis', 'Centenas de cursos gratuitos com certificado.'],
  ['ANA Capacitação', 'https://capacitacao.ana.gov.br', 'gratis', 'Recursos hídricos e saneamento.'],
  ['Escola Virtual do Ibama', 'https://escolavirtual.ibama.gov.br', 'gratis', 'Gestão ambiental, fiscalização e licenciamento.'],
  ['Saberes da Floresta (SFB)', 'https://saberes.florestal.gov.br', 'gratis', 'Temas florestais.'],
  ['Esri Training', 'https://www.esri.com/pt-br/training', 'misto', 'ArcGIS: MOOCs gratuitos e cursos pagos.'],
  ['Microsoft Learn', 'https://learn.microsoft.com/pt-br/training/', 'gratis', 'Excel, Power BI e dados.'],
  ['FGV EAESP: Centro de Estudos em Sustentabilidade', 'https://eaesp.fgv.br/centros/centro-estudos-sustentabilidade', 'pago', 'GHG Protocol e carbono.'],
  ['Sebrae', 'https://www.sebrae.com.br', 'gratis', 'Gestão e projetos.'],
  ['SENAR / CNA', 'https://www.cnabrasil.org.br/senar', 'misto', 'Cursos rurais e de segurança.'],
  ['MIT OpenCourseWare', 'https://ocw.mit.edu', 'gratis', 'Material de disciplinas do MIT, sem certificado.'],
  ['DataCamp', 'https://www.datacamp.com', 'misto', 'Trilhas de R e Python.'],
  ['British Council LearnEnglish', 'https://learnenglish.britishcouncil.org', 'gratis', 'Inglês por nível.']
];

export const PASSOS_INGLES = [
  ['1. Medir', 'Faça o EF SET (grátis, 50 min) e anote o nível CEFR.'],
  ['2. Treinar', '20 min por dia de LearnEnglish ou BBC, 1 artigo por semana e 1 aula de conversação.'],
  ['3. Certificar', 'Quando estiver perto do B2, escolha TOEFL, IELTS ou Cambridge pelo seu destino (pós, bolsa, empresa).'],
  ['4. Usar', 'Troque "intermediário" pelo nível comprovado no currículo e no LinkedIn, e faça uma versão do currículo em inglês.']
];
/* EOF:cursos */
