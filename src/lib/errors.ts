import type { Locale } from "@/i18n/config";
import { format } from "@/i18n/format";
import { getMessages, type Messages } from "@/i18n/messages";

export type ApiErrorCode =
  | "bad_request"
  | "unauthorized"
  | "forbidden"
  | "not_found"
  | "conflict"
  | "gone"
  | "payload_too_large"
  | "unsupported_media"
  | "unprocessable"
  | "too_early"
  | "rate_limited"
  | "unavailable";

export const HTTP_STATUS: Record<ApiErrorCode, number> = {
  bad_request: 400,
  unauthorized: 401,
  forbidden: 403,
  not_found: 404,
  conflict: 409,
  gone: 410,
  payload_too_large: 413,
  unsupported_media: 415,
  unprocessable: 422,
  too_early: 425,
  rate_limited: 429,
  unavailable: 503,
};

/** Claves traducibles de `messages.errors` (ver src/i18n/messages). */
export type ErrorKey = keyof Messages["errors"];

/**
 * `publicMessage` es una clave de `messages.errors` (se traduce al idioma de la petición) o, en el código
 * heredado, un texto ya redactado que se devuelve tal cual.
 */
export class AppError extends Error {
  constructor(
    public readonly code: ApiErrorCode,
    public readonly publicMessage: ErrorKey | (string & {}),
    public readonly vars?: Record<string, string | number>,
  ) {
    super(publicMessage);
    this.name = "AppError";
  }

  status(): number {
    return HTTP_STATUS[this.code];
  }

  /** Mensaje listo para mostrar en el idioma indicado. */
  messageFor(locale: Locale): string {
    const table = getMessages(locale).errors as Record<string, string>;
    const template = table[this.publicMessage];
    return template ? format(template, this.vars ?? {}) : this.publicMessage;
  }
}

export const PUBLIC_ERRORS = {
  credentials: "No pudimos abrir esa Navidad. Revisa tu llave.",
  tooEarly: "Este regalo se abre el {fecha}. Hasta entonces permanece sellado.",
  contactLimit: "Ya tienes 2 regalos para {nombre}. Dos sorpresas son suficiente para una sola persona.",
  treeFull: "Tu Navidad ya recibió todos los regalos que caben bajo el árbol. ¡Feliz Navidad!",
  invalidPhone: "Revisa este número: parece incompleto. Ejemplo: +1 809 555 0100.",
  optedOut: "{nombre} eligió no recibir mensajes de ChristmasByou. Su regalo queda guardado para entregar de otra forma.",
  wrapFailed: "No pudimos envolver tu regalo. Tu borrador está a salvo: inténtalo de nuevo.",
  held: "Este regalo está siendo revisado para cuidar a esta persona. Aparecerá cuando termine.",
  windowClosed: "La ventana para editar ya se cerró.",
} as const;
