import { NextResponse, connection } from "next/server";
import { buildGoogleAuthUrl, appUrl } from "@/lib/auth";

/** Inicia o login: redireciona para a tela de contas do Google */
export async function GET() {
  // Garante execução a cada requisição: sem isso o Next pré-renderiza a rota no build
  // (sem as variáveis de ambiente do servidor) e repetiria sempre o mesmo nonce.
  await connection();
  try {
    return NextResponse.redirect(await buildGoogleAuthUrl());
  } catch (err) {
    console.error("[auth] configuração do Google ausente:", err);
    return NextResponse.redirect(appUrl("/login?erro=config"));
  }
}
