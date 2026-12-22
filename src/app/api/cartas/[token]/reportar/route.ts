import { z } from "zod";
import { reportLetter } from "@/lib/letters";
import { rateLimit } from "@/lib/rate-limit";
import { jsonErr, jsonOk } from "../../../_http";

export const dynamic = "force-dynamic";

const Body = z.object({ reason: z.string().max(200).optional() }).strict();

export async function POST(req: Request, ctx: { params: Promise<{ token: string }> }) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (rateLimit(`rep:${ip}`, 10, 60_000)) {
      const body = Body.parse(await req.json().catch(() => ({})));
      const { token } = await ctx.params;
      await reportLetter(decodeURIComponent(token), body.reason ?? "sin motivo");
    }
    return jsonOk({ ok: true });
  } catch (e) {
    return jsonErr(e, req);
  }
}
