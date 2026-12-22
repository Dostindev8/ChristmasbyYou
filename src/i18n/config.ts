/**
 * Configuración de idiomas. Para añadir uno: crear `messages/<code>.ts` (tipado contra `Messages`),
 * registrarlo en `messages/index.ts` y agregarlo aquí. Los textos de la interfaz viven SOLO en `messages/`.
 */

export const LOCALES = ["es", "en", "pt", "fr", "de", "it"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "es";

/** Cookie funcional (no publicitaria) con el idioma elegido. */
export const LOCALE_COOKIE = "cbu-lang";
/** Cabecera interna: el proxy la fija cuando llega `?lang=xx` para que el render use ese idioma. */
export const LOCALE_HEADER = "x-cbu-locale";
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export type LocaleMeta = {
  /** Nombre del idioma en el propio idioma (lo que ve quien lo busca). */
  native: string;
  /** Etiqueta BCP 47 para `Intl` (fechas) y `<html lang>`. */
  intl: string;
  dir: "ltr" | "rtl";
};

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  es: { native: "Español", intl: "es-DO", dir: "ltr" },
  en: { native: "English", intl: "en-US", dir: "ltr" },
  pt: { native: "Português", intl: "pt-BR", dir: "ltr" },
  fr: { native: "Français", intl: "fr-FR", dir: "ltr" },
  de: { native: "Deutsch", intl: "de-DE", dir: "ltr" },
  it: { native: "Italiano", intl: "it-IT", dir: "ltr" },
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/** Elige el mejor idioma soportado a partir de `Accept-Language` (respeta los pesos q). */
export function matchLocale(acceptLanguage: string | null | undefined): Locale {
  if (!acceptLanguage) return DEFAULT_LOCALE;
  const ranked = acceptLanguage
    .split(",")
    .map((part, index) => {
      const [tag = "", ...params] = part.trim().split(";");
      const q = Number(params.find((p) => p.trim().startsWith("q="))?.split("=")[1] ?? "1");
      return { base: tag.trim().toLowerCase().split("-")[0] ?? "", q: Number.isFinite(q) ? q : 0, index };
    })
    .filter((x) => x.base && x.q > 0)
    .sort((a, b) => b.q - a.q || a.index - b.index);
  for (const { base } of ranked) if (isLocale(base)) return base;
  return DEFAULT_LOCALE;
}

/** Lee la cookie de idioma de una cabecera `Cookie` cruda (rutas API). */
export function localeFromCookieHeader(cookieHeader: string | null | undefined): Locale | null {
  if (!cookieHeader) return null;
  for (const chunk of cookieHeader.split(";")) {
    const [name, ...rest] = chunk.trim().split("=");
    if (name === LOCALE_COOKIE) {
      const value = rest.join("=");
      return isLocale(value) ? value : null;
    }
  }
  return null;
}

/** Idioma de una petición (rutas API): `?lang` reenviado → cookie → Accept-Language → por defecto. */
export function localeFromRequest(req: Request): Locale {
  const forwarded = req.headers.get(LOCALE_HEADER);
  if (isLocale(forwarded)) return forwarded;
  return localeFromCookieHeader(req.headers.get("cookie")) ?? matchLocale(req.headers.get("accept-language"));
}
