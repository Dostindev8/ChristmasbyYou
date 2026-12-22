import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE, LOCALE_HEADER, isLocale } from "@/i18n/config";

/**
 * Enlaces con idioma: `https://…/c/<token>?lang=fr` muestra la página en francés y recuerda la elección.
 * Solo corre cuando existe `?lang=` (ver matcher). No redirige: las vistas previas de enlaces (WhatsApp) y
 * los rastreadores reciben la misma página, ya en ese idioma.
 */
export function proxy(request: NextRequest) {
  const lang = request.nextUrl.searchParams.get("lang");
  if (!isLocale(lang)) return NextResponse.next();

  const headers = new Headers(request.headers);
  headers.set(LOCALE_HEADER, lang);
  const response = NextResponse.next({ request: { headers } });
  response.cookies.set(LOCALE_COOKIE, lang, {
    path: "/",
    maxAge: LOCALE_COOKIE_MAX_AGE,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  return response;
}

export const config = {
  // Los tokens de carta contienen un punto (`<meta>.<cuerpo>`), así que solo se excluyen extensiones de archivos estáticos.
  matcher: [
    {
      source: "/((?!api|_next|.*\\.(?:ico|png|jpe?g|webp|avif|gif|svg|js|css|map|txt|xml|json|mp3|mp4|webm|woff2?)$).*)",
      has: [{ type: "query", key: "lang" }],
    },
  ],
};
