"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Globe } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { LOCALES, LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE, LOCALE_META, isLocale } from "@/i18n/config";

/**
 * Selector de idioma. Es un `<select>` nativo (accesible, teclado y móvil sin sorpresas) cubierto por una píldora
 * compacta. Al cambiar: guarda la cookie funcional, quita `?lang=` de la URL si estaba y recarga los datos del
 * servidor SIN perder el estado de la pantalla (borrador, fase de la intro).
 */
export function LanguageSwitcher({ variant = "chrome" }: { variant?: "chrome" | "floating" }) {
  const { locale, t } = useI18n();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function change(next: string) {
    if (!isLocale(next) || next === locale) return;
    const secure = window.location.protocol === "https:" ? "; secure" : "";
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; samesite=lax${secure}`;
    const url = new URL(window.location.href);
    const hadParam = url.searchParams.has("lang");
    url.searchParams.delete("lang");
    startTransition(() => {
      if (hadParam) router.replace(`${url.pathname}${url.search}${url.hash}`, { scroll: false });
      router.refresh();
    });
  }

  return (
    <label className={`lang-switch is-${variant}`} data-pending={pending ? "" : undefined}>
      <Globe size={17} aria-hidden strokeWidth={2} />
      <span className="lang-code" aria-hidden>
        {locale.toUpperCase()}
      </span>
      <select value={locale} onChange={(e) => change(e.target.value)} aria-label={`${t.common.language}: ${LOCALE_META[locale].native}`}>
        {LOCALES.map((code) => (
          <option key={code} value={code} lang={code}>
            {LOCALE_META[code].native}
          </option>
        ))}
      </select>
    </label>
  );
}
