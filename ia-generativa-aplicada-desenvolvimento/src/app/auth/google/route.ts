import { NextResponse } from "next/server";
import { buildGoogleAuthUrl } from "@/lib/auth";

/** Inicia o login: redireciona para a tela de contas do Google */
export async function GET(request: Request) {
  try {
    return NextResponse.redirect(await buildGoogleAuthUrl());
  } catch (err) {
    console.error("[auth] configuração do Google ausente:", err);
    return NextResponse.redirect(new URL("/login?erro=config", request.url));
  }
}
