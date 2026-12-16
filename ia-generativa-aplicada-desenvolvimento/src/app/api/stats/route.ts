import { connection } from "next/server";
import { getDb } from "@/lib/db";
import { modelChain } from "@/lib/gemini";

/** GET /api/stats – indicadores de uso do copiloto */
export async function GET() {
  await connection();
  const db = getDb();
  const one = <T,>(sql: string) => db.prepare(sql).get() as T;

  return Response.json({
    documents: one<{ n: number }>("SELECT COUNT(*) AS n FROM documents").n,
    chunks: one<{ n: number }>("SELECT COUNT(*) AS n FROM chunks").n,
    indexedChunks: one<{ n: number }>("SELECT COUNT(*) AS n FROM chunks WHERE embedding IS NOT NULL").n,
    conversations: one<{ n: number }>("SELECT COUNT(*) AS n FROM conversations").n,
    questions: one<{ n: number }>("SELECT COUNT(*) AS n FROM messages WHERE role = 'user'").n,
    positiveFeedback: one<{ n: number }>("SELECT COUNT(*) AS n FROM messages WHERE feedback = 1").n,
    negativeFeedback: one<{ n: number }>("SELECT COUNT(*) AS n FROM messages WHERE feedback = -1").n,
    byAgent: db
      .prepare(
        "SELECT agent, COUNT(*) AS n FROM messages WHERE role = 'assistant' AND agent IS NOT NULL GROUP BY agent ORDER BY n DESC",
      )
      .all(),
    byModel: db
      .prepare(
        `SELECT model, COUNT(*) AS calls, SUM(success) AS ok,
                CAST(AVG(CASE WHEN success = 1 THEN latency_ms END) AS INTEGER) AS avgLatencyMs
         FROM ai_usage WHERE operation != 'embedding' GROUP BY model ORDER BY calls DESC`,
      )
      .all(),
    modelChain: modelChain(),
  });
}
