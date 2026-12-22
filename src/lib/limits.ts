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

/** Desfase (ms) de la zona horaria respecto a UTC en el instante dado: hora local − UTC. */
function tzOffsetMs(at: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(at);
  const n = (t: Intl.DateTimeFormatPartTypes) => Number(parts.find((p) => p.type === t)?.value ?? "0");
  const localAsUtc = Date.UTC(n("year"), n("month") - 1, n("day"), n("hour"), n("minute"), n("second"));
  return localAsUtc - Math.floor(at.getTime() / 1000) * 1000;
}

/** Instante UTC en que empieza (00:00 locales) la fecha elegida en `timeZone`. */
export function revealAtUtc(code: SendDateCode, year: number, timeZone: string): Date {
  const monthDay =
    code === "jan-6"
      ? { y: year + 1, m: 1, d: 6 }
      : { y: year, m: 12, d: code === "dec-24" ? 24 : code === "dec-25" ? 25 : 31 };
  const localMidnightAsUtc = Date.UTC(monthDay.y, monthDay.m - 1, monthDay.d, 0, 0, 0);
  // Dos pasadas por si el desfase cambia (horario de verano) entre la estimación y el resultado.
  let utc = localMidnightAsUtc - tzOffsetMs(new Date(localMidnightAsUtc), timeZone);
  utc = localMidnightAsUtc - tzOffsetMs(new Date(utc), timeZone);
  return new Date(utc);
}
