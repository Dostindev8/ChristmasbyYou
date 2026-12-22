import { beforeEach, describe, expect, it } from "vitest";
import { resetStoreForTests } from "@/db/store";
import { freezeClock } from "@/lib/clock";
import { AppError } from "@/lib/errors";
import {
  createLetter,
  inspectLetter,
  nextRevealAt,
  reportLetter,
  sealLetter,
  stopLetter,
  viewLetter,
} from "@/lib/letters";

process.env.MESSAGE_ENCRYPTION_KEY = "a".repeat(64);
process.env.PHONE_HASH_SECRET = "p".repeat(40);
process.env.IP_HASH_SECRET = "i".repeat(40);
process.env.SESSION_SECRET = "s".repeat(40);

const KEY = "a".repeat(64);
const NOW = freezeClock("2026-12-21T18:00:00Z");
const valid = (over: Record<string, unknown> = {}) => ({
  wrap: "letter",
  message: "Gracias por ser mi hogar.",
  senderName: "Dostin",
  anonymous: false,
  phone: "+18095550100",
  sendDate: "dec-25",
  acceptTerms: true,
  ...over,
});
const noGate = { held: () => false, optedOut: () => false };

beforeEach(() => resetStoreForTests());

describe("fecha de apertura (reloj del servidor, zona America/Santo_Domingo)", () => {
  it("25 dic: apertura a las 00:00 locales (04:00 UTC) del año calculado", () => {
    expect(nextRevealAt("dec-25", new Date("2026-12-21T18:00:00Z")).toISOString()).toBe("2026-12-25T04:00:00.000Z");
  });
  it("cambio de año: pasado el 25, la próxima es la del año siguiente", () => {
    expect(nextRevealAt("dec-25", new Date("2026-12-27T12:00:00Z")).toISOString()).toBe("2027-12-25T04:00:00.000Z");
  });
  it("6 de enero pertenece a la Navidad que empezó el año anterior", () => {
    expect(nextRevealAt("jan-6", new Date("2026-12-21T18:00:00Z")).toISOString()).toBe("2027-01-06T04:00:00.000Z");
    expect(nextRevealAt("jan-6", new Date("2027-01-03T10:00:00Z")).toISOString()).toBe("2027-01-06T04:00:00.000Z");
    expect(nextRevealAt("jan-6", new Date("2027-01-08T10:00:00Z")).toISOString()).toBe("2028-01-06T04:00:00.000Z");
  });
  it("el mismo día elegido ya está abierto (no salta al año siguiente)", () => {
    expect(nextRevealAt("dec-25", new Date("2026-12-25T15:00:00Z")).toISOString()).toBe("2026-12-25T04:00:00.000Z");
  });
  it("31 dic noche local (ya es 1 ene en UTC) sigue siendo la misma Navidad", () => {
    expect(nextRevealAt("dec-31", new Date("2027-01-01T03:00:00Z")).toISOString()).toBe("2026-12-31T04:00:00.000Z");
  });
});

describe("sellado: nada se revela antes de reveal_at", () => {
  const reveal = new Date("2026-12-25T04:00:00Z");
  const token = sealLetter(
    { wrap: "letter", message: "SECRETO-NAVIDEÑO", signature: "Ana", anonymous: false, phoneHash: "h", revealAt: reveal, createdAt: new Date("2026-12-21T00:00:00Z") },
    KEY,
  );

  it("antes de la fecha: estado sellado, sin mensaje ni firma en la respuesta", () => {
    const v = inspectLetter(token, KEY, freezeClock("2026-12-25T03:59:59Z"), noGate);
    expect(v.state).toBe("sealed");
    const json = JSON.stringify(v);
    expect(json).not.toContain("SECRETO");
    expect(json).not.toContain("Ana");
    expect(json).not.toContain("message");
  });
  it("el token nunca contiene el texto en claro", () => {
    expect(token).not.toContain("SECRETO");
    expect(Buffer.from(token.split(".")[1]!, "base64url").toString("utf8")).not.toContain("SECRETO");
  });
  it("a la hora exacta se revela", () => {
    const v = inspectLetter(token, KEY, freezeClock("2026-12-25T04:00:00Z"), noGate);
    expect(v).toMatchObject({ state: "revealed", message: "SECRETO-NAVIDEÑO", signature: "Ana" });
  });
  it("token manipulado o con cuerpo de otra carta es inválido", () => {
    const other = sealLetter(
      { wrap: "box", message: "otra", signature: "", anonymous: true, phoneHash: "h", revealAt: new Date("2020-01-01T00:00:00Z"), createdAt: new Date() },
      KEY,
    );
    const mixed = `${token.split(".")[0]}.${other.split(".")[1]}`;
    expect(inspectLetter(mixed, KEY, freezeClock("2027-01-01T00:00:00Z"), noGate).state).toBe("invalid");
    expect(inspectLetter(token.slice(0, -4) + "AAAA", KEY, freezeClock("2027-01-01T00:00:00Z"), noGate).state).toBe("invalid");
    expect(inspectLetter("basura", KEY, NOW, noGate).state).toBe("invalid");
  });
  it("retenida o detenida nunca se muestra, ni pasada la fecha", () => {
    const late = freezeClock("2027-01-01T00:00:00Z");
    expect(inspectLetter(token, KEY, late, { held: () => true, optedOut: () => false }).state).toBe("held");
    expect(inspectLetter(token, KEY, late, { held: () => false, optedOut: () => true }).state).toBe("stopped");
  });
});

describe("crear carta", () => {
  it("acepta exactamente 500 caracteres y rechaza 501", async () => {
    await expect(createLetter(valid({ message: "a".repeat(500) }), NOW)).resolves.toBeTruthy();
    await expect(createLetter(valid({ message: "a".repeat(501), phone: "+18095550101" }), NOW)).rejects.toBeInstanceOf(AppError);
  });
  it("campos desconocidos, términos sin aceptar y teléfono inválido se rechazan", async () => {
    await expect(createLetter({ ...valid(), extra: 1 }, NOW)).rejects.toBeTruthy();
    await expect(createLetter(valid({ acceptTerms: false }), NOW)).rejects.toBeTruthy();
    await expect(createLetter(valid({ phone: "1234567" }), NOW)).rejects.toBeInstanceOf(AppError);
  });
  it("firma obligatoria salvo envío anónimo", async () => {
    await expect(createLetter(valid({ senderName: "" }), NOW)).rejects.toBeInstanceOf(AppError);
    await expect(createLetter(valid({ senderName: "", anonymous: true }), NOW)).resolves.toBeTruthy();
  });
  it("moderación: contenido bloqueado no se crea", async () => {
    await expect(createLetter(valid({ message: "te odio" }), NOW)).rejects.toBeInstanceOf(AppError);
  });
  it("máximo 2 por número aun con peticiones concurrentes", async () => {
    const results = await Promise.allSettled(Array.from({ length: 12 }, () => createLetter(valid(), NOW)));
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(2);
    expect(results.filter((r) => r.status === "rejected")).toHaveLength(10);
  });
  it("el año cambia solo: creada tras el 25 apunta al año siguiente", async () => {
    const c = await createLetter(valid(), freezeClock("2026-12-27T12:00:00Z"));
    expect(c.revealAt).toBe("2027-12-25T04:00:00.000Z");
  });
});

describe("retención de 30 días tras la entrega", () => {
  it("a los 30 días de la apertura la carta ya no se entrega ni se descifra", async () => {
    const c = await createLetter(valid(), NOW);
    expect(viewLetter(c.token, freezeClock("2027-01-23T23:59:59Z")).state).toBe("revealed");
    expect(viewLetter(c.token, freezeClock("2027-01-24T04:00:00Z")).state).toBe("expired");
  });
  it("purgeExpired borra cupos, retenciones y reportes vencidos y conserva los vigentes", async () => {
    const { readStore } = await import("@/db/store");
    const { purgeExpired } = await import("@/lib/letters");
    const c = await createLetter(valid(), NOW);
    await reportLetter(c.token, "prueba");
    const before = readStore();
    expect(Object.keys(before.letterCounts)).toHaveLength(1);
    expect(before.letterHolds).toHaveLength(1);
    const early = structuredClone(before);
    expect(purgeExpired(early, Date.parse("2027-01-01T00:00:00Z"))).toBe(0);
    const late = structuredClone(before);
    expect(purgeExpired(late, Date.parse("2027-01-24T04:00:01Z"))).toBe(3);
    expect(late.letterCounts).toEqual({});
    expect(late.letterHolds).toEqual([]);
    expect(late.letterReports).toEqual([]);
  });
  it("las marcas de ALTO no se purgan (solo huellas irreversibles)", async () => {
    const { readStore } = await import("@/db/store");
    const { purgeExpired } = await import("@/lib/letters");
    const c = await createLetter(valid(), NOW);
    await stopLetter(c.token);
    const s = readStore();
    purgeExpired(s, Date.parse("2030-01-01T00:00:00Z"));
    expect(s.optOuts).toHaveLength(1);
  });
});

describe("ALTO y reportes", () => {
  it("ALTO detiene la carta y bloquea nuevas al mismo número", async () => {
    const c = await createLetter(valid(), NOW);
    await stopLetter(c.token);
    expect(viewLetter(c.token, freezeClock("2027-01-01T00:00:00Z")).state).toBe("stopped");
    await expect(createLetter(valid(), NOW)).rejects.toBeInstanceOf(AppError);
  });
  it("reportar retiene la carta", async () => {
    const c = await createLetter(valid(), NOW);
    await reportLetter(c.token, "contenido ofensivo");
    expect(viewLetter(c.token, freezeClock("2027-01-01T00:00:00Z")).state).toBe("held");
  });
  it("ALTO con token inválido no falla ni revela nada", async () => {
    await expect(stopLetter("x.y")).resolves.toBeUndefined();
  });
});

