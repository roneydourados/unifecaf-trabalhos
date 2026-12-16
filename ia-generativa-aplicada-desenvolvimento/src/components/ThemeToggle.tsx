"use client";

import { Moon, Sun } from "lucide-react";

/** Alterna entre tema claro e escuro (mesmo comportamento do site da Galecode) */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const toggle = () => {
    const dark = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("galeai-theme", dark ? "dark" : "light");
  };
  return (
    <button
      onClick={toggle}
      className={`rounded-lg border border-line p-2 text-muted transition-colors hover:bg-hover hover:text-fg ${className}`}
      aria-label="Alternar tema claro/escuro"
      title="Alternar tema"
    >
      <Moon className="size-4 dark:hidden" />
      <Sun className="hidden size-4 dark:block" />
    </button>
  );
}
