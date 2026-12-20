import { describe, expect, it } from "vitest";
import { freezeClock } from "@/lib/clock";
import { AppError } from "@/lib/errors";
import { assertNoSecrets, openSealed, publicMeta, type SealedGift } from "@/lib/sealing";

function gift(over: Partial<SealedGift> = {}): SealedGift {
  return {
    id: "g1",
    treeId: "t1",
    contactId: "c1",
    contactName: "Ana",
    tipo: "sealed_letter",
    paper: "cream",
    ribbon: "red",
    tag: "pine",
    revealAt: new Date("2026-12-25T04:00:00.000Z"),
    status: "scheduled",
    moderation: "approved",
    isAnonymous: false,
    messageEnc: "cipher-message",
    signatureEnc: "cipher-sign",
    photoKey: "photo-1",
    photoScan: "clean",
    ...over,
  };
}

describe("sellado — tests negativos", () => {
  it("no incluye mensaje, firma ni foto en metadatos públicos", () => {
    const meta = publicMeta(gift(), { owner: false });
    expect(meta).not.toHaveProperty("message");
    expect(meta).not.toHaveProperty("signature");
    expect(meta).not.toHaveProperty("photoUrl");
    expect(JSON.stringify(meta)).not.toContain("cipher");
    assertNoSecrets(meta);
  });

  it("el dueño ve el nombre del contacto, nunca el contenido", () => {
    const meta = publicMeta(gift(), { owner: true });
    expect(meta.contactName).toBe("Ana");
    expect(JSON.stringify(meta)).not.toMatch(/message|signature|photoUrl/);
  });

  it("rechaza abrir antes de reveal_at (reloj de servidor)", () => {
    const clock = freezeClock("2026-12-24T23:59:00.000Z");
    expect(() => openSealed(gift(), clock, (x) => `plain:${x}`)).toThrow(AppError);
    try {
      openSealed(gift(), clock, (x) => `plain:${x}`);
    } catch (e) {
      expect(e).toBeInstanceOf(AppError);
      expect((e as AppError).code).toBe("too_early");
      expect((e as AppError).status()).toBe(425);
    }
  });

  it("no revela foto si el escaneo no está clean (fail closed)", () => {
    const clock = freezeClock("2026-12-25T04:00:01.000Z");
    const opened = openSealed(gift({ photoScan: "pending" }), clock, (x) => x.replace("cipher-", ""));
    expect(opened.photoUrl).toBeNull();
    expect(opened.message).toBe("message");
  });

  it("error de moderación = retener, no abrir", () => {
    const clock = freezeClock("2026-12-25T05:00:00.000Z");
    expect(() => openSealed(gift({ moderation: "held" }), clock, () => "LEAK")).toThrow(AppError);
  });

  it("abre mensaje y firma solo cuando el reloj del servidor alcanza reveal_at", () => {
    const clock = freezeClock("2026-12-25T04:00:00.000Z");
    const opened = openSealed(gift(), clock, (x) => x.replace("cipher-", "open-"));
    expect(opened.message).toBe("open-message");
    expect(opened.signature).toBe("open-sign");
    expect(opened.photoUrl).toBe("/api/media/g1");
  });
});
