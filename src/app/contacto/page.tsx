import type { Metadata } from "next";
import { Mail, MessageCircle, ShieldAlert } from "lucide-react";
import { AppWindow } from "@/components/AppWindow";
import { SiteFooter, WHATSAPP_DISPLAY, WHATSAPP_URL } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Contacto — ChristmasByou",
  description: "Escríbenos por WhatsApp o reporta una carta. ChristmasByou es de Logic Code Spot.",
};

export default function ContactoPage() {
  return (
    <AppWindow>
      <div className="info-page">
        <h1>Contacto</h1>
        <p className="info-lead">¿Dudas, ideas o algo que no funciona? Escríbenos; respondemos en horario laboral de República Dominicana.</p>
        <div className="info-cards">
          <section className="info-card">
            <h2>
              <MessageCircle size={18} aria-hidden /> WhatsApp
            </h2>
            <p>{WHATSAPP_DISPLAY}</p>
            <a className="btn sf-cta" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
              Escríbenos
            </a>
          </section>
          <section className="info-card">
            <h2>
              <ShieldAlert size={18} aria-hidden /> Reportar una carta
            </h2>
            <p>Si una carta te lastima, ábrela y usa «Reportar»: queda retenida y no se vuelve a mostrar. Con «ALTO» dejas de recibir cartas de ChristmasByou.</p>
          </section>
          <section className="info-card">
            <h2>
              <Mail size={18} aria-hidden /> Sobre tus datos
            </h2>
            <p>Para consultas de privacidad, escríbenos por WhatsApp indicando el enlace de tu carta.</p>
          </section>
        </div>
      </div>
      <SiteFooter />
    </AppWindow>
  );
}
