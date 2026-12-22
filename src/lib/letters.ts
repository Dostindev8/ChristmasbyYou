import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { deflateRawSync, inflateRawSync } from "node:zlib";
import { z } from "zod";
import { mutateStore, readStore } from "@/db/store";
import type { StoreShape } from "@/db/types";
import { systemClock, type Clock } from "@/lib/clock";
import { normalizeE164 } from "@/lib/e164";
import { secrets } from "@/lib/env";
import { DEFAULT_LOCALE, LOCALES, LOCALE_META, type Locale } from "@/i18n/config";
import { format } from "@/i18n/format";
import { getMessages } from "@/i18n/messages";
import { AppError } from "@/lib/errors";
import { hashSecret } from "@/lib/keys";
import { SEND_DATES } from "@/lib/limits";
import { moderateText } from "@/lib/moderation";
import { sanitizeUserText } from "@/lib/sanitize";
import { LETTER_TZ, nextRevealAt } from "@/lib/reveal";
import { MESSAGE_MAX, WRAPS, messageLength, type WrapId } from "@/lib/studio";

export const MAX_LETTERS_PER_NUMBER = 2;
/** Días que se conservan los datos tras la entrega (fecha de apertura). Debe coincidir con la política de privacidad. */
export const RETENTION_DAYS = 30;
const RETENTION_MS = RETENTION_DAYS * 86_400_000;
const retentionEnd = (revealAt: Date) => new Date(revealAt.getTime() + RETENTION_MS);
export const SIGNATURE_MAX = 40;
const WRAP_IDS = WRAPS.map((w) => w.id) as [WrapId, ...WrapId[]];

// ───────── Sellado: token autocontenido (AES-256-GCM) ─────────

type Meta = { v: 1; w: WrapId; r: string; c: string; p: string };
type Body = { m: string; s: string; a: boolean };

export function letterKeyHex(): string {
  const k = secrets().messageKey;
  return k.length === 64 && /^[0-9a-f]+$/i.test(k) ? k : hashSecret(k, "aguinaldo-key-pad").slice(0, 64);
}

function seal(plain: Buffer, keyHex: string, aad: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", Buffer.from(keyHex, "hex"), iv);
  cipher.setAAD(Buffer.from(aad, "utf8"));
  const ct = Buffer.concat([cipher.update(plain), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), ct]).toString("base64url");
}

function unseal(part: string, keyHex: string, aad: string): Buffer | null {
  try {
    const raw = Buffer.from(part, "base64url");
    if (raw.length < 29) return null;
    const decipher = createDecipheriv("aes-256-gcm", Buffer.from(keyHex, "hex"), raw.subarray(0, 12));
    decipher.setAAD(Buffer.from(aad, "utf8"));
    decipher.setAuthTag(raw.subarray(12, 28));
    return Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]);
  } catch {
    return null;
  }
}

export type SealInput = {
  wrap: WrapId;
  message: string;
  signature: string;
  anonymous: boolean;
  phoneHash: string;
  revealAt: Date;
  createdAt: Date;
};

/** Devuelve `meta.body`. La carta no existe en claro en ningún sitio. */
export function sealLetter(input: SealInput, keyHex: string): string {
  const meta: Meta = { v: 1, w: input.wrap, r: input.revealAt.toISOString(), c: input.createdAt.toISOString(), p: input.phoneHash };
  const metaPart = seal(Buffer.from(JSON.stringify(meta), "utf8"), keyHex, "meta");
  const body: Body = { m: input.message, s: input.signature, a: input.anonymous };
  const bodyPart = seal(deflateRawSync(Buffer.from(JSON.stringify(body), "utf8")), keyHex, metaPart);
  return `${metaPart}.${bodyPart}`;
}

export function tokenHash(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export type LetterView =
  | { state: "invalid" }
  | { state: "sealed"; wrap: WrapId; revealAt: string; label: string; serverNow: string }
  | { state: "held" }
  | { state: "stopped" }
  | { state: "expired" }
  | { state: "revealed"; wrap: WrapId; revealAt: string; message: string; signature: string; anonymous: boolean };

export type LetterGate = { held: (hash: string) => boolean; optedOut: (phoneHash: string) => boolean };

/**
 * ÚNICO punto que puede devolver el mensaje. Antes de `reveal_at` (reloj del servidor)
 * el cuerpo ni siquiera se descifra, así que no existe forma de filtrarlo.
 */
export function inspectLetter(token: string, keyHex: string, clock: Clock, gate: LetterGate, locale: Locale = DEFAULT_LOCALE): LetterView {
  if (typeof token !== "string" || token.length > 6000) return { state: "invalid" };
  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return { state: "invalid" };
  const [metaPart, bodyPart] = parts as [string, string];
  const metaBuf = unseal(metaPart, keyHex, "meta");
  if (!metaBuf) return { state: "invalid" };
  let meta: Meta;
  try {
    meta = JSON.parse(metaBuf.toString("utf8")) as Meta;
  } catch {
    return { state: "invalid" };
  }
  if (meta.v !== 1 || !WRAP_IDS.includes(meta.w)) return { state: "invalid" };
  const revealAt = new Date(meta.r);
  if (Number.isNaN(revealAt.getTime())) return { state: "invalid" };

  const now = clock.now();
  // Retención: pasados RETENTION_DAYS desde la apertura la carta deja de entregarse (ni se descifra).
  if (now.getTime() >= retentionEnd(revealAt).getTime()) return { state: "expired" };

  // Fail closed: reportada o detenida ⇒ nunca se muestra.
  if (gate.held(tokenHash(token))) return { state: "held" };
  if (gate.optedOut(meta.p)) return { state: "stopped" };

  if (now.getTime() < revealAt.getTime()) {
    return { state: "sealed", wrap: meta.w, revealAt: revealAt.toISOString(), label: dateLabel(revealAt, locale), serverNow: now.toISOString() };
  }
  const bodyBuf = unseal(bodyPart, keyHex, metaPart);
  if (!bodyBuf) return { state: "invalid" };
  try {
    const body = JSON.parse(inflateRawSync(bodyBuf).toString("utf8")) as Body;
    return { state: "revealed", wrap: meta.w, revealAt: revealAt.toISOString(), message: body.m, signature: body.s, anonymous: body.a };
  } catch {
    return { state: "invalid" };
  }
}

export function dateLabel(date: Date, locale: Locale = DEFAULT_LOCALE): string {
  return new Intl.DateTimeFormat(LOCALE_META[locale].intl, { timeZone: LETTER_TZ, day: "numeric", month: "long", year: "numeric" }).format(date);
}

// ───────── Servicio (validación, límites, ALTO, reportes) ─────────

export const CreateLetterSchema = z
  .object({
    wrap: z.enum(WRAP_IDS),
    message: z.string().min(1).max(2000),
    senderName: z.string().max(80).optional(),
    anonymous: z.boolean(),
    phone: z.string().min(7).max(24),
    sendDate: z.enum(SEND_DATES),
    acceptTerms: z.literal(true),
    /** Idioma de la interfaz del remitente: define el texto del WhatsApp y los mensajes de error. */
    locale: z.enum(LOCALES).optional(),
  })
  .strict();

export type CreatedLetter = { token: string; revealAt: string; label: string; waNumber: string; limitLeft: number; locale: Locale };

function dbGate(): LetterGate {
  const s = readStore();
  const holds = new Set(s.letterHolds);
  const stops = new Set(s.optOuts.map((o) => o.phoneHash));
  return { held: (h) => holds.has(h), optedOut: (p) => stops.has(p) };
}

/** Guarda la caducidad más lejana de una clave (varias cartas al mismo número comparten cupo). */
function setExpiry(s: StoreShape, key: string, at: Date) {
  const prev = s.letterExp[key] ? new Date(s.letterExp[key]!).getTime() : 0;
  if (at.getTime() > prev) s.letterExp[key] = at.toISOString();
}

/** Elimina los datos de carta cuya retención venció. Devuelve cuántos registros borró. */
export function purgeExpired(s: StoreShape, nowMs: number): number {
  let removed = 0;
  for (const [key, iso] of Object.entries(s.letterExp)) {
    if (new Date(iso).getTime() > nowMs) continue;
    const id = key.slice(2);
    if (key.startsWith("c:")) delete s.letterCounts[id];
    else if (key.startsWith("h:")) s.letterHolds = s.letterHolds.filter((h) => h !== id);
    else if (key.startsWith("r:")) s.letterReports = s.letterReports.filter((r) => r.id !== id);
    delete s.letterExp[key];
    removed += 1;
  }
  return removed;
}

function metaOf(token: string): Meta | null {
  const first = token.split(".")[0];
  const buf = first ? unseal(first, letterKeyHex(), "meta") : null;
  if (!buf) return null;
  try {
    return JSON.parse(buf.toString("utf8")) as Meta;
  } catch {
    return null;
  }
}

export async function createLetter(raw: unknown, clock: Clock = systemClock, fallbackLocale: Locale = DEFAULT_LOCALE): Promise<CreatedLetter> {
  const input = CreateLetterSchema.parse(raw);
  const locale = input.locale ?? fallbackLocale;

  const phone = normalizeE164(input.phone);
  if (!phone.ok) throw new AppError("bad_request", "invalidPhone");

  const message = sanitizeUserText(input.message, 2000);
  if (messageLength(message) < 1) throw new AppError("bad_request", "writeMessage");
  if (messageLength(message) > MESSAGE_MAX) throw new AppError("bad_request", "messageTooLong", { max: MESSAGE_MAX });

  const signature = input.anonymous ? "" : sanitizeUserText(input.senderName ?? "", SIGNATURE_MAX);
  if (!input.anonymous && signature.length === 0) throw new AppError("bad_request", "nameOrAnonymous");

  // Moderación fail-closed: cualquier duda o error ⇒ no se crea.
  let verdict: ReturnType<typeof moderateText>;
  try {
    verdict = moderateText(`${message} ${signature}`);
  } catch {
    throw new AppError("unavailable", "moderationUnavailable");
  }
  if (verdict.verdict !== "approved") {
    throw new AppError("unprocessable", "notAllowed");
  }

  const { phoneSecret } = secrets();
  const phoneHash = hashSecret(phone.e164, phoneSecret);
  const now = clock.now();
  const revealAt = nextRevealAt(input.sendDate, now);

  // 1) Sellar (puro). 2) Reservar cupo de forma atómica. Si algo falla, nada queda a medias.
  const token = sealLetter({ wrap: input.wrap, message, signature, anonymous: input.anonymous, phoneHash, revealAt, createdAt: now }, letterKeyHex());

  const used = await mutateStore((s) => {
    purgeExpired(s, now.getTime());
    if (s.optOuts.some((o) => o.phoneHash === phoneHash)) return -1;
    const n = s.letterCounts[phoneHash] ?? 0;
    if (n >= MAX_LETTERS_PER_NUMBER) return n;
    s.letterCounts[phoneHash] = n + 1;
    setExpiry(s, `c:${phoneHash}`, retentionEnd(revealAt));
    return n;
  });
  if (used === -1) throw new AppError("forbidden", "optedOut");
  if (used >= MAX_LETTERS_PER_NUMBER) {
    throw new AppError("conflict", "limitReached");
  }

  return {
    token,
    revealAt: revealAt.toISOString(),
    label: dateLabel(revealAt, locale),
    waNumber: phone.e164.replace(/^\+/, ""),
    limitLeft: MAX_LETTERS_PER_NUMBER - used - 1,
    locale,
  };
}

export function viewLetter(token: string, clock: Clock = systemClock, locale: Locale = DEFAULT_LOCALE): LetterView {
  return inspectLetter(token, letterKeyHex(), clock, dbGate(), locale);
}

/** ALTO: el destinatario deja de recibir. Idempotente y sin revelar si la carta existía. */
export async function stopLetter(token: string): Promise<void> {
  const parts = token.split(".");
  const metaBuf = parts[0] ? unseal(parts[0], letterKeyHex(), "meta") : null;
  if (!metaBuf) return;
  let phoneHash: string;
  try {
    phoneHash = (JSON.parse(metaBuf.toString("utf8")) as Meta).p;
  } catch {
    return;
  }
  await mutateStore((s) => {
    purgeExpired(s, Date.now());
    // Las marcas de ALTO se conservan (solo huellas irreversibles) para respetar siempre la petición.
    if (!s.optOuts.some((o) => o.phoneHash === phoneHash)) s.optOuts.push({ phoneHash, createdAt: new Date().toISOString() });
  });
}

/** Reportar: la carta queda retenida (nunca más se muestra) hasta revisión humana. */
export async function reportLetter(token: string, reason: string): Promise<void> {
  const meta = metaOf(token);
  if (!meta) return;
  const revealAt = new Date(meta.r);
  if (Number.isNaN(revealAt.getTime())) return;
  const hash = tokenHash(token);
  const now = new Date();
  await mutateStore((s) => {
    purgeExpired(s, now.getTime());
    if (!s.letterHolds.includes(hash)) s.letterHolds.push(hash);
    s.letterReports.push({ id: hash.slice(0, 16), reason: sanitizeUserText(reason, 200), createdAt: now.toISOString() });
    setExpiry(s, `h:${hash}`, retentionEnd(revealAt));
    setExpiry(s, `r:${hash.slice(0, 16)}`, retentionEnd(revealAt));
  });
}

export function waPrefill(url: string, label: string, locale: Locale = DEFAULT_LOCALE): string {
  return format(getMessages(locale).whatsapp.prefill, { label, url });
}

export { LETTER_TZ, nextRevealAt };

