// editais.js — programas de editais. O edital abaixo é um MODELO DE DEMONSTRAÇÃO (dados fictícios) para testar o fluxo
// edital -> tópicos -> plano -> calendário. Substitua pelo edital real: use Alvos > Editais > Importar (JSON).
// Cada disciplina tem `peso` (soma 100) e a lista de ids de tópicos de topics.js que ela cobra.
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
  }
];
/* EOF:editais */
