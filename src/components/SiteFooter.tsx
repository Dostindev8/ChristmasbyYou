import Image from "next/image";
import Link from "next/link";
import { Heart, MessageCircle } from "lucide-react";
import { LcsBadge } from "./LcsBadge";

export const WHATSAPP_DISPLAY = "+1 849-473-7963";
export const WHATSAPP_URL = "https://wa.me/18494737963";

/**
 * Pie de página profesional y reutilizable (HTML/CSS real). Se muestra bajo el contenido de
 * Privacidad, Contacto y demás páginas informativas, dentro de la misma ventana.
 */
export function SiteFooter() {
  return (
    <footer className="site-footer" aria-label="Información de Logic Code Spot">
      <div className="sf-main">
        <div className="sf-brand">
          <LcsBadge />
          <div className="sf-brand-text">
            <strong>Logic Code Spot</strong>
            <span>Software Solutions</span>
            <p>Tu lugar seguro, soluciones con tecnología.</p>
          </div>
        </div>

        <div className="sf-contact">
          <MessageCircle className="sf-ico" size={22} aria-hidden />
          <div>
            <span className="sf-label">WhatsApp</span>
            <a className="sf-phone" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
              {WHATSAPP_DISPLAY}
            </a>
          </div>
          <a className="btn sf-cta" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
            Escríbenos
          </a>
        </div>

        <div className="sf-greet">
          <p className="sf-merry">¡Feliz Navidad!</p>
          <p>
            de parte de <b>Logic Code Spot</b>
          </p>
        </div>

        <div className="sf-art" aria-hidden>
          <Image src="/scene/home-scene.jpg" alt="" fill sizes="(max-width: 899px) 100vw, 320px" quality={70} />
        </div>
      </div>

      <div className="sf-legal">
        <p>© 2026 Logic Code Spot. Todos los derechos reservados.</p>
        <nav aria-label="Enlaces legales">
          <Link href="/terminos">Términos de Uso</Link>
          <Link href="/privacidad">Política de Privacidad</Link>
          <Link href="/contacto">Contacto</Link>
        </nav>
        <p className="sf-made">
          Hecho con <Heart size={14} fill="currentColor" aria-label="amor" /> en República Dominicana
        </p>
      </div>
    </footer>
  );
}
