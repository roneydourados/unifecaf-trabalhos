import { getDb } from "./db";
import { embedTexts } from "./gemini";

/**
 * RAG (Retrieval-Augmented Generation):
 * 1. Os documentos são divididos em trechos e transformados em embeddings.
 * 2. A pergunta do usuário também vira um embedding.
 * 3. Os trechos mais parecidos (similaridade de cosseno) + uma busca por
 *    palavras-chave formam o contexto enviado ao Gemini.
 * Se a API de embeddings estiver indisponível, a busca por palavras-chave
 * continua funcionando sozinha.
 */

export type RetrievedChunk = {
  chunkId: number;
  documentId: number;
  title: string;
  category: string;
  source: string | null;
  content: string;
  score: number;
};

type ChunkRow = {
  id: number;
  document_id: number;
  content: string;
  embedding: string | null;
  title: string;
  category: string;
  source: string | null;
};

const STOPWORDS = new Set(
  "a o as os um uma de da do das dos em no na nos nas por para com sem que e ou se é ao aos à às como qual quais quando onde quem meu minha meus minhas eu voce você posso pode preciso sobre mais muito isso esse essa este esta tem ter ser são foi fazer faço tenho pra pro me te lhe nos qual".split(
    " ",
  ),
);

function normalizeText(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

function tokenize(s: string) {
  return normalizeText(s)
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 2 && !STOPWORDS.has(t));
}

/** Gera embeddings para os trechos que ainda não têm (indexação incremental). */
export async function ensureIndexed() {
  const db = getDb();
  const pending = db
    .prepare("SELECT id, content FROM chunks WHERE embedding IS NULL")
    .all() as { id: number; content: string }[];
  if (!pending.length) return { indexed: 0 };

  const vectors = await embedTexts(
    pending.map((c) => c.content),
    "RETRIEVAL_DOCUMENT",
  );
  const update = db.prepare("UPDATE chunks SET embedding = ? WHERE id = ?");
  db.transaction(() => {
    pending.forEach((c, i) => update.run(JSON.stringify(vectors[i]), c.id));
  })();
  return { indexed: pending.length };
}

export async function retrieve(query: string, k = 5): Promise<RetrievedChunk[]> {
  const db = getDb();

  let queryVector: number[] | null = null;
  try {
    await ensureIndexed();
    [queryVector] = await embedTexts([query], "RETRIEVAL_QUERY");
  } catch (err) {
    console.warn("[rag] embeddings indisponíveis, usando apenas palavras-chave:", err);
  }

  const rows = db
    .prepare(
      `SELECT c.id, c.document_id, c.content, c.embedding, d.title, d.category, d.source
       FROM chunks c JOIN documents d ON d.id = c.document_id`,
    )
    .all() as ChunkRow[];

  const queryTokens = [...new Set(tokenize(query))];

  const scored = rows.map((row) => {
    // Similaridade semântica (os vetores já estão normalizados)
    let semantic = 0;
    if (queryVector && row.embedding) {
      const v = JSON.parse(row.embedding) as number[];
      for (let i = 0; i < v.length; i++) semantic += v[i] * queryVector[i];
    }
    // Busca lexical simples: fração dos termos da pergunta presentes no trecho
    const haystack = normalizeText(`${row.title} ${row.content}`);
    const hits = queryTokens.filter((t) => haystack.includes(t)).length;
    const lexical = queryTokens.length ? hits / queryTokens.length : 0;

    const score = queryVector ? 0.75 * semantic + 0.25 * lexical : lexical;
    return {
      chunkId: row.id,
      documentId: row.document_id,
      title: row.title,
      category: row.category,
      source: row.source,
      content: row.content,
      score,
    };
  });

  scored.sort((a, b) => b.score - a.score);
  const minScore = queryVector ? 0.45 : 0.15;
  return scored.slice(0, k).filter((c) => c.score >= minScore);
}
