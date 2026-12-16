import type { Metadata } from "next";
import { KnowledgeView } from "@/components/KnowledgeView";

export const metadata: Metadata = { title: "Base de conhecimento · Copiloto NovaTech" };

export default function KnowledgePage() {
  return <KnowledgeView />;
}
