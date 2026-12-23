// editais.js — programas de editais. O primeiro é um MODELO DE DEMONSTRAÇÃO (dados fictícios); os outros são reais, lidos no edital.
// Cada disciplina tem `peso` (soma 100) e a lista de ids de tópicos de topics.js que ela cobra. Outros editais: Alvos > Editais > Importar (JSON).
// `prova` liga o simulado: total de questões, minutos, blocos com número de questões, mínimo e peso. Em cada disciplina, `n` é o número de questões e
// `bloco`, onde ela entra. Quando o edital não diz quantas questões há por matéria, a divisão é nossa, e `divisao` avisa. `fora` lista o que não tem questão no app.
const T_ESP = { agua: ['gestao-bacias.politica-nacional-de-recursos-hidr', 'gestao-bacias.comites-e-agencias-de-bacia', 'gestao-bacias.planos-de-bacia-e-enquadramento', 'gestao-bacias.cobranca-pelo-uso-da-agua', 'outorga-hidrologia.processo-de-outorga-de-direito-de'], contam: ['areas-contaminadas.contaminacao-de-solo-e-aguas-subte', 'areas-contaminadas.gerenciamento-de-areas-contaminada', 'areas-contaminadas.investigacao-confirmatoria-e-avali', 'areas-contaminadas.tecnicas-de-remediacao'] };
const peso1 = x => Math.round(x * 10) / 10;

export const EDITAIS = [
  {
    id: 'modelo-recursos-hidricos',
    modelo: true,
    oppId: null,
    titulo: 'Modelo: analista de recursos hídricos (dados fictícios)',
    banca: 'Banca de exemplo',
    examDate: '2027-03-14',
    programa: [
      { disc: 'Legislação ambiental e hídrica', peso: 30, topics: ['gestao-bacias.politica-nacional-de-recursos-hidr', 'gestao-bacias.comites-e-agencias-de-bacia', 'outorga-hidrologia.processo-de-outorga-de-direito-de', 'licenciamento-fiscal.licenciamento-ambiental-lc-140-201'] },
      { disc: 'Hidrologia', peso: 25, topics: ['outorga-hidrologia.ciclo-hidrologico-e-precipitacao', 'outorga-hidrologia.vazoes-de-referencia-q7-10', 'outorga-hidrologia.balanco-hidrico'] },
      { disc: 'Qualidade da água e saneamento', peso: 20, topics: ['saneamento-qualidade.marco-legal-do-saneamento-lei-11-4', 'saneamento-qualidade.parametros-de-qualidade-da-agua', 'saneamento-qualidade.enquadramento-de-corpos-d-agua-con'] },
      { disc: 'Geoprocessamento', peso: 15, topics: ['sig-car.fundamentos-de-sig-e-sistemas-de-c', 'sig-car.qgis-dados-vetoriais-e-atributos', 'sig-car.delimitacao-de-bacias-a-partir-de'] },
      { disc: 'Estatística e dados', peso: 10, topics: ['dados-ambientais.estatistica-descritiva-e-inferenci', 'dados-ambientais.series-temporais-hidrologicas-hidr'] }
    ]
  },
  {
    id: 'sp-aguas-2026-gestao-ambiental',
    oppId: '2026-spaguas-edital',
    titulo: 'SP Águas: Especialista, Gestão Ambiental e Recursos Hídricos',
    curto: 'SP Águas',
    cargo: 'Especialista, ênfase em gestão ambiental',
    banca: 'FGV',
    examDate: '2027-01-31',
    deadline: '2026-12-21',
    conferido: '2026-12-23',
    fonte: 'edital-spaguas',
    prova: {
      questoes: 70, min: 240, blocos: [{ id: 'g', nome: 'Conhecimentos gerais', n: 20, minimo: 8, peso: 1 }, { id: 'e', nome: 'Conhecimentos específicos', n: 50, minimo: 20, peso: 1 }],
      obs: ['Errar não desconta ponto. Não deixe questão em branco.', 'À tarde há prova discursiva, com 2 questões. Ela não está aqui.'],
      divisao: 'O edital diz só o total de cada bloco. Aqui, as matérias dividem o bloco por igual.',
      fora: ['efeito do clima na vazão', 'política ambiental do Estado']
    },
    programa: [
      { disc: 'Pensamento analítico e dados', bloco: 'g', n: 5, topics: ['regulacao-publica.raciocinio-logico-para-provas', 'dados-ambientais.estatistica-descritiva-e-inferenci', 'dados-ambientais.visualizacao-de-dados'] },
      { disc: 'Gestão e regulação da água', bloco: 'g', n: 5, topics: T_ESP.agua.concat(['regulacao-publica.agencias-reguladoras-e-regulacao-d', 'regulacao-publica.governanca-de-recursos-hidricos-no']) },
      { disc: 'Estado, direito administrativo e ética', bloco: 'g', n: 5, topics: ['regulacao-publica.administracao-publica-e-etica'] },
      { disc: 'Mentalidade digital', bloco: 'g', n: 5, topics: ['regulacao-publica.lai-lgpd-e-informatica'] },
      { disc: 'Política e governança ambiental', bloco: 'e', n: 10, topics: ['licenciamento-fiscal.licenciamento-ambiental-lc-140-201', 'licenciamento-fiscal.eia-rima-e-estudos-ambientais', 'regulacao-publica.governanca-de-recursos-hidricos-no', 'regulacao-publica.agencias-reguladoras-e-regulacao-d'] },
      { disc: 'Águas, ecossistemas e bacias', bloco: 'e', n: 10, topics: T_ESP.agua.concat(['limnologia-monitoramento.ecossistemas-aquaticos-continentai', 'limnologia-monitoramento.bioindicadores-aquaticos', 'licenciamento-fiscal.codigo-florestal-lei-12-651-12', 'sig-car.car-sicar-app-e-reserva-legal']) },
      { disc: 'Geoprocessamento e satélite', bloco: 'e', n: 10, topics: ['sig-car.fundamentos-de-sig-e-sistemas-de-c', 'sig-car.qgis-dados-vetoriais-e-atributos', 'sig-car.delimitacao-de-bacias-a-partir-de', 'sensoriamento-gee.principios-de-sensoriamento-remoto', 'sensoriamento-gee.indices-de-vegetacao-ndvi', 'sensoriamento-gee.mapbiomas-e-series-de-uso-do-solo'] },
      { disc: 'Qualidade ambiental, poluição e infrações', bloco: 'e', n: 10, topics: ['saneamento-qualidade.parametros-de-qualidade-da-agua', 'saneamento-qualidade.enquadramento-de-corpos-d-agua-con', 'saneamento-qualidade.tratamento-de-esgoto-e-efluentes', 'saneamento-qualidade.residuos-solidos-e-logistica-revers', 'limnologia-monitoramento.indices-de-qualidade-da-agua-iqa', 'licenciamento-fiscal.infracoes-e-sancoes-ambientais-lei', 'pericia-ambiental.lei-9605-crimes-ambientais'].concat(T_ESP.contam) },
      { disc: 'Hidrologia', bloco: 'e', n: 10, topics: ['outorga-hidrologia.ciclo-hidrologico-e-precipitacao', 'outorga-hidrologia.vazoes-de-referencia-q7-10', 'outorga-hidrologia.balanco-hidrico', 'dados-ambientais.series-temporais-hidrologicas-hidr'] }
    ].map(m => Object.assign(m, { peso: peso1(m.n / 70 * 100) }))
  },
  {
    id: 'cetesb-2026-agronomica',
    oppId: '2026-cetesb-edital-01-2026-fc-analista-ambiental-engen',
    titulo: 'CETESB: Analista Ambiental, Engenharia Agronômica',
    curto: 'CETESB',
    cargo: 'Analista Ambiental, Engenharia Agronômica',
    banca: 'FCC',
    examDate: '2027-03-07',
    deadline: '2027-01-11',
    conferido: '2026-12-23',
    fonte: 'edital-cetesb',
    prova: {
      questoes: 60, min: 210, notaMinima: 5, blocos: [{ id: 'g', nome: 'Conhecimentos básicos', n: 30, minimo: 0, peso: 1 }, { id: 'e', nome: 'Conhecimentos específicos', n: 30, minimo: 0, peso: 2 }],
      obs: ['A prova real dura 4h30 com a redação. Aqui, 1 hora ficou reservada para ela.', 'Os específicos valem o dobro. A nota mínima é 5, na média.'],
      divisao: 'Nos básicos, a divisão é a do edital. Nos específicos, ele não diz quantas são por assunto, e a divisão é uma estimativa.',
      fora: ['ecologia geral', 'controle de emissões', 'risco de acidentes', 'Acordo de Paris']
    },
    programa: [
      { disc: 'Língua portuguesa', bloco: 'g', n: 12, topics: ['regulacao-publica.portugues-para-provas'] },
      { disc: 'Raciocínio lógico', bloco: 'g', n: 6, topics: ['regulacao-publica.raciocinio-logico-para-provas'] },
      { disc: 'Informática', bloco: 'g', n: 6, topics: ['regulacao-publica.lai-lgpd-e-informatica'] },
      { disc: 'Administração pública', bloco: 'g', n: 6, topics: ['regulacao-publica.administracao-publica-e-etica'] },
      { disc: 'Licenciamento e impacto ambiental', bloco: 'e', n: 5, topics: ['licenciamento-fiscal.licenciamento-ambiental-lc-140-201', 'licenciamento-fiscal.eia-rima-e-estudos-ambientais'] },
      { disc: 'Infrações e crimes ambientais', bloco: 'e', n: 3, topics: ['licenciamento-fiscal.infracoes-e-sancoes-ambientais-lei', 'pericia-ambiental.lei-9605-crimes-ambientais'] },
      { disc: 'Resíduos, ar e clima', bloco: 'e', n: 6, topics: ['saneamento-qualidade.residuos-solidos-e-logistica-revers', 'licenciamento-fiscal.qualidade-do-ar-e-emissoes', 'licenciamento-fiscal.leis-do-clima'] },
      { disc: 'Água e efluentes', bloco: 'e', n: 5, topics: ['gestao-bacias.politica-nacional-de-recursos-hidr', 'outorga-hidrologia.vazoes-de-referencia-q7-10', 'saneamento-qualidade.parametros-de-qualidade-da-agua', 'saneamento-qualidade.enquadramento-de-corpos-d-agua-con', 'saneamento-qualidade.tratamento-de-esgoto-e-efluentes', 'limnologia-monitoramento.ecossistemas-aquaticos-continentai', 'limnologia-monitoramento.indices-de-qualidade-da-agua-iqa'] },
      { disc: 'Solos e áreas contaminadas', bloco: 'e', n: 5, topics: T_ESP.contam },
      { disc: 'Vegetação e áreas protegidas', bloco: 'e', n: 4, topics: ['licenciamento-fiscal.codigo-florestal-lei-12-651-12', 'sig-car.car-sicar-app-e-reserva-legal', 'restauracao-prad.projeto-de-recuperacao-de-areas-de'] },
      { disc: 'Geoprocessamento', bloco: 'e', n: 2, topics: ['sig-car.fundamentos-de-sig-e-sistemas-de-c', 'sensoriamento-gee.principios-de-sensoriamento-remoto', 'sensoriamento-gee.mapbiomas-e-series-de-uso-do-solo'] }
    ].map(m => Object.assign(m, { peso: peso1(m.n * (m.bloco === 'e' ? 2 : 1) / 90 * 100) }))
  }
];
/* EOF:editais */
