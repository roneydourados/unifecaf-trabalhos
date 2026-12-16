import { NextResponse } from "next/server";
import { SESSION_COOKIE, appUrl } from "@/lib/auth";

/** Encerra a sessão apagando o cookie do JWT */
export async function POST() {
  const response = NextResponse.redirect(appUrl("/login"), 303);
  response.cookies.delete(SESSION_COOKIE);
  return response;
}
