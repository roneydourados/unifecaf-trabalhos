"use client";

import { useEffect, useState } from "react";
import { Activity, Bot, Cpu, MessagesSquare, ThumbsDown, ThumbsUp } from "lucide-react";

type Stats = {
  documents: number;
  chunks: number;
  indexedChunks: number;
  conversations: number;
  questions: number;
  positiveFeedback: number;
  negativeFeedback: number;
  byAgent: { agent: string; n: number }[];
  byModel: { model: string; calls: number; ok: number; avgLatencyMs: number | null }[];
  modelChain: string[];
};

const AGENT_LABEL: Record<string, string> = {
  RH: "🧑‍💼 Pessoas (RH)",
  TI: "💻 TI",
  Financeiro: "💰 Financeiro",
  Compliance: "⚖️ Compliance",
  Geral: "✨ Geral",
};

export function DashboardView() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    fetch("/api/stats", { cache: "no-store" })
      .then((r) => r.json())
      .then(setStats);
  }, []);

  const maxAgent = Math.max(1, ...(stats?.byAgent.map((a) => a.n) ?? [1]));

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        <h1 className="text-3xl font-extrabold tracking-tight">Painel de uso da IA</h1>
        <p className="mt-1.5 max-w-xl text-sm text-muted">
          Indicadores gravados no SQLite: perguntas, agentes acionados, feedback dos colaboradores e
          chamadas aos modelos Gemini (governança e observabilidade da IA).
        </p>

        {!stats ? (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 animate-pulse rounded-xl bg-hover" />
            ))}
          </div>
        ) : (
          <>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Card icon={MessagesSquare} label="Conversas" value={stats.conversations} />
              <Card icon={Activity} label="Perguntas" value={stats.questions} />
              <Card icon={ThumbsUp} label="Respostas úteis" value={stats.positiveFeedback} />
              <Card icon={ThumbsDown} label="Não ajudaram" value={stats.negativeFeedback} />
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <section className="rounded-xl border border-line bg-surface p-5">
                <h2 className="flex items-center gap-2 text-sm font-semibold">
                  <Bot className="size-4 text-accent-text" /> Agentes especializados acionados
                </h2>
                <ul className="mt-4 space-y-3">
                  {stats.byAgent.length === 0 && <li className="text-sm text-subtle">Nenhuma pergunta ainda.</li>}
                  {stats.byAgent.map((a) => (
                    <li key={a.agent}>
                      <div className="mb-1 flex justify-between text-xs">
                        <span>{AGENT_LABEL[a.agent] ?? a.agent}</span>
                        <span className="text-muted">{a.n}</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-hover">
                        <div className="h-full rounded-full bg-accent" style={{ width: `${(a.n / maxAgent) * 100}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-xl border border-line bg-surface p-5">
                <h2 className="flex items-center gap-2 text-sm font-semibold">
                  <Cpu className="size-4 text-accent-text" /> Chamadas aos modelos Gemini
                </h2>
                <p className="mt-1 text-xs text-subtle">
                  Ordem de fallback: {stats.modelChain.join(" → ")}
                </p>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="text-subtle">
                      <tr>
                        <th className="py-1.5 font-medium">Modelo</th>
                        <th className="py-1.5 font-medium">Chamadas</th>
                        <th className="py-1.5 font-medium">Sucesso</th>
                        <th className="py-1.5 font-medium">Latência média</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.byModel.length === 0 && (
                        <tr>
                          <td colSpan={4} className="py-2 text-subtle">Sem chamadas ainda.</td>
                        </tr>
                      )}
                      {stats.byModel.map((m) => (
                        <tr key={m.model} className="border-t border-line">
                          <td className="py-2 font-mono">{m.model}</td>
                          <td className="py-2">{m.calls}</td>
                          <td className="py-2">{Math.round((m.ok / m.calls) * 100)}%</td>
                          <td className="py-2">{m.avgLatencyMs ? `${(m.avgLatencyMs / 1000).toFixed(1)} s` : "–"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>

            <p className="mt-6 text-xs text-subtle">
              Base de conhecimento: {stats.documents} documentos · {stats.chunks} trechos ·{" "}
              {stats.indexedChunks} com embeddings.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

function Card({ icon: Icon, label, value }: { icon: typeof Activity; label: string; value: number }) {
  return (
    <div className="rounded-xl border border-line bg-surface px-4 py-3.5">
      <Icon className="size-4 text-subtle" />
      <p className="mt-2 text-2xl font-bold tracking-tight">{value}</p>
      <p className="text-xs text-muted">{label}</p>
    </div>
  );
}
