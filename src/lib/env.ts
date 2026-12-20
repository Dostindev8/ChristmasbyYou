import { randomBytes } from "node:crypto";

function requiredDevFallback(name: string, bytes: number): string {
  const v = process.env[name];
  if (v && v.length >= 16) return v;
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_EPHEMERAL_SECRETS !== "1") {
    throw new Error(`missing_${name}`);
  }
  return randomBytes(bytes).toString("hex");
}

export function secrets() {
  return {
    messageKey: requiredDevFallback("MESSAGE_ENCRYPTION_KEY", 32),
    phoneSecret: requiredDevFallback("PHONE_HASH_SECRET", 32),
    ipSecret: requiredDevFallback("IP_HASH_SECRET", 32),
    sessionSecret: requiredDevFallback("SESSION_SECRET", 32),
    appUrl: process.env.APP_URL ?? "http://localhost:3000",
  };
}
