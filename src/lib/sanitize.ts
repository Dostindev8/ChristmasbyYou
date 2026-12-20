const TAGS = /<\/?[a-z][\s\S]*?>/gi;
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g;

export function sanitizeUserText(raw: string, max: number): string {
  const stripped = raw.replace(TAGS, " ").replace(CONTROL, "").replace(/\s+/g, " ").trim();
  return stripped.slice(0, max);
}

export function containsInactiveUrl(text: string): boolean {
  return /https?:\/\/|www\./i.test(text);
}

export function asInactiveLinksNote(text: string): string {
  if (!containsInactiveUrl(text)) return text;
  return text;
}
