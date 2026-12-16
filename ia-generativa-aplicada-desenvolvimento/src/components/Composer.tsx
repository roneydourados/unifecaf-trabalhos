"use client";

import { ArrowUp, Square } from "lucide-react";
import { useEffect, useRef } from "react";

export function Composer({
  value,
  onChange,
  onSubmit,
  onStop,
  busy,
  autoFocus,
  placeholder = "Pergunte sobre políticas, benefícios, TI, reembolsos…",
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  onStop?: () => void;
  busy: boolean;
  autoFocus?: boolean;
  placeholder?: string;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);

  // Ajusta a altura do campo conforme o texto
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 220)}px`;
  }, [value]);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!busy && value.trim()) onSubmit();
      }}
      className="rounded-2xl border border-line bg-surface p-2.5 shadow-[0_2px_12px_rgba(0,0,0,0.04)] transition-shadow focus-within:shadow-[0_4px_20px_rgba(0,0,0,0.08)] focus-within:border-accent/60 focus-within:ring-2 focus-within:ring-accent/15"
    >
      <textarea
        ref={ref}
        rows={1}
        value={value}
        autoFocus={autoFocus}
        maxLength={4000}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            if (!busy && value.trim()) onSubmit();
          }
        }}
        placeholder={placeholder}
        aria-label="Sua pergunta"
        className="block max-h-[220px] w-full resize-none bg-transparent px-2 pt-1.5 pb-1 text-[15px] leading-relaxed outline-none placeholder:text-subtle"
      />
      <div className="mt-1 flex items-center justify-between gap-2 pl-2">
        <span className="truncate text-xs text-subtle">
          GaleAI · Gemini + base de conhecimento · Enter envia
        </span>
        {busy ? (
          <button
            type="button"
            onClick={onStop}
            className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-fg text-bg transition-opacity hover:opacity-85"
            aria-label="Parar resposta"
          >
            <Square className="size-3.5 fill-current" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={!value.trim()}
            className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-[#04130b] transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Enviar pergunta"
          >
            <ArrowUp className="size-4" strokeWidth={2.5} />
          </button>
        )}
      </div>
    </form>
  );
}
