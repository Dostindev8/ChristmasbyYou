import { addContact, listAgenda } from "@/lib/domain";
import { AppError } from "@/lib/errors";
import { getOwnerSession } from "@/lib/session";
import { jsonErr, jsonOk } from "../../../_http";

async function owner(slug: string) {
  const session = await getOwnerSession();
  if (!session || session.slug !== slug) throw new AppError("unauthorized", "No pudimos abrir esa Navidad. Revisa tu llave.");
  return session;
}

export async function GET(_: Request, ctx: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await ctx.params;
    const session = await owner(slug);
    return jsonOk({ contacts: listAgenda(session.treeId) });
  } catch (e) {
    return jsonErr(e);
  }
}

export async function POST(req: Request, ctx: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await ctx.params;
    const session = await owner(slug);
    const body: unknown = await req.json();
    const contact = await addContact(session.treeId, body);
    return jsonOk(contact, 201);
  } catch (e) {
    return jsonErr(e);
  }
}
