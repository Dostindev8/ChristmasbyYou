const DIGITS = /[^\d+]/g;

export type PhoneParse =
  | { ok: true; e164: string }
  | { ok: false; error: "invalid_phone" };

export function normalizeE164(raw: string, defaultCountry: "DO" | "US" | "MX" | "ES" | "BR" = "DO"): PhoneParse {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, error: "invalid_phone" };
  let digits = trimmed.replace(DIGITS, "");
  if (!digits.startsWith("+")) {
    if (defaultCountry === "DO" && digits.length === 10) digits = `+1${digits}`;
    else if (defaultCountry === "MX" && digits.length === 10) digits = `+52${digits}`;
    else if (defaultCountry === "ES" && digits.length === 9) digits = `+34${digits}`;
    else if (defaultCountry === "BR" && digits.length >= 10) digits = `+55${digits}`;
    else if (digits.length === 11 && digits.startsWith("1")) digits = `+${digits}`;
    else if (digits.startsWith("00")) digits = `+${digits.slice(2)}`;
    else digits = `+${digits}`;
  }
  if (!/^\+[1-9]\d{7,14}$/.test(digits)) return { ok: false, error: "invalid_phone" };
  return { ok: true, e164: digits };
}

export function maskPhone(e164: string): string {
  if (e164.length < 6) return "••••";
  return `${e164.slice(0, 3)} ••• ••• ${e164.slice(-4)}`;
}
