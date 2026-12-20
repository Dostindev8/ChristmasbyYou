import { describe, expect, it } from "vitest";
import { normalizeE164 } from "@/lib/e164";

describe("E.164", () => {
  it("normaliza 10 dígitos RD a +1", () => {
    const r = normalizeE164("8095550100");
    expect(r.ok && r.e164).toBe("+18095550100");
  });
  it("rechaza basura", () => {
    expect(normalizeE164("abc")).toEqual({ ok: false, error: "invalid_phone" });
  });
});
