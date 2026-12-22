import { stopLetter } from "@/lib/letters";
import { rateLimit } from "@/lib/rate-limit";
import { jsonErr, jsonOk } from "../../../_http";

export const dynamic = "force-dynamic";

/** ALTO: el destinatario deja de recibir. Siempre responde igual (no revela si la carta existe). */
export async function POST(req: Request, ctx: { params: Promise<{ token: string }> }) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (rateLimit(`alto:${ip}`, 20, 60_000)) {
      const { token } = await ctx.params;
      await stopLetter(decodeURIComponent(token));
    }
    return jsonOk({ ok: true });
  } catch (e) {
    return jsonErr(e, req);
  }
}
