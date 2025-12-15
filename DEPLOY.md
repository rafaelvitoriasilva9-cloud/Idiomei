
# Como Publicar o IDIOMEI

## Opção 1: Netlify Drop (Manual)

1. **Baixe o projeto**: Clique no botão de download no topo do editor.
2. **Extraia** o arquivo ZIP no seu computador.
3. **Abra o terminal** na pasta do projeto.
4. Rode os comandos:
   ```bash
   npm install
   npm run build
   ```
5. Uma pasta chamada `dist` será criada.
6. Acesse [app.netlify.com/drop](https://app.netlify.com/drop).
7. Arraste a pasta `dist` para a área indicada.

## Opção 2: GitHub + Netlify (Automático)

1. Clique em "Open in StackBlitz" ou "Connect Repository" para salvar este código no seu GitHub.
2. Acesse o Netlify e clique em "Add new site" > "Import from Git".
3. Selecione o repositório do IDIOMEI.
4. Configure:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
5. Adicione as variáveis de ambiente em "Site Settings" > "Environment Variables":
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `API_KEY` (Gemini)

## Configuração do Webhook (Cakto)

Se você usar o GitHub/Netlify automático, lembre-se de configurar a Function:

1. No Netlify, vá em **Site Configuration** > **Environment variables**.
2. Adicione a chave `SUPABASE_SERVICE_ROLE_KEY` (pegue no painel do Supabase).
3. Na Cakto, configure o webhook para: `https://seu-app.netlify.app/.netlify/functions/cakto`.
