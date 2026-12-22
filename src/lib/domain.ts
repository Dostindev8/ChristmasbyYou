import { randomUUID } from "node:crypto";
import { z } from "zod";
import { mutateStore, readStore } from "@/db/store";
import type { Contact, Delivery, Gift, Tree } from "@/db/types";
import { activeChannel } from "@/lib/channels";
import { systemClock, type Clock } from "@/lib/clock";
import { encryptUtf8, decryptUtf8 } from "@/lib/crypto";
import { normalizeE164, maskPhone } from "@/lib/e164";
import { secrets } from "@/lib/env";
import { AppError, PUBLIC_ERRORS } from "@/lib/errors";
import { readFlags } from "@/lib/flags";
import { hashSecret, newOwnerKey, newPublicSlug, randomBase32, constantTimeEqual } from "@/lib/keys";
import { LIMITS, SEND_DATES, revealAtUtc, sendDateLabel, type SendDateCode } from "@/lib/limits";
import { moderateText } from "@/lib/moderation";
import { sanitizeUserText } from "@/lib/sanitize";
import { openSealed, publicMeta, type PublicGiftMeta, type SealedGift } from "@/lib/sealing";

const CreateTree = z
  .object({
    displayName: z.string().min(1).max(LIMITS.maxDisplayNameChars),
    sendDate: z.enum(SEND_DATES),
    tz: z.string().min(1).max(64),
    year: z.number().int().min(2026).max(2100).optional(),
  })
  .strict();

const AddContact = z
  .object({
    name: z.string().min(1).max(40),
    phone: z.string().min(7).max(24),
  })
  .strict();

const CreateGift = z
  .object({
    contactId: z.string().min(8),
    tipo: z.enum(["box", "bag", "ornament", "stocking", "sealed_letter", "party"]),
    paper: z.string().min(1).max(32),
    ribbon: z.string().min(1).max(32),
    tag: z.string().min(1).max(32),
    message: z.string().min(LIMITS.minMessageChars).max(LIMITS.maxMessageChars),
    signature: z.string().max(LIMITS.maxSignatureChars).optional(),
    isAnonymous: z.boolean().optional(),
    acceptedRules: z.literal(true),
  })
  .strict();

function encKey() {
  let k = secrets().messageKey;
  if (k.length !== 64) k = hashSecret(k, "aguinaldo-key-pad").slice(0, 64);
  return k;
}

function toSealed(gift: Gift, contact: Contact, tree: Tree): SealedGift {
  return {
    id: gift.id,
    treeId: gift.treeId,
    contactId: gift.contactId,
    contactName: contact.name,
    tipo: gift.tipo,
    paper: gift.paper,
    ribbon: gift.ribbon,
    tag: gift.tag,
    revealAt: new Date(tree.revealAt),
    status: gift.status,
    moderation: gift.moderation,
    isAnonymous: gift.isAnonymous,
    messageEnc: gift.messageEnc,
    signatureEnc: gift.signatureEnc,
    photoKey: gift.photoKey,
    photoScan: gift.photoScan,
  };
}

export function createTree(input: unknown, clock: Clock = systemClock) {
  if (!readFlags().create_trees) throw new AppError("unavailable", "La creación de Navidades está pausada.");
  const data = CreateTree.parse(input);
  const year = data.year ?? clock.now().getUTCFullYear();
  const ownerKey = newOwnerKey();
  const tree: Tree = {
    id: randomUUID(),
    slug: newPublicSlug(),
    ownerKeyHash: hashSecret(ownerKey, secrets().sessionSecret),
    displayName: sanitizeUserText(data.displayName, LIMITS.maxDisplayNameChars),
    locale: "es",
    tz: data.tz,
    sendDate: data.sendDate,
    year,
    revealAt: revealAtUtc(data.sendDate as SendDateCode, year, data.tz).toISOString(),
    allowAnonymous: true,
    createdAt: clock.now().toISOString(),
  };
  return mutateStore((s) => {
    s.trees.push(tree);
    return {
      slug: tree.slug,
      ownerKey,
      revealAt: tree.revealAt,
      sendDateLabel: sendDateLabel(tree.sendDate, tree.year),
      displayName: tree.displayName,
    };
  });
}

export function publicTree(slug: string) {
  const s = readStore();
  const tree = s.trees.find((t) => t.slug === slug);
  if (!tree) throw new AppError("not_found", PUBLIC_ERRORS.credentials);
  return {
    slug: tree.slug,
    displayName: tree.displayName,
    sendDate: tree.sendDate,
    sendDateLabel: sendDateLabel(tree.sendDate, tree.year),
    revealAt: tree.revealAt,
    tz: tree.tz,
  };
}

export function openOwnerSession(slug: string, ownerKey: string) {
  const s = readStore();
  const tree = s.trees.find((t) => t.slug === slug);
  if (!tree) throw new AppError("unauthorized", PUBLIC_ERRORS.credentials);
  const hash = hashSecret(ownerKey, secrets().sessionSecret);
  if (!constantTimeEqual(hash, tree.ownerKeyHash)) throw new AppError("unauthorized", PUBLIC_ERRORS.credentials);
  return { treeId: tree.id, slug: tree.slug };
}

export function addContact(treeId: string, input: unknown) {
  const data = AddContact.parse(input);
  const phone = normalizeE164(data.phone);
  if (!phone.ok) throw new AppError("unprocessable", PUBLIC_ERRORS.invalidPhone);
  const phoneHash = hashSecret(phone.e164, secrets().phoneSecret);
  return mutateStore((s) => {
    const tree = s.trees.find((t) => t.id === treeId);
    if (!tree) throw new AppError("not_found", PUBLIC_ERRORS.credentials);
    if (s.contacts.filter((c) => c.treeId === treeId).length >= LIMITS.maxContactsPerTree) {
      throw new AppError("conflict", "Tu agenda ya tiene todos los lugares de esta Navidad.");
    }
    if (s.optOuts.some((o) => o.phoneHash === phoneHash)) {
      throw new AppError("conflict", PUBLIC_ERRORS.optedOut.replace("{nombre}", data.name));
    }
    if (s.contacts.some((c) => c.treeId === treeId && c.phoneHash === phoneHash)) {
      throw new AppError("conflict", "Ese número ya está en tu agenda.");
    }
    const contact: Contact = {
      id: randomUUID(),
      treeId,
      name: sanitizeUserText(data.name, 40),
      phoneE164: phone.e164,
      phoneHash,
      createdAt: new Date().toISOString(),
    };
    s.contacts.push(contact);
    return { id: contact.id, name: contact.name, phoneMasked: maskPhone(contact.phoneE164), gifts: 0 };
  });
}

export function listAgenda(treeId: string) {
  const s = readStore();
  return s.contacts
    .filter((c) => c.treeId === treeId)
    .map((c) => {
      const gifts = s.gifts.filter((g) => g.contactId === c.id && g.status !== "deleted");
      return {
        id: c.id,
        name: c.name,
        phoneMasked: maskPhone(c.phoneE164),
        giftCount: gifts.length,
        max: LIMITS.maxGiftsPerContact,
        statuses: gifts.map((g) => g.status),
      };
    });
}

export function createGift(treeId: string, input: unknown, clock: Clock = systemClock) {
  const flags = readFlags();
  const data = CreateGift.parse(input);
  const message = sanitizeUserText(data.message, LIMITS.maxMessageChars);
  const signature = sanitizeUserText(data.signature ?? "", LIMITS.maxSignatureChars);
  const isAnonymous = Boolean(data.isAnonymous);
  if (isAnonymous && !flags.anonymous) throw new AppError("forbidden", "Los envíos anónimos están pausados.");
  const mod = moderateText(`${message} ${signature}`);
  return mutateStore((s) => {
    const tree = s.trees.find((t) => t.id === treeId);
    if (!tree) throw new AppError("not_found", PUBLIC_ERRORS.credentials);
    if (isAnonymous && !tree.allowAnonymous) throw new AppError("forbidden", "Esta Navidad no acepta anónimos.");
    const contact = s.contacts.find((c) => c.id === data.contactId && c.treeId === treeId);
    if (!contact) throw new AppError("not_found", PUBLIC_ERRORS.credentials);
    const existing = s.gifts.filter((g) => g.contactId === contact.id && g.status !== "deleted");
    if (existing.length >= LIMITS.maxGiftsPerContact) {
      throw new AppError("conflict", PUBLIC_ERRORS.contactLimit.replace("{nombre}", contact.name));
    }
    if (s.gifts.filter((g) => g.treeId === treeId && g.status !== "deleted").length >= LIMITS.maxGiftsPerTree) {
      throw new AppError("conflict", PUBLIC_ERRORS.treeFull);
    }
    const openToken = randomBase32(20).toLowerCase();
    const senderToken = randomBase32(16).toLowerCase();
    const gift: Gift = {
      id: randomUUID(),
      treeId,
      contactId: contact.id,
      tipo: data.tipo,
      paper: data.paper,
      ribbon: data.ribbon,
      tag: data.tag,
      messageEnc: encryptUtf8(message, encKey()),
      signatureEnc: encryptUtf8(signature || (isAnonymous ? "" : "Con cariño"), encKey()),
      isAnonymous,
      photoKey: null,
      photoScan: null,
      status: mod.verdict === "approved" ? "draft" : "held",
      moderation: mod.verdict,
      senderTokenHash: hashSecret(senderToken, secrets().sessionSecret),
      openTokenHash: hashSecret(openToken, secrets().sessionSecret),
      openTokenEnc: encryptUtf8(openToken, encKey()),
      receiptCode: randomBase32(8),
      createdAt: clock.now().toISOString(),
      editedAt: clock.now().toISOString(),
    };
    s.gifts.push(gift);
    return {
      id: gift.id,
      receiptCode: gift.receiptCode,
      senderToken,
      openToken,
      status: gift.status,
      moderation: gift.moderation,
      meta: publicMeta(toSealed(gift, contact, tree), { owner: true }),
    };
  });
}

export function ownerScene(treeId: string) {
  const s = readStore();
  const tree = s.trees.find((t) => t.id === treeId);
  if (!tree) throw new AppError("not_found", PUBLIC_ERRORS.credentials);
  const gifts = s.gifts.filter((g) => g.treeId === treeId && g.status !== "deleted");
  const contacts = s.contacts.filter((c) => c.treeId === treeId);
  return {
    tree: publicTree(tree.slug),
    partyLevel: Math.min(12, gifts.length),
    gifts: gifts.map((g) => {
      const c = contacts.find((x) => x.id === g.contactId);
      if (!c) throw new AppError("not_found", PUBLIC_ERRORS.credentials);
      return publicMeta(toSealed(g, c, tree), { owner: true });
    }),
    contactCount: contacts.length,
    pending: gifts.filter((g) => g.status === "draft").length,
  };
}

export function outbox(treeId: string) {
  const s = readStore();
  const tree = s.trees.find((t) => t.id === treeId);
  if (!tree) throw new AppError("not_found", PUBLIC_ERRORS.credentials);
  const rows = s.contacts
    .filter((c) => c.treeId === treeId)
    .map((c) => {
      const gifts = s.gifts.filter((g) => g.contactId === c.id && g.status !== "deleted");
      const deliveries = gifts.map((g) => s.deliveries.find((d) => d.giftId === g.id));
      return {
        contactId: c.id,
        name: c.name,
        phoneMasked: maskPhone(c.phoneE164),
        gifts: gifts.map((g, i) => ({
          id: g.id,
          tipo: g.tipo,
          status: g.status,
          href: deliveries[i]?.href ?? null,
        })),
        dateLabel: sendDateLabel(tree.sendDate, tree.year),
      };
    })
    .filter((r) => r.gifts.length > 0);
  return {
    dateLabel: sendDateLabel(tree.sendDate, tree.year),
    notice: `Todo lo pendiente se entregará el ${sendDateLabel(tree.sendDate, tree.year)} a medianoche.`,
    channel: activeChannel().id,
    honesty:
      "WhatsApp Cloud API está apagado. Programar genera enlaces wa.me para que TÚ envíes desde tu propio WhatsApp. ChristmasByou no manda mensajes a terceros sin tu confirmación.",
    rows,
  };
}

export function scheduleAll(treeId: string, acceptedRules: boolean, clock: Clock = systemClock) {
  if (!acceptedRules) throw new AppError("unprocessable", "Debes aceptar las reglas para programar.");
  return mutateStore((s) => {
    const tree = s.trees.find((t) => t.id === treeId);
    if (!tree) throw new AppError("not_found", PUBLIC_ERRORS.credentials);
    const cutoff = new Date(tree.revealAt);
    cutoff.setUTCDate(cutoff.getUTCDate() - 1);
    cutoff.setUTCHours(23, 59, 0, 0);
    if (clock.now() >= new Date(tree.revealAt)) throw new AppError("gone", PUBLIC_ERRORS.windowClosed);
    const gifts = s.gifts.filter((g) => g.treeId === treeId && g.status === "draft" && g.moderation === "approved");
    const channel = activeChannel();
    const prepared = gifts.map((g) => {
      const contact = s.contacts.find((c) => c.id === g.contactId);
      if (!contact) throw new AppError("not_found", PUBLIC_ERRORS.credentials);
      if (s.optOuts.some((o) => o.phoneHash === contact.phoneHash)) {
        g.status = "opted_out";
        return null;
      }
      g.status = "scheduled";
      const openToken = decryptUtf8(g.openTokenEnc, encKey());
      const openUrl = `${secrets().appUrl}/abrir/${openToken}`;
      const senderLabel = g.isAnonymous ? "alguien que te quiere" : tree.displayName;
      const pack = channel.prepare({
        toE164: contact.phoneE164,
        recipientName: contact.name,
        senderLabel,
        openUrl,
        dateLabel: sendDateLabel(tree.sendDate, tree.year),
      });
      const delivery: Delivery = {
        id: randomUUID(),
        giftId: g.id,
        channel: channel.id,
        idempotencyKey: `gift:${g.id}`,
        status: "scheduled",
        attempts: 0,
        href: pack.href,
        prefilled: pack.prefilled,
      };
      const existing = s.deliveries.find((d) => d.idempotencyKey === delivery.idempotencyKey);
      if (existing) {
        existing.href = delivery.href;
        existing.prefilled = delivery.prefilled;
        existing.status = "scheduled";
      } else s.deliveries.push(delivery);
      return { giftId: g.id, name: contact.name, href: pack.href, prefilled: pack.prefilled };
    });
    return {
      scheduled: prepared.filter(Boolean).length,
      items: prepared.filter((x): x is NonNullable<typeof x> => Boolean(x)),
      notice: `Programaste ${prepared.filter(Boolean).length} regalos. El ${sendDateLabel(tree.sendDate, tree.year)} a medianoche ábrelos y envía cada WhatsApp desde tu teléfono.`,
    };
  });
}

export function metadataForOwnerGifts(treeId: string): PublicGiftMeta[] {
  return ownerScene(treeId).gifts;
}

export function openByToken(token: string, clock: Clock = systemClock) {
  const s = readStore();
  const hashed = hashSecret(token, secrets().sessionSecret);
  const gift = s.gifts.find((g) => g.openTokenHash.length === hashed.length && constantTimeEqual(g.openTokenHash, hashed));
  if (!gift) throw new AppError("not_found", PUBLIC_ERRORS.credentials);
  return openGiftRecord(gift, s, clock);
}

function openGiftRecord(gift: Gift, s: ReturnType<typeof readStore>, clock: Clock) {
  const tree = s.trees.find((t) => t.id === gift.treeId);
  const contact = s.contacts.find((c) => c.id === gift.contactId);
  if (!tree || !contact) throw new AppError("not_found", PUBLIC_ERRORS.credentials);
  const sealed = toSealed(gift, contact, tree);
  try {
    const opened = openSealed(sealed, clock, (enc) => decryptUtf8(enc, encKey()));
    return {
      ...opened,
      senderLabel: gift.isAnonymous ? "Alguien que te quiere" : tree.displayName,
      dateLabel: sendDateLabel(tree.sendDate, tree.year),
    };
  } catch (e) {
    if (e instanceof AppError && e.code === "too_early") {
      return {
        sealed: true as const,
        meta: publicMeta(sealed, { owner: false }),
        dateLabel: sendDateLabel(tree.sendDate, tree.year),
        message: PUBLIC_ERRORS.tooEarly.replace("{fecha}", sendDateLabel(tree.sendDate, tree.year)),
      };
    }
    throw e;
  }
}

export function sealedListForTree(slug: string): PublicGiftMeta[] {
  const s = readStore();
  const tree = s.trees.find((t) => t.slug === slug);
  if (!tree) throw new AppError("not_found", PUBLIC_ERRORS.credentials);
  return s.gifts
    .filter((g) => g.treeId === tree.id && g.status !== "deleted")
    .map((g) => {
      const c = s.contacts.find((x) => x.id === g.contactId);
      if (!c) throw new AppError("not_found", PUBLIC_ERRORS.credentials);
      const meta = publicMeta(toSealed(g, c, tree), { owner: false });
      return meta;
    });
}

export function reportGift(giftId: string, reason: string) {
  return mutateStore((s) => {
    const gift = s.gifts.find((g) => g.id === giftId);
    if (!gift) throw new AppError("not_found", PUBLIC_ERRORS.credentials);
    s.reports.push({ id: randomUUID(), giftId, reason: sanitizeUserText(reason, 200), createdAt: new Date().toISOString() });
    gift.status = "held";
    gift.moderation = "held";
    return { ok: true };
  });
}

export function thankGift(giftId: string, content: string) {
  const allowed = new Set(["❤️", "🙏", "🎄", "Gracias de corazón", "Qué lindo detalle"]);
  if (!allowed.has(content)) throw new AppError("unprocessable", "Elige una frase de gracias.");
  return mutateStore((s) => {
    const gift = s.gifts.find((g) => g.id === giftId);
    if (!gift) throw new AppError("not_found", PUBLIC_ERRORS.credentials);
    if (s.thanks.some((t) => t.giftId === giftId)) throw new AppError("conflict", "Ya enviaste un gracias.");
    s.thanks.push({ giftId, content, createdAt: new Date().toISOString() });
    gift.status = "thanked";
    return { ok: true };
  });
}

export function optOutByGift(giftId: string) {
  return mutateStore((s) => {
    const gift = s.gifts.find((g) => g.id === giftId);
    if (!gift) throw new AppError("not_found", PUBLIC_ERRORS.credentials);
    const contact = s.contacts.find((c) => c.id === gift.contactId);
    if (!contact) throw new AppError("not_found", PUBLIC_ERRORS.credentials);
    if (!s.optOuts.some((o) => o.phoneHash === contact.phoneHash)) {
      s.optOuts.push({ phoneHash: contact.phoneHash, createdAt: new Date().toISOString() });
    }
    return { ok: true };
  });
}
