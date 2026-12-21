# Publicar o AgroRadar no GitHub Pages (Windows)

## Opção A — com o Claude (recomendada)
1. Em claude.ai → Configurações → Conectores, conecte a conta do GitHub (a do e-mail certo).
2. No GitHub, crie um repositório **vazio** chamado `agroradar` (público: seus dados nunca ficam no código; ou privado, se tiver GitHub Pro).
3. Diga ao Claude o nome (`seu-usuario/agroradar`). Ele envia o código, liga o Pages e confere a primeira verificação.

## Opção B — sozinho, pelo GitHub Desktop
1. Instale o GitHub Desktop e entre com a conta.
2. Descompacte `agroradar-projeto.zip` numa pasta (ex.: `Documentos\agroradar`).
3. GitHub Desktop → File → Add local repository → escolha a pasta → Publish repository.
4. No site do repositório: Settings → Pages → Source: **GitHub Actions**.
5. A aba Actions mostra "Verificar" e "Publicar". Quando "Publicar" ficar verde, o endereço aparece lá (`https://seu-usuario.github.io/agroradar/`).

## Instalar
- **iPhone (Safari):** abra o endereço → botão Compartilhar → Adicionar à Tela de Início → "Abrir como app" ligado.
- **PC (Chrome ou Edge):** abra o endereço → ícone de instalar na barra de endereço.

## Levar seus dados para o web app
O web app guarda dados separados do arquivo `agroradar.html` (são "sites" diferentes para o navegador).
1. No arquivo antigo: Você → Baixar backup (.json).
2. No web app: Você → Restaurar backup → escolha o arquivo.
No iPhone, mande o backup para o app Arquivos (AirDrop, iCloud Drive ou e-mail) e restaure por lá.
