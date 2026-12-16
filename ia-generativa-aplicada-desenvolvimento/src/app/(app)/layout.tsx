import { AppShell } from "@/components/AppShell";

/** Área protegida: só é alcançada com sessão válida (ver src/proxy.ts) */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return <AppShell>{children}</AppShell>;
}
