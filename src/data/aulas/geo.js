// geo.js — aulas de geoprocessamento e satélite. Formato em docs/AULAS.md; fontes só pelo id de fontes.js.
export const AULAS_GEO = [
{ id: 'sig', ids: ['sig-car.fundamentos-de-sig-e-sistemas-de-c'], min: 7, conferido: '2026-12-23',
  ideia: 'Toda informação no SIG tem um lugar. Se o sistema de coordenadas estiver errado, o mapa sai deslocado e a área sai errada.',
  blocos: [
    ['Dois tipos de dado', [
      '**Vetor:** pontos, linhas e polígonos com tabela. Exemplo: o limite de uma fazenda.',
      '**Raster:** uma grade de pixels. Exemplos: imagem de satélite e modelo de altitude.']],
    ['Duas formas de dizer onde fica', [
      '**Geográficas:** latitude e longitude, em graus. Boas para localizar.',
      '**UTM:** em metros. Boas para medir distância e área. O mundo é dividido em 60 fusos de 6 graus.',
      'São Paulo cai nos fusos **22 e 23**. Piracicaba fica no 23 Sul.']],
    ['Datum: a base de tudo', [
      'O oficial no Brasil é o **SIRGAS2000**, o único desde 25/02/2015.',
      'Dado antigo em **SAD 69** aparece uns 65 metros fora do lugar se for lido como SIRGAS2000.',
      'O WGS 84, do GPS, é compatível com o SIRGAS2000 para o uso comum.']],
    ['Escala', [
      'Em 1:50.000, 1 cm no mapa são 500 m no terreno.']]],
  tabela: { titulo: 'Códigos para achar no QGIS', cab: ['Sistema', 'Código EPSG'], linhas: [['SIRGAS2000, em graus', '4674'], ['SIRGAS2000 / UTM 22 Sul', '31982'], ['SIRGAS2000 / UTM 23 Sul', '31983'], ['WGS 84, em graus', '4326']] },
  atencao: [
    '**Definir** o sistema só informa qual é. **Reprojetar** recalcula as coordenadas. Trocar um pelo outro estraga o dado.',
    'Medir área com a camada em graus dá número sem sentido. Passe para UTM antes.',
    'Para área que passa de 50 km de extensão, como a de um estado, o IBGE recomenda projeção equivalente, como a de Albers.'],
  caso: ['Você abre o limite de uma fazenda e ele aparece uns 65 metros fora da imagem de satélite. Qual é a causa mais provável?', 'O arquivo está em SAD 69 e foi lido como SIRGAS2000. Defina o sistema de origem certo e depois reprojete.'],
  fontes: [['ibge-qgis', 'capítulo 2, com exercícios'], ['ibge-cartografia', 'escala e projeções'], ['ibge-rpr1', 'de onde saiu uma das questões']],
  questoes: [
    { n: 1, p: 'Para calcular a área de um talhão em hectares, o melhor é usar a camada em:',
      a: ['graus, com latitude e longitude.', 'UTM, no fuso certo.', 'qualquer sistema, pois o SIG corrige sozinho.', 'escala 1:50.000.'], c: 1,
      x: 'Em UTM a unidade é o metro, e a distorção dentro do fuso é pequena.', f: 'ibge-qgis', l: 'projeção UTM' },
    { n: 2, p: 'Qual é o referencial geodésico oficial do Brasil?',
      a: ['SAD 69', 'Córrego Alegre', 'WGS 84', 'SIRGAS2000'], c: 3,
      x: 'Adotado em 2005, é o único oficial desde 2015.', f: 'ibge-rpr1', l: 'SIRGAS2000' },
    { n: 3, p: 'Em um mapa na escala 1:50.000, 4 cm equivalem a:',
      a: ['200 m', '500 m', '2 km', '20 km'], c: 2,
      x: 'Cada centímetro vale 500 m. Quatro valem 2.000 m.', f: 'ibge-cartografia', l: 'escala numérica', b: 'r' },
    { n: 4, p: 'Um modelo digital de altitude, com um valor em cada célula, é um dado:',
      a: ['raster', 'vetorial de pontos', 'vetorial de polígonos', 'de tabela, sem posição'], c: 0,
      x: 'Grade de células com valor é raster, como uma imagem.', f: 'ibge-qgis', l: 'estrutura matricial' },
    { n: 5, p: 'Reprojetar uma camada é:',
      a: ['mudar as cores para combinar com o mapa.', 'só trocar o nome do sistema no arquivo.', 'aumentar a resolução da imagem.', 'recalcular as coordenadas para outro sistema.'], c: 3,
      x: 'Trocar só o nome é definir o sistema, e só serve quando a informação estava errada ou faltando.', f: 'ibge-qgis', l: 'sistema de referência de coordenadas' }] },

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
    ['Um mapa pronto tem', [
      'Título, legenda, escala, norte, fonte dos dados, data e sistema de coordenadas.']]],
  tabela: { titulo: 'Ferramentas que resolvem quase tudo', cab: ['Ferramenta', 'O que faz'], linhas: [['Buffer', 'Cria uma faixa em volta, como a APP do rio'], ['Recorte', 'Corta uma camada pelo limite de outra'], ['Interseção', 'Fica só com o que se sobrepõe, com os dados das duas'], ['Diferença', 'Tira de uma camada o que a outra cobre'], ['Dissolver', 'Junta polígonos e apaga divisas internas']] },
  atencao: [
    'Buffer e área pedem camada em **metros** (UTM). Em graus, um buffer de 30 vira 30 graus.',
    'Depois de um buffer, use **dissolver**. Sem isso, faixas sobrepostas são contadas duas vezes.',
    'Trabalhe em uma cópia. A edição salva em cima do arquivo não tem volta.'],
  caso: ['Você precisa da área de APP de um córrego de 5 m de largura dentro de um imóvel. Qual é o caminho?', 'Passe tudo para UTM. Desenhe o córrego pela borda do leito, faça um buffer de 30 m, dissolva, recorte pelo limite do imóvel, tire o leito do rio com a ferramenta Diferença e calcule a área em hectares.'],
  fontes: [['ibge-qgis', 'capítulos 4 a 7, com exercícios'], ['qgis-manual', 'buffer, opção dissolver resultado'], ['qgis-formatos', 'arquivos que formam um shapefile']],
  questoes: [
    { n: 1, p: 'Você quer só os imóveis que encostam em um rio. Qual ferramenta usa?',
      a: ['Calculadora de campo com expressão', 'Seleção por localização', 'Seleção por expressão', 'Dissolver'], c: 1,
      x: 'A condição é de posição, e não de valor na tabela.', f: 'ibge-qgis', l: 'item 5.3.1, seleção por localização' },
    { n: 2, p: 'Alguém mandou só o arquivo .shp. O que acontece?',
      a: ['O mapa abre normal, com todos os dados dentro.', 'O QGIS baixa o resto da internet.', 'O arquivo vira imagem.', 'Faltam a tabela e o sistema de coordenadas.'], c: 3,
      x: 'A tabela está no .dbf, e o sistema, no .prj.', f: 'qgis-formatos', l: 'ESRI Shapefiles' },
    { n: 3, p: 'Para juntar uma planilha de população ao mapa de municípios, você precisa de:',
      a: ['um código igual nas duas tabelas.', 'a mesma cor e a mesma escala nas camadas.', 'uma imagem de satélite recente.', 'um buffer em volta das cidades.'], c: 0,
      x: 'Código é mais seguro que nome, porque acento e grafia variam.', f: 'ibge-qgis', l: 'item 5.4.1, junção por atributo' },
    { n: 4, p: 'Um buffer de 30 saiu gigantesco, cobrindo o país. Qual é a causa provável?',
      a: ['O computador ficou sem memória.', 'O rio foi desenhado como polígono.', 'A camada está em graus.', 'O buffer foi feito duas vezes.'], c: 2,
      x: 'A ferramenta leu 30 graus. Passe a camada para UTM.', f: 'ibge-qgis', l: 'buffer e unidades' },
    { n: 5, p: 'Dois buffers de rios se sobrepõem. Antes de somar a área, você deve:',
      a: ['aumentar a escala.', 'mudar a simbologia.', 'exportar para PDF.', 'dissolver as faixas.'], c: 3,
      x: 'Assim a parte comum conta uma vez só.', f: 'qgis-manual', l: 'buffer, opção dissolver resultado' }] },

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
    ['No QGIS', [
      'As ferramentas do GRASS, como r.watershed e r.water.outlet, fazem do passo 2 ao 6.']]],
  atencao: [
    'O exutório tem de cair **em cima da drenagem calculada**. Um pixel ao lado, e a bacia sai minúscula.',
    'Em área plana, como várzea, o resultado erra mais. Confira com imagem e com a rede de rios.',
    'O SRTM enxerga o topo da mata, e não o chão. Borda de floresta parece um degrau.'],
  caso: ['A bacia que você calculou saiu com 0,2 hectare, mas o rio tem quilômetros. O que olhar primeiro?', 'O exutório. Ele deve ter caído fora da linha de drenagem. Aproxime o mapa de fluxo acumulado, mova o ponto para o pixel de valor alto e rode de novo.'],
  fontes: [['sgb-mde', 'passos no SRTM de 30 m'], ['embrapa-glo30', 'o que funciona e o que falha'], ['embrapa-relevo', 'efeito do relevo']],
  questoes: [
    { n: 1, p: 'Por que se preenchem as depressões do modelo de elevação?',
      a: ['Para a água não parar em buracos falsos.', 'Para deixar o mapa mais bonito no relatório.', 'Para aumentar a resolução.', 'Para apagar os rios menores.'], c: 0,
      x: 'Um pixel mais baixo que todos os vizinhos interrompe o caminho.', f: 'sgb-mde', l: 'preenchimento de depressões' },
    { n: 2, p: 'O mapa de fluxo acumulado mostra:',
      a: ['a chuva que caiu em cada pixel.', 'a altura da mata.', 'quantos pixels drenam para cada um.', 'a profundidade do aquífero em cada ponto.'], c: 2,
      x: 'Valores altos formam a rede de drenagem.', f: 'sgb-mde', l: 'fluxo acumulado' },
    { n: 3, p: 'O ponto de saída da bacia se chama:',
      a: ['nascente', 'divisor', 'talvegue', 'exutório'], c: 3,
      x: 'Tudo o que drena para ele forma a bacia.', f: 'sgb-mde', l: 'exutório', b: 'a' },
    { n: 4, p: 'Num teste da Embrapa com o Copernicus de 30 m, o método:',
      a: ['errou até o traçado do rio principal da bacia.', 'acertou a bacia grande e falhou nas pequenas.', 'só funcionou em área plana.', 'precisou de radar próprio.'], c: 1,
      x: 'Pixel de 30 m não enxerga o relevo fino de uma microbacia.', f: 'embrapa-glo30', l: 'resumo e resultados' },
    { n: 5, p: 'Onde o resultado merece mais desconfiança?',
      a: ['Em serra bem marcada', 'Em bacia grande', 'Em várzea plana', 'Em área sem mata'], c: 2,
      x: 'Sem desnível, um erro de um metro muda a direção da água.', f: 'embrapa-relevo', l: 'efeito do relevo', b: 'a' }] },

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
  fontes: [['inpe-s2', 'bandas e composições'], ['s2-missao', 'resoluções e órbita (em inglês)'], ['landsat-guia', 'comparação com o Sentinel-2 (em inglês)'], ['embrapa-savi', 'NDVI e reflectância'], ['ibge-cartografia', 'item 2.7, resolução espacial']],
  questoes: [
    { n: 1, p: 'Uma planta saudável reflete muito em qual faixa?',
      a: ['Azul', 'Vermelho', 'Ultravioleta', 'Infravermelho próximo'], c: 3,
      x: 'O vermelho ela absorve, para a fotossíntese.', f: 'embrapa-savi', l: 'NDVI e reflectância', b: 'a' },
    { n: 2, p: 'O tamanho do pixel no terreno é a resolução:',
      a: ['temporal', 'espacial', 'espectral', 'radiométrica'], c: 1,
      x: 'Temporal é a revisita, e espectral é o número de bandas.', f: 'ibge-cartografia', l: 'item 2.7, resolução espacial' },
    { n: 3, p: 'Quantas bandas o Sentinel-2 tem no pixel de 10 m?',
      a: ['4', '7', '11', '13'], c: 0,
      x: 'Azul, verde, vermelho e infravermelho próximo. São 13 bandas no total.', f: 's2-missao', l: 'bandas de 10 m' },
    { n: 4, p: 'Está nublado há três semanas e você precisa ver uma inundação. O melhor é:',
      a: ['esperar o Landsat.', 'usar o MODIS colorido.', 'usar radar, como o Sentinel-1.', 'aumentar o contraste da imagem.'], c: 2,
      x: 'O sinal do radar atravessa a nuvem, e a água parada fica bem escura.', f: 'ibge-cartografia', l: 'item 2.8, imagens de radar' },
    { n: 5, p: 'Por que usar reflectância de superfície ao comparar duas datas?',
      a: ['Porque a imagem fica menor.', 'Porque ela tem mais bandas que as outras.', 'Porque dispensa o recorte.', 'Porque desconta a atmosfera do dia.'], c: 3,
      x: 'Senão, um dia com névoa parece mudança na lavoura.', f: 'inpe-s2', l: 'produto L2A' }] },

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
  fontes: [['embrapa-ndvi', 'como ler o NDVI e onde ele falha'], ['embrapa-savi', 'fórmulas e mapas']],
  questoes: [
    { n: 1, p: 'Quais bandas entram no NDVI?',
      a: ['Azul e verde', 'Verde e vermelho', 'Vermelho e infravermelho próximo', 'Infravermelho termal e azul'], c: 2,
      x: 'É o contraste entre o que a planta absorve e o que reflete.', f: 'embrapa-ndvi', l: 'pergunta 205, o que é NDVI', v: 'embrapa-savi' },
    { n: 2, p: 'Infravermelho de 0,30 e vermelho de 0,10. O NDVI é:',
      a: ['0,50', '0,20', '0,40', '3,00'], c: 0,
      x: 'Conta: (0,30 − 0,10) ÷ (0,30 + 0,10), ou 0,20 ÷ 0,40.', f: 'embrapa-ndvi', l: 'pergunta 205, o que é NDVI', b: 'r' },
    { n: 3, p: 'Lavoura fechada, NDVI parado em 0,88 há semanas. O mais provável é que:',
      a: ['a planta parou de crescer.', 'o satélite quebrou.', 'falta água.', 'o índice saturou.'], c: 3,
      x: 'Um índice com borda do vermelho separa melhor nessa fase.', f: 'embrapa-ndvi', l: 'saturação do índice' },
    { n: 4, p: 'Para uma lavoura recém-plantada, com muito solo à mostra, prefira:',
      a: ['a banda termal', 'o SAVI', 'o NDVI sem correção', 'a imagem em preto e branco'], c: 1,
      x: 'Ele tem um fator que desconta o efeito do solo.', f: 'embrapa-ndvi', l: 'pergunta 204, o que é SAVI', v: 'embrapa-savi' },
    { n: 5, p: 'Uma mancha de NDVI baixo apareceu no meio do talhão. O próximo passo é:',
      a: ['aplicar adubo na mancha.', 'aplicar fungicida no talhão.', 'ir até lá e descobrir a causa.', 'esperar a colheita.'], c: 2,
      x: 'O índice mostra onde, e não por quê.', f: null, b: 'r' }] },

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
  fontes: [['gee-cotas', 'cotas de cada nível (em inglês)'], ['gee-acesso', 'como registrar o projeto (em inglês)'], ['gee-filterbounds', 'de onde saiu uma das questões'], ['gee-filterdate', 'a data final não entra'], ['gee-ndvi', 'de onde saiu uma das questões'], ['gee-median', 'de onde saiu uma das questões'], ['gee-mediana', 'composição sem nuvens, em inglês']],
  questoes: [
    { n: 1, p: 'O que acontece quando a cota mensal do projeto não comercial acaba?',
      a: ['O cartão é cobrado pelo excesso.', 'A conta é apagada.', 'As imagens somem.', 'O projeto fica mais lento.'], c: 3,
      x: 'Ele entra em modo restrito e volta ao normal no mês seguinte.', f: 'gee-cotas', l: 'modo restrito' },
    { n: 2, p: 'Para que serve o filterBounds?',
      a: ['Escolher as imagens de um lugar', 'Definir as cores que vão no mapa', 'Remover as nuvens', 'Exportar para o Drive'], c: 0,
      x: 'O período é com filterDate.', f: 'gee-filterbounds', l: 'descrição da função' },
    { n: 3, p: 'filterDate(\'2026-01-01\', \'2026-02-01\') traz imagens de:',
      a: ['janeiro e fevereiro', 'só 1º de fevereiro', 'janeiro inteiro', 'todo o ano de 2026'], c: 2,
      x: 'O último dia escrito fica de fora.', f: 'gee-filterdate', l: 'a data final não entra' },
    { n: 4, p: 'Qual linha calcula o NDVI no Sentinel-2?',
      a: ['imagem.median()', 'imagem.normalizedDifference([\'B8\', \'B4\'])', 'imagem.clip(area)', 'imagem.select(\'B8\')'], c: 1,
      x: 'A primeira banda é o infravermelho, e a segunda, o vermelho.', f: 'gee-ndvi', l: 'fórmula da diferença normalizada' },
    { n: 5, p: 'Por que tirar a mediana de várias imagens?',
      a: ['Para gastar mais cota', 'Para aumentar o tamanho do pixel', 'Para mudar o satélite', 'Para reduzir o efeito das nuvens'], c: 3,
      x: 'Nuvem é um valor extremo, e a mediana ignora extremos.', f: 'gee-mediana', l: 'composição com a mediana' }] },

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
  fontes: [['mapbiomas-30m', 'mapas, legenda e downloads'], ['mapbiomas-metodo', 'acurácia e limites (em inglês)'], ['mapbiomas-alerta', 'validação e refinamento']],
  questoes: [
    { n: 1, p: 'Qual período a Coleção 11 do MapBiomas cobre?',
      a: ['2000 a 2020', '1985 a 2025', '1970 a 2024', '2016 a 2026'], c: 1,
      x: 'São 41 mapas, um por ano.', f: 'mapbiomas-30m', l: 'série de 1985 a 2025' },
    { n: 2, p: 'Para medir a mudança entre 1990 e 2020, o certo é usar:',
      a: ['a mesma coleção nos dois anos.', 'a coleção mais antiga em 1990.', 'a média de todas as coleções.', 'a coleção de cada época.'], c: 0,
      x: 'Senão, você mede também a troca de método.', f: 'mapbiomas-30m', l: 'coleção mais recente', b: 'a' },
    { n: 3, p: 'O acerto do mapa é maior:',
      a: ['nas classes mais detalhadas.', 'igual em qualquer nível.', 'nas classes mais gerais.', 'só em áreas urbanas.'], c: 2,
      x: 'É 93,4% com 5 classes e 89,5% no nível seguinte.', f: 'mapbiomas-metodo', l: 'acurácia global por nível' },
    { n: 4, p: 'Em um sítio de 2 hectares, o MapBiomas de 30 m tem uns 22 pixels. Isso quer dizer que:',
      a: ['a conta é exata.', 'o sítio não aparece.', 'é melhor somar três anos.', 'cada pixel errado pesa bastante.'], c: 3,
      x: 'Um pixel já é quase 5% da área.', f: 'mapbiomas-30m', l: 'pixel de 30 m', b: 'r' },
    { n: 5, p: 'O MapBiomas indica desmatamento em uma fazenda. Para um laudo, você deve:',
      a: ['usar só o mapa, que já é prova oficial.', 'confirmar com imagem melhor e visita.', 'descartar o mapa.', 'trocar a coleção até sumir.'], c: 1,
      x: 'Ele mostra onde investigar. A prova vem da confirmação.', f: 'mapbiomas-alerta', l: 'validação e refinamento', b: 'a' }] }
];
/* EOF:geo */
