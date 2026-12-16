"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  BookOpen,
  MessageSquare,
  PanelLeft,
  Plus,
  Trash2,
  X,
  BarChart3,
  LogOut,
} from "lucide-react";
import { useShell } from "./AppShell";
import { LogoMark, Wordmark } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

export function Sidebar({
  mobileOpen,
  collapsed,
  onToggleCollapse,
  onClose,
}: {
  mobileOpen: boolean;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onClose: () => void;
}) {
  const { user, conversations, activeId, setActiveId, startNewChat, refreshConversations } = useShell();
  const initials = (user?.name ?? "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
  const pathname = usePathname();
  const router = useRouter();
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const openConversation = (id: string) => {
    setActiveId(id);
    if (pathname !== "/") router.push(`/?c=${id}`);
  };

  const newChat = () => {
    startNewChat();
    if (pathname !== "/") router.push("/");
    onClose();
  };

  const remove = async (id: string) => {
    await fetch(`/api/conversations/${id}`, { method: "DELETE" });
    setConfirmId(null);
    if (activeId === id) startNewChat();
    await refreshConversations();
  };

  const navItem = (href: string, label: string, Icon: typeof BookOpen) => (
    <Link
      href={href}
      onClick={onClose}
      title={label}
      className={`flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm transition-colors ${
        pathname === href ? "bg-hover font-medium text-accent-text" : "text-muted hover:bg-hover hover:text-fg"
      }`}
    >
      <Icon className="size-4 shrink-0" />
      {!collapsed && <span className="truncate">{label}</span>}
    </Link>
  );

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-line bg-sidebar transition-[transform,width] duration-200 md:static md:translate-x-0 ${
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      } ${collapsed ? "md:w-16" : "md:w-72"}`}
    >
      <div className="flex items-center justify-between px-3 pt-3 pb-2">
        {!collapsed && (
          <Link href="/" onClick={newChat} className="flex items-center gap-2 px-1.5">
            <LogoMark className="size-8" />
            <Wordmark />
            <span className="rounded-md border border-line px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-muted">
              NovaTech
            </span>
          </Link>
        )}
        <button
          onClick={onToggleCollapse}
          className="hidden rounded-lg p-2 text-muted hover:bg-hover hover:text-fg md:block"
          aria-label="Recolher menu"
        >
          <PanelLeft className="size-4" />
        </button>
        <button onClick={onClose} className="rounded-lg p-2 text-muted hover:bg-hover md:hidden" aria-label="Fechar menu">
          <X className="size-4" />
        </button>
      </div>

      <div className="space-y-0.5 px-2">
        <button
          onClick={newChat}
          title="Nova conversa"
          className="group flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium text-fg hover:bg-hover"
        >
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent text-[#04130b] transition-transform group-hover:scale-105">
            <Plus className="size-4" />
          </span>
          {!collapsed && "Nova conversa"}
        </button>
        {navItem("/conhecimento", "Base de conhecimento", BookOpen)}
        {navItem("/painel", "Painel de uso da IA", BarChart3)}
      </div>

      {!collapsed && (
        <div className="mt-4 min-h-0 flex-1 overflow-y-auto px-2 pb-3">
          <p className="px-2.5 pb-1.5 text-xs font-medium text-subtle">Recentes</p>
          {conversations.length === 0 && (
            <p className="px-2.5 py-2 text-xs text-subtle">Suas conversas aparecem aqui.</p>
          )}
          <ul className="space-y-0.5">
            {conversations.map((c) => (
              <li key={c.id} className="group relative">
                <button
                  onClick={() => openConversation(c.id)}
                  className={`flex w-full items-center gap-2 rounded-lg py-1.5 pr-8 pl-2.5 text-left text-sm transition-colors ${
                    activeId === c.id && pathname === "/"
                      ? "bg-hover text-fg"
                      : "text-muted hover:bg-hover hover:text-fg"
                  }`}
                >
                  <MessageSquare className="size-3.5 shrink-0 opacity-60" />
                  <span className="truncate">{c.title}</span>
                </button>
                {confirmId === c.id ? (
                  <div className="absolute inset-y-0 right-1 flex items-center gap-1 bg-hover pl-1">
                    <button onClick={() => remove(c.id)} className="rounded px-1.5 py-0.5 text-xs font-medium text-red-600 hover:bg-red-500/10">
                      Excluir
                    </button>
                    <button onClick={() => setConfirmId(null)} className="rounded px-1 text-xs text-muted">
                      <X className="size-3" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmId(c.id)}
                    className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded p-1 text-subtle opacity-0 hover:text-red-600 group-hover:opacity-100 focus:opacity-100 max-md:opacity-60"
                    aria-label="Excluir conversa"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
      {collapsed && <div className="flex-1" />}

      <div className="border-t border-line p-3">
        <div className={`flex items-center gap-3 px-1 ${collapsed ? "flex-col" : ""}`}>
          {user?.picture ? (
            // eslint-disable-next-line @next/next/no-img-element -- foto do Google (domínio externo)
            <img
              src={user.picture}
              alt=""
              referrerPolicy="no-referrer"
              className="size-8 shrink-0 rounded-full object-cover"
            />
          ) : (
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-fg text-sm font-medium text-bg">
              {initials}
            </div>
          )}
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{user?.name ?? "…"}</p>
              <p className="truncate text-xs text-subtle" title={user?.email}>
                {user?.email ?? "Colaborador · NovaTech"}
              </p>
            </div>
          )}
          <ThemeToggle />
          <form action="/auth/logout" method="post">
            <button
              type="submit"
              title="Sair"
              aria-label="Sair"
              className="flex size-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-hover hover:text-red-600"
            >
              <LogOut className="size-4" />
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
