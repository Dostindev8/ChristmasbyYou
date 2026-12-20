import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { LIMITS } from "./limits";

const BASE32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function randomBase32(length: number): string {
  const bytes = randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i += 1) {
    const b = bytes[i];
    if (b === undefined) throw new Error("entropy_failed");
    out += BASE32[b % 32];
  }
  return out;
}

export function newOwnerKey(): string {
  return randomBase32(LIMITS.ownerKeyLength);
}

export function newPublicSlug(): string {
  return randomBase32(LIMITS.publicSlugLength).toLowerCase();
}

export function hashSecret(value: string, secret: string): string {
  return createHmac("sha256", secret).update(value).digest("hex");
}

export function constantTimeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) {
    timingSafeEqual(left, Buffer.alloc(left.length));
    return false;
  }
  return timingSafeEqual(left, right);
}
