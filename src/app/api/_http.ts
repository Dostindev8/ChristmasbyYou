import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { DEFAULT_LOCALE, localeFromRequest, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { AppError } from "@/lib/errors";

export function jsonOk(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

/** Respuesta de error en el idioma de la petición (`?lang` → cookie → Accept-Language). */
export function jsonErr(error: unknown, req?: Request | Locale) {
  const locale: Locale = typeof req === "string" ? req : req ? localeFromRequest(req) : DEFAULT_LOCALE;
  const errors = getMessages(locale).errors;
  if (error instanceof AppError) {
    return NextResponse.json({ error: error.messageFor(locale), code: error.code }, { status: error.status() });
  }
  if (error instanceof ZodError) {
    return NextResponse.json({ error: errors.badData, code: "bad_request" }, { status: 400 });
  }
  return NextResponse.json({ error: errors.generic, code: "unavailable" }, { status: 503 });
}
