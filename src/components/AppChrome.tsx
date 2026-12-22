"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Gift, House, Mail, Menu, ShieldCheck, SquarePen, Star, Users, X, type LucideIcon } from "lucide-react";
import { useI18n } from "@/i18n/client";
import type { ClientMessages } from "@/i18n/messages";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { LcsBadge } from "./LcsBadge";

type NavKey = "home" | "crear" | "plantillas" | "ejemplos" | "nosotros" | "privacidad" | "contacto";

const NAV: ReadonlyArray<{ key: NavKey; href: string; label: keyof Omit<ClientMessages["nav"], "label" | "openMenu" | "closeMenu">; Icon: LucideIcon }> = [
  { key: "home", href: "/", label: "home", Icon: House },
  { key: "crear", href: "/crear", label: "create", Icon: SquarePen },
  { key: "plantillas", href: "/plantillas", label: "templates", Icon: Gift },
  { key: "ejemplos", href: "/ejemplos", label: "examples", Icon: Star },
  { key: "nosotros", href: "/nosotros", label: "about", Icon: Users },
  { key: "privacidad", href: "/privacidad", label: "privacy", Icon: ShieldCheck },
  { key: "contacto", href: "/contacto", label: "contact", Icon: Mail },
];

export function activeNavKey(path: string): NavKey | undefined {
  if (path === "/") return "home";
  if (path.startsWith("/crear") || path.startsWith("/entrar") || path.startsWith("/mi/")) return "crear";
  if (path.startsWith("/plantillas")) return "plantillas";
  if (path.startsWith("/ejemplos")) return "ejemplos";
  if (path.startsWith("/nosotros")) return "nosotros";
  if (path.startsWith("/legal/reportar") || path.startsWith("/contacto")) return "contacto";
  if (path.startsWith("/legal") || path.startsWith("/privacidad") || path.startsWith("/terminos")) return "privacidad";
  return undefined;
}

export function AppChrome() {
  const { t } = useI18n();
  const path = usePathname();
  const current = activeNavKey(path);
  // El menú móvil queda abierto "para esta ruta": al navegar se cierra solo, sin efectos.
  const [openFor, setOpenFor] = useState<string | null>(null);
  const open = openFor === path;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenFor(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="chrome">
      <span className="dots" aria-hidden>
        <i className="r" />
        <i className="y" />
        <i className="g" />
      </span>
      <Link href="/" className="brand" aria-label={t.common.goHome}>
        <LcsBadge compact />
        <span className="brand-sep" aria-hidden />
        <span className="brand-word">
          <b>
            Christmas<em>Byou</em>
          </b>
          <small>by Logic Code Spot</small>
        </span>
      </Link>
      <button
        type="button"
        className="nav-toggle"
        aria-expanded={open}
        aria-controls="nav-main"
        aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
        onClick={() => setOpenFor(open ? null : path)}
      >
        {open ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
      </button>
      <nav id="nav-main" className={`nav${open ? " is-open" : ""}`} aria-label={t.nav.label}>
        {NAV.map(({ key, href, label, Icon }) => (
          <Link key={key} href={href} aria-current={current === key ? "page" : undefined}>
            <Icon size={16} aria-hidden strokeWidth={2} />
            {t.nav[label]}
          </Link>
        ))}
      </nav>
      <LanguageSwitcher />
    </header>
  );
}
