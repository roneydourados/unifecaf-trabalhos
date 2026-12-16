import { getDb } from "@/lib/db";

type Ctx = { params: Promise<{ id: string }> };

/** GET /api/conversations/:id – mensagens de uma conversa */
export async function GET(_req: Request, { params }: Ctx) {
  const { id } = await params;
  const db = getDb();
  const conversation = db
    .prepare("SELECT id, title, summary, created_at AS createdAt FROM conversations WHERE id = ?")
    .get(id);
  if (!conversation) return Response.json({ error: "Conversa não encontrada." }, { status: 404 });

  const messages = (
    db
      .prepare(
        `SELECT id, role, content, agent, model, sources, feedback, created_at AS createdAt
         FROM messages WHERE conversation_id = ? ORDER BY id`,
      )
      .all(id) as { sources: string | null }[]
  ).map((m) => ({ ...m, sources: m.sources ? JSON.parse(m.sources) : [] }));

  return Response.json({ conversation, messages });
}

/** PATCH /api/conversations/:id – renomeia */
export async function PATCH(req: Request, { params }: Ctx) {
  const { id } = await params;
  const { title } = (await req.json().catch(() => ({}))) as { title?: string };
  if (!title?.trim()) return Response.json({ error: "Título inválido." }, { status: 400 });
  getDb().prepare("UPDATE conversations SET title = ? WHERE id = ?").run(title.trim().slice(0, 120), id);
  return Response.json({ ok: true });
}

/** DELETE /api/conversations/:id */
export async function DELETE(_req: Request, { params }: Ctx) {
  const { id } = await params;
  getDb().prepare("DELETE FROM conversations WHERE id = ?").run(id);
  return Response.json({ ok: true });
}
