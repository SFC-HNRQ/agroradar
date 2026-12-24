# Decisões
- Sem dependências: o ambiente de construção não tinha rede. FSRS é implementação própria (não ts-fsrs), grafo é busca em largura (não Cytoscape), mapa é SVG com pan/zoom próprio (não force-graph), armazenamento é localStorage com backup JSON (não Dexie).
- Planejamento reverso em regras (sem IA): marcos 30/14/7/1 dias, 85% da capacidade para estudo novo, últimos 3 dias só revisão e simulado.
- Prontidão é estimativa: soma(peso × domínio médio dos tópicos).
- O edital de exemplo é FICTÍCIO e marcado como tal.
- Dados pessoais só no navegador do usuário; nada no catálogo.

## 6.1
- Sem rede no ambiente de build: EventCalendar, SortableJS, d3-force, Fuse, pixelarticons e ts-fsrs foram substituídos por implementações próprias pequenas (grade de calendário, arrastar nativo HTML5, relaxamento de pontos determinístico, busca difusa, ícones já existentes). Trocar por bibliotecas depois é possível; a licença de todas é permissiva.
- Vagas novas entram sempre como `hipotese` na Caixa; só viram `verificado` quando você confere no link oficial.
- Nunca raspar LinkedIn/Gupy/Indeed (termos de uso). Querido Diário é API pública, mas só gera rascunhos.
- Rota do mapa: Dijkstra com custo = minutos de estudo que faltam por campo.
- Gamificação só lê o histórico de estudo (nada é guardado além do acessório e do modo sóbrio); sem ranking, sem pontos por abrir o app.
- Questões vêm de IA e entram como não conferidas; erro vira revisão (nota 1, 0 minutos) sem inflar horas de estudo.
- Gestos do calendário usam eventos de ponteiro só com mouse; no toque continua o clique.
- Cursos com link de busca (Google, Coursera) em vez de URL específica quando não foi possível abrir a página: evita link quebrado ou curso inventado.
- Nota dos cursos é opinião declarada do app para o perfil do usuário, não dado de terceiros.

## 6.2.2 — integridade (auditoria P0)
- A chave de armazenamento continua `agroradar_state_v6`; o formato é versionado por `schemaVersion` dentro do estado (hoje 2).
- Desconhecido é preservado, nunca descartado: chave nova de versão futura sobrevive a abrir e salvar na versão atual. Só itens de coleções conhecidas com formato inválido são descartados (e o usuário é avisado).
- Modo somente leitura é aplicado desfazendo a mudança na hora (o estado volta ao que era antes da ação), sem tocar nas ações existentes.
- Trava entre abas por batimento no localStorage (2 s; velha após 7 s). Limite conhecido: duas abas abertas no mesmo instante podem se disputar por até ~2 s.
- Cópias automáticas vão para IndexedDB; se ele não existir, cai no localStorage como antes.

## 6.3.0
- XP e ouro são derivados dos registros reais; só o ouro gasto e os itens comprados ficam guardados. Desfazer um estudo também tira o XP.
- Erro em tópico nunca estudado não cria cartão de revisão (o tópico segue como lacuna).
- Fica para depois (Ciclo 3 revisado): Hoje mais calmo e reentrada após dias parados, selos persistentes (P1-9), atrasados que expiram (P1-7), mover `promptEdital`/`achadosDaBusca` para o núcleo.

## 6.4.0 — Ciclo 3 revisado (o usuário pediu para manter e melhorar a gamificação)
- A auditoria propunha cortar a gamificação; o usuário decidiu mantê-la. Ficou: Hoje calmo, plano que esquece, reentrada, selos persistentes.
- `state.adiamentos` guarda 60 dias de "Não hoje" com motivo (para o planejador usar depois). `state.reentrada = {de, ate}` limita a capacidade a 1 bloco curto (25 min) por dia.
- Blocos fixados no passado e não feitos também somem (inclusive de rota); clicar de novo em "Adicionar rota" replaneja sem duplicar.

## 6.5.0
- Categoria do radar = campo `categoria` quando existe; senão vem do tipo (concurso → concursos; vaga, empregador e trainee → estágios; bolsa e pós → universidade).
- Pesquisa nova entra em `src/data/radar.js` (RADAR_OPPS) e correções de itens antigos em RADAR_PATCH, aplicadas em `oppsMescladas`; `tools/check.mjs` valida ids, nós, links https, ciclos e trilhas.
- Programas recorrentes têm `ciclo {abre, fecha}` (meses) e `formatura {de, ate}`: o app mostra "costuma abrir", nunca inventa data.
- Mapa: anel = domínio estudado (não o crédito de base); a base aparece como preenchimento. Névoa do jogo ficou mais sutil para não apagar o mapa.
- Trilhas usam a mesma meta de rota (`rotaId = 'trilha:<id>'`), então concluir bloco avança a meta.

## 6.7.0
- Morph próprio (~70 linhas) em vez de Idiomorph: o HTML do app é simples, os ids são estáveis nas partes que importam e não há dependência nova. Regra: pareia por `id`, depois por posição; `data-morph="troca"` força recriar (mapa, troca de aba). Campos que já existiam voltam ao valor do HTML, menos o que está em foco.
- O mapa e a troca de aba sempre recriam a tela: o `<svg>` tem ouvintes de arrastar presos nele, e telas diferentes não têm o que aproveitar.
- Cache do contexto por carimbo dos dados (JSON do estado) em vez de "invalidar" em cada ação: nenhuma ação precisa lembrar de nada, e o custo (≈1 ms) é bem menor que recalcular.
- Web Locks é a autoridade da trava quando existe; o batimento no localStorage fica como reserva. Aba que perdeu a trava não retoma o batimento sozinha: só "Editar por aqui" (que toma o lock com `steal`).
- View Transitions só na troca de aba, e só sem `prefers-reduced-motion`.
- Testado e descartado: `content-visibility:auto` nas seções (sem ganho medido).

## 6.8.0
- **5 abas; "cursos" é apelido.** `ROTAS` virou `ABAS` (barra) mais rotas com tela própria (`calendario`, filho de Hoje). `vaiPara()` traduz `cursos` em Estudar › Cursos.
- **Estudar tem 4 seções, não 3 como na maquete.** Acrescentei "Prática" (plano do dia, estudo livre, questões, banco, horta, trilhas de desenvolvimento) para não perder nenhuma função.
- **Exceção de toque documentada.** Peças que codificam posição ou duração (nós do mapa e da trilha em SVG, blocos de horário do calendário) ficam fora da regra de 44 pt, porque cada uma tem caminho equivalente com 44 pt (lista de estações em Estudar, Agenda no Calendário, folha com detalhes). Links no meio de uma frase também ficam fora (WCAG 2.5.8). Botões, links soltos e campos entram.
- **Tempo separado das medidas.** `estritas` reprova largura, toque e fonte; `estritasTempo` reprova o tempo de troca acima de `trocaMsMax` (250 ms, teto de regressão). A meta de 50 ms segue em `metaTrocaMs`.
- **CSS em vários arquivos.** `build.mjs` junta `app.css` e depois os demais `src/styles/*.css` em ordem alfabética; `mobile.css` guarda a casca do iPhone.
- **Tempo só é portão no Chromium.** O WebKit do Linux no GitHub (desenho por software) leva de 0,7 a 2,5 s para trocar de tela, sem relação com o Safari do iPhone. Lá, largura, toque e fonte reprovam; o tempo só é relatado.

## 6.9.0
- **localStorage continua sendo o armazenamento principal; o IndexedDB é o espelho.** Trocar o principal exigiria carregar de forma assíncrona antes de desenhar e abriria uma janela de perda de dados. O espelho dá a mesma proteção contra limpeza do navegador, com risco menor. Revisitar se o espaço do localStorage (cerca de 5 MB) apertar.
- **Service worker: rede primeiro para a página.** Garante que a versão nova chega ao abrir com internet, sem aviso de atualização. O custo é no máximo 3 s de espera com rede ruim, antes de usar a cópia.
- **Compartilhar só conta como backup se concluído.** Cancelar o menu não muda `lastBackupAt`.
- **Selo: sem pedir notificações ainda.** O selo é chamado e falha em silêncio onde não há permissão.

## 7.0.0
- **Sincronização por Gist cifrado, não iCloud.** Decisão do usuário (não usa iCloud). Sem servidor próprio e sem custo. Alternativas descartadas: arquivo no iCloud; Cloudflare/Supabase (conta e manutenção a mais).
- **Mescla em 3 vias em vez de relógio por item.** Os registros não têm data própria; a última versão sincronizada (base, no IndexedDB) diz quem mudou o quê. Sem a base, a mescla só soma.
- **Chave e senha em texto no localStorage deste aparelho.** Necessário para sincronizar sem pedir a toda hora. O app não carrega scripts de terceiros. A chave só tem a permissão "gist" (não acessa repositórios). Para revogar: github.com/settings/tokens.
- **Histórico no GitHub.** Todo Gist guarda as revisões anteriores: se algo der errado na nuvem, dá para voltar uma versão pela página do Gist.

## 7.1.0 — Radar vivo
- **Relatório em arquivo do repositório, não em servidor.** O robô roda no GitHub (de graça) e grava `radar-relatorio.js`; o app lê o arquivo que já veio no pacote. Vantagem: continua funcionando sem internet e sem conta. Custo: o dado só chega ao celular depois de republicar e reabrir o app.
- **O que depende só da data (prazo vencido, conferir de novo) é calculado no app**, na hora; o relatório só traz o que exige internet (links, diários).
- **Alarme falso custa mais que atraso.** Falha de rede só vira "link com problema" na segunda semana seguida (404/410 valem na hora); 401/403/429 são "o site não deixa robô", não quebra; página que muda 3 semanas seguidas é marcada instável e para de avisar.
- **Conferência cortês:** identifica-se no User-Agent, um pedido por vez por site com pausa de 1,5 s, robots.txt respeitado. Sites que proíbem robô ficam na conferência manual (Varredura da semana).
- **Dispensar = chave curta (djb2) de tipo + id + causa** em `state.radarDispensados` (máx. 400); a causa muda, o aviso volta. Lista de textos: sincroniza por união.
- **Limite conhecido:** o GitHub pausa agendamentos de repositório público sem atividade por 60 dias. Se o painel mostrar "atrasado" (mais de 9 dias), reative em Actions.
- **Diários:** os nomes dos campos da API foram escritos pela documentação; a primeira rodada real mostra em "Como atualizar" se veio formato inesperado.

## 7.2.0 — Mapa com chão
- **Terreno por campo de influência, não por contorno.** Cada campo espalha uma influência (alcance 78 + 2,2 por vaga aberta, até 16); onde a soma passa de 0,5 é terra; a área de maior influência é a dona da célula, com folga de 0,08 para sobrar um canal de mar entre ilhas. O alcance depende só do total de vagas abertas (não do filtro de categoria), então a ilha não muda de forma quando você filtra.
- **Grade de 8 unidades** em vez de curvas: dá a estética de pixel sem sprites gigantes e rende poucos elementos (um caminho por camada e por campo, faixas horizontais unidas).
- **Enfeites com `<symbol>` + `<use>`**, uma definição por desenho. Mesma paleta fechada dos outros sprites (PAL de `sprites.js`); lista de desenhos em `DECOR_MAPA`.
- **Névoa por campo** muda só a opacidade do grupo de terra (CSS), sem refazer o terreno.
- **Cálculo guardado por chave** (id, posição arredondada e alcance de cada campo). Arrastar um campo recalcula (~10 a 25 ms).
- **Metrô em oito direções:** o trecho entre dois campos anda reto no eixo maior e fecha na diagonal.
- **Limite conhecido:** no teste de iPhone com CPU 4× o Mapa está em ~170 a 200 ms (teto 250). Se passar, o próximo corte é tirar a sombra e o relevo do miolo.

- 7.5.0: "quebrado" no radar exige 404/410, domínio inexistente ou página que já abriu para o robô e parou por duas semanas. Timeout de quem nunca respondeu é "conferir à mão": gov.br barra servidores fora do Brasil.

## 7.6.0 — Carreiras fora do óbvio e notícias
- **Notícia não vira vaga.** O robô guarda só título, link, data e fonte de feeds públicos (RSS), no máximo 15 na janela de 10 dias e 2 por órgão. Leitura diária (`--so-noticias`), porque os feeds só mostram as últimas 10 a 40 manchetes; só grava e republica se achar algo novo. Quem decide cadastrar é uma pessoa, depois de ler o edital.
- **Campo `base` (0 a 1)** na vaga: quanto do conteúdo já é da área. Limita as notas de "trilha" e "requisitos" da aderência. Só usar quando a prova é de outra área; sem o campo, nada muda.
- **Pontos das vagas num arco de 240°**, com a parte de baixo livre para o rótulo.
- **O mapa não sai da janela** (`limites` em `criarPanZoom`): se cabe inteiro, fica no centro.
- **Mapa cresce para baixo** (viewBox 1120 × 1030), mantendo o tamanho das letras no PC, em vez de espremer 10 ilhas na altura antiga.

## 7.7.0 — Atualização e busca
- **Cópia guardada primeiro, rede por trás.** O `sw.js` lê `versao.json` (300 bytes) e só baixa a página se o `build` mudou. `build` é a impressão digital do conteúdo, então muda também quando só os dados do radar mudam.
- **A cópia só é trocada se a página nova contém o build anunciado.** Protege contra Wi-Fi com tela de login e publicação pela metade. A procura roda dentro do próprio `sw.js` a cada abertura: se uma versão sair com defeito, a correção chega sozinha na abertura seguinte.
- **O app nunca recarrega sozinho.** Quem decide é a pessoa, para não perder o que estava digitando. "Depois" vale para a sessão; na próxima abertura a versão nova já entra.
- **`versao vista` fica só no aparelho** (localStorage `agroradar_versao_vista`), fora do estado, do backup e da sincronização.
- **`src/data/novidades.js` é obrigatório a cada versão:** o `check` reprova se não bater com o package.json.
- **Busca: havendo acerto de verdade (nota 60 ou mais), os palpites por letras soltas somem.**

## 7.8.0 — Avisos
- **Sem servidor e sem dado pessoal no robô.** O repositório é público, então o robô só conhece o catálogo público. Ele manda o sinal; o `sw.js` lê do IndexedDB (`kv:avisos`) a agenda que o app deixou pronta, com as preferências e as vagas em espera já aplicadas.
- **Chave por aparelho, criada no aparelho** (par P-256). O código (`AR1.` + endereço + chaves) vai só para os segredos AVISOS_IPHONE / AVISOS_PC. Depois de "já colei", some do aparelho. Nunca entra em estado, backup, sincronização ou registro do robô.
- **Todo sinal mostra alguma coisa.** O iPhone retira a permissão de quem recebe sinal sem mostrar aviso. Por isso o robô só manda em dia com data a 7, 3, 1 ou 0 dias e às segundas, e o aparelho sempre tem um texto de reserva.
- **Desligar é cancelar no sistema**, não só esconder. Religar gera outro código.
- **`espera` é um campo da vaga** (overlay do usuário; valor inicial pode vir do catálogo). Diferente de Descartada: continua no radar e no calendário.
- **`web-push` (MPL-2.0) roda só no GitHub**, nunca entra no app.

## 7.9.0 — Estudo, foco e telas curtas
- **O cronômetro guarda horas, não conta segundos** (`src/core/sessao.js`): início, pausa e tempo parado. O iPhone congela o app em segundo plano; um contador perderia a conta. O registro nunca passa da duração combinada, para celular esquecido na mesa não virar estudo.
- **Sessão aberta fica só no aparelho** (localStorage `agroradar_sessao`, até 12 h), fora do estado, do backup e da sincronização. O registro final é que sincroniza.
- **Uma sessão por vez** e uma trilha aberta por vez: a tela responde "o que eu faço agora", não "tudo o que existe".
- **Foco manda, vaga desempata.** Na relevância da trilha, a parte dela que passa pelas áreas em foco vale até 100; a quantidade de vagas fica abaixo de 40. Com peso menor, focar em Público & Perícia ainda sugeria Geotecnologia (pego por teste).
- **Material de estudo são buscas prontas, e a tela diz isso.** Não indicamos aula ou apostila sem conferir. Curadoria fica para as sessões 6 a 9.
- **Lista curta só no celular** (`ctx.mobile`). No PC continuam os cartões, porque há espaço.
- **`kRecolhe`** (kit.js) é o bloco que abre com um toque. O id mantém o estado aberto entre redesenhos, e a busca abre o bloco antes de rolar até o ajuste.
- **Tópico do usuário** (`state.topicos`): nota de até 4.000 letras e 12 links `https`, saneados na leitura.

## 7.10.0 — Aulas e treino
- **Aula só entra com fonte aberta e lida**, com a data em `conferido`. O que não deu para abrir fica de fora: a Lei 9.433 não abriu em 23/12/2026, então Política de Recursos Hídricos e Outorga ficaram para o próximo pacote.
- **Aviso de validade:** passado um ano da conferência, a aula pede para confirmar a norma.
- **Discussão no STF é citada, não interpretada.** A aula diz que existe a ação e manda ler a decisão.
- **Questão corrigida na hora** (`src/core/treino.js`), separada do simulado, que só corrige no fim. As duas usam o mesmo banco (`todasQuestoes`).
- **Sem contar em dobro:** questão nunca vira minuto de estudo. Dentro da sessão, quem agenda a revisão é a nota do fim; fora dela, o erro adianta a revisão.
- **`state.qhist`** guarda só a última resposta por questão (`{ ok, d, n }`), por id estável `ar:<aula>:<n>`. Não mudar a ordem das questões de uma aula publicada: acrescentar no fim.
- **Continua o agendador próprio** (FSRS 4.5) em vez de trocar por ts-fsrs: o cálculo é o mesmo e não obriga a migrar o histórico.

## 7.11.0 — Aulas de água
- **Fonte de pesquisa também vale**, além de norma: CETESB, ANA, Embrapa e ESALQ. Conceito de livro-texto aparece na questão como "Conceito de ...", e não como artigo de lei.
- **Regra que mudou é ensinada junto com a antiga**, porque o material de concurso ainda cita a antiga: Lei paulista 9.034/1994 (revogada pela 16.337/2016), "70% da Q95" da ANA e o nome DAEE.
- **Preço da cobrança tem ano no título da tabela.** Vence em 31/12/2026.
- **Uma aula, dois tópicos:** comitês serve também a "Governança de recursos hídricos".

## 7.12.0 — Aulas de geotecnologia e dados
- **Campo `codigo` na aula** (`{ titulo, texto }`), com linhas de até 74 caracteres. O teste confere se o JavaScript do Earth Engine é válido; o R foi só lido, porque não há R no ambiente de teste.
- **Drones:** a página da Anac bloqueia robô. Os detalhes do RBAC 100 vieram do trecho público da notícia oficial e do resumo de uma empresa do setor, identificada como tal na lista de fontes.
- **Fontes em inglês** entram quando são a origem (Google, Copernicus, R for Data Science), e a lista avisa o idioma.
- **`IMPORT_RE` do build exige começo de linha.** Conteúdo de aula pode ter a palavra import.

## 7.13.0 — Aulas de concurso e áreas contaminadas
- **Nenhuma questão depende do valor em reais da dispensa**, porque ele muda todo 1º de janeiro. O valor de 2026 fica só no "Fique de olho" e no caso.
- **Lei 14.133:** os artigos citados até o 106 foram lidos em uma cópia de 2026 do texto do Planalto. Os arts. 107, 115 e 125 (dez anos, licença prévia e 25%/50%) vieram de conhecimento geral. Conferir na próxima revisão, junto com a mudança do art. 75 pela Lei 15.471/2026.
- **O PDF da CETESB agora abre para o robô de leitura.** O manual é a fonte principal das 4 aulas de áreas contaminadas.
- **Trilha completa é teste:** se um tópico novo entrar em uma trilha completa sem aula, o teste avisa.

## 7.14.0 — Simulado de edital
- **`prova` no edital** (`src/data/editais.js`): total, minutos, blocos com mínimo e peso. Cada matéria tem `n` (questões) e `bloco`. O teste confere se as contas fecham e se todo tópico tem questão pronta.
- **Divisão estimada é dita na tela.** O edital da SP Águas só dá o total por bloco; o da CETESB não reparte os específicos. O campo `divisao` explica, e `fora` lista o que não tem questão.
- **Só questão conferida entra.** As importadas da IA ficam no treino e no simulado simples.
- **Rápida projeta para baixo.** O mínimo por bloco é comparado com a projeção arredondada para baixo, para não prometer demais.
- **Prova aberta fica em `agroradar_prova`, só no aparelho.** O registro final vai para `state.simulados`, com `prova: { id, tam, nota, passa, blocos }`.
- **Revisão com limite.** Uma prova de 70 pode errar em 30 tópicos. Só os 5 com mais erros entram na revisão; o resto fica em "O que errei". Questão em branco não conta contra o domínio.
- **Tempo esgotado não entrega sozinho.** A pessoa escolhe entregar ou terminar sem relógio.
- **Matérias gerais no campo Regulação pública**, porque servem à trilha Concurso ambiental de SP, que passou de 20 para 24 tópicos.

## 7.15.0 — Fontes e modelo de dados
- **Registro único em vez de link em cada aula.** Trocar um link quebrado é mudar uma linha. O check recusa fonte sem uso, link repetido e fonte secundária sem aviso.
- **A prova é o trecho, não a palavra de quem escreveu.** O robô procura o texto na fonte. Quatro palavras ou mais contam como trecho; menos que isso só mostra que o assunto está lá.
- **Leis lidas no Congresso.** O Planalto derruba a conexão de robôs. A base normas.leg.br é pública e libera a leitura. Só o texto em vigor conta; sem ele, vale o original, e a página avisa.
- **Site que recusa robô não é contornado.** CETESB, Conama, Ibama e parte da ANA ficam como "confira à mão".
- **Id da questão pelo campo `n`.** Os ids antigos não mudaram: a migração foi comparada questão por questão, com zero diferença.
- **"Verificado" ficou mais difícil.** Página inicial prova que a instituição existe, não que há vaga.
- **Sem banco na nuvem.** Traria login, custo e risco sem resolver um problema que exista hoje.
- **CETESB, prova de março de 2027:** o edital pede a NBR 10004 de 2004, e a companhia passa a usar a de 2024 em 01/01/2027. A aula ensina as duas.

## 7.15.1 — Segunda fonte e leitura à mão
- **A fonte principal continua a oficial**, mesmo quando recusa robô. O aluno que vai fazer prova da CETESB precisa do manual da CETESB, e não de um trabalho de curso que diz o mesmo.
- **`v` confirma, `m` data a leitura.** Assim dá para separar o que o robô provou do que alguém leu.
- **Cópias oficiais valem:** a Conama 1 está no site da CETESB, a 430 no do Ministério Público do RS, a 420 no acervo da FAO e o Manual da Presidência no da UFGD.
- **O manual de áreas contaminadas, seção 1.5, não pôde ser relido em 23/12/2026.** As questões `contam` 1, 2 e 4 dependem da segunda fonte.

## 7.16.0 — Calendário no celular
- **A causa era uma linha de estilo:** `.ev{display:none}` abaixo de 760 px, de quando o calendário só tinha grade. O teste de celular agora cria um item sem hora e confere que ele aparece na semana e no mês.
- **No celular, a grade não carrega texto.** Coluna de 43 px não cabe nome de vaga. O texto vai para uma lista com toque de 44 px; a grade fica só para o que tem hora.
- **Uma linha só para item com data** (`src/views/agenda-linha.js`): Agenda, resumo da semana e do mês, e painel do dia usam a mesma.
- **O conteúdo vem antes da lateral no HTML.** No PC, a grade de colunas põe a lateral à esquerda; o teclado chega primeiro à agenda.
- **Prova de vaga sem inscrição continua na agenda**, com "inscrição encerrada". Sumir com ela esconderia uma data que serve de treino.
- **Trecho literal é meta, não enfeite.** Quando a fonte só tinha o assunto, a questão ganhou fonte melhor em vez de um trecho frouxo.

