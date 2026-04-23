# 🔍 Meilisearch Manager

<div align="center">

![Meilisearch Manager](https://img.shields.io/badge/Meilisearch-Manager-6366F1?style=for-the-badge&logo=meilisearch&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-14-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)

**Um painel web moderno, seguro e open-source para gerenciar instâncias do Meilisearch.**

_Sem Docker. Sem banco de dados. Apenas Node.js e a API do Meilisearch._

[Recursos](#-recursos) •
[Screenshots](#-screenshots) •
[Instalação](#-instalação) •
[Deploy no Laravel Forge](#-deploy-no-laravel-forge) •
[Segurança](#-segurança) •
[Contribuindo](#-contribuindo)

</div>

---

## 📖 Sobre o Projeto

O **Meilisearch Manager** é uma aplicação web construída em **Next.js 14** que fornece uma interface amigável para administrar uma instância do [Meilisearch](https://www.meilisearch.com/). Foi criada especialmente para quem hospeda o Meilisearch em servidores próprios (ex.: VPS gerenciadas pelo [Laravel Forge](https://forge.laravel.com/)) e não quer depender de Docker ou ferramentas externas para ter um painel visual.

Diferente de outras soluções, o Meilisearch Manager **não utiliza banco de dados próprio** — toda a comunicação é feita diretamente com a API do Meilisearch. Isso significa zero estado duplicado e instalação mínima.

### ✨ Por que usar?

- 🐘 **100% PHP-friendly server**: roda em qualquer servidor Node.js, sem Docker, sem containers.
- 🔒 **Seguro por padrão**: autenticação via Master Key, rate limiting, CSP headers e sessões JWT httpOnly.
- 🎨 **Interface moderna**: UI responsiva, dark mode nativo, animações suaves.
- 🌍 **Em português**: interface totalmente traduzida para pt-BR.
- 🚀 **Pronto para produção**: compatível com Laravel Forge, Vercel, Railway, VPS etc.
- 💸 **Open-source e gratuito**: sem limites, sem paywall.

---

## 🎯 Recursos

### 📊 Dashboard
- Visão geral em tempo real (refresh automático a cada 15s)
- Total de índices e documentos
- Status de saúde do servidor
- Tamanho do banco de dados
- Versão do Meilisearch em execução
- Lista dos principais índices com acesso rápido

### 🔑 Gerenciamento de API Keys
- Listar todas as chaves existentes
- Criar novas chaves com **permissões granulares** (actions)
- Restringir chaves a índices específicos
- Definir data de expiração
- Visualizar detalhes completos (ações permitidas, índices, datas)
- Copiar a chave com um clique
- Revogar/deletar chaves

### 🗂️ Gerenciamento de Índices
- Listar todos os índices com metadados (primary key, datas)
- Criar novos índices com validação de UID
- Visualizar página de detalhes de cada índice com estatísticas
- Deletar índices com confirmação
- Acesso rápido ao gerenciamento de documentos

### 📄 Gerenciamento de Documentos
- Listagem paginada de documentos por índice
- Busca/filtro client-side
- Adicionar documento individual via editor JSON
- Deletar documentos individualmente
- Visualização em JSON formatado

### 🔎 Teste de Busca
- Interface interativa para testar queries
- Seleção de índice via dropdown
- Suporte a filtros (`filter`)
- Suporte a ordenação (`sort`)
- Controle de limite de resultados
- Exibição de tempo de processamento
- Resultados em JSON formatado

---

## 🖼️ Screenshots

> _Adicione suas próprias screenshots aqui após o deploy!_

---

## 🏗️ Stack Tecnológica

- **[Next.js 14](https://nextjs.org/)** — App Router, Server Components, API Routes
- **[TypeScript](https://www.typescriptlang.org/)** — Tipagem estática
- **[Tailwind CSS](https://tailwindcss.com/)** — Estilização utility-first
- **[shadcn/ui](https://ui.shadcn.com/)** — Componentes UI acessíveis e customizáveis
- **[SWR](https://swr.vercel.app/)** — Data fetching com cache e revalidação
- **[Zod](https://zod.dev/)** — Validação de schemas
- **[jsonwebtoken](https://github.com/auth0/node-jsonwebtoken)** — Sessões JWT
- **[Framer Motion](https://www.framer.com/motion/)** — Animações
- **[Lucide Icons](https://lucide.dev/)** — Ícones
- **[Sonner](https://sonner.emilkowal.ski/)** — Notificações toast

---

## 📦 Pré-requisitos

- **Node.js** >= 18.17
- **Yarn** (recomendado) ou npm
- Uma instância do **Meilisearch** em execução (v1.0+)
- A **Master Key** do seu Meilisearch

---

## 🚀 Instalação

### 1. Clonar o repositório

```bash
git clone https://github.com/SEU_USUARIO/meilisearch-manager.git
cd meilisearch-manager
```

### 2. Instalar dependências

```bash
yarn install
```

### 3. Configurar variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto com o conteúdo:

```env
# Endereço do Meilisearch (host + porta)
MEILISEARCH_HOST=127.0.0.1
MEILISEARCH_PORT=7700

# Master Key do Meilisearch
MEILISEARCH_MASTER_KEY=sua_master_key_super_secreta

# Secret para assinar os JWTs de sessão (use algo com 32+ caracteres aleatórios)
SESSION_SECRET=troque-isto-por-uma-string-longa-e-aleatoria
```

> ⚠️ **Importante**: Gere um `SESSION_SECRET` forte com:
> ```bash
> openssl rand -base64 48
> ```

### 4. Rodar em desenvolvimento

```bash
yarn dev
```

Acesse [http://localhost:3000](http://localhost:3000).

### 5. Rodar em produção

```bash
yarn build
yarn start
```

---

## 🌐 Deploy no Laravel Forge

O Meilisearch Manager foi pensado para rodar tranquilo em servidores gerenciados via Laravel Forge. Veja o passo a passo:

### 1. Criar um novo site no Forge

- No painel do Forge, crie um novo site do tipo **"Static HTML / Node.js"**.
- Aponte o domínio/subdomínio desejado (ex.: `meili.seudominio.com`).
- Configure o **Web Directory** como `/public` (temporário, ajustaremos).

### 2. Instalar Node.js no servidor

Se ainda não tiver:

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g yarn pm2
```

### 3. Criar o site no Forge

Ao criar o site escolha:

- **Mode**: `Node.js server` (**NÃO** "Static site")
- **Frontend package manager**: `Yarn`
- **Web directory**: `/` (padrão)

### 4. Customizar o Deploy Script

No painel do Forge, vá em **Sites → seu-site → Apps → Deploy Script** e substitua pelo script abaixo:

```bash
cd $FORGE_SITE_PATH

# Atualiza o código
git pull origin $FORGE_SITE_BRANCH

# Instala dependências (sem --frozen-lockfile pra tolerar atualizações)
yarn install --production=false

# Build de produção do Next.js
yarn build

# Reinicia (ou inicia) o app via PM2
pm2 reload meilisearch-manager --update-env || \
pm2 start "yarn start" --name meilisearch-manager --cwd $FORGE_SITE_PATH

pm2 save
```

### 5. Configurar variáveis de ambiente

Crie o arquivo `.env` na raiz do site no servidor:

```env
MEILISEARCH_HOST=127.0.0.1
MEILISEARCH_PORT=7700
MEILISEARCH_MASTER_KEY=sua_master_key
SESSION_SECRET=sua_session_secret_forte
NODE_ENV=production
```

### 5. Configurar Nginx como proxy reverso

No Forge, edite a configuração Nginx do site para fazer proxy reverso para o Node.js (porta 3000 por padrão):

```nginx
location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_cache_bypass $http_upgrade;
}
```

### 6. Habilitar SSL

No Forge, ative o certificado **Let's Encrypt** para seu domínio. **NÃO** exponha o painel sem HTTPS.

### 7. Garanta que o Meilisearch está em `127.0.0.1`

Para segurança máxima, configure o Meilisearch para escutar **apenas em localhost**, para que ninguém consiga acessá-lo diretamente pela internet. A única forma de acessá-lo será via o Meilisearch Manager (ou outras apps no mesmo servidor).

No arquivo de configuração/serviço do Meilisearch:

```bash
MEILI_HTTP_ADDR=127.0.0.1:7700
```

---

## 🔐 Segurança

A segurança foi priorizada em cada camada da aplicação:

### Autenticação
- **Master Key nunca vai ao cliente**: validada apenas no servidor via proxy reverso.
- **Comparação com `timingSafeEqual`**: previne timing attacks.
- **Validação dupla**: o login confere a key com `env` local *e* com a API do Meilisearch.
- **Sessões JWT (HS256)**: armazenadas em cookies `httpOnly`, `sameSite=lax`, `secure` em produção.
- **TTL de 8 horas**: sessões expiram automaticamente.

### Camada HTTP
- **Middleware global** redireciona usuários não autenticados.
- **CSP (Content Security Policy)** restritiva.
- **Headers de segurança**: `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`.
- **Rate limiting in-memory** (token bucket) por IP em todas as rotas sensíveis:
  - Login: **8 req/min**
  - Leitura (GET): **60 req/min**
  - Escrita (POST/DELETE): **20–30 req/min**
  - Busca: **120 req/min**

### Validação de Entrada
- **Zod schemas** validam todo request body.
- **Sanitização de UIDs**: caracteres perigosos são rejeitados antes de chegar ao Meilisearch.
- **Tamanho máximo de payload**: 10.000 documentos por batch.

### Tratamento de Erros
- Erros internos **nunca** vazam para o cliente — apenas mensagens genéricas.
- Logs server-side para auditoria.

### Recomendações adicionais

- ✅ **Sempre rode atrás de HTTPS** (Let's Encrypt via Forge).
- ✅ **Configure o Meilisearch para ouvir apenas em `127.0.0.1`**.
- ✅ **Restrinja o acesso ao painel por IP** via firewall/Nginx se possível.
- ✅ **Rotacione sua `MEILISEARCH_MASTER_KEY` periodicamente**.
- ✅ **Use `SESSION_SECRET` único por instância** (nunca reutilize).
- ❌ **Nunca** commite o arquivo `.env` no Git.

---

## 📁 Estrutura do Projeto

```
meilisearch-manager/
├── app/
│   ├── (app)/                   # Rotas autenticadas
│   │   ├── page.tsx             # Dashboard
│   │   ├── keys/                # API Keys
│   │   ├── indexes/             # Índices + documentos
│   │   └── search/              # Teste de busca
│   ├── api/                     # API routes (proxy seguro)
│   │   ├── auth/                # login/logout/me
│   │   ├── meilisearch/         # overview
│   │   ├── keys/                # CRUD de API keys
│   │   └── indexes/             # CRUD de índices, docs e search
│   ├── login/                   # Página de login
│   └── layout.tsx               # Root layout
├── components/
│   ├── app/                     # Sidebar, StatCard, EmptyState, etc.
│   ├── layouts/                 # AppShell, AuthLayout, PageHeader
│   └── ui/                      # shadcn/ui components
├── lib/
│   ├── env.ts                   # Variáveis de ambiente
│   ├── meilisearch.ts           # Cliente server-side do Meilisearch
│   ├── session.ts               # JWT session management
│   ├── rate-limit.ts            # Token bucket in-memory
│   └── api-utils.ts             # withApi, sanitizers, helpers
├── middleware.ts                # Auth redirects + security headers
├── package.json
├── yarn.lock
└── .env                         # (não commitar)
```

---

## 🤝 Contribuindo

Contribuições são super bem-vindas! 💜

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/MinhaFeature`)
3. Commit suas mudanças (`git commit -m 'feat: adiciona MinhaFeature'`)
4. Push para a branch (`git push origin feature/MinhaFeature`)
5. Abra um Pull Request

### Ideias para contribuir

- [ ] Configurações avançadas de índice (ranking rules, typo tolerance, faceting)
- [ ] Gerenciamento de sinônimos e stop words
- [ ] Importação em lote (CSV, JSON)
- [ ] Edição inline de documentos
- [ ] Monitoramento detalhado de tasks
- [ ] Logs de auditoria
- [ ] Suporte a múltiplas instâncias de Meilisearch
- [ ] Internacionalização (i18n)
- [ ] Testes automatizados (Jest/Playwright)

---

## 🐛 Reportando Bugs

Encontrou um problema? [Abra uma issue](../../issues/new) com:

- Descrição clara do problema
- Passos para reproduzir
- Comportamento esperado vs. atual
- Versão do Meilisearch e Node.js
- Screenshots, se aplicável

---

## 📜 Licença

Distribuído sob a licença **MIT**. Veja [`LICENSE`](./LICENSE) para mais informações.

---

## 👤 Autor

Desenvolvido com ❤️ por **[Seu Nome]**

- GitHub: [@SEU_USUARIO](https://github.com/SEU_USUARIO)
- Twitter: [@SEU_TWITTER](https://twitter.com/SEU_TWITTER)
- LinkedIn: [Seu Nome](https://linkedin.com/in/SEU_LINKEDIN)

---

## 🙏 Agradecimentos

- [Meilisearch](https://www.meilisearch.com/) pelo incrível motor de busca open-source
- [Vercel](https://vercel.com/) pelo Next.js
- [shadcn](https://ui.shadcn.com/) pelos componentes UI
- Toda a comunidade open-source 💙

---

<div align="center">

**Se este projeto te ajudou, considere dar uma ⭐ no repositório!**

</div>
