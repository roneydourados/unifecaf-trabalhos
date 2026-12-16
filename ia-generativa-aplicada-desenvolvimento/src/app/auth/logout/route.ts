import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth";

/** Encerra a sessão apagando o cookie do JWT */
export async function POST(request: Request) {
  const response = NextResponse.redirect(new URL("/login", request.url), 303);
  response.cookies.delete(SESSION_COOKIE);
  return response;
}
