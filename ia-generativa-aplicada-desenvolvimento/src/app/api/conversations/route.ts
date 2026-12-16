import { connection } from "next/server";
import { getDb } from "@/lib/db";

/** GET /api/conversations – lista o histórico de conversas */
export async function GET() {
  await connection();
  const rows = getDb()
    .prepare(
      `SELECT c.id, c.title, c.updated_at AS updatedAt,
              (SELECT COUNT(*) FROM messages m WHERE m.conversation_id = c.id) AS messageCount
       FROM conversations c ORDER BY c.updated_at DESC LIMIT 100`,
    )
    .all();
  return Response.json(rows);
}
