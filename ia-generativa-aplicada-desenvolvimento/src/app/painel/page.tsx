import type { Metadata } from "next";
import { DashboardView } from "@/components/DashboardView";

export const metadata: Metadata = { title: "Painel de uso da IA · Copiloto NovaTech" };

export default function DashboardPage() {
  return <DashboardView />;
}
