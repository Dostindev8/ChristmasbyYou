import { openByToken, optOutByGift } from "@/lib/domain";
import { jsonErr, jsonOk } from "../../../_http";

export async function POST(_: Request, ctx: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await ctx.params;
    const opened = openByToken(token);
    const id = "id" in opened ? opened.id : null;
    if (!id) return jsonOk({ ok: true });
    await optOutByGift(id);
    return jsonOk({ ok: true });
  } catch (e) {
    return jsonErr(e);
  }
}
