import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { seedDocuments } from "./knowledge-seed";
import { chunkText } from "./chunking";

/**
 * Banco de dados SQLite da aplicação.
 * Guarda a base de conhecimento (documentos + trechos/embeddings),
 * o histórico de conversas, as mensagens, feedbacks e o log de uso da IA.
 */

const DB_PATH =
  process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "galeai.db");

const globalForDb = globalThis as unknown as { __copilotoDb?: Database.Database };

function createDb() {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  db.exec(`
    CREATE TABLE IF NOT EXISTS documents (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      title       TEXT NOT NULL,
      category    TEXT NOT NULL DEFAULT 'Geral',
      source      TEXT,
      content     TEXT NOT NULL,
      created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS chunks (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      document_id INTEGER NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
      position    INTEGER NOT NULL,
      content     TEXT NOT NULL,
      embedding   TEXT            -- vetor JSON gerado pelo gemini-embedding-001
    );
    CREATE INDEX IF NOT EXISTS idx_chunks_document ON chunks(document_id);

    CREATE TABLE IF NOT EXISTS conversations (
      id          TEXT PRIMARY KEY,
      title       TEXT NOT NULL,
      summary     TEXT,
      created_at  TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS messages (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
      role            TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
      content         TEXT NOT NULL,
      agent           TEXT,
      model           TEXT,
      sources         TEXT,       -- JSON com os documentos citados
      feedback        INTEGER,    -- 1 = útil, -1 = não útil
      created_at      TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id);

    CREATE TABLE IF NOT EXISTS users (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      google_sub    TEXT NOT NULL UNIQUE,
      email         TEXT NOT NULL,
      name          TEXT NOT NULL,
      picture       TEXT,
      created_at    TEXT NOT NULL DEFAULT (datetime('now')),
      last_login_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS ai_usage (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      operation     TEXT NOT NULL,   -- chat | summary | embedding
      model         TEXT NOT NULL,
      input_tokens  INTEGER,
      output_tokens INTEGER,
      latency_ms    INTEGER,
      success       INTEGER NOT NULL DEFAULT 1,
      error         TEXT,
      created_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  seed(db);
  return db;
}

function seed(db: Database.Database) {
  const { count } = db.prepare("SELECT COUNT(*) AS count FROM documents").get() as {
    count: number;
  };
  if (count > 0) return;

  const insertDoc = db.prepare(
    "INSERT INTO documents (title, category, source, content) VALUES (?, ?, ?, ?)",
  );
  const insertChunk = db.prepare(
    "INSERT INTO chunks (document_id, position, content) VALUES (?, ?, ?)",
  );

  db.transaction(() => {
    for (const doc of seedDocuments) {
      const { lastInsertRowid } = insertDoc.run(
        doc.title,
        doc.category,
        doc.source,
        doc.content,
      );
      chunkText(doc.content).forEach((chunk, i) =>
        insertChunk.run(lastInsertRowid, i, chunk),
      );
    }
  })();
}

export function getDb() {
  if (!globalForDb.__copilotoDb) globalForDb.__copilotoDb = createDb();
  return globalForDb.__copilotoDb;
}

export function logUsage(entry: {
  operation: string;
  model: string;
  inputTokens?: number;
  outputTokens?: number;
  latencyMs?: number;
  success?: boolean;
  error?: string;
}) {
  getDb()
    .prepare(
      `INSERT INTO ai_usage (operation, model, input_tokens, output_tokens, latency_ms, success, error)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      entry.operation,
      entry.model,
      entry.inputTokens ?? null,
      entry.outputTokens ?? null,
      entry.latencyMs ?? null,
      entry.success === false ? 0 : 1,
      entry.error ?? null,
    );
}

/** Registra (ou atualiza) o usuário que fez login com o Google */
export function upsertUser(user: { sub: string; email: string; name: string; picture?: string }) {
  getDb()
    .prepare(
      `INSERT INTO users (google_sub, email, name, picture) VALUES (?, ?, ?, ?)
       ON CONFLICT(google_sub) DO UPDATE SET
         email = excluded.email, name = excluded.name, picture = excluded.picture,
         last_login_at = datetime('now')`
    )
    .run(user.sub, user.email, user.name, user.picture ?? null);
}
