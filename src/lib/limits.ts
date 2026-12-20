export const LIMITS = {
  maxGiftsPerContact: 2,
  maxGiftsPerSenderPerTree: 5,
  maxGiftsPerTree: 500,
  maxContactsPerTree: 200,
  maxMessageChars: 600,
  minMessageChars: 1,
  maxSignatureChars: 40,
  maxDisplayNameChars: 60,
  ownerKeyLength: 20,
  publicSlugLength: 10,
  giftsPerDayPerIp: 30,
} as const;

export const SEND_DATES = ["dec-24", "dec-25", "dec-31", "jan-6"] as const;
export type SendDateCode = (typeof SEND_DATES)[number];

export function sendDateLabel(code: SendDateCode, year: number): string {
  switch (code) {
    case "dec-24":
      return `24 de diciembre de ${year}`;
    case "dec-25":
      return `25 de diciembre de ${year}`;
    case "dec-31":
      return `31 de diciembre de ${year}`;
    case "jan-6":
      return `6 de enero de ${year + 1}`;
  }
}

export function revealAtUtc(code: SendDateCode, year: number, timeZone: string): Date {
  const monthDay =
    code === "jan-6"
      ? { y: year + 1, m: 1, d: 6 }
      : { y: year, m: 12, d: code === "dec-24" ? 24 : code === "dec-25" ? 25 : 31 };
  const asLocal = `${monthDay.y}-${String(monthDay.m).padStart(2, "0")}-${String(monthDay.d).padStart(2, "0")}T00:00:00`;
  const utcGuess = new Date(`${asLocal}Z`);
  const inTz = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(utcGuess);
  const get = (t: Intl.DateTimeFormatPartTypes) => inTz.find((p) => p.type === t)?.value ?? "00";
  const tzHour = Number(get("hour"));
  const tzMin = Number(get("minute"));
  const offsetMs = tzHour * 3600000 + tzMin * 60000;
  return new Date(utcGuess.getTime() - offsetMs);
}
