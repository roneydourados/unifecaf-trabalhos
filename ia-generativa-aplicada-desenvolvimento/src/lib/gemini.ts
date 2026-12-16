import { logUsage } from "./db";

/**
 * Cliente da API Gemini (Google AI) usando o endpoint REST "interactions".
 * - Streaming via Server-Sent Events (SSE)
 * - Fallback automático entre modelos quando um deles está sobrecarregado (503)
 *   ou sem cota (429)
 * - Embeddings com gemini-embedding-001 para a busca semântica (RAG)
 */

const API_BASE = "https://generativelanguage.googleapis.com/v1beta";
const EMBEDDING_MODEL = process.env.GEMINI_EMBEDDING_MODEL ?? "gemini-embedding-001";
const EMBEDDING_DIMENSIONS = 768;
const FIRST_BYTE_TIMEOUT_MS = Number(process.env.GEMINI_TIMEOUT_MS ?? 15000);

export type ChatTurn = { role: "user" | "assistant"; content: string };

function apiKey() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY não configurada. Veja o arquivo .env.example.");
  return key;
}

export function modelChain(): string[] {
  const primary = process.env.GEMINI_MODEL ?? "gemini-3.1-flash-lite";
  const fallbacks = (
    process.env.GEMINI_FALLBACK_MODELS ?? "gemini-3.5-flash-lite,gemini-3.6-flash,gemini-3.5-flash"
  )
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);
  return [...new Set([primary, ...fallbacks])];
}

// Modelos que falharam recentemente ficam "em descanso" por um tempo,
// para não fazer o usuário esperar por um modelo indisponível a cada pergunta.
const cooldown = new Map<string, number>();
const COOLDOWN_MS = 5 * 60 * 1000;

function availableModels() {
  const now = Date.now();
  const chain = modelChain();
  const ready = chain.filter((m) => (cooldown.get(m) ?? 0) < now);
  return ready.length ? ready : chain;
}

function toSteps(history: ChatTurn[]) {
  return history.map((turn) => ({
    type: turn.role === "user" ? "user_input" : "model_output",
    content: [{ type: "text", text: turn.content }],
  }));
}

type StreamOptions = {
  system: string;
  history: ChatTurn[];
  temperature?: number;
  maxOutputTokens?: number;
  operation?: string;
};

/**
 * Gera uma resposta em streaming. Retorna o nome do modelo usado e um
 * iterador assíncrono com os pedaços de texto.
 */
export async function streamGemini(
  opts: StreamOptions,
): Promise<{ model: string; stream: AsyncGenerator<string> }> {
  const errors: string[] = [];
  // 1ª rodada: modelos disponíveis; 2ª rodada (após breve pausa): todos os de reserva,
  // pois a sobrecarga do Gemini costuma ser momentânea.
  const attempts = [...availableModels(), "__pause__", ...modelChain().slice(1)];

  for (const model of attempts) {
    if (model === "__pause__") {
      await new Promise((r) => setTimeout(r, 1500));
      continue;
    }
    const started = Date.now();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FIRST_BYTE_TIMEOUT_MS);
    try {
      const res = await fetch(`${API_BASE}/interactions?alt=sse`, {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey() },
        body: JSON.stringify({
          model,
          stream: true,
          system_instruction: opts.system,
          input: toSteps(opts.history),
          generation_config: {
            temperature: opts.temperature ?? 0.3,
            max_output_tokens: opts.maxOutputTokens ?? 2048,
            thinking_level: "low",
          },
        }),
      });

      if (!res.ok || !res.body) {
        const text = await res.text().catch(() => "");
        const msg = `${model}: HTTP ${res.status} ${text.slice(0, 200)}`;
        throw new Error(msg);
      }

      // O Gemini pode aceitar a conexão (HTTP 200) e só depois enviar um erro de
      // "alta demanda" dentro do stream, ou ficar parado. Por isso só
      // confirmamos o modelo depois de receber o primeiro trecho de texto.
      const textStream = parseSse(res.body.getReader(), model, started, opts.operation ?? "chat");
      const first = await textStream.next();
      clearTimeout(timer);
      if (first.done) throw new Error(`${model}: resposta vazia`);

      return {
        model,
        stream: (async function* () {
          yield first.value;
          yield* textStream;
        })(),
      };
    } catch (err) {
      clearTimeout(timer);
      const message =
        err instanceof Error
          ? err.name === "AbortError"
            ? `${model}: tempo esgotado`
            : err.message
          : String(err);
      errors.push(message);
      cooldown.set(model, Date.now() + COOLDOWN_MS);
      logUsage({
        operation: opts.operation ?? "chat",
        model,
        latencyMs: Date.now() - started,
        success: false,
        error: message.slice(0, 300),
      });
      // Tenta o próximo modelo da cadeia de fallback
    }
  }
  throw new Error(`Nenhum modelo Gemini disponível no momento. ${errors.join(" | ")}`);
}

async function* parseSse(
  reader: ReadableStreamDefaultReader<Uint8Array>,
  model: string,
  started: number,
  operation: string,
): AsyncGenerator<string> {
  const decoder = new TextDecoder();
  let buffer = "";
  let yielded = false;
  let inputTokens: number | undefined;
  let outputTokens: number | undefined;

  const handleEvent = (raw: string): string | null => {
    const dataLine = raw
      .split("\n")
      .filter((l) => l.startsWith("data:"))
      .map((l) => l.slice(5).trim())
      .join("");
    if (!dataLine) return null;
    try {
      const data = JSON.parse(dataLine);
      if (data.event_type === "step.delta" && data.delta?.type === "text") {
        return data.delta.text as string;
      }
      if (data.event_type === "interaction.completed") {
        inputTokens = data.interaction?.usage?.total_input_tokens;
        outputTokens = data.interaction?.usage?.total_output_tokens;
      }
      if (data.error) throw new Error(data.error.message ?? "Erro no streaming do Gemini");
    } catch (e) {
      if (e instanceof SyntaxError) return null;
      throw e;
    }
    return null;
  };

  try {
    while (true) {
      let idx: number;
      while ((idx = buffer.indexOf("\n\n")) !== -1) {
        const raw = buffer.slice(0, idx);
        buffer = buffer.slice(idx + 2);
        const text = handleEvent(raw);
        if (text) {
          yielded = true;
          yield text;
        }
      }
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
    }
    if (buffer.trim()) {
      const text = handleEvent(buffer);
      if (text) yield text;
    }
    logUsage({ operation, model, inputTokens, outputTokens, latencyMs: Date.now() - started });
  } catch (err) {
    // Erros antes do primeiro texto são registrados por streamGemini (que tenta outro modelo)
    if (!yielded) throw err;
    logUsage({
      operation,
      model,
      latencyMs: Date.now() - started,
      success: false,
      error: String(err).slice(0, 300),
    });
    throw err;
  }
}

/** Gera uma resposta completa (sem streaming), com o mesmo fallback de modelos. */
export async function generateGemini(opts: StreamOptions) {
  const { model, stream } = await streamGemini(opts);
  let text = "";
  for await (const piece of stream) text += piece;
  return { model, text };
}

/** Gera embeddings em lote. taskType: RETRIEVAL_DOCUMENT ou RETRIEVAL_QUERY. */
export async function embedTexts(
  texts: string[],
  taskType: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY",
): Promise<number[][]> {
  if (!texts.length) return [];
  const started = Date.now();
  const results: number[][] = [];
  // A API aceita até 100 textos por chamada em lote
  for (let i = 0; i < texts.length; i += 100) {
    const batch = texts.slice(i, i + 100);
    const res = await fetch(`${API_BASE}/models/${EMBEDDING_MODEL}:batchEmbedContents`, {
      method: "POST",
      signal: AbortSignal.timeout(30000),
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey() },
      body: JSON.stringify({
        requests: batch.map((text) => ({
          model: `models/${EMBEDDING_MODEL}`,
          content: { parts: [{ text }] },
          taskType,
          outputDimensionality: EMBEDDING_DIMENSIONS,
        })),
      }),
    });
    if (!res.ok) {
      const msg = `embedding HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`;
      logUsage({ operation: "embedding", model: EMBEDDING_MODEL, success: false, error: msg });
      throw new Error(msg);
    }
    const data = (await res.json()) as { embeddings: { values: number[] }[] };
    results.push(...data.embeddings.map((e) => normalize(e.values)));
  }
  logUsage({ operation: "embedding", model: EMBEDDING_MODEL, latencyMs: Date.now() - started });
  return results;
}

function normalize(v: number[]) {
  const norm = Math.sqrt(v.reduce((s, x) => s + x * x, 0)) || 1;
  return v.map((x) => x / norm);
}
