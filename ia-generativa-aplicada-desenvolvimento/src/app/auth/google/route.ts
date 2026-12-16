import { NextResponse } from "next/server";
import { buildGoogleAuthUrl, appUrl } from "@/lib/auth";

/** Inicia o login: redireciona para a tela de contas do Google */
export async function GET() {
  try {
    return NextResponse.redirect(await buildGoogleAuthUrl());
  } catch (err) {
    console.error("[auth] configuração do Google ausente:", err);
    return NextResponse.redirect(appUrl("/login?erro=config"));
  }
}
