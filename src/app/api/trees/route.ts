import { createTree } from "@/lib/domain";
import { AppError } from "@/lib/errors";
import { rateLimit } from "@/lib/rate-limit";
import { jsonErr, jsonOk } from "../_http";

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!rateLimit(`tree:${ip}`, 8, 60_000)) throw new AppError("rate_limited", "Demasiados intentos.");
    const body: unknown = await req.json();
    const created = await createTree(body);
    return jsonOk(created, 201);
  } catch (e) {
    return jsonErr(e);
  }
}
