import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";

/** Dados do usuário logado e o momento em que o JWT expira */
export async function GET() {
  const session = await verifySession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!session) return Response.json({ error: "Não autenticado" }, { status: 401 });
  return Response.json({
    name: session.name,
    email: session.email,
    picture: session.picture ?? null,
    expiresAt: session.exp * 1000,
  });
}
