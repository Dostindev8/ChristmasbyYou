import { createLetter, waPrefill } from "@/lib/letters";
import { AppError } from "@/lib/errors";
import { rateLimit } from "@/lib/rate-limit";
import { jsonErr, jsonOk } from "../_http";

export const dynamic = "force-dynamic";

function originOf(req: Request): string {
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!host) return new URL(req.url).origin;
  const proto = req.headers.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!rateLimit(`carta:${ip}`, 10, 60_000)) throw new AppError("rate_limited", "Demasiados intentos. Espera un minuto.");
    const len = Number(req.headers.get("content-length") ?? "0");
    if (len > 16_384) throw new AppError("payload_too_large", "La carta es demasiado grande.");
    const body: unknown = await req.json();
    const created = await createLetter(body);
    const url = `${originOf(req)}/c/${created.token}`;
    const wa = `https://wa.me/${created.waNumber}?text=${encodeURIComponent(waPrefill(url, created.label))}`;
    return jsonOk({ url, label: created.label, revealAt: created.revealAt, waUrl: wa, limitLeft: created.limitLeft }, 201);
  } catch (e) {
    return jsonErr(e);
  }
}
