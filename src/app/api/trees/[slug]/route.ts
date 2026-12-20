import { publicTree, sealedListForTree } from "@/lib/domain";
import { jsonErr, jsonOk } from "../../_http";

export async function GET(_: Request, ctx: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await ctx.params;
    const tree = publicTree(slug);
    const gifts = sealedListForTree(slug);
    return jsonOk({ tree, gifts });
  } catch (e) {
    return jsonErr(e);
  }
}
