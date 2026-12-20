import { AppError, PUBLIC_ERRORS } from "./errors";
import type { Clock } from "./clock";

export type GiftKind = "box" | "bag" | "ornament" | "stocking" | "sealed_letter" | "party";

export type GiftStatus =
  | "draft"
  | "scheduled"
  | "queued"
  | "sent_to_provider"
  | "delivered"
  | "read"
  | "opened"
  | "thanked"
  | "failed_recoverable"
  | "failed_final"
  | "opted_out"
  | "held"
  | "rejected"
  | "hidden"
  | "deleted";

export type SealedGift = {
  id: string;
  treeId: string;
  contactId: string;
  contactName: string;
  tipo: GiftKind;
  paper: string;
  ribbon: string;
  tag: string;
  revealAt: Date;
  status: GiftStatus;
  moderation: "approved" | "held" | "rejected";
  isAnonymous: boolean;
  messageEnc: string;
  signatureEnc: string;
  photoKey: string | null;
  photoScan: "pending" | "clean" | "blocked" | null;
};

export type PublicGiftMeta = {
  id: string;
  tipo: GiftKind;
  paper: string;
  ribbon: string;
  tag: string;
  revealAt: string;
  status: GiftStatus;
  isAnonymous: boolean;
  contactName?: string;
};

export type OpenedGift = PublicGiftMeta & {
  message: string;
  signature: string;
  photoUrl: string | null;
};

export function isRevealTime(revealAt: Date, clock: Clock): boolean {
  return clock.now().getTime() >= revealAt.getTime();
}

export function publicMeta(gift: SealedGift, opts: { owner: boolean }): PublicGiftMeta {
  return {
    id: gift.id,
    tipo: gift.tipo,
    paper: gift.paper,
    ribbon: gift.ribbon,
    tag: gift.tag,
    revealAt: gift.revealAt.toISOString(),
    status: gift.status,
    isAnonymous: gift.isAnonymous,
    ...(opts.owner ? { contactName: gift.contactName } : {}),
  };
}

export function assertNoSecrets(payload: unknown): void {
  const json = JSON.stringify(payload);
  if (/"message"\s*:/.test(json) || /"signature"\s*:/.test(json) || /"photoUrl"\s*:/.test(json)) {
    throw new Error("sealed_payload_leaked");
  }
  if (json.includes("messageEnc") || json.includes("signatureEnc")) {
    throw new Error("ciphertext_leaked");
  }
}

export function openSealed(
  gift: SealedGift,
  clock: Clock,
  decrypt: (enc: string) => string,
): OpenedGift {
  if (gift.moderation === "held") {
    throw new AppError("forbidden", PUBLIC_ERRORS.held);
  }
  if (gift.moderation === "rejected" || gift.status === "hidden" || gift.status === "deleted") {
    throw new AppError("not_found", PUBLIC_ERRORS.credentials);
  }
  if (!isRevealTime(gift.revealAt, clock)) {
    throw new AppError("too_early", PUBLIC_ERRORS.tooEarly);
  }
  if (gift.photoKey && gift.photoScan !== "clean") {
    return {
      ...publicMeta(gift, { owner: false }),
      message: decrypt(gift.messageEnc),
      signature: decrypt(gift.signatureEnc),
      photoUrl: null,
    };
  }
  return {
    ...publicMeta(gift, { owner: false }),
    message: decrypt(gift.messageEnc),
    signature: decrypt(gift.signatureEnc),
    photoUrl: gift.photoKey && gift.photoScan === "clean" ? `/api/media/${gift.id}` : null,
  };
}
