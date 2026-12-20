import { openByToken, reportGift } from "@/lib/domain";
import { jsonErr, jsonOk } from "../../../_http";
import { z } from "zod";

const Body = z.object({ reason: z.string().min(3).max(200) }).strict();

export async function POST(req: Request, ctx: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await ctx.params;
    const opened = openByToken(token);
    const id = "id" in opened ? opened.id : null;
    if (!id) return jsonOk({ ok: true });
    const { reason } = Body.parse(await req.json());
    await reportGift(id, reason);
    return jsonOk({ ok: true });
  } catch (e) {
    return jsonErr(e);
  }
}
