# Design
Creme e terracota, fonte do sistema + títulos serifados, raios 12/8/999, sem sombras, um botão primário por tela, transições de 150 ms, sem emoji. Pixel art só em: Brotinho (4 expressões), 6 ícones do menu, 5 estágios de domínio e barra de 10 blocos. Cor por tipo: prazo/prova terracota, estudo verde, evento cinza. Contraste mínimo 4,5:1 verificado em `tests/contraste.test.mjs`.

## AgroRadar 7 — sistema para iPhone (Fase 2, maquetes)
Maquetes: artefato "AgroRadar 7 — maquetes para iPhone 12" (5 telas + folha de detalhe, claro e escuro, e um quadro "Sistema de design"). Tokens abaixo valem para a Fase 3.
- **Casca:** 390 × 844; topo 59 pt (47 de área segura + 12); margens 20; abas 83 pt (49 + 34 do gesto de início); alvos de toque ≥ 44 pt; campos 48 pt com fonte 16; altura em `dvh`.
- **5 abas:** Hoje (com Calendário), Radar, Mapa, Estudar (com Trilhas, Cursos e Assuntos), Você. O estado "Salvo neste aparelho" e o backup vivem em Você, não na barra.
- **Cores (claro / escuro):** bg #FAF9F5 / #1A1917; sf #FFFFFF / #232220; sf2 #F3F1EA / #2B2926; ink #1F1E1D / #EDEAE3; ink2 #5F5C55 / #A29E94; line #E4E0D6 / #3A3733; ac #B4532F / #E0805C; ok #2F7D4F / #6CC18A; warn #A8660D / #E0A64A.
- **Texto sobre fundo suave (novo):** `--okt` #256B41, `--wnt` #8A5209, `--act` #9C4423 no claro (no escuro, os mesmos valores de ok, warn e ac). Motivo: no claro, `--ok` sobre `--ok-soft` dá 4,3:1, `--warn` sobre `--warn-soft` 3,9:1 e `--ac` sobre `--ac-soft` 4,1:1 (abaixo de 4,5). **O app atual (6.7.0) tem esse problema nos chips**; corrigir na Fase 3 e acrescentar os pares em `tests/contraste.test.mjs`. Roxo de "Concursos": `--pu` #5E3A87 / #C9A8EE sobre `--pu-soft` #EDE4F6 / #33283F.
- **Tipo:** títulos em serifa 30/34; seções 19–22; corpo 16/24 (fonte do sistema); apoio 14/20 e 13/18; rótulo 11 em caixa-alta; **fonte pixel (Pixelify Sans) só nos números do jogo** (nível, XP, ouro, encaixe).
- **Forma:** raios 10/12/16/20/pílula; cartão = borda de 1 px, sem sombra; botão primário 48 pt; segmentado com anel de 1 px; chave 51 × 31.
- **Mapa no iPhone:** tela cheia com folha inferior (campo selecionado, rota, "Estudar agora"), lentes em faixa rolável, zoom em botões de 44 pt, legenda das formas; sem mini-mapa.
- **Radar no iPhone:** o calendário do ano vira faixa de 12 meses por programa (cabe em 350 pt); detalhe abre em folha inferior.
- **Pixel art:** lista fechada (Brotinho, 5 ícones de aba, 5 fases, ouro, gota, murchinho, barra de blocos). Ícones de interface comuns ficam em traço fino.

## Mapa 7.2.0 — chão
Mar `--mar`, águas rasas `--raso1/--raso2` (a segunda em xadrez), praia `--areia`, terra `--terra` com a cor da área a 24% (relevo a 20% em xadrez nas bordas do miolo) e sombra `--sombra` a 9% deslocada uma célula. Enfeites 6×6 a escala 2 (nítidos a partir de zoom 1). Névoa: terra a 50%. Rótulos de campo somem abaixo de zoom 0,85.

## Fase 6 — acabamento (7.4.0)
- **Números do jogo:** dígitos próprios em pixel 3 × 5 (`spNum`, escala 2), na cor do texto. Substituem a Pixelify Sans prevista nas maquetes, que deixava o 5 parecido com S.
- **Papel:** grão em PNG de 96 px só com transparência (claro: marrom a no máximo 7%; escuro: creme a 5%); `prefers-contrast: more` tira o grão.
- **Dithering:** bloco incompleto da barra em xadrez de 1 px.
- **Brotinho:** pisca por ~200 ms a cada 7 s na tela Hoje; respeita `prefers-reduced-motion`.
- **Acessibilidade:** axe-core sem violações sérias ou críticas é portão do CI.
