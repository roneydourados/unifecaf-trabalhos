import { getDb } from "@/lib/db";

type Ctx = { params: Promise<{ id: string }> };

/** DELETE /api/documents/:id – remove o documento e seus trechos */
export async function DELETE(_req: Request, { params }: Ctx) {
  const { id } = await params;
  getDb().prepare("DELETE FROM documents WHERE id = ?").run(Number(id));
  return Response.json({ ok: true });
}
