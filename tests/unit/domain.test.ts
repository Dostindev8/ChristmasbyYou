import { beforeEach, describe, expect, it } from "vitest";
import { resetStoreForTests } from "@/db/store";
import { freezeClock } from "@/lib/clock";
import {
  addContact,
  createGift,
  createTree,
  openByToken,
  publicTree,
  sealedListForTree,
} from "@/lib/domain";
import { AppError } from "@/lib/errors";

beforeEach(() => {
  resetStoreForTests();
  process.env.MESSAGE_ENCRYPTION_KEY = "a".repeat(64);
  process.env.PHONE_HASH_SECRET = "phone-secret-phone-secret-phone-xx";
  process.env.SESSION_SECRET = "session-secret-session-secret-xx";
  process.env.IP_HASH_SECRET = "ip-secret-ip-secret-ip-secret-xxxx";
  process.env.FLAG_PHOTOS = "off";
});

describe("dominio Aguinaldo", () => {
  it("crea Navidad y nunca publica la llave en metadatos públicos", async () => {
    const created = await createTree({ displayName: "Navidad de María", sendDate: "dec-25", tz: "America/Santo_Domingo" });
    expect(created.ownerKey).toHaveLength(20);
    const pub = publicTree(created.slug);
    expect(JSON.stringify(pub)).not.toContain(created.ownerKey);
  });

  it("bloquea un tercer regalo al mismo contacto", async () => {
    const tree = await createTree({ displayName: "Casa", sendDate: "dec-25", tz: "UTC" });
    const { openOwnerSession } = await import("@/lib/domain");
    const session = openOwnerSession(tree.slug, tree.ownerKey);
    const c = await addContact(session.treeId, { name: "Ana", phone: "+18095550100" });
    const payload = {
      contactId: c.id,
      tipo: "box" as const,
      paper: "cream",
      ribbon: "red",
      tag: "star",
      message: "Feliz Navidad, te quiero.",
      acceptedRules: true as const,
    };
    await createGift(session.treeId, payload);
    await createGift(session.treeId, payload);
    await expect(createGift(session.treeId, payload)).rejects.toBeInstanceOf(AppError);
  });

  it("GET público de regalos no filtra mensaje ni firma antes de la fecha", async () => {
    const tree = await createTree({ displayName: "Casa", sendDate: "dec-25", tz: "UTC", year: 2026 });
    const { openOwnerSession } = await import("@/lib/domain");
    const session = openOwnerSession(tree.slug, tree.ownerKey);
    const c = await addContact(session.treeId, { name: "Luis", phone: "+18095550111" });
    const secret = "Este texto jamás debe salir antes del 25";
    await createGift(session.treeId, {
      contactId: c.id,
      tipo: "sealed_letter",
      paper: "navy",
      ribbon: "gold",
      tag: "pine",
      message: secret,
      acceptedRules: true,
    });
    const list = sealedListForTree(tree.slug);
    expect(JSON.stringify(list)).not.toContain(secret);
    expect(JSON.stringify(list)).not.toContain("messageEnc");
  });

  it("abrir con token antes de reveal_at no entrega el mensaje", async () => {
    const early = freezeClock("2026-12-20T12:00:00.000Z");
    const tree = await createTree(
      { displayName: "Casa", sendDate: "dec-25", tz: "UTC", year: 2026 },
      early,
    );
    const { openOwnerSession } = await import("@/lib/domain");
    const session = openOwnerSession(tree.slug, tree.ownerKey);
    const c = await addContact(session.treeId, { name: "Eva", phone: "+18095550122" });
    const made = await createGift(
      session.treeId,
      {
        contactId: c.id,
        tipo: "party",
        paper: "red",
        ribbon: "gold",
        tag: "bell",
        message: "Sorpresa sellada",
        acceptedRules: true,
      },
      early,
    );
    const opened = openByToken(made.openToken, early);
    expect(opened).toHaveProperty("sealed", true);
    expect(JSON.stringify(opened)).not.toContain("Sorpresa sellada");
  });

  it("abrir después de reveal_at sí entrega el mensaje", async () => {
    const early = freezeClock("2026-12-20T12:00:00.000Z");
    const tree = await createTree(
      { displayName: "Casa", sendDate: "dec-25", tz: "UTC", year: 2026 },
      early,
    );
    const { openOwnerSession } = await import("@/lib/domain");
    const session = openOwnerSession(tree.slug, tree.ownerKey);
    const c = await addContact(session.treeId, { name: "Eva", phone: "+18095550122" });
    const made = await createGift(
      session.treeId,
      {
        contactId: c.id,
        tipo: "party",
        paper: "red",
        ribbon: "gold",
        tag: "bell",
        message: "Sorpresa sellada",
        acceptedRules: true,
      },
      early,
    );
    const late = freezeClock("2026-12-25T00:00:00.000Z");
    const opened = openByToken(made.openToken, late);
    expect(opened).toHaveProperty("message", "Sorpresa sellada");
  });
});
