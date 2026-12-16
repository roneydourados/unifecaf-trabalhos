"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { BookOpen, Loader2, ShieldCheck, Sparkles, TriangleAlert } from "lucide-react";
import { LogoMark, Wordmark } from "./Logo";
import { GoogleLogo } from "./GoogleLogo";
import { ThemeToggle } from "./ThemeToggle";

const MESSAGES: Record<string, string> = {
  expirada: "Sua sessão expirou após 24 horas. Entre novamente com sua conta Google.",
  cancelado: "O login com o Google foi cancelado.",
  invalido: "Não foi possível validar o login com o Google. Tente novamente.",
  google: "O Google retornou um erro durante o login. Tente novamente.",
  config: "O login com Google não está configurado no servidor (variáveis OAUTH_GOOGLE_*).",
};

const FEATURES = [
  { icon: Sparkles, text: "Respostas em linguagem natural com o Google Gemini" },
  { icon: BookOpen, text: "Baseadas nas políticas e manuais oficiais da empresa" },
  { icon: ShieldCheck, text: "Acesso restrito a colaboradores autenticados" },
];

export function LoginView() {
  const params = useSearchParams();
  const [loading, setLoading] = useState(false);
  const notice = params.get("expirada") ? MESSAGES.expirada : MESSAGES[params.get("erro") ?? ""];

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-4 py-10">
      <div className="hero-glow pointer-events-none absolute inset-0" />
      <ThemeToggle className="absolute top-4 right-4" />

      <div className="relative w-full max-w-md animate-fade-up">
        <div className="mb-6 flex flex-col items-center gap-3">
          <LogoMark className="size-16" />
          <Wordmark className="text-3xl" />
          <span className="flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-muted">
            Assistente corporativo · NovaTech
            <span className="size-1.5 rounded-full bg-cyan" />
          </span>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm sm:p-8">
          <h1 className="text-center text-2xl font-extrabold tracking-tight text-fg sm:text-3xl">
            Boas-vindas ao <span className="text-accent">GaleAI</span>
          </h1>
          <p className="mt-2 text-center text-sm text-muted">
            Seu copiloto para tirar dúvidas sobre políticas, benefícios, TI e processos da empresa.
          </p>

          <ul className="my-6 space-y-2.5">
            {FEATURES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2.5 text-sm text-fg">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-accent/10">
                  <Icon className="size-4 text-accent-text" />
                </span>
                {text}
              </li>
            ))}
          </ul>

          {notice && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-fg"
            >
              <TriangleAlert className="mt-0.5 size-4 shrink-0 text-amber-500" />
              {notice}
            </div>
          )}

          <a
            href="/auth/google"
            onClick={() => setLoading(true)}
            aria-disabled={loading}
            className={`flex w-full items-center justify-center gap-3 rounded-xl border border-[#dadce0] bg-white px-4 py-3 text-sm font-medium text-[#1f1f1f] shadow-sm transition-colors hover:bg-[#f8f9fa] focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none ${
              loading ? "pointer-events-none opacity-70" : ""
            }`}
          >
            {loading ? <Loader2 className="size-5 animate-spin text-[#5f6368]" /> : <GoogleLogo />}
            Entrar com o Google
          </a>

          <p className="mt-4 text-center text-xs text-subtle">
            Use sua conta Google para entrar. A sessão vale por 24 horas.
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-subtle">
          GaleAI · Projeto acadêmico UniFECAF · Dados da NovaTech são fictícios
        </p>
      </div>
    </main>
  );
}
