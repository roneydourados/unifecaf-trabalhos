import type { Metadata } from "next";
import { DashboardView } from "@/components/DashboardView";

export const metadata: Metadata = { title: "Painel de uso da IA · GaleAI" };

export default function DashboardPage() {
  return <DashboardView />;
}
