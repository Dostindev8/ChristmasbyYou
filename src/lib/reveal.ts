import { revealAtUtc, type SendDateCode } from "@/lib/limits";

/** Zona horaria oficial de entrega. El año nunca se escribe a mano: se calcula. */
export const LETTER_TZ = "America/Santo_Domingo";

const DAY_MS = 24 * 3600 * 1000;

/**
 * Próxima apertura de la fecha elegida, calculada con el reloj dado (el del servidor al sellar).
 * La fecha "vive" hasta el final de su día: si hoy es 25 de diciembre y eligen el 25, se abre ya.
 * 6 de enero pertenece a la Navidad que empezó el año anterior.
 */
export function nextRevealAt(code: SendDateCode, now: Date, tz: string = LETTER_TZ): Date {
  const y = now.getUTCFullYear();
  for (const christmasYear of [y - 1, y, y + 1]) {
    const reveal = revealAtUtc(code, christmasYear, tz);
    if (reveal.getTime() + DAY_MS > now.getTime()) return reveal;
  }
  return revealAtUtc(code, y + 2, tz);
}
