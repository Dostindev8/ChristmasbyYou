import Image from "next/image";
import Link from "next/link";
import { Heart, MessageCircle } from "lucide-react";
import { getDictionary } from "@/i18n/server";
import { rich } from "@/i18n/rich";
import { LcsBadge } from "./LcsBadge";

export const WHATSAPP_DISPLAY = "+1 849-473-7963";
export const WHATSAPP_URL = "https://wa.me/18494737963";

/**
 * Pie de página profesional y reutilizable (HTML/CSS real). Se muestra bajo el contenido de
 * Privacidad, Contacto y demás páginas informativas, dentro de la misma ventana.
 */
export async function SiteFooter() {
  const { t } = await getDictionary();
  const f = t.footer;
  return (
    <footer className="site-footer" aria-label={f.aria}>
      <div className="sf-main">
        <div className="sf-brand">
          <LcsBadge />
          <div className="sf-brand-text">
            <strong>Logic Code Spot</strong>
            <span>Software Solutions</span>
            <p>{f.tagline}</p>
          </div>
        </div>

        <div className="sf-contact">
          <MessageCircle className="sf-ico" size={22} aria-hidden />
          <div>
            <span className="sf-label">{f.whatsapp}</span>
            <a className="sf-phone" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
              {WHATSAPP_DISPLAY}
            </a>
          </div>
          <a className="btn sf-cta" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
            {f.cta}
          </a>
        </div>

        <div className="sf-greet">
          <p className="sf-merry">{f.merry}</p>
          <p>{rich(f.from, { brand: <b>Logic Code Spot</b> })}</p>
        </div>

        <div className="sf-art" aria-hidden>
          <Image src="/scene/home-scene.jpg" alt="" fill sizes="(max-width: 899px) 100vw, 320px" quality={70} />
        </div>
      </div>

      <div className="sf-legal">
        <p>{f.rights}</p>
        <nav aria-label={f.legalNav}>
          <Link href="/terminos">{f.terms}</Link>
          <Link href="/privacidad">{f.privacy}</Link>
          <Link href="/contacto">{f.contact}</Link>
        </nav>
        <p className="sf-made">{rich(f.made, { heart: <Heart size={14} fill="currentColor" aria-label={f.heartLabel} /> })}</p>
      </div>
    </footer>
  );
}
