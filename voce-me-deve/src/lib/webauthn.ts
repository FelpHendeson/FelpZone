import "server-only";
import { cookies, headers } from "next/headers";

export const RP_NAME = "Você Me Deve";
const CHALLENGE_COOKIE = "vmd_desafio";

/** Origem e domínio esperados. APP_ORIGIN fixa os dois em produção, se quiser. */
export async function relyingParty() {
  const fixed = process.env.APP_ORIGIN;
  if (fixed) {
    const url = new URL(fixed);
    return { origin: url.origin, rpID: url.hostname };
  }
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const hostname = host.split(":")[0];
  const isLocal = hostname === "localhost" || hostname === "127.0.0.1";
  const proto = h.get("x-forwarded-proto") ?? (isLocal ? "http" : "https");
  return { origin: `${proto}://${host}`, rpID: hostname };
}

export async function saveChallenge(challenge: string, purpose: "cadastro" | "entrada") {
  (await cookies()).set(CHALLENGE_COOKIE, `${purpose}:${challenge}`, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/api/passkey",
    maxAge: 300,
  });
}

/** Lê e apaga o desafio: cada desafio vale uma vez só. */
export async function takeChallenge(purpose: "cadastro" | "entrada") {
  const jar = await cookies();
  const value = jar.get(CHALLENGE_COOKIE)?.value;
  jar.delete({ name: CHALLENGE_COOKIE, path: "/api/passkey" });
  if (!value?.startsWith(`${purpose}:`)) return null;
  return value.slice(purpose.length + 1);
}

/** Um nome amigável para o aparelho, a partir do navegador. */
export function deviceLabel(userAgent: string | null) {
  const ua = userAgent ?? "";
  if (/iPhone/.test(ua)) return "iPhone";
  if (/iPad/.test(ua)) return "iPad";
  if (/Android/.test(ua)) return "Android";
  if (/Macintosh/.test(ua)) return "Mac";
  if (/Windows/.test(ua)) return "Windows";
  return "Aparelho";
}
