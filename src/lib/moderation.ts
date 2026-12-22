export type ModerationVerdict = "approved" | "held" | "rejected";

/**
 * Filtro básico y conservador (fail-closed ante coincidencia). Cubre los idiomas de la interfaz:
 * es · en · pt · fr · de · it. Es una primera compuerta, no sustituye la revisión humana de reportes.
 */
const BLOCK = [
  // es
  "matar",
  "suicidio",
  "amenazo",
  "te odio",
  " viol",
  "porn",
  "nazi",
  "terrorista",
  // en
  "suicide",
  "kill you",
  "i hate you",
  " rape",
  "terrorist",
  // pt
  "suicídio",
  "vou te matar",
  "te odeio",
  "estupro",
  // fr
  "je vais te tuer",
  "je te déteste",
  "terroriste",
  // de
  "selbstmord",
  "ich hasse dich",
  "ich bringe dich um",
  "vergewaltig",
  // it
  "ti uccido",
  "ti odio",
  "stupro",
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
