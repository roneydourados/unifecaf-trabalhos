import { connection } from "next/server";
import { getDb } from "@/lib/db";
import { chunkText } from "@/lib/chunking";
import { ensureIndexed } from "@/lib/rag";

const CATEGORIES = ["RH", "TI", "Financeiro", "Compliance", "Geral"];

/** GET /api/documents – lista a base de conhecimento */
export async function GET() {
  await connection();
  const rows = getDb()
    .prepare(
      `SELECT d.id, d.title, d.category, d.source, d.content, d.created_at AS createdAt,
              COUNT(c.id) AS chunkCount,
              SUM(CASE WHEN c.embedding IS NOT NULL THEN 1 ELSE 0 END) AS indexedCount
       FROM documents d LEFT JOIN chunks c ON c.document_id = d.id
       GROUP BY d.id ORDER BY d.category, d.title`,
    )
    .all();
  return Response.json(rows);
}

/** POST /api/documents – adiciona um documento e gera os embeddings */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    title?: string;
    category?: string;
    source?: string;
    content?: string;
  };
  const title = body.title?.trim();
  const content = body.content?.trim();
  if (!title || !content)
    return Response.json({ error: "Título e conteúdo são obrigatórios." }, { status: 400 });
  if (content.length > 50000)
    return Response.json({ error: "Documento muito grande (máx. 50.000 caracteres)." }, { status: 400 });

  const category = CATEGORIES.includes(body.category ?? "") ? body.category! : "Geral";
  const text = content.startsWith("# ") ? content : `# ${title}\n\n${content}`;

  const db = getDb();
  const { lastInsertRowid } = db
    .prepare("INSERT INTO documents (title, category, source, content) VALUES (?, ?, ?, ?)")
    .run(title, category, body.source?.trim() || "Adicionado pelo usuário", text);
  const insertChunk = db.prepare(
    "INSERT INTO chunks (document_id, position, content) VALUES (?, ?, ?)",
  );
  chunkText(text).forEach((chunk, i) => insertChunk.run(lastInsertRowid, i, chunk));

  let indexed = true;
  try {
    await ensureIndexed();
  } catch {
    indexed = false; // será indexado na próxima pergunta
  }
  return Response.json({ id: Number(lastInsertRowid), indexed }, { status: 201 });
}
