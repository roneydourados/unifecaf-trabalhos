# Evidências do uso de IA no desenvolvimento

Este projeto foi construído com o **Claude Code** (agente de programação da Anthropic, modelo Claude Opus) atuando como copiloto de desenvolvimento, em 16/12/2026. Abaixo está o registro das etapas, dos prompts e de como a IA participou de cada uma.

## 1. Prompt inicial (engenharia de prompt)

O aluno entregou ao agente o PDF do enunciado e um prompt com os requisitos:

> "Desenvolva uma aplicação funcional capaz de atuar como um assistente corporativo inteligente. [...] Crie um banco de dados em SQLite para armazenar qualquer informação importante. Para integração direta com a IA use o Gemini [...]. Utilize Next.js para construir uma app full-stack, com back-end e front-end na mesma base de código. Utilize Tailwind CSS para criar uma interface limpa, moderna e bonita, use a interface do próprio Claude como exemplo, a interface deve ser responsiva."

Boas práticas aplicadas no prompt: objetivo claro, restrições técnicas explícitas (stack, banco, provedor de IA), referência visual e o documento de requisitos anexado como **contexto**.

## 2. Etapas executadas pelo agente

| # | Etapa | O que a IA fez |
|---|---|---|
| 1 | Leitura do contexto | Extraiu o texto do PDF e mapeou entregáveis obrigatórios e diferenciais (MCP, agentes, histórico, resumos). |
| 2 | Exploração da API | Testou a API `interactions` do Gemini com `curl`: descobriu que `gemini-4-hydrogen` estava com **alta demanda (503)**, listou os modelos disponíveis, testou streaming SSE, o formato de histórico (`step_list` com `user_input`/`model_output`) e embeddings em lote. |
| 3 | Decisão de arquitetura | Com base nos testes, propôs **RAG com embeddings + busca híbrida**, **fallback entre modelos** e **agentes por área**. |
| 4 | Consulta de documentação | Leu a documentação do Next.js 16 que vem no pacote (o projeto avisa que a versão tem mudanças) e aplicou `connection()` antes das consultas SQLite síncronas, conforme o guia de Cache Components. |
| 5 | Geração de código | Criou o esquema SQLite, a base de conhecimento fictícia, o cliente Gemini com streaming, o RAG, os agentes, as rotas de API e toda a interface em Tailwind. |
| 6 | Qualidade | Rodou `tsc`, `eslint` e `next build`, corrigindo os erros apontados (ex.: regra `react-hooks/set-state-in-effect`, uso de `<Link>`). |
| 7 | Depuração guiada por testes | Percebeu que o Gemini às vezes responde **HTTP 200 e só depois envia o erro de sobrecarga dentro do stream**, ou fica parado. Reescreveu o cliente para só confirmar um modelo após o primeiro trecho de texto, com timeout e segunda rodada de tentativas. Mediu latências reais e reordenou o fallback (flash-lite primeiro, por ser mais rápido). |
| 8 | Ajuste de prompt | Após ver as respostas, ajustou o prompt de sistema ("não se apresente, vá direto à resposta") e passou a exibir apenas as fontes realmente citadas. |
| 9 | Testes de ponta a ponta | Usou o Playwright com Chrome para conversar com o GaleAI pela interface, gerar o resumo e capturar os prints (desktop, mobile e modo escuro). |
| 10 | Documentação | Escreveu o README, este registro e a parte teórica do trabalho. |
| 11 | Troca de modelo | A pedido do aluno, mediu a disponibilidade de 11 modelos Gemini (3 chamadas cada) e trocou o principal para o `gemini-3.1-flash-lite`, mais barato por token e que respondeu todas as chamadas em 1 a 3 s, enquanto o `gemini-4-hydrogen` seguia com erro de alta demanda. |
| 12 | Nova identidade visual | Abriu o site galecode.com.br no navegador, extraiu a logo (SVG), as cores (`#00c86e`, azul-marinho, neutros) e as fontes (Inter e JetBrains Mono) e aplicou na aplicação, renomeada para **GaleAI**, com botão de tema claro/escuro. |
| 13 | Docker | Criou o `Dockerfile` (Next.js `standalone`, Node Alpine, porta 80, volume `/app/data` para o SQLite) a partir de um modelo do aluno, para publicar no Easypanel. |
| 14 | Login com Google | Leu o guia de `proxy.ts` do Next.js 16 e implementou login com Google (OpenID Connect, sem *client secret*), JWT de 24 h em cookie `httpOnly`, bloqueio de todas as rotas sem sessão e tela de boas-vindas. Testou com `curl` os redirecionamentos, o `401` das APIs, token adulterado e token expirado. |

## 3. Gerenciamento de contexto

- **No desenvolvimento:** o agente manteve como contexto o enunciado, os resultados dos testes da API e a documentação da versão exata do framework, evitando código baseado em APIs desatualizadas.
- **Na aplicação:** cada pergunta envia ao modelo (a) o prompt do agente, (b) só os 5 trechos mais relevantes da base (RAG) e (c) as 10 últimas mensagens da conversa, mantendo o contexto pequeno, barato e focado.

## 4. Exemplo de log real de chamadas (tabela `ai_usage`)

Durante os testes, o painel registrou o fallback funcionando: o `gemini-4-hydrogen` (modelo inicial) falhou por alta demanda e a aplicação respondeu com outro modelo sem erro para o usuário. Por isso o modelo principal passou a ser o `gemini-3.1-flash-lite` (ver `docs/prints/05-painel.png`).

## 5. Revisão humana

Todo o código gerado foi revisado e testado (build, lint e testes na interface). A IA acelerou a entrega, mas as decisões finais (requisitos, escolha do provedor de IA, aparência) foram do aluno.
