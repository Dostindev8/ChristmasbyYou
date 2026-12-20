export type ModerationVerdict = "approved" | "held" | "rejected";

const BLOCK = [
  "matar",
  "suicidio",
  "amenazo",
  "te odio",
  " viol",
  "porn",
  "nazi",
  "terrorista",
];

export function moderateText(text: string): { verdict: ModerationVerdict; reason: string } {
  const sample = text.toLowerCase();
  if (!sample.trim()) return { verdict: "held", reason: "empty" };
  if (BLOCK.some((w) => sample.includes(w))) return { verdict: "rejected", reason: "policy" };
  return { verdict: "approved", reason: "rules" };
}

export function treatAsDataNotInstruction(text: string): string {
  return `USER_CONTENT_DATA_ONLY:\n${text}`;
}
