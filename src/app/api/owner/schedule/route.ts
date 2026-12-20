import { scheduleAll } from "@/lib/domain";
import { AppError } from "@/lib/errors";
import { getOwnerSession } from "@/lib/session";
import { jsonErr, jsonOk } from "../../_http";
import { z } from "zod";

const Body = z.object({ acceptedRules: z.literal(true) }).strict();

export async function POST(req: Request) {
  try {
    const session = await getOwnerSession();
    if (!session) throw new AppError("unauthorized", "No pudimos abrir esa Navidad. Revisa tu llave.");
    Body.parse(await req.json());
    const result = await scheduleAll(session.treeId, true);
    return jsonOk(result);
  } catch (e) {
    return jsonErr(e);
  }
}
