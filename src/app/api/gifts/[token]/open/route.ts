import { openByToken } from "@/lib/domain";
import { jsonErr, jsonOk } from "../../../_http";

export async function GET(_: Request, ctx: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await ctx.params;
    return jsonOk(openByToken(token));
  } catch (e) {
    return jsonErr(e);
  }
}
