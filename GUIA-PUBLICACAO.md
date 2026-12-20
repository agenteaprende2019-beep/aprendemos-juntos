# Guia de Publicação — Aprendemos Juntos (`aprendemosjuntos.net`)

Tudo o que você precisa para colocar o novo site no ar **de graça** (R$ 0/mês de hospedagem) e ligar a automação **YouTube → Artigo** antes do dia **30/12/2026**, mantendo seu e-mail **Google Workspace** intacto.

---

## Parte 1 — Criar conta gratuita no GitHub e subir o projeto (5 min)

1. Acesse [github.com](https://github.com) e crie sua conta gratuita.
2. Clique no botão **`+`** (topo direito) → **New repository**.
   * **Repository name:** `aprendemos-juntos`
   * **Visibility:** pode deixar **Private** (privado) ou **Public** (público). *(Dica: em repositório público o GitHub Actions é 100% ilimitado; em privado você tem 2.000 minutos grátis por mês, o que já sobra bastante para rodar a cada 30 min.)*
   * Clique em **Create repository**.
3. **Jeito mais fácil de subir os arquivos (sem usar terminal):**
   * Instale o **GitHub Desktop** ([desktop.github.com](https://desktop.github.com)), faça login, clone o repositório vazio e copie todo o conteúdo desta pasta (`aprendemos-juntos`, **menos** a pasta `node_modules` e `dist`) para dentro dele → clique em **Commit to main** → **Push origin**.

---

## Parte 2 — Ligar a Automação YouTube → Artigo (5 min)

1. Acesse [aistudio.google.com/apikey](https://aistudio.google.com/apikey) com sua conta Google.
2. Clique em **Create API key** e copie a chave gerada.
3. No seu repositório no GitHub:
   * Vá em **Settings** → menu esquerdo **Secrets and variables** → **Actions**.
   * Clique em **New repository secret**.
   * **Name:** `GEMINI_API_KEY`
   * **Secret:** cole a chave do Google AI Studio → **Add secret**.
4. Vá na aba **Actions** do repositório → clique em **Sincronizar YouTube -> Artigos** → clique em **Run workflow** para testar na hora!
   * A partir daí, a cada **30 minutos**, o robô verifica automaticamente o canal `@Aprendemos.Juntos` (`UCi7uJOATAjOsoi9UlTl_3DQ`).
   * Todo vídeo novo (longo) publicado vira artigo com SEO, resumo rápido, vídeo incorporado e links da sua descrição — automaticamente!
   * **Bônus:** sempre que quiser transformar um vídeo antigo específico em artigo, basta ir em **Actions → Sincronizar YouTube -> Artigos → Run workflow** e colar a URL do vídeo!

---

## Parte 3 — Publicar o site de graça na Cloudflare Pages (5 min)

1. Acesse [dash.cloudflare.com](https://dash.cloudflare.com) e crie sua conta gratuita.
2. No menu esquerdo, clique em **Workers & Pages** → **Create** → aba **Pages** → **Connect to Git**.
3. Autorize sua conta do GitHub e selecione o repositório **`aprendemos-juntos`**.
4. Configure o build assim:
   * **Framework preset:** `Astro`
   * **Build command:** `npm run build`
   * **Build output directory:** `dist`
5. Clique em **Save and Deploy**. Em ~1 minuto seu site já estará no ar em um link de testes `.pages.dev`!
   * A partir desse momento, **sempre que o robô do GitHub criar um novo artigo de um vídeo do YouTube**, a Cloudflare detecta e atualiza o site inteiro automaticamente em menos de 1 minuto.

---

## Parte 4 — Conectar `aprendemosjuntos.net` SEM derrubar o Google Workspace (MUITO IMPORTANTE!)

Siga nesta ordem exata para o seu e-mail `contato@aprendemosjuntos.net` não parar nem 1 segundo:

1. **Antes de mudar qualquer coisa:** abra o painel do **Wix → Domínios → aprendemosjuntos.net → Gerenciar registros DNS** e tire um print de todos os registros **MX** e **TXT** (são os registros do Google Workspace).
2. Na **Cloudflare**, clique em **Add a domain** → digite `aprendemosjuntos.net` → escolha o plano **Free (R$ 0)**.
3. A Cloudflare vai escanear automaticamente os seus registros atuais. **Confira na lista de DNS da Cloudflare** se os registros **MX** do Google (`aspmx.l.google.com`, `alt1.aspmx.l.google.com`, etc. ou `smtp.google.com`) e os registros **TXT** (`v=spf1...`, DKIM) apareceram exatamente iguais ao print do Wix. Se faltar algum, adicione manualmente na Cloudflare antes de avançar.
4. A Cloudflare vai te mostrar **2 servidores de nomes (Nameservers)** (ex.: `algo.ns.cloudflare.com` e `outro.ns.cloudflare.com`).
5. No **Wix → Domínios → aprendemosjuntos.net → Gerenciar DNS / Nameservers**, altere os nameservers para os 2 endereços da Cloudflare.
   * *Se o Wix não deixar trocar nameservers diretamente*, você também pode manter os nameservers no Wix e apenas adicionar na Cloudflare Pages o domínio personalizado usando registro `CNAME` no DNS do Wix.
6. Volte em **Cloudflare → Workers & Pages → seu projeto → Custom domains → Set up a custom domain** e adicione:
   * `aprendemosjuntos.net`
   * `www.aprendemosjuntos.net`
7. Aguarde a ativação do cadeado SSL (costuma levar de 5 a 30 minutos) e teste enviando um e-mail para `contato@aprendemosjuntos.net` para confirmar que tudo segue 100%.

---

## Parte 5 — Como editar textos ou números do Mídia Kit depois

* **Atualizar números do Mídia Kit (inscritos, formatos, equipe):** edite o arquivo `src/config/site.ts` direto pelo site do GitHub (ícone de lápis) e salve — o site atualiza sozinho em 1 minuto.
* **Editar artigos visualmente (sem mexer em código):** acesse [pagescms.org](https://pagescms.org), entre com sua conta do GitHub e selecione o repositório `aprendemos-juntos`. O arquivo `.pages.yml` já está configurado!
* **Google AdSense no futuro:** basta colar seu ID `ca-pub-...` no campo `adsenseClient` em `src/config/site.ts`.
* **Outubro de 2027 (lembrete):** transfira `aprendemosjuntos.net` do Wix para o **Cloudflare Registrar** (~US$ 11,86/ano) para cortar o custo do domínio pela metade.
