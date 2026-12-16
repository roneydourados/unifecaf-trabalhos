import { NextResponse } from "next/server";
import { SESSION_COOKIE, SESSION_TTL_SECONDS, cookieOptions, signSession, verifyGoogleLogin } from "@/lib/auth";
import { upsertUser } from "@/lib/db";

/**
 * Callback do Google (OAUTH_GOOGLE_REDIRECT_URL = /auth/callback/google).
 * O Google envia o id_token por POST (response_mode=form_post). Depois de validá-lo,
 * gera o JWT da aplicação (24 h) e o grava em cookie httpOnly.
 */
export async function POST(request: Request) {
  const form = await request.formData();
  const error = form.get("error");
  const idToken = form.get("id_token");
  const state = form.get("state");

  if (error || typeof idToken !== "string" || typeof state !== "string") {
    return redirectTo(request, `/login?erro=${error === "access_denied" ? "cancelado" : "google"}`);
  }

  try {
    const user = await verifyGoogleLogin(idToken, state);
    upsertUser(user);
    const token = await signSession(user);
    const response = redirectTo(request, "/");
    response.cookies.set(SESSION_COOKIE, token, cookieOptions(SESSION_TTL_SECONDS));
    return response;
  } catch (err) {
    console.error("[auth] falha ao validar login do Google:", err);
    return redirectTo(request, "/login?erro=invalido");
  }
}

/** Acesso direto ou erro devolvido por GET: volta para a tela de login */
export async function GET(request: Request) {
  const error = new URL(request.url).searchParams.get("error");
  return redirectTo(request, error ? `/login?erro=${error === "access_denied" ? "cancelado" : "google"}` : "/login");
}

function redirectTo(request: Request, path: string) {
  // 303: o navegador troca o POST por GET ao seguir o redirecionamento
  return NextResponse.redirect(new URL(path, request.url), 303);
}
