import { outbox } from "@/lib/domain";
import { AppError } from "@/lib/errors";
import { getOwnerSession } from "@/lib/session";
import { jsonErr, jsonOk } from "../../_http";

export async function GET() {
  try {
    const session = await getOwnerSession();
    if (!session) throw new AppError("unauthorized", "No pudimos abrir esa Navidad. Revisa tu llave.");
    return jsonOk(outbox(session.treeId));
  } catch (e) {
    return jsonErr(e);
  }
}
