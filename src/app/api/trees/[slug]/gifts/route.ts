import { createGift } from "@/lib/domain";
import { AppError } from "@/lib/errors";
import { getOwnerSession } from "@/lib/session";
import { jsonErr, jsonOk } from "../../../_http";

export async function POST(req: Request, ctx: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await ctx.params;
    const session = await getOwnerSession();
    if (!session || session.slug !== slug) throw new AppError("unauthorized", "No pudimos abrir esa Navidad. Revisa tu llave.");
    const body: unknown = await req.json();
    const gift = await createGift(session.treeId, body);
    return jsonOk(gift, 201);
  } catch (e) {
    return jsonErr(e);
  }
}
