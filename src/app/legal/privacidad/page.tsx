import type { Metadata } from "next";
import { Lock } from "lucide-react";
import { AppWindow } from "@/components/AppWindow";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Privacidad — ChristmasByou",
  description: "Qué guarda ChristmasByou, cómo lo protege y cuándo lo elimina.",
};

export default function Page() {
  return (
    <AppWindow>
      <div className="info-page">
        <h1>Privacidad</h1>
        <div className="info-panel">
          <span className="info-ico">
            <Lock size={24} aria-hidden />
          </span>
          <p>
            ChristmasByou guarda solo lo necesario para entregar tu carta. Los teléfonos se guardan únicamente como una huella irreversible y los
            mensajes viajan cifrados dentro del enlace. El contenido no se muestra antes de la fecha elegida. No vendemos tus datos ni mostramos
            anuncios. Los datos se eliminan 30 días después de la entrega.
          </p>
        </div>

        <h2>Con más detalle</h2>
        <ul className="info-list">
          <li>Tu carta se cifra con AES-256-GCM y vive dentro del enlace; no la guardamos en una base de datos legible.</li>
          <li>El servidor no entrega el mensaje, la firma ni ninguna parte de la carta antes de la fecha de apertura.</li>
          <li>No guardamos el número en claro: solo una huella irreversible para limitar a 2 cartas por número y respetar el ALTO.</li>
          <li>Si alguien responde ALTO, conservamos únicamente esa huella para no volver a escribirle.</li>
          <li>El envío por WhatsApp lo haces tú desde tu teléfono; ChristmasByou no manda mensajes por ti.</li>
        </ul>
      </div>
      <SiteFooter />
    </AppWindow>
  );
}
