import { randomUUID } from "node:crypto";
import { getDb } from "@/lib/db";
import { retrieve } from "@/lib/rag";
import { agents, buildSystemPrompt, pickAgent } from "@/lib/agents";
import { streamGemini, type ChatTurn } from "@/lib/gemini";

/**
 * POST /api/chat
 * Recebe a pergunta, busca o contexto na base de conhecimento (RAG),
 * escolhe o agente especializado e devolve a resposta do Gemini em streaming
 * (NDJSON: uma linha JSON por evento).
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as {
    conversationId?: string;
    message?: string;
  } | null;

  const message = body?.message?.trim();
  if (!message) return Response.json({ error: "Mensagem vazia." }, { status: 400 });
  if (message.length > 4000)
    return Response.json({ error: "Mensagem muito longa (máx. 4000 caracteres)." }, { status: 400 });

  const db = getDb();
  let conversationId = body?.conversationId;
  const exists =
    conversationId &&
    db.prepare("SELECT 1 FROM conversations WHERE id = ?").get(conversationId);

  if (!exists) {
    conversationId = randomUUID();
    const title = message.length > 60 ? `${message.slice(0, 57).trim()}…` : message;
    db.prepare("INSERT INTO conversations (id, title) VALUES (?, ?)").run(conversationId, title);
  }

  // Histórico recente da conversa (gerenciamento de contexto: últimas 10 mensagens)
  const previous = (
    db
      .prepare(
        "SELECT role, content FROM messages WHERE conversation_id = ? ORDER BY id DESC LIMIT 10",
      )
      .all(conversationId) as ChatTurn[]
  ).reverse();

  db.prepare("INSERT INTO messages (conversation_id, role, content) VALUES (?, 'user', ?)").run(
    conversationId,
    message,
  );
  db.prepare("UPDATE conversations SET updated_at = datetime('now') WHERE id = ?").run(
    conversationId,
  );

  // A busca considera também a pergunta anterior, para entender perguntas de continuação
  const lastUserQuestion = [...previous].reverse().find((m) => m.role === "user")?.content;
  const searchQuery = lastUserQuestion ? `${message}\n(contexto anterior: ${lastUserQuestion})` : message;

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: Record<string, unknown>) =>
        controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));

      try {
        const chunks = await retrieve(searchQuery);
        const agentId = pickAgent(chunks);
        const sources = dedupeSources(chunks);

        send({
          type: "meta",
          conversationId,
          agent: { id: agentId, name: agents[agentId].name, emoji: agents[agentId].emoji },
          sources,
        });

        const { model, stream: textStream } = await streamGemini({
          system: buildSystemPrompt(agentId, chunks),
          history: [...previous, { role: "user", content: message }],
        });
        send({ type: "model", model });

        let answer = "";
        for await (const piece of textStream) {
          answer += piece;
          send({ type: "delta", text: piece });
        }
        if (!answer.trim()) answer = "Desculpe, não consegui gerar uma resposta agora. Tente novamente.";

        // Mantém apenas as fontes realmente citadas na resposta ([1], [2, 3]...)
        const citedRefs = new Set(
          [...answer.matchAll(/\[(\d+(?:\s*[,;]\s*\d+)*)\]/g)].flatMap((m) =>
            m[1].split(/[,;]/).map((n) => Number(n.trim())),
          ),
        );
        const cited = sources.filter((s) => citedRefs.has(s.ref));
        const finalSources = cited.length ? cited : sources.slice(0, 1);

        const { lastInsertRowid } = db
          .prepare(
            `INSERT INTO messages (conversation_id, role, content, agent, model, sources)
             VALUES (?, 'assistant', ?, ?, ?, ?)`,
          )
          .run(conversationId, answer, agentId, model, JSON.stringify(finalSources));

        send({ type: "done", messageId: Number(lastInsertRowid), sources: finalSources });
      } catch (err) {
        console.error("[chat]", err);
        send({
          type: "error",
          error:
            "O serviço de IA está indisponível ou sobrecarregado no momento. Aguarde alguns segundos e tente de novo.",
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
    },
  });
}

function dedupeSources(chunks: Awaited<ReturnType<typeof retrieve>>) {
  // Mantém a numeração [1], [2]... igual à usada no prompt
  return chunks.map((c, i) => ({
    ref: i + 1,
    documentId: c.documentId,
    title: c.title,
    category: c.category,
    source: c.source,
    score: Number(c.score.toFixed(3)),
  }));
}
