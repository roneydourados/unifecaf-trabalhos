import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginView } from "@/components/LoginView";

export const metadata: Metadata = { title: "Entrar · GaleAI" };

export default function LoginPage() {
  return (
    <Suspense>
      <LoginView />
    </Suspense>
  );
}
