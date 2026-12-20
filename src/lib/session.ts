import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { secrets } from "./env";

const COOKIE = "aguinaldo_owner";

function sign(payload: string): string {
  return createHmac("sha256", secrets().sessionSecret).update(payload).digest("hex");
}

export function encodeSession(treeId: string, slug: string): string {
  const payload = Buffer.from(JSON.stringify({ treeId, slug }), "utf8").toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function decodeSession(token: string): { treeId: string; slug: string } | null {
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expect = sign(payload);
  const a = Buffer.from(sig);
  const b = Buffer.from(expect);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { treeId: string; slug: string };
  } catch {
    return null;
  }
}

export async function setOwnerCookie(treeId: string, slug: string) {
  const jar = await cookies();
  jar.set(COOKIE, encodeSession(treeId, slug), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 40,
  });
}

export async function getOwnerSession() {
  const jar = await cookies();
  const raw = jar.get(COOKIE)?.value;
  if (!raw) return null;
  return decodeSession(raw);
}
