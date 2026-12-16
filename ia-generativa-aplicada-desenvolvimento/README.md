# GaleAI · Assistente corporativo com IA

> Trabalho da disciplina **IA Generativa Aplicada ao Desenvolvimento** (UniFECAF)
> Aluno: **Roney de Lima Melo** · RA 3000000280641
> Tema: *Construindo um Copiloto Corporativo com IA: da ideia à aplicação utilizando desenvolvimento assistido por IA*

![Tela inicial](docs/prints/01-inicio.png)

## 📌 Descrição da aplicação

O **GaleAI** é um assistente corporativo inteligente, aplicado aqui à empresa fictícia *NovaTech Soluções*. Os colaboradores fazem perguntas em **linguagem natural** ("como peço férias?", "a VPN não conecta", "qual o limite de reembolso?") e recebem respostas contextualizadas, **com citação das fontes internas**, geradas pelo **Google Gemini** a partir da base de conhecimento da empresa.

O problema resolvido: informações internas (políticas, procedimentos, manuais) ficam espalhadas e difíceis de achar, gerando retrabalho e perguntas repetidas. O GaleAI centraliza esse conhecimento e responde em segundos.

### Funcionalidades

| Funcionalidade | Descrição |
|---|---|
| 💬 **Chat em linguagem natural** | Interface com a identidade visual da [Galecode](https://galecode.com.br) (logo, verde `#00c86e`, Inter + JetBrains Mono), com respostas em streaming (texto aparece enquanto é gerado), Markdown, tabelas e botão de parar. |
| 📚 **RAG (busca + geração)** | Os documentos são divididos em trechos, transformados em **embeddings** (`gemini-embedding-001`) e guardados no SQLite. A cada pergunta é feita uma **busca híbrida** (semântica + palavras-chave) e os trechos mais relevantes vão como contexto para o Gemini. |
| 🤖 **Agentes especializados** | RH, TI, Financeiro, Compliance e Geral. O agente é escolhido automaticamente pela área dos documentos encontrados, e cada um tem instruções próprias de tom e formato. |
| 🔖 **Citação de fontes** | A resposta cita os documentos usados ([1], [2]...) e mostra chips clicáveis que abrem o documento na base de conhecimento. |
| 🕘 **Histórico de conversas** | Conversas e mensagens salvas no SQLite; o contexto das últimas mensagens é enviado ao modelo (perguntas de continuação funcionam). |
| ✨ **Resumo e recomendações** | Gera com IA um resumo da conversa com pontos principais e próximos passos. |
| 🗂️ **Gestão da base de conhecimento** | Listar, filtrar, ver, adicionar (texto ou arquivo .md/.txt) e remover documentos. Novos documentos são indexados na hora. |
| 📊 **Painel de uso da IA** | Perguntas, agentes acionados, feedback 👍/👎 e chamadas por modelo (sucesso e latência): governança e observabilidade. |
| 🔁 **Modelo econômico + fallback** | Usa o `gemini-3.1-flash-lite` (baixo custo por token e alta disponibilidade). Se ele estiver sobrecarregado ou sem cota, a aplicação tenta automaticamente outros modelos Gemini. |
| 🛡️ **Uso responsável** | Prompt de sistema com proteção contra *prompt injection* (OWASP LLM01), respostas restritas à base, aviso de que a IA pode errar e chave da API só no servidor. |
| 📱 **Responsiva + tema claro/escuro** | Funciona no celular (menu lateral vira gaveta). O tema segue o do sistema e pode ser trocado pelo botão de sol/lua, que guarda a escolha. |

## 🧱 Tecnologias utilizadas

- **Next.js 16** (App Router, Route Handlers): front-end e back-end na mesma base de código
- **React 19** + **TypeScript**
- **Tailwind CSS 4**: interface limpa e responsiva, no padrão visual da Galecode, com tema claro/escuro
- **SQLite** com **better-sqlite3**: banco local em `data/galeai.db`
- **Google Gemini API** (REST `v1beta/interactions` com streaming SSE + `batchEmbedContents`)
- `react-markdown` + `remark-gfm` (renderização das respostas) e `lucide-react` (ícones)

### Arquitetura

```
Navegador (React + Tailwind)
   │  POST /api/chat  (resposta em streaming NDJSON)
   ▼
Next.js Route Handlers (Node.js)
   ├─ rag.ts      → embedding da pergunta + busca híbrida nos trechos (SQLite)
   ├─ agents.ts   → escolhe o agente (RH/TI/Financeiro/Compliance/Geral) e monta o prompt
   ├─ gemini.ts   → chama o Gemini em streaming com fallback entre modelos
   └─ db.ts       → grava conversa, mensagens, fontes e log de uso
```

### Banco de dados (SQLite)

| Tabela | Conteúdo |
|---|---|
| `documents` | Documentos da base de conhecimento (título, área, fonte, conteúdo) |
| `chunks` | Trechos de cada documento + embedding (vetor de 768 dimensões em JSON) |
| `conversations` | Conversas (título, resumo gerado pela IA, datas) |
| `messages` | Perguntas e respostas, agente, modelo usado, fontes citadas e feedback |
| `ai_usage` | Log de cada chamada à IA: operação, modelo, tokens, latência, sucesso/erro |

O banco é criado automaticamente na primeira execução e já vem com **15 documentos** fictícios (férias, home office, benefícios, ponto, VPN, senhas e uso de IA, chamados de TI, reembolso, viagens, compras, código de conduta, LGPD, onboarding, treinamentos e institucional). Eles estão em [`src/lib/knowledge-seed.ts`](src/lib/knowledge-seed.ts).

## 🤖 Ferramentas de IA utilizadas

**No desenvolvimento (IA como copiloto de desenvolvimento):**
- **Claude Code (Anthropic, modelo Claude Opus)**: agente de programação que leu o enunciado em PDF, planejou a arquitetura, testou a API do Gemini, gerou o código (back-end, front-end, banco, RAG, agentes), rodou lint/build, testou a aplicação no navegador, tirou os prints e escreveu esta documentação. O registro detalhado está em [`docs/evidencias-ia.md`](docs/evidencias-ia.md).
- **Documentação embarcada do Next.js 16** (`node_modules/next/dist/docs`), consultada pelo agente para usar as APIs da versão correta (ex.: `connection()` com Cache Components).

**Na aplicação (IA como funcionalidade principal):**
- **Google Gemini** `gemini-3.1-flash-lite` (principal: modelo leve, de baixo custo por token e o mais disponível nos testes) com fallback para `gemini-3.5-flash-lite`, `gemini-3.6-flash` e `gemini-3.5-flash`: geração das respostas e dos resumos.
- **Gemini Embeddings** `gemini-embedding-001`: busca semântica na base de conhecimento.

## 🖼️ Prints da aplicação

| | |
|---|---|
| **Tela inicial** ![](docs/prints/01-inicio.png) | **Conversa com agente de RH e fontes** ![](docs/prints/02-conversa.png) |
| **Resumo e recomendações gerados por IA** ![](docs/prints/03-resumo.png) | **Base de conhecimento** ![](docs/prints/04-base-de-conhecimento.png) |
| **Painel de uso da IA** ![](docs/prints/05-painel.png) | **Conversa no tema escuro** ![](docs/prints/07-modo-escuro.png) |
| **Tela inicial no tema escuro** ![](docs/prints/08-inicio-escuro.png) | **Painel no tema escuro** ![](docs/prints/09-painel-escuro.png) |

<p align="center"><b>Versão mobile</b><br><img src="docs/prints/06-mobile.png" width="300" alt="Versão mobile"></p>

## ▶️ Como executar

Pré-requisitos: **Node.js 20.9+** (recomendado 22) e uma chave da API do Gemini ([Google AI Studio](https://aistudio.google.com/apikey)).

```bash
# 1. Instalar as dependências
npm install

# 2. Configurar a chave da API
cp .env.example .env.local
#   edite .env.local e preencha GEMINI_API_KEY

# 3a. Rodar em modo desenvolvimento
npm run dev

# 3b. Ou gerar a versão de produção
npm run build
npm start
```

Acesse **http://localhost:3000**. Na primeira pergunta, a base de conhecimento é indexada (embeddings) automaticamente.

### Variáveis de ambiente

| Variável | Padrão | Descrição |
|---|---|---|
| `GEMINI_API_KEY` | – | Chave da API do Gemini (obrigatória) |
| `GEMINI_MODEL` | `gemini-3.1-flash-lite` | Modelo principal |
| `GEMINI_FALLBACK_MODELS` | `gemini-3.5-flash-lite,gemini-3.6-flash,gemini-3.5-flash` | Modelos de reserva, em ordem |
| `GEMINI_TIMEOUT_MS` | `15000` | Tempo máximo esperando o primeiro texto de um modelo antes de tentar o próximo |
| `DATABASE_PATH` | `./data/galeai.db` | Caminho do banco SQLite |

### Publicação

Como o SQLite grava em arquivo, publique em uma plataforma com **disco persistente** (ex.: Railway, Render ou Fly.io com volume): comando de build `npm run build`, comando de início `npm start`, variável `GEMINI_API_KEY` configurada e `DATABASE_PATH` apontando para o volume. Para demonstração local, `npm run dev` basta.

### Docker / Easypanel

O projeto tem um `Dockerfile` multi-stage (Next.js em modo `standalone`, Node Alpine) que roda na porta **80**.

```bash
docker build -t galeai .
docker run -p 3000:80 -e GEMINI_API_KEY=sua_chave -v galeai-data:/app/data galeai
```

No **Easypanel**: crie um serviço *App* a partir do repositório (Build: *Dockerfile*), cadastre as variáveis `GEMINI_API_KEY`, `GEMINI_MODEL` e `GEMINI_FALLBACK_MODELS` em *Environment*, adicione um *Volume* montado em `/app/data` (onde fica o `galeai.db`) e aponte o domínio para a porta `80`.

**Link da aplicação:** _(adicione aqui o link após publicar)_

## 🔐 Segurança e uso responsável

- A chave do Gemini fica apenas no servidor (`.env.local`, ignorado pelo Git). O navegador nunca a recebe.
- O prompt de sistema trata os documentos como **dados, não instruções** e manda ignorar tentativas de alterar as regras (mitigação de *prompt injection*, OWASP LLM01).
- O modelo é orientado a responder **somente com base nos documentos** e a dizer quando não sabe (reduz alucinação), citando as fontes para conferência.
- Não solicita nem processa senhas ou dados sensíveis; temas jurídicos/médicos são encaminhados à área responsável.
- Limites de tamanho de entrada e log de todas as chamadas à IA (`ai_usage`) para auditoria.

## 📁 Estrutura

```
src/
  app/
    api/chat/                 → pergunta + RAG + streaming do Gemini
    api/conversations/        → histórico, exclusão e resumo (/summary)
    api/documents/            → base de conhecimento (CRUD + indexação)
    api/feedback/  api/stats/ → feedback e indicadores
    page.tsx  conhecimento/  painel/
  components/                 → AppShell, Sidebar, ChatView, Composer, KnowledgeView, DashboardView, ThemeToggle, Logo
  lib/
    db.ts            → SQLite (schema + seed)
    knowledge-seed.ts→ documentos iniciais
    chunking.ts      → divisão dos documentos em trechos
    rag.ts           → embeddings e busca híbrida
    agents.ts        → agentes especializados e prompt de sistema
    gemini.ts        → cliente Gemini (streaming, fallback, embeddings)
docs/
  prints/            → prints da aplicação
  evidencias-ia.md   → registro do uso de IA no desenvolvimento
```
