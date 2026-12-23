// aulas-dados.js — aulas de geoprocessamento, sensoriamento remoto, dados e agricultura digital. Mesmo formato de aulas-leis.js; `codigo` é opcional: { titulo, texto }.
const IBGEQGIS = ['IBGE, Introdução ao SIG com QGIS', 'https://geoftp.ibge.gov.br/metodos_e_outros_documentos_de_referencia/outros_documentos_tecnicos/introducao_sig_qgis/Introducao_ao_ambiente_SIG_QGIS_2edicao.pdf'];
const R4DS = 'https://r4ds.hadley.nz/';

export const AULAS_DADOS = [
{ id: 'qgis', ids: ['sig-car.qgis-dados-vetoriais-e-atributos'], min: 7, conferido: '2026-12-23',
  ideia: 'No QGIS, cada desenho tem uma linha na tabela. Quase todo trabalho é escolher as linhas certas, cruzar camadas e medir.',
  blocos: [
    ['Desenho e tabela', [
      'Cada ponto, linha ou polígono é uma **feição**, ligada a uma linha da **tabela de atributos**.',
      '**Selecionar por expressão:** filtra pela tabela, como "área maior que 50".',
      '**Selecionar por localização:** filtra pela posição, como "imóveis que tocam o rio".',
      '**Unir tabelas:** junta uma planilha ao mapa por um código igual nos dois, como o código do município.']],
    ['O arquivo', [
      '**Shapefile** é um conjunto: .shp, .shx, .dbf e .prj. Mande todos juntos, ou o mapa não abre direito.',
      'No shapefile, o nome do campo tem no máximo 10 letras.',
      '**GeoPackage** guarda tudo em um arquivo só, sem esse limite. Prefira ele.']],
    ['Um mapa pronto tem', ['Título, legenda, escala, norte, fonte dos dados, data e sistema de coordenadas.']]],
  tabela: { titulo: 'Ferramentas que resolvem quase tudo', cab: ['Ferramenta', 'O que faz'], linhas: [['Buffer', 'Cria uma faixa em volta, como a APP do rio'], ['Recorte', 'Corta uma camada pelo limite de outra'], ['Interseção', 'Fica só com o que se sobrepõe, com os dados das duas'], ['Diferença', 'Tira de uma camada o que a outra cobre'], ['Dissolver', 'Junta polígonos e apaga divisas internas']] },
  atencao: [
    'Buffer e área pedem camada em **metros** (UTM). Em graus, um buffer de 30 vira 30 graus.',
    'Depois de um buffer, use **dissolver**. Sem isso, faixas sobrepostas são contadas duas vezes.',
    'Trabalhe em uma cópia. A edição salva em cima do arquivo não tem volta.'],
  caso: ['Você precisa da área de APP de um córrego de 5 m de largura dentro de um imóvel. Qual é o caminho?', 'Passe tudo para UTM. Desenhe o córrego pela borda do leito, faça um buffer de 30 m, dissolva, recorte pelo limite do imóvel, tire o leito do rio com a ferramenta Diferença e calcule a área em hectares.'],
  fontes: [[IBGEQGIS[0], IBGEQGIS[1], 'capítulos 4 a 7, com exercícios']],
  questoes: [
    ['Você quer só os imóveis que encostam em um rio. Qual ferramenta usa?', ['Calculadora de campo com expressão', 'Seleção por localização', 'Seleção por expressão', 'Dissolver'], 1, 'A condição é de posição, e não de valor na tabela.', 'IBGE, Introdução ao SIG com QGIS'],
    ['Alguém mandou só o arquivo .shp. O que acontece?', ['O mapa abre normal, com todos os dados dentro.', 'O QGIS baixa o resto da internet.', 'O arquivo vira imagem.', 'Faltam a tabela e o sistema de coordenadas.'], 3, 'A tabela está no .dbf, e o sistema, no .prj.', 'Conceito de SIG'],
    ['Para juntar uma planilha de população ao mapa de municípios, você precisa de:', ['um código igual nas duas tabelas.', 'a mesma cor e a mesma escala nas camadas.', 'uma imagem de satélite recente.', 'um buffer em volta das cidades.'], 0, 'Código é mais seguro que nome, porque acento e grafia variam.', 'IBGE, Introdução ao SIG com QGIS'],
    ['Um buffer de 30 saiu gigantesco, cobrindo o país. Qual é a causa provável?', ['O computador ficou sem memória.', 'O rio foi desenhado como polígono.', 'A camada está em graus.', 'O buffer foi feito duas vezes.'], 2, 'A ferramenta leu 30 graus. Passe a camada para UTM.', 'Conceito de SIG'],
    ['Dois buffers de rios se sobrepõem. Antes de somar a área, você deve:', ['aumentar a escala.', 'mudar a simbologia.', 'exportar para PDF.', 'dissolver as faixas.'], 3, 'Assim a parte comum conta uma vez só.', 'Conceito de SIG']] },

{ id: 'bacia', ids: ['sig-car.delimitacao-de-bacias-a-partir-de'], min: 7, conferido: '2026-12-23',
  ideia: 'O modelo de elevação sabe para onde a água corre em cada pixel. Seguindo esse caminho até um ponto do rio, o computador desenha a bacia.',
  blocos: [
    ['O passo a passo', [
      '**1. MDE:** baixe a elevação da área com folga em volta e passe para UTM.',
      '**2. Preencher depressões:** tira buracos falsos, onde a água ficaria presa.',
      '**3. Direção do fluxo:** para qual dos 8 vizinhos a água desce.',
      '**4. Fluxo acumulado:** quantos pixels drenam para cada um. Os valores altos desenham os rios.',
      '**5. Exutório:** o ponto de saída, em cima do rio.',
      '**6. Bacia:** tudo o que drena para esse ponto.']],
    ['Que elevação usar', [
      '**SRTM** e **Copernicus GLO-30** têm 30 m e são gratuitos.',
      '**Topodata**, do INPE, é o SRTM trabalhado para o Brasil.',
      'Para microbacia pequena, 30 m é pouco. Um voo de drone ou curva de nível detalhada resolve melhor.']],
    ['No QGIS', ['As ferramentas do GRASS, como r.watershed e r.water.outlet, fazem do passo 2 ao 6.']]],
  atencao: [
    'O exutório tem de cair **em cima da drenagem calculada**. Um pixel ao lado, e a bacia sai minúscula.',
    'Em área plana, como várzea, o resultado erra mais. Confira com imagem e com a rede de rios.',
    'O SRTM enxerga o topo da mata, e não o chão. Borda de floresta parece um degrau.'],
  caso: ['A bacia que você calculou saiu com 0,2 hectare, mas o rio tem quilômetros. O que olhar primeiro?', 'O exutório. Ele deve ter caído fora da linha de drenagem. Aproxime o mapa de fluxo acumulado, mova o ponto para o pixel de valor alto e rode de novo.'],
  fontes: [['SGB, tutorial com MDE e direção de fluxo', 'https://rigeo.sgb.gov.br/server/api/core/bitstreams/983948e2-810f-4c09-82a6-2d4389ee0281/content', 'passos no SRTM de 30 m'], ['Embrapa, teste com o Copernicus de 30 m', 'https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/1159848/1/Uso-da-extensao-Arc-Hydro-e-MDE-Copernicus-de-30-m-2023.pdf', 'o que funciona e o que falha']],
  questoes: [
    ['Por que se preenchem as depressões do modelo de elevação?', ['Para a água não parar em buracos falsos.', 'Para deixar o mapa mais bonito no relatório.', 'Para aumentar a resolução.', 'Para apagar os rios menores.'], 0, 'Um pixel mais baixo que todos os vizinhos interrompe o caminho.', 'SGB, tutorial com MDE'],
    ['O mapa de fluxo acumulado mostra:', ['a chuva que caiu em cada pixel.', 'a altura da mata.', 'quantos pixels drenam para cada um.', 'a profundidade do aquífero em cada ponto.'], 2, 'Valores altos formam a rede de drenagem.', 'SGB, tutorial com MDE'],
    ['O ponto de saída da bacia se chama:', ['nascente', 'divisor', 'talvegue', 'exutório'], 3, 'Tudo o que drena para ele forma a bacia.', 'Conceito de hidrologia'],
    ['Num teste da Embrapa com o Copernicus de 30 m, o método:', ['errou até o traçado do rio principal da bacia.', 'acertou a bacia grande e falhou nas pequenas.', 'só funcionou em área plana.', 'precisou de radar próprio.'], 1, 'Pixel de 30 m não enxerga o relevo fino de uma microbacia.', 'Embrapa, bacia do rio Ipanema'],
    ['Onde o resultado merece mais desconfiança?', ['Em serra bem marcada', 'Em bacia grande', 'Em várzea plana', 'Em área sem mata'], 2, 'Sem desnível, um erro de um metro muda a direção da água.', 'Conceito de geoprocessamento']] },

{ id: 'satelite', ids: ['sensoriamento-gee.principios-de-sensoriamento-remoto'], min: 7, conferido: '2026-12-23',
  ideia: 'Cada alvo devolve a luz do seu jeito. Medindo isso em várias cores, inclusive as que o olho não vê, o satélite diz se ali há planta, água ou solo.',
  blocos: [
    ['Como cada alvo aparece', [
      '**Planta verde:** absorve o vermelho para a fotossíntese e reflete muito **infravermelho próximo**.',
      '**Água limpa:** absorve quase tudo no infravermelho. Fica escura.',
      '**Solo exposto:** reflete aos poucos mais, do azul ao infravermelho. Úmido, fica mais escuro.']],
    ['As quatro resoluções', [
      '**Espacial:** o tamanho do pixel no chão.',
      '**Espectral:** quantas faixas de luz ele separa.',
      '**Temporal:** de quanto em quanto tempo volta ao mesmo lugar.',
      '**Radiométrica:** quantos níveis de brilho distingue.']],
    ['Ótico ou radar', [
      'O **ótico** depende do sol e não vê através de nuvem.',
      'O **radar**, como o Sentinel-1, emite o próprio sinal: funciona à noite e com nuvem, mas é mais difícil de ler.']]],
  tabela: { titulo: 'Os gratuitos mais usados', cab: ['Satélite', 'Pixel', 'Revisita'], linhas: [['Sentinel-2', '10, 20 e 60 m', '5 dias'], ['Landsat 8 e 9', '30 m', '16 dias cada'], ['MODIS', '250 m a 1 km', '1 a 2 dias']] },
  atencao: [
    'Para comparar datas, use imagem em **reflectância de superfície**, já corrigida da atmosfera.',
    'Revisita de 5 dias não é imagem boa a cada 5 dias. Na época de chuva, a nuvem manda.',
    'Um objeto precisa ter vários pixels para ser visto. Uma árvore isolada some no pixel de 30 m.'],
  caso: ['Você quer acompanhar um talhão de 1 hectare. Serve Landsat ou Sentinel-2?', 'Sentinel-2. Em 1 hectare cabem 100 pixels de 10 m e só uns 11 de 30 m. No Landsat, boa parte deles ainda pega a borda e mistura o vizinho.'],
  fontes: [['INPE, Sentinel-2', 'https://data.inpe.br/dados/sentinel-2/', 'bandas e composições'], ['Copernicus, missão Sentinel-2', 'https://sentiwiki.copernicus.eu/web/s2-mission', 'resoluções e órbita (em inglês)'], ['Copernicus, guia do Landsat 8 e 9', 'https://dataspace.copernicus.eu/news/2026-3-6-guide-landsat-8-9-copernicus-data-space-ecosystem', 'comparação com o Sentinel-2 (em inglês)']],
  questoes: [
    ['Uma planta saudável reflete muito em qual faixa?', ['Azul', 'Vermelho', 'Ultravioleta', 'Infravermelho próximo'], 3, 'O vermelho ela absorve, para a fotossíntese.', 'Conceito de sensoriamento remoto'],
    ['O tamanho do pixel no terreno é a resolução:', ['temporal', 'espacial', 'espectral', 'radiométrica'], 1, 'Temporal é a revisita, e espectral é o número de bandas.', 'Conceito de sensoriamento remoto'],
    ['Quantas bandas o Sentinel-2 tem no pixel de 10 m?', ['4', '7', '11', '13'], 0, 'Azul, verde, vermelho e infravermelho próximo. São 13 bandas no total.', 'Copernicus, missão Sentinel-2'],
    ['Está nublado há três semanas e você precisa ver uma inundação. O melhor é:', ['esperar o Landsat.', 'usar o MODIS colorido.', 'usar radar, como o Sentinel-1.', 'aumentar o contraste da imagem.'], 2, 'O sinal do radar atravessa a nuvem, e a água parada fica bem escura.', 'Conceito de sensoriamento remoto'],
    ['Por que usar reflectância de superfície ao comparar duas datas?', ['Porque a imagem fica menor.', 'Porque ela tem mais bandas que as outras.', 'Porque dispensa o recorte.', 'Porque desconta a atmosfera do dia.'], 3, 'Senão, um dia com névoa parece mudança na lavoura.', 'Conceito de sensoriamento remoto']] },

{ id: 'ndvi', ids: ['sensoriamento-gee.indices-de-vegetacao-ndvi'], min: 6, conferido: '2026-12-23',
  ideia: 'O NDVI compara o que a planta reflete com o que ela absorve. É um termômetro do verde: mostra onde olhar, mas não diz qual é o problema.',
  blocos: [
    ['A conta', [
      '**NDVI = (infravermelho − vermelho) ÷ (infravermelho + vermelho)**.',
      'No Sentinel-2 são as bandas **8 e 4**. No Landsat 8 e 9, as bandas **5 e 4**.',
      'O resultado vai de **−1 a 1**.']],
    ['Quando ele engana', [
      '**Saturação:** com a lavoura fechada, ele para de subir, mesmo que a planta continue crescendo.',
      '**Solo aparecendo:** no começo do ciclo, a cor do solo interfere.',
      '**Nuvem e sombra:** derrubam o valor e parecem falha na lavoura.']],
    ['Outros índices', [
      '**SAVI:** desconta o solo. Bom quando há pouca cobertura.',
      '**NDRE:** usa a borda do vermelho e satura menos. Bom em lavoura fechada.']]],
  tabela: { titulo: 'Como ler, em linhas gerais', cab: ['NDVI', 'Costuma ser'], linhas: [['Abaixo de 0', 'Água, nuvem ou sombra'], ['0 a 0,2', 'Solo exposto, palha, construção'], ['0,2 a 0,5', 'Pasto ralo ou lavoura no início'], ['0,5 a 0,8', 'Lavoura ou mata em bom desenvolvimento'], ['Acima de 0,8', 'Vegetação muito densa']] },
  atencao: [
    'NDVI baixo não diz a causa. Pode ser seca, praga, falha de plantio, nematoide ou colheita feita. **Vá ao campo**.',
    'Compare talhões na mesma fase e na mesma data. Milho de 20 dias contra milho de 60 não quer dizer nada.',
    'As faixas da tabela mudam com a cultura, o sensor e a época. Use como ponto de partida.'],
  caso: ['Um pixel tem reflectância de 0,45 no infravermelho e 0,05 no vermelho. Qual é o NDVI? E o que ele indica?', '0,80: (0,45 − 0,05) ÷ (0,45 + 0,05) = 0,40 ÷ 0,50. Indica vegetação densa. Perto desse valor o NDVI começa a saturar, e diferenças entre partes boas da lavoura somem.'],
  fontes: [['Embrapa, capítulo sobre índices de vegetação', 'https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/988078/1/Cap.7.pdf', 'como ler o NDVI e onde ele falha'], ['Embrapa, NDVI e SAVI com Landsat', 'https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/956305/1/Aplicacaoindices.pdf', 'fórmulas e mapas']],
  questoes: [
    ['Quais bandas entram no NDVI?', ['Azul e verde', 'Verde e vermelho', 'Vermelho e infravermelho próximo', 'Infravermelho termal e azul'], 2, 'É o contraste entre o que a planta absorve e o que reflete.', 'Embrapa, índices de vegetação'],
    ['Infravermelho de 0,30 e vermelho de 0,10. O NDVI é:', ['0,50', '0,20', '0,40', '3,00'], 0, 'Conta: (0,30 − 0,10) ÷ (0,30 + 0,10), ou 0,20 ÷ 0,40.', 'Embrapa, índices de vegetação'],
    ['Lavoura fechada, NDVI parado em 0,88 há semanas. O mais provável é que:', ['a planta parou de crescer.', 'o satélite quebrou.', 'falta água.', 'o índice saturou.'], 3, 'Um índice com borda do vermelho separa melhor nessa fase.', 'Embrapa, índices de vegetação'],
    ['Para uma lavoura recém-plantada, com muito solo à mostra, prefira:', ['a banda termal', 'o SAVI', 'o NDVI sem correção', 'a imagem em preto e branco'], 1, 'Ele tem um fator que desconta o efeito do solo.', 'Embrapa, índices de vegetação'],
    ['Uma mancha de NDVI baixo apareceu no meio do talhão. O próximo passo é:', ['aplicar adubo na mancha.', 'aplicar fungicida no talhão.', 'ir até lá e descobrir a causa.', 'esperar a colheita.'], 2, 'O índice mostra onde, e não por quê.', 'Conceito de agricultura de precisão']] },

{ id: 'gee', ids: ['sensoriamento-gee.google-earth-engine-primeiros-scri'], min: 8, conferido: '2026-12-23',
  ideia: 'O Earth Engine guarda décadas de imagens e faz a conta nos computadores do Google. Você escreve o que quer e recebe só o resultado.',
  blocos: [
    ['Para começar', [
      'Crie uma conta e um **projeto na nuvem do Google**, e registre como uso **não comercial**.',
      'Todo projeto não comercial tem uma cota por mês. O nível **Community**, de 150 horas de processamento, é o padrão e basta para estudar.',
      'Acabou a cota? O projeto fica **lento** até o mês virar, sem cobrança.']],
    ['As peças do código', [
      '**ee.Image:** uma imagem. **ee.ImageCollection:** uma pilha delas.',
      '**filterBounds** escolhe o lugar, e **filterDate**, o período.',
      '**median()** junta a pilha em uma imagem só. Ajuda a sumir com nuvem.',
      '**Map.addLayer** mostra na tela. **Export** salva no Drive.']]],
  codigo: { titulo: 'NDVI da seca de 2026 em volta de um ponto', texto: `// Troque as coordenadas: primeiro a longitude, depois a latitude
var area = ee.Geometry.Point([-47.65, -22.73]).buffer(5000);

var imagem = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
  .filterBounds(area)
  .filterDate('2026-06-01', '2026-09-01')
  .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 20))
  .median()
  .clip(area);

var ndvi = imagem.normalizedDifference(['B8', 'B4']).rename('NDVI');

Map.centerObject(area, 12);
Map.addLayer(ndvi,
  {min: 0, max: 0.9, palette: ['brown', 'yellow', 'green']},
  'NDVI');` },
  atencao: [
    'As cotas valem desde **27/04/2026**. Tutorial antigo não fala delas nem do projeto na nuvem.',
    'No filterDate, a data final **não entra**. De 1º de junho a 1º de setembro pega até 31 de agosto.',
    'A ordem é **longitude, latitude**. Trocar joga o ponto no oceano.',
    'Uso pago, como consultoria para cliente, é comercial e tem outra regra.'],
  caso: ['O mapa abriu todo branco. Quais são as três primeiras coisas para conferir?', 'Se a ordem das coordenadas está certa, se existe imagem no período com esse filtro de nuvem (dê print no .size() da coleção, antes do median) e se o mínimo e o máximo da cor combinam com os valores da imagem.'],
  fontes: [['Google, níveis não comerciais', 'https://developers.google.com/earth-engine/guides/noncommercial_tiers', 'cotas de cada nível (em inglês)'], ['Google, acesso ao Earth Engine', 'https://developers.google.com/earth-engine/guides/access', 'como registrar o projeto (em inglês)']],
  questoes: [
    ['O que acontece quando a cota mensal do projeto não comercial acaba?', ['O cartão é cobrado pelo excesso.', 'A conta é apagada.', 'As imagens somem.', 'O projeto fica mais lento.'], 3, 'Ele entra em modo restrito e volta ao normal no mês seguinte.', 'Google, níveis não comerciais'],
    ['Para que serve o filterBounds?', ['Escolher as imagens de um lugar', 'Definir as cores que vão no mapa', 'Remover as nuvens', 'Exportar para o Drive'], 0, 'O período é com filterDate.', 'Conceito de Earth Engine'],
    ['filterDate(\'2026-01-01\', \'2026-02-01\') traz imagens de:', ['janeiro e fevereiro', 'só 1º de fevereiro', 'janeiro inteiro', 'todo o ano de 2026'], 2, 'O último dia escrito fica de fora.', 'Conceito de Earth Engine'],
    ['Qual linha calcula o NDVI no Sentinel-2?', ['imagem.median()', 'imagem.normalizedDifference([\'B8\', \'B4\'])', 'imagem.clip(area)', 'imagem.select(\'B8\')'], 1, 'A primeira banda é o infravermelho, e a segunda, o vermelho.', 'Conceito de Earth Engine'],
    ['Por que tirar a mediana de várias imagens?', ['Para gastar mais cota', 'Para aumentar o tamanho do pixel', 'Para mudar o satélite', 'Para reduzir o efeito das nuvens'], 3, 'Nuvem é um valor extremo, e a mediana ignora extremos.', 'Conceito de Earth Engine']] },

{ id: 'mapbiomas', ids: ['sensoriamento-gee.mapbiomas-e-series-de-uso-do-solo'], min: 6, conferido: '2026-12-23',
  ideia: 'O MapBiomas diz o que havia em cada pedaço do Brasil, ano a ano, desde 1985. É a melhor porta de entrada para contar a história de uma área.',
  blocos: [
    ['O que é', [
      'A versão mais nova é a **Coleção 11**, de agosto de 2026: mapas de **1985 a 2025**, com pixel de **30 m**.',
      'Vem de imagens Landsat classificadas por aprendizado de máquina, no Earth Engine.',
      'Há também um produto de 10 m, com menos anos.']],
    ['Quanto dá para confiar', [
      'Com 5 classes gerais, o acerto global é de **93,4%**.',
      'Com as classes mais detalhadas, cai para **89,5%**.',
      'Muda por bioma: de 85,9% a 95,9% no nível geral.']],
    ['Como usar', [
      'Na plataforma, escolha o município, a bacia, o bioma ou o Estado.',
      'Compare anos, veja transições (de mata para pasto, por exemplo) e baixe a tabela.',
      'Cite sempre a coleção e a data em que acessou.']]],
  atencao: [
    '**Não misture coleções.** Cada uma refaz a série inteira. Compare 1990 e 2025 dentro da mesma.',
    'O mapa foi feito para **região e país**. Em sítio pequeno, um pixel errado muda muito a conta.',
    'Sozinho, não prova desmatamento em um processo. Confirme com imagem de alta resolução e visita.',
    'Pasto degradado, vegetação rala e lavoura em pousio se confundem com frequência.'],
  caso: ['Um colega somou a mata de 2010 da Coleção 9 e a de 2025 da Coleção 11 e concluiu que ela cresceu. Qual é o problema?', 'As coleções usam métodos diferentes, então parte da diferença pode ser só do mapa. Ele deve tirar os dois anos da Coleção 11.'],
  fontes: [['MapBiomas, cobertura de 30 m', 'https://brasil.mapbiomas.org/iniciativas-e-produtos/cobertura-e-uso-da-terra/cobertura-30m/cobertura/', 'mapas, legenda e downloads'], ['MapBiomas, método da Coleção 11', 'https://brasil.mapbiomas.org/wp-content/uploads/sites/3/2026/08/ATBD-General-Collection-11-versao-1.pdf', 'acurácia e limites (em inglês)']],
  questoes: [
    ['Qual período a Coleção 11 do MapBiomas cobre?', ['2000 a 2020', '1985 a 2025', '1970 a 2024', '2016 a 2026'], 1, 'São 41 mapas, um por ano.', 'MapBiomas, Coleção 11'],
    ['Para medir a mudança entre 1990 e 2020, o certo é usar:', ['a mesma coleção nos dois anos.', 'a coleção mais antiga em 1990.', 'a média de todas as coleções.', 'a coleção de cada época.'], 0, 'Senão, você mede também a troca de método.', 'MapBiomas, Coleção 11'],
    ['O acerto do mapa é maior:', ['nas classes mais detalhadas.', 'igual em qualquer nível.', 'nas classes mais gerais.', 'só em áreas urbanas.'], 2, 'É 93,4% com 5 classes e 89,5% no nível seguinte.', 'MapBiomas, método da Coleção 11'],
    ['Em um sítio de 2 hectares, o MapBiomas de 30 m tem uns 22 pixels. Isso quer dizer que:', ['a conta é exata.', 'o sítio não aparece.', 'é melhor somar três anos.', 'cada pixel errado pesa bastante.'], 3, 'Um pixel já é quase 5% da área.', 'Conceito de sensoriamento remoto'],
    ['O MapBiomas indica desmatamento em uma fazenda. Para um laudo, você deve:', ['usar só o mapa, que já é prova oficial.', 'confirmar com imagem melhor e visita.', 'descartar o mapa.', 'trocar a coleção até sumir.'], 1, 'Ele mostra onde investigar. A prova vem da confirmação.', 'Conceito de perícia ambiental']] },

{ id: 'estat', ids: ['dados-ambientais.estatistica-descritiva-e-inferenci'], min: 8, conferido: '2026-12-23',
  ideia: 'A estatística descritiva resume o que você mediu. A inferencial diz o quanto dá para estender isso ao que você não mediu.',
  blocos: [
    ['Resumir', [
      '**Média:** soma dividida pelo número. Um valor extremo a puxa.',
      '**Mediana:** o valor do meio. Aguenta extremos, e por isso é boa para chuva, renda e coliformes.',
      '**Desvio padrão:** quanto os dados se espalham.',
      '**Coeficiente de variação:** desvio dividido pela média, em %. Serve para comparar coisas de unidades diferentes.']],
    ['Estender', [
      '**Erro padrão** = desvio padrão ÷ raiz do número de amostras. Mede a incerteza da média.',
      '**Intervalo de 95%** ≈ média ± 2 erros padrão. Com poucas amostras, use a tabela t.',
      '**Valor p:** a chance de ver uma diferença desse tamanho, ou maior, **se não houvesse diferença nenhuma**.']]],
  tabela: { titulo: 'Qual teste usar', cab: ['Pergunta', 'Teste'], linhas: [['Dois grupos são diferentes?', 'Teste t'], ['Três ou mais grupos?', 'Análise de variância, depois Tukey'], ['Duas medidas andam juntas?', 'Correlação ou regressão'], ['Contagens por categoria?', 'Qui-quadrado'], ['Dados muito tortos e poucos?', 'Teste não paramétrico']] },
  atencao: [
    'p de 0,03 **não** quer dizer 97% de chance de o tratamento funcionar.',
    'Não achar diferença não prova que são iguais. Pode ter faltado amostra.',
    'Diferença significativa pode ser pequena demais para valer o custo. Mostre o tamanho dela.',
    'Correlação não é causa. Sorvete e afogamento sobem juntos no verão.'],
  caso: ['Em 36 amostras de solo, a média de fósforo foi 20 mg/dm³ e o desvio padrão, 12. Qual é o intervalo de 95% para a média?', 'De 16 a 24, em números redondos. O erro padrão é 12 ÷ 6 = 2, e dois erros padrão são 4. Para estreitar pela metade, seriam precisas 144 amostras.'],
  fontes: [['Embrapa, Estatística experimental na agropecuária', 'https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/1149859/1/Estatistica-experimental-na-agropecuaria-ed-01-2022-publicacao-digital.pdf', 'livro aberto, com exemplos'], ['USP, intervalo de confiança', 'https://midia.atp.usp.br/plc/plc0503/impressos/plc0503_04.pdf', 'texto curto e claro']],
  questoes: [
    ['Cinco chuvas deram 5, 6, 7, 8 e 94 mm. Qual medida representa melhor o conjunto?', ['A média, 24 mm', 'A soma, 120 mm', 'A mediana, 7 mm', 'O máximo, 94 mm'], 2, 'Um único valor puxou a média para onde não há dado nenhum.', 'Conceito de estatística'],
    ['Desvio padrão de 10 e 25 amostras. O erro padrão da média é:', ['2', '10', '0,4', '250'], 0, 'Conta: 10 ÷ raiz de 25.', 'USP, intervalo de confiança'],
    ['Valor p de 0,04 significa que:', ['há 96% de chance de o tratamento ser mesmo bom.', 'a diferença é grande.', 'o experimento tem 4% de erro.', 'o resultado seria raro se não houvesse diferença.'], 3, 'Ele fala dos dados, supondo que não há efeito.', 'Conceito de estatística'],
    ['Para comparar a produtividade média de quatro adubos, use:', ['três testes t seguidos', 'análise de variância', 'só o desvio padrão', 'qui-quadrado'], 1, 'Vários testes t aumentam a chance de achar diferença por acaso.', 'Embrapa, estatística experimental'],
    ['Quer reduzir o erro padrão pela metade. Precisa de quantas vezes mais amostras?', ['2', '3', '4', '10'], 2, 'O erro cai com a raiz do número de amostras.', 'Conceito de estatística']] },

{ id: 'rdados', ids: ['dados-ambientais.r-importacao-e-limpeza-de-dados'], min: 8, conferido: '2026-12-23',
  ideia: 'A maior parte da análise é arrumar a tabela. Em R isso vira um roteiro que você roda de novo quando chega dado novo.',
  blocos: [
    ['Tabela arrumada', [
      'Cada **coluna** é uma variável. Cada **linha**, uma observação. Cada **célula**, um valor.',
      'Meses espalhados em 12 colunas? **pivot_longer()** transforma em uma coluna "mês" e uma "valor".']],
    ['As funções do dia a dia', [
      '**read_csv()** lê arquivo com vírgula. **read_csv2()** lê o padrão brasileiro: ponto e vírgula, com vírgula no decimal.',
      '**filter()** escolhe linhas. **select()** escolhe colunas.',
      '**mutate()** cria ou muda coluna.',
      '**group_by()** com **summarize()** resume por grupo.',
      'O sinal **|>** quer dizer "e depois".']]],
  codigo: { titulo: 'De um arquivo diário para a chuva de cada mês', texto: `library(tidyverse)

chuva <- read_csv2("chuva.csv", na = c("", "NA", "-999"))

por_mes <- chuva |>
  mutate(data = dmy(data)) |>
  group_by(ano = year(data), mes = month(data)) |>
  summarize(
    total   = sum(mm, na.rm = TRUE),
    faltas  = sum(is.na(mm)),
    .groups = "drop"
  )

write_csv(por_mes, "chuva_por_mes.csv")` },
  atencao: [
    '**Nunca edite o arquivo original.** Leia, arrume no código e salve outro.',
    'Falha costuma vir disfarçada: −999, 9999, traço ou zero. Avise no argumento **na**, ou a média vira lixo.',
    'Uma letra perdida no meio transforma a coluna inteira em texto. Veja os tipos com **glimpse()** logo depois de ler.',
    'Conte as falhas de cada mês. Um total baixo pode ser só dia sem leitura.'],
  caso: ['mean(chuva$mm) devolveu NA. O que houve, e como resolver?', 'Há pelo menos um valor faltando, e o R avisa em vez de inventar. Use mean(chuva$mm, na.rm = TRUE), mas antes conte as falhas com sum(is.na(chuva$mm)) para saber se a média ainda faz sentido.'],
  fontes: [['R para Ciência de Dados, importação', R4DS + 'data-import', 'livro aberto (em inglês)'], ['R para Ciência de Dados, dados arrumados', R4DS + 'data-tidy.html', 'pivot_longer e pivot_wider'], ['R para Ciência de Dados, valores faltando', R4DS + 'missing-values', 'NA e códigos como 99']],
  questoes: [
    ['Um arquivo usa ponto e vírgula e vírgula decimal. Qual função lê direto?', ['read_csv()', 'read_csv2()', 'write_csv()', 'glimpse()'], 1, 'É o formato que o Excel em português costuma salvar.', 'Conceito de R'],
    ['Em uma tabela arrumada, cada linha é:', ['uma variável', 'um gráfico', 'um arquivo', 'uma observação'], 3, 'As variáveis ficam nas colunas.', 'R para Ciência de Dados'],
    ['Qual função cria uma coluna nova?', ['mutate()', 'filter()', 'select()', 'library()'], 0, 'filter() trabalha com linhas, e select(), com colunas que já existem.', 'R para Ciência de Dados'],
    ['A estação grava −999 quando falha. Se você não avisar o R:', ['ele troca por zero.', 'ele apaga a linha.', 'a média fica absurda.', 'nada muda.'], 2, 'O número entra na conta como se fosse chuva.', 'R para Ciência de Dados, valores faltando'],
    ['Por que arrumar no código, e não na planilha?', ['Porque a planilha não abre CSV.', 'Porque o R é mais bonito que o Excel.', 'Porque fica mais difícil de copiar.', 'Porque dá para repetir e conferir.'], 3, 'Daqui a seis meses, o roteiro ainda conta o que foi feito.', 'Conceito de análise de dados']] },

{ id: 'series', ids: ['dados-ambientais.series-temporais-hidrologicas-hidr'], min: 7, conferido: '2026-12-23',
  ideia: 'O Hidroweb guarda décadas de chuva e vazão do Brasil, de graça. O segredo é conferir as falhas antes de tirar conclusão.',
  blocos: [
    ['O que tem lá', [
      '**Pluviométrica:** mede chuva. **Fluviométrica:** mede o rio.',
      'O rio tem dois dados: a **cota**, que é o nível da água, e a **vazão**, calculada da cota pela **curva-chave**.',
      'Cada estação tem um código de 8 dígitos.']],
    ['Bruto ou consistido', [
      '**Bruto:** como chegou do campo.',
      '**Consistido:** já revisado pela equipe da ANA. Prefira ele e use o bruto só nos anos que faltarem.']],
    ['Roteiro de análise', [
      '**1.** Escolha estações com série longa e poucas falhas.',
      '**2.** Conte os dias sem leitura de cada ano.',
      '**3.** Compare com uma vizinha para achar degrau estranho.',
      '**4.** Some por ano hidrológico.',
      '**5.** Só então procure tendência.']]],
  atencao: [
    '**Falha não é zero.** Dia sem leitura e dia sem chuva são coisas diferentes.',
    'No Sudeste, o **ano hidrológico** costuma ir de outubro a setembro. Assim, a estação chuvosa não é cortada ao meio.',
    'Um degrau na série pode ser mudança de lugar ou de aparelho, e não de clima.',
    'Dez anos de dados são pouco para falar em mudança do clima. Trinta é a referência usual.'],
  caso: ['Uma estação somou 900 mm em um ano, contra 1.400 de média. Foi um ano seco?', 'Não dá para dizer ainda. Conte as falhas: se faltaram 40 dias em janeiro e fevereiro, a chuva pode ter caído sem ser registrada. Compare com a estação vizinha.'],
  fontes: [['ANA, série histórica por estação', 'https://dadosabertos.ana.gov.br/documents/fb3426be2d4a4f9abfa90fb87b30bd4f/about', 'tipos de dado e níveis de consistência'], ['SGB, HidroSeries', 'https://apps.sgb.gov.br/hidro-series/', 'os mesmos dados, mais fáceis de baixar']],
  questoes: [
    ['Qual é a diferença entre dado bruto e consistido?', ['O consistido já foi revisado.', 'O bruto é sempre o dado mais novo.', 'O consistido é só de chuva.', 'O bruto é pago.'], 0, 'A revisão corrige erro de leitura e de transmissão.', 'ANA, série histórica'],
    ['A vazão do rio é obtida a partir da cota com:', ['o pluviômetro', 'a imagem de satélite', 'a curva-chave', 'o balanço hídrico'], 2, 'Ela liga nível e vazão, com medições feitas no local.', 'Conceito de hidrologia'],
    ['Um dia está sem registro. Você deve tratá-lo como:', ['zero', 'falha', 'média do ano', 'o maior valor'], 1, 'Trocar por zero cria seca que não existiu.', 'Conceito de hidrologia'],
    ['Por que o ano hidrológico do Sudeste começa em outubro?', ['Porque é o fim do ano fiscal.', 'Porque a ANA exige.', 'Porque é o mês mais seco de todos.', 'Para não cortar a época chuvosa.'], 3, 'Com janeiro a dezembro, uma mesma cheia cairia em dois anos.', 'Conceito de hidrologia'],
    ['A série tem um degrau em 1998, e a vizinha não tem. O mais provável é:', ['mudança do clima', 'desmatamento em toda a bacia', 'troca de aparelho ou lugar', 'erro do QGIS'], 2, 'Clima mudaria as duas.', 'Conceito de hidrologia']] },

{ id: 'graficos', ids: ['dados-ambientais.visualizacao-de-dados', 'comunicacao-agro.visualizacao-de-dados-em-graficos'], min: 6, conferido: '2026-12-23',
  ideia: 'Um bom gráfico responde a uma pergunta em cinco segundos. Escolha a forma pela pergunta e tire tudo o que não ajuda.',
  blocos: [
    ['Antes de desenhar', [
      'Escreva a mensagem em uma frase. Ela é o **título**: "A vazão caiu 30% em dez anos" diz mais que "Vazão por ano".',
      'Pergunte quem vai ler e o que essa pessoa precisa decidir.']],
    ['O que não pode faltar', [
      'Título, nome dos eixos com **unidade**, fonte e período dos dados.',
      'Barra começa no **zero**, porque o olho compara o comprimento.',
      'Linha pode começar em outro valor, se isso estiver claro.']],
    ['Cor', [
      'Use uma cor para o que importa e cinza para o resto.',
      'Não dependa só de vermelho e verde: quem tem **daltonismo** não separa. Escreva o rótulo junto.']]],
  tabela: { titulo: 'Qual gráfico usar', cab: ['Você quer mostrar', 'Use'], linhas: [['Mudança no tempo', 'Linha'], ['Comparação entre categorias', 'Barra, em ordem de tamanho'], ['Relação entre duas medidas', 'Pontos (dispersão)'], ['Como os dados se espalham', 'Histograma ou boxplot'], ['Partes de um todo, com 2 ou 3 partes', 'Pizza'], ['Diferença entre lugares', 'Mapa']] },
  codigo: { titulo: 'Chuva por mês, em R', texto: `library(tidyverse)

por_mes <- read_csv("chuva_por_mes.csv")

ggplot(por_mes, aes(x = factor(mes), y = total)) +
  geom_col(fill = "#2F7D4F") +
  facet_wrap(~ ano) +
  labs(
    title   = "Quase toda a chuva cai entre outubro e março",
    x       = "Mês",
    y       = "Chuva (mm)",
    caption = "Fonte: ANA, Hidroweb"
  ) +
  theme_minimal()` },
  atencao: [
    'Dois eixos verticais no mesmo gráfico fazem qualquer coisa parecer relacionada. Faça dois gráficos.',
    'Efeito 3D distorce o tamanho. Nunca use em relatório técnico.',
    'Pizza com oito fatias não se lê. Troque por barra.'],
  caso: ['Um relatório mostra barras de 96 e 98 sacas com o eixo começando em 95. O que o leitor entende, e como corrigir?', 'Que uma é o triplo da outra, quando a diferença é de 2%. Comece o eixo no zero ou troque as barras por pontos com o valor escrito.'],
  fontes: [['IBGE Educa, tipos de gráfico', 'https://educa.ibge.gov.br/professores/educa-recursos/20773-tipos-de-graficos-no-ensino.html', 'quando usar cada um'], ['Governo Digital, padrão de gráficos', 'https://www.gov.br/ds/padroes/design/grafico', 'cor, contraste e daltonismo']],
  questoes: [
    ['Para mostrar a vazão de um rio em 30 anos, use:', ['pizza', 'linha', 'mapa', 'barra em 3D'], 1, 'Linha mostra tendência no tempo.', 'IBGE Educa, tipos de gráfico'],
    ['Por que a barra deve começar no zero?', ['Porque o zero é obrigatório por lei.', 'Porque economiza tinta.', 'Porque o olho compara o comprimento.', 'Porque o programa exige.'], 2, 'Cortar o eixo exagera a diferença.', 'Conceito de visualização'],
    ['Qual título ajuda mais o leitor?', ['A outorga cresceu 40% em cinco anos', 'Gráfico 3', 'Dados de outorga', 'Outorga por ano no Estado, 2021 a 2026'], 0, 'Ele entrega a conclusão, e o gráfico comprova.', 'Conceito de visualização'],
    ['Um mapa usa só verde e vermelho para bom e ruim. O problema é:', ['gastar muita cor.', 'ficar parecido com semáforo.', 'imprimir devagar.', 'excluir quem tem daltonismo.'], 3, 'Some rótulo, forma ou outra cor.', 'Governo Digital, padrão de gráficos'],
    ['Para ver se adubo e produtividade andam juntos, use:', ['pontos (dispersão)', 'pizza', 'linha do tempo', 'tabela sem gráfico'], 0, 'Cada ponto é um talhão, e a nuvem mostra a relação.', 'Conceito de visualização']] },

{ id: 'precisao', ids: ['agtech-digital.agricultura-de-precisao'], min: 6, conferido: '2026-12-23',
  ideia: 'Um talhão não é igual por dentro. Agricultura de precisão é medir essa diferença e tratar cada parte como ela precisa, se compensar.',
  blocos: [
    ['É um jeito de gerir, e não uma máquina', [
      'O Ministério da Agricultura define como **gestão que leva em conta a variação do campo**, para ganhar mais e poluir menos.',
      'Dá para começar com GPS de celular, amostra de solo e caderno. A máquina cara vem depois, se vier.']],
    ['O ciclo', [
      '**Medir:** solo, planta e colheita, com a posição.',
      '**Entender:** por que aqui rende menos?',
      '**Agir:** dose diferente, correção no local ou outro uso para aquela parte.',
      '**Conferir:** o resultado pagou o custo?']],
    ['Duas formas de dividir', [
      '**Grade:** o talhão vira quadrados, com uma amostra composta em cada. Simples, mas cara se for fina.',
      '**Zona de manejo:** áreas que se comportam parecido por anos, vistas em mapas de colheita, solo e relevo.']]],
  tabela: { titulo: 'Que mapa responde o quê', cab: ['Mapa', 'Mostra'], linhas: [['Produtividade', 'Onde rendeu mais e menos'], ['Fertilidade', 'Onde corrigir e adubar'], ['Condutividade elétrica', 'Mudança de textura do solo'], ['NDVI', 'Onde a planta está diferente agora'], ['Altitude', 'Para onde a água e o adubo escorrem']] },
  atencao: [
    'Um ano de mapa de colheita não define zona. Junte **três ou mais**, porque a chuva muda tudo.',
    'Mapa bonito com poucas amostras engana. Entre os pontos, a cor é estimativa.',
    'Se o talhão é uniforme, taxa variável não paga. Meça antes de comprar.'],
  caso: ['Metade de um talhão precisa de 4 t/ha de calcário, e a outra metade não precisa de nada. A recomendação pela média é 2 t/ha. O que acontece?', 'Erra nos dois lados: falta em um e sobra no outro, com o mesmo gasto. Aplicando 4 t/ha só na metade certa, o calcário total é o mesmo e resolve o problema.'],
  fontes: [['Mapa, boletim de agricultura de precisão', 'https://www.gov.br/agricultura/pt-br/assuntos/sustentabilidade/tecnologia-agropecuaria/agricultura-de-precisao-1/arquivos-de-agricultura-de-precisao/boletim-tecnico-agricultura-de-precisao-2013.pdf', 'conceito e etapas'], ['Embrapa, agricultura de precisão no Brasil', 'https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1008255/1/AgriculturadeprecisaonoBrasil.pdf', 'amostragem e taxa variável']],
  questoes: [
    ['Agricultura de precisão é, antes de tudo:', ['ter um trator com piloto automático.', 'usar drone toda semana.', 'gerir conforme a variação do campo.', 'plantar com menos gente.'], 2, 'A máquina é meio. Sem variação medida, não há o que tratar diferente.', 'Mapa, boletim de agricultura de precisão'],
    ['Zona de manejo é:', ['uma parte que se comporta de forma parecida.', 'o talhão mais perto da sede.', 'a área de preservação permanente do imóvel.', 'a faixa onde o trator vira.'], 0, 'Dentro dela, um mesmo tratamento serve.', 'Embrapa, agricultura de precisão'],
    ['Quantos anos de mapa de colheita são recomendáveis para definir zonas?', ['Um só', 'Nenhum, basta a imagem', 'Dois dias', 'Três ou mais'], 3, 'Um ano atípico de chuva desenha a zona errada.', 'Conceito de agricultura de precisão'],
    ['Qual vantagem a taxa variável traz quando há variação?', ['Dobra a produção em qualquer solo', 'Põe o insumo onde ele faz falta', 'Dispensa a análise de solo', 'Elimina o custo do adubo'], 1, 'Às vezes o gasto total é igual, mas o resultado melhora.', 'Embrapa, agricultura de precisão'],
    ['Um talhão tem fertilidade quase igual em todas as amostras. O melhor é:', ['comprar um distribuidor de taxa variável.', 'dobrar o número de amostras.', 'aplicar dose única.', 'dividir em dez zonas.'], 2, 'Sem variação, a tecnologia só acrescenta custo.', 'Conceito de agricultura de precisão']] },

{ id: 'sensores', ids: ['agtech-digital.sensores-e-iot-no-campo'], min: 6, conferido: '2026-12-23',
  ideia: 'Sensor bom é o que muda uma decisão. Antes de comprar, saiba qual pergunta ele responde e o que você fará com o número.',
  blocos: [
    ['O caminho do dado', [
      '**Sensor** mede. **Transmissão** leva: rádio de longo alcance (LoRa), celular ou satélite.',
      '**Plataforma** guarda e mostra. **Regra** transforma em ação: "passou de tal valor, irrigar".',
      'Sem a regra, sobra só um gráfico bonito.']],
    ['Instalar direito', [
      'Na **zona das raízes**, com o sensor bem encostado no solo, sem bolsão de ar.',
      'Em duas profundidades: a rasa diz **quando** irrigar, e a funda diz se passou **água demais**.',
      'Em um ponto que represente o talhão, longe de estrada, sulco e vazamento.']]],
  tabela: { titulo: 'Sensores de água no solo', cab: ['Sensor', 'Mede', 'Bom e ruim'], linhas: [['Tensiômetro', 'A força para a raiz tirar água', 'Barato e sem calibração; exige manutenção e não vai bem em solo muito seco'], ['Capacitivo (FDR)', 'Quanta água há', 'Preço médio e leitura contínua; precisa calibrar para o seu solo'], ['TDR', 'Quanta água há', 'O mais preciso e o mais caro']] },
  atencao: [
    'Um sensor mede **um ponto**. Em talhão que varia muito, ele não fala por todos.',
    'Sensor capacitivo sem calibração erra, principalmente em solo argiloso. Compare com amostra seca em estufa.',
    'Bateria, sinal e formiga derrubam mais projeto que o aparelho. Pergunte quem vai cuidar.',
    'Veja a cobertura de celular no talhão, e não na sede.'],
  caso: ['O sensor de 20 cm está seco e o de 60 cm está úmido. O que fazer?', 'Irrigação leve, só para repor a camada rasa. O fundo ainda tem água. Se os dois estivessem úmidos, era hora de parar, porque a água estaria descendo além da raiz e levando adubo.'],
  fontes: [['Embrapa, onde posicionar sensores', 'https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1010147/1/CircularTecnica109Ondeposicionarsensores.pdf', 'profundidade e distância'], ['Embrapa, manejo da água de irrigação', 'https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/915574/1/IRRIGACAOeFERTIRRIGACAOcap5.pdf', 'comparação dos sensores']],
  questoes: [
    ['O tensiômetro mede:', ['a quantidade de adubo que há no solo.', 'a temperatura da folha.', 'a vazão da bomba.', 'a força para a raiz tirar água.'], 3, 'Por isso ele diz direto se a planta está em aperto.', 'Embrapa, manejo da água'],
    ['Qual sensor de umidade é o mais preciso e também o mais caro?', ['Capacitivo', 'TDR', 'Tensiômetro', 'Pluviômetro'], 1, 'O capacitivo fica no meio do caminho e pede calibração.', 'Embrapa, manejo da água'],
    ['Por que usar duas profundidades?', ['Para saber quando irrigar e se passou do ponto.', 'Para gastar menos bateria no aparelho.', 'Porque um dos sensores sempre acaba quebrando.', 'Para medir a chuva.'], 0, 'Água chegando embaixo da raiz é água e adubo perdidos.', 'Embrapa, onde posicionar sensores'],
    ['O que falta quando o painel mostra o dado e ninguém age?', ['Mais sensores', 'Internet mais rápida', 'Uma regra de decisão', 'Outra cor no gráfico'], 2, 'Defina antes: com qual número, quem faz o quê.', 'Conceito de agricultura digital'],
    ['Antes de comprar sensores com transmissão por celular, verifique:', ['a cor da antena.', 'o sinal no talhão.', 'o sinal na sede.', 'a marca do trator.'], 1, 'Sede com sinal e lavoura sem sinal é comum.', 'Conceito de agricultura digital']] },

{ id: 'drones', ids: ['agtech-digital.drones-e-imageamento-agricola'], min: 8, conferido: '2026-12-23',
  ideia: 'Drone enxerga o que o satélite não vê: planta por planta, no dia que você escolher. Mas tem regra para voar, e outra para pulverizar.',
  blocos: [
    ['Para mapear bem', [
      '**GSD** é o tamanho do pixel no chão. Voar mais baixo dá pixel menor, mais fotos e menos área por bateria.',
      '**Sobreposição** alta entre as fotos, perto de 75% na frente e 70% do lado, para o programa montar o mosaico.',
      '**Pontos de controle** no chão, com GPS preciso, deixam o mapa no lugar certo.',
      'Voe com sol alto e luz estável.']],
    ['Para voar (Anac, desde 16/06/2026)', [
      'O **RBAC 100** substituiu o RBAC-E 94. Agora vale o risco: categoria **Aberta**, **Específica** ou **Certificada**.',
      '**Aberta:** até 25 kg, à vista do piloto, até 120 m de altura e sem passar sobre quem não participa.',
      'Acima de 250 g, cadastre no **Sisant**. No uso profissional, a **prova teórica** passa a ser exigida em 1º/01/2027.']],
    ['O espaço aéreo e o rádio', [
      'Todo voo precisa de autorização no **Sarpas**, do Decea, mesmo dentro da fazenda.',
      'O controle precisa de homologação da **Anatel**.']],
    ['Para pulverizar (Mapa, Portaria 298/2021)', [
      'Registro no **Sipeagro**, inclusive do produtor que só usa na própria terra.',
      'Aplicador com 18 anos ou mais e curso **CAAR**, de 28 horas.',
      'Pelo menos **20 metros** de casas, animais, nascentes e áreas protegidas.',
      'Receita agronômica, bula e registro de cada aplicação.']]],
  atencao: [
    'Curso e apostila que falam em "classes 1, 2 e 3" ou "RBAC-E 94" estão **desatualizados**.',
    'O Ministério da Agricultura está revisando a Portaria 298. Veja se saiu outra.',
    'O produtor com drone próprio não pode prestar serviço ao vizinho. Para isso, precisa de registro como empresa.',
    'Regra de drone muda rápido. Confirme na Anac, no Decea e no Mapa antes de voar.'],
  caso: ['Você vai mapear um talhão, a trabalho, com um drone de 900 g. O que precisa estar em ordem?', 'Drone cadastrado no Sisant, rádio homologado pela Anatel, autorização no Sarpas, voo à vista e até 120 m, sem passar sobre pessoas. A partir de 2027, a prova teórica da Anac. O curso CAAR não, porque você não vai aplicar produto.'],
  fontes: [['Anac, o novo regulamento de drones', 'https://www.gov.br/anac/pt-br/noticias/2026/anac-apresenta-novo-regulamento-de-drones-na-maior-feira-do-segmento-na-america-latina', 'RBAC 100 e categorias'], ['Sistema Faep, drones na lavoura', 'https://www.sistemafaep.org.br/wp-content/uploads/2025/08/Cartilha-Drones-na-lavoura.pdf', 'pulverização; a parte da Anac é anterior ao RBAC 100'], ['DroneSense, mapa das obrigações', 'https://www.dronesense.com.br/blog/legislacao-drone-agricola-anac-2025', 'resumo de uma empresa do setor, já com o RBAC 100']],
  questoes: [
    ['Qual norma da Anac vale para drones desde junho de 2026?', ['RBAC 100', 'RBAC-E 94', 'Portaria 298', 'ICA 100-12'], 0, 'O RBAC-E 94, de 2017, foi substituído.', 'Anac, RBAC 100'],
    ['Na categoria Aberta, a altura máxima é de:', ['30 m', '60 m', '120 m', '400 m'], 2, 'E sempre com o drone à vista do piloto.', 'Anac, RBAC 100'],
    ['Um produtor pulveriza só a própria lavoura com drone. Ele precisa de registro no Mapa?', ['Não, por ser dono da terra.', 'Só acima de 100 hectares.', 'Só se contratar piloto.', 'Sim, no Sipeagro.'], 3, 'O registro vale para quem aplica, em terra própria ou de terceiros.', 'Portaria Mapa 298/2021'],
    ['Qual distância mínima a pulverização com drone deve manter de casas e nascentes?', ['5 m', '20 m', '250 m', '500 m'], 1, 'A bula ou o Estado podem pedir mais.', 'Portaria Mapa 298/2021'],
    ['Voar mais baixo para mapear traz:', ['pixel menor e mais tempo de voo.', 'pixel maior e menos fotos.', 'mais área por bateria.', 'dispensa de autorização de voo.'], 0, 'O detalhe melhora, mas cada foto cobre menos chão.', 'Conceito de fotogrametria']] },

{ id: 'decisao', ids: ['agtech-digital.dados-de-fazenda-e-apoio-a-decisao'], min: 6, conferido: '2026-12-23',
  ideia: 'Fazenda tem dado sobrando e resposta faltando. Comece pela decisão que precisa tomar e vá atrás só do que ela pede.',
  blocos: [
    ['Do dado à decisão', [
      '**Dado:** 62 sacas no talhão 4.',
      '**Informação:** o talhão 4 rendeu 15% menos que a média, pelo terceiro ano.',
      '**Decisão:** abrir trincheira, analisar o solo e refazer a conta de plantar ali.']],
    ['Registro que serve', [
      'Sempre com **data, lugar, quantidade e unidade**.',
      'O mesmo nome para o mesmo talhão, todo ano.',
      'Anotado na hora. De memória, no fim do mês, vira chute.']],
    ['Ferramentas gratuitas', [
      '**Zarc Plantio Certo:** época de plantio por município e solo, com risco de perda de 20%, 30% ou 40%.',
      '**WebAmbiente:** espécies nativas e estratégia para recompor vegetação.',
      '**AgroAPI:** dados da Embrapa para quem programa.']]],
  tabela: { titulo: 'Os números que mais decidem', cab: ['Indicador', 'Conta'], linhas: [['Custo por saca', 'Custo por hectare ÷ sacas por hectare'], ['Margem por hectare', '(Preço − custo por saca) × sacas por hectare'], ['Ponto de equilíbrio', 'Custo por hectare ÷ preço da saca'], ['Retorno', 'Ganho a mais ÷ gasto a mais']] },
  atencao: [
    'Dado do produtor é **dado pessoal** quando o identifica. Vale a LGPD: peça autorização, diga para que usa e guarde com cuidado.',
    'Leia o contrato da plataforma: de quem é o dado, e se dá para levar embora.',
    'Média da fazenda esconde o talhão que dá prejuízo. Separe.'],
  caso: ['O custo foi de R$ 5.400 por hectare, com 60 sacas por hectare e preço de R$ 110. Qual é o custo por saca, a margem e o ponto de equilíbrio?', 'Custo de R$ 90 por saca. Margem de R$ 1.200 por hectare: 20 reais em cada uma das 60 sacas. Equilíbrio em 49 sacas por hectare: 5.400 ÷ 110. Abaixo disso, o talhão paga para produzir.'],
  fontes: [['Embrapa, WebAgritec e Plantio Certo', 'https://www.agritec.cnptia.embrapa.br/', 'risco climático por município'], ['Embrapa, ferramentas digitais para a extensão', 'https://www.atermaisdigital.cnptia.embrapa.br/ferramentas-digitais', 'lista de aplicativos gratuitos'], ['Embrapa, proteção de dados no Zarc', 'https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1182190/1/Doc-199.pdf', 'LGPD aplicada ao campo']],
  questoes: [
    ['Qual destas frases já é informação, e não só dado?', ['Choveu 12 mm.', 'O talhão 2 rendeu 20% menos que a média.', 'A temperatura foi de 31 °C.', 'O tanque tem 400 litros.'], 1, 'Ela compara, e por isso orienta.', 'Conceito de gestão'],
    ['Custo de R$ 4.800 por hectare e 80 sacas por hectare. O custo por saca é:', ['R$ 48', 'R$ 80', 'R$ 38', 'R$ 60'], 3, 'Conta: 4.800 ÷ 80 sacas.', 'Conceito de gestão'],
    ['O Zarc Plantio Certo ajuda a decidir:', ['quando plantar, conforme o risco climático.', 'qual trator comprar.', 'o preço de venda da safra.', 'o salário do operador.'], 0, 'Ele também conta para seguro e crédito rural.', 'Embrapa, Plantio Certo'],
    ['Uma empresa quer usar os dados de produtores identificados. Ela deve:', ['usar, porque dado de fazenda é público.', 'esperar cinco anos.', 'ter base legal e explicar o uso.', 'apagar só o telefone.'], 2, 'Se o dado identifica a pessoa, a LGPD vale.', 'Embrapa, proteção de dados'],
    ['Por onde começar um sistema de dados na fazenda?', ['Pelo sensor mais moderno que houver', 'Por guardar tudo o que der', 'Pela cor do painel', 'Pela decisão que falta tomar'], 3, 'A pergunta define o que medir. O contrário gera arquivo morto.', 'Conceito de gestão']] }
];
/* EOF:aulas-dados */
