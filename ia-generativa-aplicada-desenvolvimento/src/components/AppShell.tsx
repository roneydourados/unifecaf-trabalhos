"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Sidebar } from "./Sidebar";
import { LogoMark, Wordmark } from "./Logo";
import { Menu, SquarePen } from "lucide-react";
import Link from "next/link";

export type ConversationItem = {
  id: string;
  title: string;
  updatedAt: string;
  messageCount: number;
};

type ShellContext = {
  conversations: ConversationItem[];
  refreshConversations: () => Promise<void>;
  activeId: string | null;
  setActiveId: (id: string | null) => void;
  /** incrementado para pedir ao chat que comece uma nova conversa */
  newChatSignal: number;
  startNewChat: () => void;
};

const Ctx = createContext<ShellContext | null>(null);

export function useShell() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useShell fora do AppShell");
  return ctx;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [activeId, setActiveIdState] = useState<string | null>(null);
  const [newChatSignal, setNewChatSignal] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const refreshConversations = useCallback(async () => {
    const res = await fetch("/api/conversations", { cache: "no-store" });
    if (res.ok) setConversations(await res.json());
  }, []);

  useEffect(() => {
    // Restaura a conversa aberta a partir da URL (?c=<id>)
    // eslint-disable-next-line react-hooks/set-state-in-effect -- busca assíncrona (setState só após o fetch)
    void refreshConversations().then(() => {
      const id = new URLSearchParams(window.location.search).get("c");
      if (id) setActiveIdState(id);
    });
  }, [refreshConversations]);

  const setActiveId = useCallback((id: string | null) => {
    setActiveIdState(id);
    setMobileOpen(false);
    if (window.location.pathname === "/") {
      const url = id ? `/?c=${id}` : "/";
      window.history.replaceState(null, "", url);
    }
  }, []);

  const startNewChat = useCallback(() => {
    setActiveId(null);
    setNewChatSignal((n) => n + 1);
  }, [setActiveId]);

  return (
    <Ctx.Provider
      value={{ conversations, refreshConversations, activeId, setActiveId, newChatSignal, startNewChat }}
    >
      <div className="flex h-dvh overflow-hidden">
        {/* Fundo escuro do menu no celular */}
        <div
          className={`fixed inset-0 z-30 bg-black/30 backdrop-blur-[1px] transition-opacity md:hidden ${
            mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
          onClick={() => setMobileOpen(false)}
        />
        <Sidebar
          mobileOpen={mobileOpen}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((c) => !c)}
          onClose={() => setMobileOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Cabeçalho do celular */}
          <header className="flex items-center justify-between border-b border-line px-3 py-2 md:hidden">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-muted hover:bg-hover"
              aria-label="Abrir menu"
            >
              <Menu className="size-5" />
            </button>
            <div className="flex items-center gap-2">
              <LogoMark className="size-7" /> <Wordmark className="text-lg" />
            </div>
            <Link
              href="/"
              onClick={(e) => {
                if (window.location.pathname === "/") {
                  e.preventDefault();
                  startNewChat();
                }
              }}
              className="rounded-lg p-2 text-muted hover:bg-hover"
              aria-label="Nova conversa"
            >
              <SquarePen className="size-5" />
            </Link>
          </header>
          <main className="min-h-0 flex-1">{children}</main>
        </div>
      </div>
    </Ctx.Provider>
  );
}
