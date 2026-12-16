import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";

// Rotas liberadas sem login: tela de boas-vindas e fluxo OAuth do Google
const PUBLIC_PATHS = ["/login", "/auth/google", "/auth/callback/google", "/auth/logout"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = await verifySession(token);

  if (PUBLIC_PATHS.includes(pathname)) {
    // Quem já está logado não precisa ver a tela de login
    if (pathname === "/login" && session) return NextResponse.redirect(new URL("/", request.url));
    return NextResponse.next();
  }

  if (session) return NextResponse.next();

  // Sem sessão válida (ausente ou expirada): API responde 401, páginas vão para o login
  const expired = Boolean(token);
  const response = pathname.startsWith("/api/")
    ? NextResponse.json(
        { error: expired ? "Sessão expirada. Faça login novamente." : "Faça login para continuar." },
        { status: 401 }
      )
    : NextResponse.redirect(new URL(expired ? "/login?expirada=1" : "/login", request.url));
  if (token) response.cookies.delete(SESSION_COOKIE);
  return response;
}

export const config = {
  // Tudo passa pelo proxy, exceto arquivos estáticos do Next e ícones
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|.*\\.(?:png|jpg|jpeg|svg|webp|ico)$).*)"],
};
