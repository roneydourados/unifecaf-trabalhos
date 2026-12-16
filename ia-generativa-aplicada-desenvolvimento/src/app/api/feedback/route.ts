import { getDb } from "@/lib/db";

/** POST /api/feedback – registra se a resposta foi útil (1) ou não (-1) */
export async function POST(req: Request) {
  const { messageId, value } = (await req.json().catch(() => ({}))) as {
    messageId?: number;
    value?: number;
  };
  if (!messageId || ![1, -1, 0].includes(value ?? NaN))
    return Response.json({ error: "Dados inválidos." }, { status: 400 });
  getDb()
    .prepare("UPDATE messages SET feedback = ? WHERE id = ? AND role = 'assistant'")
    .run(value === 0 ? null : value, messageId);
  return Response.json({ ok: true });
}
