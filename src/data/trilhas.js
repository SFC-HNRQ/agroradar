// trilhas.js — trilhas de estudo: caminhos entre campos do mapa, ligados às 3 categorias do radar e às áreas de Cursos.
// "nos" em ordem de estudo; "areas" = áreas de cursos (data/cursos.js); "serve" = categorias do radar que a trilha prepara.
export const TRILHAS = [
  { id: 'concurso-ambiental-sp', icone: 'publico', titulo: 'Concurso ambiental de SP', serve: ['concurso'],
    porque: 'Prepara para CETESB, SP Águas e Fundação Florestal: legislação, licenciamento e recursos hídricos caem em todos.',
    nos: ['licenciamento-fiscal', 'regulacao-publica', 'gestao-bacias', 'outorga-hidrologia', 'areas-contaminadas'], areas: ['lei', 'agua', 'gestao'] },
  { id: 'geo-agrodigital', icone: 'geotec', titulo: 'Geotecnologia e agro digital', serve: ['estagio', 'universidade'],
    porque: 'QGIS, satélite e dados: o que agtechs, tradings e consultorias pedem para estágio.',
    nos: ['sig-car', 'sensoriamento-gee', 'dados-ambientais', 'agtech-digital'], areas: ['geo', 'dados', 'ingles'] },
  { id: 'lab-regulatorio', icone: 'lab', titulo: 'Laboratório e regulatório de insumos', serve: ['estagio', 'concurso'],
    porque: 'O caminho das multinacionais de insumos (Corteva, Syngenta, Bayer) e da defesa agropecuária.',
    nos: ['ecotox-bpl', 'regulatorio-insumos', 'defesa-sanitaria', 'areas-contaminadas'], areas: ['gestao', 'lei', 'ingles'] },
  { id: 'agua-saneamento', icone: 'agua', titulo: 'Recursos hídricos e saneamento', serve: ['estagio', 'concurso', 'universidade'],
    porque: 'Sua base mais forte (bacia PCJ e TCC): rende estágio em Piracicaba, concurso e pesquisa.',
    nos: ['gestao-bacias', 'outorga-hidrologia', 'saneamento-qualidade', 'limnologia-monitoramento'], areas: ['agua', 'geo'] },
  { id: 'clima-esg', icone: 'financas', titulo: 'Clima, carbono e ESG', serve: ['estagio'],
    porque: 'Inventário de carbono, certificação e crédito verde: área que mais contrata estagiário no agro corporativo.',
    nos: ['carbono-mrv', 'certificacao-eudr', 'governanca-esg', 'credito-esg'], areas: ['clima', 'gestao', 'ingles'] },
  { id: 'restauracao-florestal', icone: 'floresta', titulo: 'Restauração e florestal', serve: ['estagio', 'universidade'],
    porque: 'Restauração, SAF e carbono florestal: Suzano, Klabin, IPEF e ONGs.',
    nos: ['restauracao-prad', 'saf-agroecologia', 'carbono-mrv'], areas: ['florestal', 'clima'] },
  { id: 'pericia', icone: 'publico', titulo: 'Perícia ambiental', serve: ['concurso'],
    porque: 'Para Polícia Científica e Ministério Público: laudo, áreas contaminadas e legislação.',
    nos: ['licenciamento-fiscal', 'areas-contaminadas', 'pericia-ambiental'], areas: ['lei'] },
  { id: 'pesquisa', icone: 'academia', titulo: 'Pesquisa e mestrado', serve: ['universidade'],
    porque: 'Iniciação científica, PUB e FAPESP agora; mestrado depois da formatura.',
    nos: ['dados-ambientais', 'mestrado-pesquisa', 'ongs-internacional'], areas: ['dados', 'ingles', 'carreira'] }
];
/* EOF:trilhas */
