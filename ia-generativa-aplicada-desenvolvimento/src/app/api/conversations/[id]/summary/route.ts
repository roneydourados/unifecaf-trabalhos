import { getDb } from "@/lib/db";
import { generateGemini } from "@/lib/gemini";

type Ctx = { params: Promise<{ id: string }> };

/** POST /api/conversations/:id/summary – gera um resumo com recomendações */
export async function POST(_req: Request, { params }: Ctx) {
  const { id } = await params;
  const db = getDb();
  const messages = db
    .prepare("SELECT role, content FROM messages WHERE conversation_id = ? ORDER BY id")
    .all(id) as { role: string; content: string }[];
  if (!messages.length) return Response.json({ error: "Conversa vazia." }, { status: 400 });

  const transcript = messages
    .map((m) => `${m.role === "user" ? "Colaborador" : "GaleAI"}: ${m.content}`)
    .join("\n\n")
    .slice(-12000);

  try {
    const { text, model } = await generateGemini({
      operation: "summary",
      system:
        "Você resume atendimentos do GaleAI, assistente corporativo. Responda em português do Brasil, em Markdown, com as seções: **Resumo** (2 a 4 frases), **Pontos principais** (lista curta) e **Próximos passos recomendados** (lista de ações práticas para o colaborador). Não invente informações que não estejam na conversa.",
      history: [{ role: "user", content: `Resuma a conversa abaixo:\n\n${transcript}` }],
      temperature: 0.2,
      maxOutputTokens: 1024,
    });
    db.prepare("UPDATE conversations SET summary = ? WHERE id = ?").run(text, id);
    return Response.json({ summary: text, model });
  } catch (err) {
    console.error("[summary]", err);
    return Response.json(
      { error: "Não foi possível gerar o resumo agora. Tente novamente em instantes." },
      { status: 503 },
    );
  }
}
