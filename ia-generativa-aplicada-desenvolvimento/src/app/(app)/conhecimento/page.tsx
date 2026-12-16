import type { Metadata } from "next";
import { KnowledgeView } from "@/components/KnowledgeView";

export const metadata: Metadata = { title: "Base de conhecimento · GaleAI" };

export default function KnowledgePage() {
  return <KnowledgeView />;
}
