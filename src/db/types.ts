import type { GiftKind, GiftStatus } from "@/lib/sealing";
import type { SendDateCode } from "@/lib/limits";

export type Tree = {
  id: string;
  slug: string;
  ownerKeyHash: string;
  displayName: string;
  locale: "es";
  tz: string;
  sendDate: SendDateCode;
  year: number;
  revealAt: string;
  allowAnonymous: boolean;
  createdAt: string;
};

export type Contact = {
  id: string;
  treeId: string;
  name: string;
  phoneE164: string;
  phoneHash: string;
  createdAt: string;
};

export type Gift = {
  id: string;
  treeId: string;
  contactId: string;
  tipo: GiftKind;
  paper: string;
  ribbon: string;
  tag: string;
  messageEnc: string;
  signatureEnc: string;
  isAnonymous: boolean;
  photoKey: string | null;
  photoScan: "pending" | "clean" | "blocked" | null;
  status: GiftStatus;
  moderation: "approved" | "held" | "rejected";
  senderTokenHash: string;
  openTokenHash: string;
  openTokenEnc: string;
  receiptCode: string;
  createdAt: string;
  editedAt: string;
};

export type Delivery = {
  id: string;
  giftId: string;
  channel: "wame" | "whatsapp_cloud" | "link";
  idempotencyKey: string;
  status: GiftStatus;
  attempts: number;
  href: string;
  prefilled: string;
};

export type OptOut = { phoneHash: string; createdAt: string };
export type Report = { id: string; giftId: string; reason: string; createdAt: string };
export type Thanks = { giftId: string; content: string; createdAt: string };

export type StoreShape = {
  trees: Tree[];
  contacts: Contact[];
  gifts: Gift[];
  deliveries: Delivery[];
  optOuts: OptOut[];
  reports: Report[];
  thanks: Thanks[];
  /** Cartas selladas por número (HMAC del teléfono → cantidad). */
  letterCounts: Record<string, number>;
  /** Cartas detenidas con ALTO o retenidas por un reporte (hash del token). */
  letterHolds: string[];
  letterReports: { id: string; reason: string; createdAt: string }[];
  /** Caducidad (ISO) de cada dato de carta: `c:<huella>` cupo, `h:<hash>` retención, `r:<id>` reporte. */
  letterExp: Record<string, string>;
};

export const emptyStore = (): StoreShape => ({
  trees: [],
  contacts: [],
  gifts: [],
  deliveries: [],
  optOuts: [],
  reports: [],
  thanks: [],
  letterCounts: {},
  letterHolds: [],
  letterReports: [],
  letterExp: {},
});

