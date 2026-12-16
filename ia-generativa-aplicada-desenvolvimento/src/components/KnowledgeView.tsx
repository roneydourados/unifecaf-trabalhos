"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronDown, Database, Plus, Search, Trash2, Upload, X, CheckCircle2, Clock } from "lucide-react";
import { Markdown } from "./Markdown";

type Doc = {
  id: number;
  title: string;
  category: string;
  source: string | null;
  content: string;
  createdAt: string;
  chunkCount: number;
  indexedCount: number;
};

const CATEGORIES = ["RH", "TI", "Financeiro", "Compliance", "Geral"];
const CATEGORY_STYLE: Record<string, string> = {
  RH: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  TI: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
  Financeiro: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  Compliance: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  Geral: "bg-stone-500/10 text-stone-700 dark:text-stone-300",
};

export function KnowledgeView() {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [openId, setOpenId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/documents", { cache: "no-store" });
    if (res.ok) setDocs(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- busca assíncrona (setState só após o fetch)
    void load().then(() => {
      const hash = window.location.hash.match(/^#doc-(\d+)$/);
      if (hash) setOpenId(Number(hash[1]));
    });
  }, [load]);

  useEffect(() => {
    if (openId && !loading) document.getElementById(`doc-${openId}`)?.scrollIntoView({ block: "center" });
  }, [openId, loading]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return docs.filter(
      (d) =>
        (!category || d.category === category) &&
        (!q || d.title.toLowerCase().includes(q) || d.content.toLowerCase().includes(q)),
    );
  }, [docs, query, category]);

  const totalChunks = docs.reduce((s, d) => s + d.chunkCount, 0);
  const indexed = docs.reduce((s, d) => s + d.indexedCount, 0);

  const remove = async (id: number) => {
    if (!confirm("Remover este documento da base de conhecimento?")) return;
    await fetch(`/api/documents/${id}`, { method: "DELETE" });
    await load();
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Base de conhecimento</h1>
            <p className="mt-1.5 max-w-xl text-sm text-muted">
              Documentos internos que o GaleAI consulta para responder. Cada documento é dividido em
              trechos e transformado em embeddings (Gemini) para a busca semântica.
            </p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-fg px-3.5 py-2 text-sm font-medium text-bg transition-opacity hover:opacity-85"
          >
            <Plus className="size-4" /> Adicionar documento
          </button>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3">
          <Stat label="Documentos" value={docs.length} />
          <Stat label="Trechos (chunks)" value={totalChunks} />
          <Stat label="Indexados com embeddings" value={`${indexed}/${totalChunks}`} />
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="flex flex-1 items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2">
            <Search className="size-4 text-subtle" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filtrar documentos…"
              className="w-full bg-transparent text-sm outline-none placeholder:text-subtle"
            />
          </label>
          <div className="flex flex-wrap gap-1.5">
            {[null, ...CATEGORIES].map((c) => (
              <button
                key={c ?? "todas"}
                onClick={() => setCategory(c)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  category === c ? "bg-fg text-bg" : "border border-line text-muted hover:bg-hover"
                }`}
              >
                {c ?? "Todas"}
              </button>
            ))}
          </div>
        </div>

        <ul className="mt-4 space-y-2">
          {loading &&
            [1, 2, 3].map((i) => <li key={i} className="h-16 animate-pulse rounded-xl bg-hover" />)}
          {!loading && filtered.length === 0 && (
            <li className="rounded-xl border border-dashed border-line py-10 text-center text-sm text-muted">
              Nenhum documento encontrado.
            </li>
          )}
          {filtered.map((d) => {
            const open = openId === d.id;
            return (
              <li key={d.id} id={`doc-${d.id}`} className="overflow-hidden rounded-xl border border-line bg-surface">
                <div className="flex items-center gap-3 px-4 py-3">
                  <button onClick={() => setOpenId(open ? null : d.id)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                    <span className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold ${CATEGORY_STYLE[d.category] ?? CATEGORY_STYLE.Geral}`}>
                      {d.category}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">{d.title}</span>
                      <span className="block truncate text-xs text-subtle">{d.source}</span>
                    </span>
                  </button>
                  <span
                    className="hidden items-center gap-1 text-xs text-subtle sm:flex"
                    title={`${d.indexedCount} de ${d.chunkCount} trechos com embeddings`}
                  >
                    {d.indexedCount === d.chunkCount ? (
                      <CheckCircle2 className="size-3.5 text-emerald-600" />
                    ) : (
                      <Clock className="size-3.5" />
                    )}
                    {d.chunkCount} trechos
                  </span>
                  <button onClick={() => remove(d.id)} className="rounded-md p-1.5 text-subtle hover:bg-hover hover:text-red-600" aria-label="Remover documento">
                    <Trash2 className="size-4" />
                  </button>
                  <button onClick={() => setOpenId(open ? null : d.id)} className="rounded-md p-1.5 text-subtle hover:bg-hover" aria-label="Ver conteúdo">
                    <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
                  </button>
                </div>
                {open && (
                  <div className="border-t border-line bg-bg px-5 py-4">
                    <Markdown>{d.content}</Markdown>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {showForm && <DocumentForm onClose={() => setShowForm(false)} onSaved={load} />}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-xl border border-line bg-surface px-4 py-3">
      <p className="text-2xl font-bold tracking-tight">{value}</p>
      <p className="mt-0.5 text-xs text-muted">{label}</p>
    </div>
  );
}

function DocumentForm({ onClose, onSaved }: { onClose: () => void; onSaved: () => Promise<void> }) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Geral");
  const [source, setSource] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadFile = async (file: File) => {
    const text = await file.text();
    setContent(text);
    if (!title) setTitle(file.name.replace(/\.(md|txt|markdown)$/i, ""));
    if (!source) setSource(file.name);
  };

  const save = async () => {
    setSaving(true);
    setError(null);
    const res = await fetch("/api/documents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, category, source, content }),
    });
    setSaving(false);
    if (!res.ok) {
      setError((await res.json().catch(() => ({}))).error ?? "Erro ao salvar.");
      return;
    }
    await onSaved();
    onClose();
  };

  const field = "w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-subtle";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 sm:items-center sm:p-6" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="max-h-[92dvh] w-full max-w-2xl animate-fade-up overflow-y-auto rounded-t-2xl border border-line bg-bg p-5 shadow-2xl sm:rounded-2xl sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-xl font-bold tracking-tight">
            <Database className="size-5 text-accent-text" /> Novo documento
          </h3>
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted hover:bg-hover" aria-label="Fechar">
            <X className="size-4" />
          </button>
        </div>
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-[1fr_160px]">
            <input className={field} placeholder="Título (ex.: Política de Estacionamento)" value={title} onChange={(e) => setTitle(e.target.value)} />
            <select className={field} value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <input className={field} placeholder="Fonte (ex.: Manual do Colaborador – Cap. 5)" value={source} onChange={(e) => setSource(e.target.value)} />
          <textarea
            className={`${field} min-h-56 font-mono text-[13px]`}
            placeholder="Cole aqui o conteúdo (texto ou Markdown)…"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <label className="flex cursor-pointer items-center gap-2 text-xs text-muted hover:text-fg">
            <Upload className="size-3.5" /> ou carregar arquivo .txt / .md
            <input type="file" accept=".txt,.md,.markdown,text/plain,text/markdown" className="hidden" onChange={(e) => e.target.files?.[0] && loadFile(e.target.files[0])} />
          </label>
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onClose} className="rounded-lg px-3.5 py-2 text-sm text-muted hover:bg-hover">
            Cancelar
          </button>
          <button
            onClick={save}
            disabled={saving || !title.trim() || !content.trim()}
            className="rounded-lg bg-accent px-3.5 py-2 text-sm font-semibold text-[#04130b] hover:bg-accent-hover disabled:opacity-40"
          >
            {saving ? "Indexando…" : "Salvar e indexar"}
          </button>
        </div>
      </div>
    </div>
  );
}
