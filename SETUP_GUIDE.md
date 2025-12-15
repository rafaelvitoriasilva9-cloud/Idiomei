# Guia de Configuração - IDIOMEI

## 1. Configurar Login com GitHub

Para que o botão "Entrar com GitHub" funcione, você precisa configurar o OAuth.

### No Supabase:
1. Vá em **Authentication** > **Providers**.
2. Clique em **GitHub**.
3. Copie a **Callback URL** (algo como `https://xyz.supabase.co/auth/v1/callback`).
4. Deixe essa janela aberta.

### No GitHub (Para Login OAuth):
**Opção rápida:** Clique neste link direto: [https://github.com/settings/applications/new](https://github.com/settings/applications/new)

**Ou pelo menu:**
1. Vá em **Settings** (Configurações).
2. Role a barra lateral esquerda até o **FINAL**. O último item é **Developer settings**.
3. Clique em **OAuth Apps** > **New OAuth App**.

**Preencha os dados:**
1. **Application Name**: `IDIOMEI`
2. **Homepage URL**: `http://localhost:5173` (para testes locais) ou `https://seu-site.vercel.app` (para produção).
3. **Authorization callback URL**: Cole a URL que você copiou do Supabase.
4. Clique em **Register application**.
5. Copie o **Client ID**.
6. Clique em "Generate a new client secret" e copie o **Client Secret**.

### De volta ao Supabase:
1. Cole o **Client ID** e **Client Secret**.
2. Ative a opção **Enable Sign in with GitHub**.
3. Clique em **Save**.

## 2. Configurar Redirecionamento (Importante)

Para não ter erros após o login:

1. No Supabase, vá em **Authentication** > **URL Configuration**.
2. Em **Site URL**, coloque sua URL principal (`http://localhost:5173` ou produção).
3. Em **Redirect URLs**, adicione:
   - `http://localhost:5173/**`
   - `https://seu-site.vercel.app/**`

## 3. Variáveis de Ambiente (.env)

Crie um arquivo `.env` na raiz do projeto com suas chaves:

```env
VITE_SUPABASE_URL=sua_url_do_supabase
VITE_SUPABASE_ANON_KEY=sua_chave_anonima
API_KEY=sua_chave_do_gemini
```

## 4. Como Salvar o Código no GitHub (Repositório)

Para guardar este projeto no seu GitHub:

1. Crie um novo repositório vazio no GitHub: [https://github.com/new](https://github.com/new)
   - Nome: `idiomei-app`
   - Não marque "Add a README" por enquanto.

2. No seu terminal (na pasta do projeto), rode:

```bash
# Inicia o git
git init

# Adiciona todos os arquivos
git add .

# Salva a versão inicial
git commit -m "Versão inicial do IDIOMEI"

# Conecta com o repositório que você criou (substitua USUARIO pelo seu user)
git remote add origin https://github.com/USUARIO/idiomei-app.git

# Envia os arquivos
git push -u origin main
```
