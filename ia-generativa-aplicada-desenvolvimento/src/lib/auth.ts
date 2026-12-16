import { SignJWT, jwtVerify, createRemoteJWKSet } from "jose";

/** Nome do cookie (httpOnly) que guarda o JWT da sessão */
export const SESSION_COOKIE = "galeai_session";
/** Validade da sessão: 24 horas */
export const SESSION_TTL_SECONDS = 60 * 60 * 24;

const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_ISSUERS = ["https://accounts.google.com", "accounts.google.com"];
const googleJwks = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

export type SessionUser = {
  sub: string; // id do usuário no Google
  email: string;
  name: string;
  picture?: string;
};

export type Session = SessionUser & { exp: number };

function jwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET não configurado");
  return new TextEncoder().encode(secret);
}

export function googleConfig() {
  const clientId = process.env.OAUTH_GOOGLE_CLIENT_ID;
  const redirectUrl = process.env.OAUTH_GOOGLE_REDIRECT_URL;
  if (!clientId || !redirectUrl) {
    throw new Error("OAUTH_GOOGLE_CLIENT_ID e OAUTH_GOOGLE_REDIRECT_URL precisam estar configurados");
  }
  return { clientId, redirectUrl };
}

/** Cookie seguro (Secure) quando a aplicação roda em HTTPS */
export function cookieOptions(maxAge: number) {
  const secure = (process.env.OAUTH_GOOGLE_REDIRECT_URL ?? "").startsWith("https://");
  return { httpOnly: true, sameSite: "lax" as const, secure, path: "/", maxAge };
}

/** Gera o JWT da sessão, válido por 24 horas */
export async function signSession(user: SessionUser) {
  return new SignJWT({ email: user.email, name: user.name, picture: user.picture })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(user.sub)
    .setIssuer("galeai")
    .setAudience("galeai")
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(jwtSecret());
}

/** Valida o JWT da sessão. Retorna null se ausente, inválido ou expirado. */
export async function verifySession(token: string | undefined | null): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, jwtSecret(), {
      algorithms: ["HS256"],
      issuer: "galeai",
      audience: "galeai",
    });
    if (!payload.sub || typeof payload.email !== "string" || !payload.exp) return null;
    return {
      sub: payload.sub,
      email: payload.email,
      name: typeof payload.name === "string" ? payload.name : payload.email,
      picture: typeof payload.picture === "string" ? payload.picture : undefined,
      exp: payload.exp,
    };
  } catch {
    return null;
  }
}

/**
 * "state" assinado (sem cookie): o Google devolve o login por POST vindo de outro site,
 * e cookies SameSite não chegariam nesse POST. O state carrega o nonce e expira em 10 min.
 */
async function signState(nonce: string) {
  return new SignJWT({ nonce })
    .setProtectedHeader({ alg: "HS256" })
    .setAudience("galeai-oauth-state")
    .setIssuedAt()
    .setExpirationTime("10m")
    .sign(jwtSecret());
}

export async function buildGoogleAuthUrl() {
  const { clientId, redirectUrl } = googleConfig();
  const nonce = crypto.randomUUID();
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUrl,
    // OpenID Connect: o Google devolve um id_token assinado via POST no callback.
    // Esse fluxo não precisa de client secret.
    response_type: "id_token",
    response_mode: "form_post",
    scope: "openid email profile",
    nonce,
    state: await signState(nonce),
    prompt: "select_account",
  });
  return `${GOOGLE_AUTH_URL}?${params}`;
}

/** Valida o state e o id_token do Google (assinatura, emissor, audiência, validade e nonce) */
export async function verifyGoogleLogin(idToken: string, state: string): Promise<SessionUser> {
  const { clientId } = googleConfig();
  const { payload: st } = await jwtVerify(state, jwtSecret(), {
    algorithms: ["HS256"],
    audience: "galeai-oauth-state",
  });
  const { payload } = await jwtVerify(idToken, googleJwks, {
    issuer: GOOGLE_ISSUERS,
    audience: clientId,
  });
  if (!payload.nonce || payload.nonce !== st.nonce) throw new Error("nonce inválido");
  if (payload.email_verified !== true || typeof payload.email !== "string") {
    throw new Error("e-mail do Google não verificado");
  }
  return {
    sub: String(payload.sub),
    email: payload.email,
    name: typeof payload.name === "string" ? payload.name : payload.email,
    picture: typeof payload.picture === "string" ? payload.picture : undefined,
  };
}

/**
 * URL pública para redirecionamentos. Atrás de um proxy reverso (Easypanel/Docker),
 * request.url aponta para o endereço interno do container (ex.: http://0.0.0.0:80),
 * por isso a origem vem sempre de APP_URL (padrão: http://localhost:3000).
 */
export function appUrl(path: string) {
  return new URL(path, process.env.APP_URL || "http://localhost:3000");
}
