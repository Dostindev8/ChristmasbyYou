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

export class AppError extends Error {
  constructor(
    public readonly code: ApiErrorCode,
    public readonly publicMessage: string,
  ) {
    super(publicMessage);
    this.name = "AppError";
  }

  status(): number {
    return HTTP_STATUS[this.code];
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
