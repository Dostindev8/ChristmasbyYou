import { openOwnerSession } from "@/lib/domain";
import { AppError } from "@/lib/errors";
import { rateLimit } from "@/lib/rate-limit";
import { setOwnerCookie } from "@/lib/session";
import { jsonErr, jsonOk } from "../../_http";
import { z } from "zod";

const Body = z.object({ slug: z.string().min(6), ownerKey: z.string().min(16) }).strict();

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!rateLimit(`session:${ip}`, 10, 15 * 60_000)) {
      throw new AppError("rate_limited", "Demasiados intentos.");
    }
    const data = Body.parse(await req.json());
    const session = openOwnerSession(data.slug, data.ownerKey);
    await setOwnerCookie(session.treeId, session.slug);
    return jsonOk({ slug: session.slug });
  } catch (e) {
    return jsonErr(e);
  }
}
