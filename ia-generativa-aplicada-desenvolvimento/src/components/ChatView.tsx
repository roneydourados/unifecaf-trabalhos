"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  Copy,
  FileText,
  Laptop,
  Plane,
  Receipt,
  ShieldCheck,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Umbrella,
  X,
  AlertCircle,
  RotateCcw,
} from "lucide-react";
import { useShell } from "./AppShell";
import { Composer } from "./Composer";
import { Markdown } from "./Markdown";
import { LogoMark } from "./Logo";

type Source = {
  ref: number;
  documentId: number;
  title: string;
  category: string;
  source: string | null;
  score: number;
};

type Agent = { id: string; name: string; emoji: string };

type Message = {
  id?: number;
  role: "user" | "assistant";
  content: string;
  agent?: Agent | null;
  model?: string | null;
  sources?: Source[];
  feedback?: number | null;
  streaming?: boolean;
  error?: string;
};

const AGENTS: Record<string, Agent> = {
  RH: { id: "RH", name: "Especialista de Pessoas (RH)", emoji: "🧑‍💼" },
  TI: { id: "TI", name: "Especialista de TI", emoji: "💻" },
  Financeiro: { id: "Financeiro", name: "Especialista Financeiro", emoji: "💰" },
  Compliance: { id: "Compliance", name: "Especialista de Compliance", emoji: "⚖️" },
  Geral: { id: "Geral", name: "GaleAI Geral", emoji: "✨" },
};

const SUGGESTIONS = [
  { icon: Umbrella, label: "Férias", prompt: "Como faço para solicitar férias? Posso dividir em mais de um período?" },
  { icon: Laptop, label: "VPN", prompt: "A VPN não conecta no meu notebook. O que devo fazer?" },
  { icon: Receipt, label: "Reembolso", prompt: "Qual o limite de reembolso de refeição em viagem e como peço?" },
  { icon: ShieldCheck, label: "IA e LGPD", prompt: "Posso colar dados de clientes no ChatGPT para analisar uma planilha?" },
  { icon: Plane, label: "Viagens", prompt: "Com quantos dias de antecedência preciso pedir uma viagem internacional?" },
  { icon: FileText, label: "Benefícios", prompt: "Quais benefícios de saúde eu tenho e como incluo um dependente?" },
];

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Bom dia";
  if (h < 18) return "Boa tarde";
  return "Boa noite";
}

export function ChatView() {
  const { user, activeId, setActiveId, newChatSignal, refreshConversations } = useShell();
  const firstName = user?.name.split(" ")[0] ?? "";
  const [messages, setMessages] = useState<Message[]>([]);
  const [title, setTitle] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [phase, setPhase] = useState<"searching" | "writing" | null>(null);
  const [summary, setSummary] = useState<{ open: boolean; text: string | null; loading: boolean; error?: string }>({
    open: false,
    text: null,
    loading: false,
  });
  const [hello, setHello] = useState("Olá");

  const abortRef = useRef<AbortController | null>(null);
  const skipLoadRef = useRef<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);

  useEffect(() => setHello(greeting()), []);

  // Carrega a conversa selecionada no histórico
  useEffect(() => {
    if (!activeId) return;
    if (skipLoadRef.current === activeId) {
      skipLoadRef.current = null;
      return;
    }
    let cancelled = false;
    (async () => {
      const res = await fetch(`/api/conversations/${activeId}`, { cache: "no-store" });
      if (cancelled) return;
      if (!res.ok) {
        setActiveId(null);
        return;
      }
      const data = await res.json();
      setTitle(data.conversation.title);
      setSummary({ open: false, text: data.conversation.summary, loading: false });
      setMessages(
        data.messages.map((m: Message & { agent: string | null }) => ({
          ...m,
          agent: m.agent ? AGENTS[m.agent] ?? null : null,
        })),
      );
      stickToBottom.current = true;
    })();
    return () => {
      cancelled = true;
    };
  }, [activeId, setActiveId]);

  // Nova conversa
  useEffect(() => {
    abortRef.current?.abort();
    setMessages([]);
    setTitle(null);
    setInput("");
    setSummary({ open: false, text: null, loading: false });
  }, [newChatSignal]);

  // Rolagem automática durante o streaming
  useEffect(() => {
    const el = scrollRef.current;
    if (el && stickToBottom.current) el.scrollTop = el.scrollHeight;
  }, [messages, phase]);

  const updateLast = (fn: (m: Message) => Message) =>
    setMessages((prev) => {
      const copy = [...prev];
      copy[copy.length - 1] = fn(copy[copy.length - 1]);
      return copy;
    });

  const send = useCallback(
    async (text: string) => {
      const question = text.trim();
      if (!question || busy) return;
      setInput("");
      setBusy(true);
      setPhase("searching");
      stickToBottom.current = true;
      setMessages((prev) => [
        ...prev,
        { role: "user", content: question },
        { role: "assistant", content: "", streaming: true },
      ]);

      const controller = new AbortController();
      abortRef.current = controller;
      let conversationId = activeId;

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ conversationId: activeId, message: question }),
          signal: controller.signal,
        });
        if (!res.ok || !res.body) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error ?? "Falha ao enviar a pergunta.");
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let idx: number;
          while ((idx = buffer.indexOf("\n")) !== -1) {
            const line = buffer.slice(0, idx).trim();
            buffer = buffer.slice(idx + 1);
            if (!line) continue;
            const event = JSON.parse(line);
            if (event.type === "meta") {
              if (event.conversationId !== conversationId) {
                conversationId = event.conversationId;
                skipLoadRef.current = event.conversationId;
                setActiveId(event.conversationId);
                setTitle(question.length > 60 ? `${question.slice(0, 57)}…` : question);
                void refreshConversations();
              }
              updateLast((m) => ({ ...m, agent: event.agent, sources: event.sources }));
              setPhase("writing");
            } else if (event.type === "model") {
              updateLast((m) => ({ ...m, model: event.model }));
            } else if (event.type === "delta") {
              updateLast((m) => ({ ...m, content: m.content + event.text }));
            } else if (event.type === "done") {
              updateLast((m) => ({ ...m, id: event.messageId, sources: event.sources, streaming: false }));
            } else if (event.type === "error") {
              updateLast((m) => ({ ...m, streaming: false, error: event.error }));
            }
          }
        }
      } catch (err) {
        if ((err as Error).name === "AbortError") {
          updateLast((m) => ({ ...m, streaming: false, content: m.content || "_Resposta interrompida._" }));
        } else {
          updateLast((m) => ({ ...m, streaming: false, error: (err as Error).message }));
        }
      } finally {
        updateLast((m) => ({ ...m, streaming: false }));
        setBusy(false);
        setPhase(null);
        abortRef.current = null;
        void refreshConversations();
      }
    },
    [activeId, busy, refreshConversations, setActiveId],
  );

  const retry = () => {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    if (!lastUser) return;
    setMessages((prev) => prev.slice(0, -2));
    void send(lastUser.content);
  };

  const summarize = async () => {
    if (!activeId) return;
    setSummary((s) => ({ ...s, open: true, loading: true, error: undefined }));
    const res = await fetch(`/api/conversations/${activeId}/summary`, { method: "POST" });
    const data = await res.json().catch(() => ({}));
    setSummary({
      open: true,
      loading: false,
      text: res.ok ? data.summary : null,
      error: res.ok ? undefined : data.error ?? "Erro ao gerar resumo.",
    });
  };

  const empty = messages.length === 0;

  if (empty) {
    return (
      <div className="relative flex h-full flex-col items-center justify-center overflow-y-auto px-4 py-10">
        <div className="hero-glow pointer-events-none absolute inset-0" />
        <div className="relative w-full max-w-2xl animate-fade-up">
          <div className="mb-5 flex justify-center">
            <span className="flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-muted">
              <LogoMark className="size-4" /> GaleAI · Assistente corporativo
              <span className="size-1.5 rounded-full bg-cyan" />
            </span>
          </div>
          <h1 className="mb-2 text-center text-4xl font-extrabold tracking-tight text-fg sm:text-5xl">
            {hello}
            {firstName && (
              <>
                , <span className="text-accent">{firstName}</span>
              </>
            )}
          </h1>
          <p className="mb-8 text-center text-sm text-muted sm:text-base">
            Pergunte sobre políticas, benefícios, TI e processos da empresa.
          </p>
          <Composer value={input} onChange={setInput} onSubmit={() => send(input)} busy={busy} autoFocus />
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {SUGGESTIONS.map(({ icon: Icon, label, prompt }) => (
              <button
                key={label}
                onClick={() => send(prompt)}
                title={prompt}
                className="flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-sm text-muted transition-colors hover:border-accent/50 hover:text-fg"
              >
                <Icon className="size-3.5 text-accent-text" />
                {label}
              </button>
            ))}
          </div>
          <p className="mt-8 text-center text-xs text-subtle">
            Respostas geradas pelo Google Gemini a partir de {"  "}
            <a href="/conhecimento" className="underline underline-offset-2 hover:text-muted">
              documentos internos
            </a>{" "}
            da NovaTech, com agentes especializados por área.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-full flex-col">
      {/* Cabeçalho da conversa */}
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <h2 className="min-w-0 truncate text-sm font-medium text-fg">{title}</h2>
        <button
          onClick={summary.text ? () => setSummary((s) => ({ ...s, open: true })) : summarize}
          disabled={busy || !activeId}
          className="flex shrink-0 items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-muted transition-colors hover:bg-hover hover:text-fg disabled:opacity-40"
        >
          <Sparkles className="size-3.5 text-accent-text" />
          <span className="hidden sm:inline">{summary.text ? "Ver resumo" : "Resumir conversa"}</span>
          <span className="sm:hidden">Resumo</span>
        </button>
      </div>

      <div
        ref={scrollRef}
        onScroll={(e) => {
          const el = e.currentTarget;
          stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        }}
        className="min-h-0 flex-1 overflow-y-auto"
      >
        <div className="mx-auto w-full max-w-3xl space-y-6 px-4 pt-4 pb-8 sm:px-6">
          {messages.map((m, i) =>
            m.role === "user" ? (
              <div key={i} className="flex justify-end animate-fade-up">
                <div className="max-w-[85%] rounded-2xl bg-user px-4 py-2.5 text-[15px] leading-relaxed whitespace-pre-wrap">
                  {m.content}
                </div>
              </div>
            ) : (
              <AssistantMessage
                key={i}
                message={m}
                phase={i === messages.length - 1 ? phase : null}
                onRetry={i === messages.length - 1 ? retry : undefined}
              />
            ),
          )}
        </div>
      </div>

      <div className="mx-auto w-full max-w-3xl px-3 pb-3 sm:px-6 sm:pb-4">
        <Composer
          value={input}
          onChange={setInput}
          onSubmit={() => send(input)}
          onStop={() => abortRef.current?.abort()}
          busy={busy}
          placeholder="Responder ao GaleAI…"
        />
        <p className="mt-2 text-center text-[11px] text-subtle">
          O GaleAI pode cometer erros. Confirme informações importantes com a área responsável.
        </p>
      </div>

      {summary.open && (
        <SummaryModal
          loading={summary.loading}
          text={summary.text}
          error={summary.error}
          onClose={() => setSummary((s) => ({ ...s, open: false }))}
          onRegenerate={summarize}
        />
      )}
    </div>
  );
}

function AssistantMessage({
  message: m,
  phase,
  onRetry,
}: {
  message: Message;
  phase: "searching" | "writing" | null;
  onRetry?: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<number | null>(m.feedback ?? null);

  const sendFeedback = async (value: number) => {
    if (!m.id) return;
    const next = feedback === value ? 0 : value;
    setFeedback(next || null);
    await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messageId: m.id, value: next }),
    });
  };

  const waiting = m.streaming && !m.content;

  return (
    <div className="group flex gap-3 animate-fade-up sm:gap-4">
      <div className="mt-0.5 shrink-0">
        <LogoMark className={`size-7 ${m.streaming ? "animate-pulse" : ""}`} />
      </div>
      <div className="min-w-0 flex-1">
        {m.agent && (
          <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent-text">
            <span>{m.agent.emoji}</span>
            {m.agent.name}
          </div>
        )}

        {waiting && (
          <p className="py-1 text-sm text-muted">
            {phase === "searching" ? "Consultando a base de conhecimento…" : "Pensando na melhor resposta…"}
          </p>
        )}

        {m.content && <Markdown streaming={m.streaming}>{m.content}</Markdown>}

        {m.error && (
          <div className="mt-2 flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/5 px-3 py-2.5 text-sm text-red-700 dark:text-red-300">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <div className="flex-1">{m.error}</div>
            {onRetry && (
              <button onClick={onRetry} className="flex items-center gap-1 text-xs font-medium underline-offset-2 hover:underline">
                <RotateCcw className="size-3" /> Tentar de novo
              </button>
            )}
          </div>
        )}

        {!m.streaming && !!m.sources?.length && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {groupSources(m.sources).map((s) => (
              <a
                key={s.documentId}
                href={`/conhecimento#doc-${s.documentId}`}
                title={`${s.source ?? ""} · relevância ${(s.score * 100).toFixed(0)}%`}
                className="flex max-w-full items-center gap-1.5 rounded-lg border border-line bg-surface px-2 py-1 text-xs text-muted transition-colors hover:border-accent/50 hover:text-fg"
              >
                <span className="flex h-4 min-w-4 shrink-0 items-center justify-center rounded bg-accent-soft px-1 font-mono text-[10px] font-semibold text-accent-text">
                  {s.refs.join(",")}
                </span>
                <span className="truncate">{s.title}</span>
                <span className="shrink-0 text-subtle">· {s.category}</span>
              </a>
            ))}
          </div>
        )}

        {!m.streaming && m.content && !m.error && (
          <div className="mt-2 flex items-center gap-0.5 text-subtle opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100">
            <IconButton
              label={copied ? "Copiado" : "Copiar"}
              onClick={async () => {
                await navigator.clipboard.writeText(m.content);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
            >
              {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            </IconButton>
            {m.id && (
              <>
                <IconButton label="Resposta útil" active={feedback === 1} onClick={() => sendFeedback(1)}>
                  <ThumbsUp className="size-3.5" />
                </IconButton>
                <IconButton label="Resposta não ajudou" active={feedback === -1} onClick={() => sendFeedback(-1)}>
                  <ThumbsDown className="size-3.5" />
                </IconButton>
              </>
            )}
            {m.model && <span className="ml-2 text-[11px]">{m.model}</span>}
          </div>
        )}
      </div>
    </div>
  );
}

/** Agrupa trechos do mesmo documento em um único chip de fonte */
function groupSources(sources: Source[]) {
  const map = new Map<number, Source & { refs: number[] }>();
  for (const s of sources) {
    const existing = map.get(s.documentId);
    if (existing) {
      existing.refs.push(s.ref);
      existing.score = Math.max(existing.score, s.score);
    } else map.set(s.documentId, { ...s, refs: [s.ref] });
  }
  return [...map.values()];
}

function IconButton({
  children,
  label,
  onClick,
  active,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`rounded-md p-1.5 transition-colors hover:bg-hover hover:text-fg ${active ? "text-accent-text" : ""}`}
    >
      {children}
    </button>
  );
}

function SummaryModal({
  loading,
  text,
  error,
  onClose,
  onRegenerate,
}: {
  loading: boolean;
  text: string | null;
  error?: string;
  onClose: () => void;
  onRegenerate: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 p-0 sm:items-center sm:p-6" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[85dvh] w-full max-w-xl animate-fade-up overflow-y-auto rounded-t-2xl border border-line bg-bg p-5 shadow-2xl sm:rounded-2xl sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-xl font-bold tracking-tight">
            <Sparkles className="size-5 text-accent-text" /> Resumo e recomendações
          </h3>
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted hover:bg-hover" aria-label="Fechar">
            <X className="size-4" />
          </button>
        </div>
        {loading && (
          <div className="space-y-2.5 py-2">
            {[90, 75, 82, 60].map((w) => (
              <div key={w} className="h-3.5 animate-pulse rounded bg-hover" style={{ width: `${w}%` }} />
            ))}
          </div>
        )}
        {!loading && error && <p className="text-sm text-red-600">{error}</p>}
        {!loading && text && <Markdown>{text}</Markdown>}
        {!loading && (
          <div className="mt-5 flex justify-end">
            <button
              onClick={onRegenerate}
              className="flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-muted hover:bg-hover hover:text-fg"
            >
              <RotateCcw className="size-3.5" /> Gerar novamente
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
