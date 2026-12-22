import { cookies, headers } from "next/headers";
import { LOCALE_COOKIE, LOCALE_HEADER, isLocale, matchLocale, type Locale } from "./config";
import { getMessages, type Messages } from "./messages";

/** Idioma de la petición en componentes de servidor: `?lang` (vía proxy) → cookie → Accept-Language → español. */
export async function getLocale(): Promise<Locale> {
  const h = await headers();
  const forwarded = h.get(LOCALE_HEADER);
  if (isLocale(forwarded)) return forwarded;
  const saved = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isLocale(saved)) return saved;
  return matchLocale(h.get("accept-language"));
}

export async function getDictionary(): Promise<{ locale: Locale; t: Messages }> {
  const locale = await getLocale();
  return { locale, t: getMessages(locale) };
}

/** Título de pestaña coherente: «Sección — ChristmasByou». */
export function pageTitle(section: string): string {
  return `${section} — ChristmasByou`;
}
