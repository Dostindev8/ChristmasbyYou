import { jsonOk } from "../_http";
import { readFlags } from "@/lib/flags";

export function GET() {
  return jsonOk({ ok: true, flags: readFlags(), channel: process.env.DELIVERY_CHANNEL ?? "wame" });
}
