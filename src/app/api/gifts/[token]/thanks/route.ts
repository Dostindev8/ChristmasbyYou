import { openByToken, thankGift } from "@/lib/domain";
import { jsonErr, jsonOk } from "../../../_http";
import { z } from "zod";

const Body = z.object({ content: z.string().min(1).max(40) }).strict();

export async function POST(req: Request, ctx: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await ctx.params;
    const opened = openByToken(token);
    if (!("id" in opened) || !opened.id) throw new Error("too_early");
    const { content } = Body.parse(await req.json());
    await thankGift(opened.id, content);
    return jsonOk({ ok: true });
  } catch (e) {
    return jsonErr(e);
  }
}
