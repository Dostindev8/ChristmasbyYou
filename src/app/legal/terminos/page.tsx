import type { Metadata } from "next";
import { AppWindow } from "@/components/AppWindow";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = { title: "Términos de Uso — ChristmasByou" };

export default function Page() {
  return (
    <AppWindow>
      <div className="info-page">
        <h1>Términos de Uso</h1>
        <p className="info-lead">ChristmasByou es un servicio gratuito de Logic Code Spot para crear cartas navideñas selladas y compartirlas por WhatsApp.</p>
        <ul className="info-list">
          <li>Edad mínima 13 años; los menores deben usarlo con un adulto responsable.</li>
          <li>Está prohibido el acoso, el spam, el contenido ofensivo y escribir a personas sin su consentimiento.</li>
          <li>El mensaje pasa por una revisión automática; si no cumple las reglas, no se sella.</li>
          <li>El envío por WhatsApp lo realizas tú desde tu propio teléfono. ChristmasByou no manda mensajes a terceros.</li>
          <li>Cada número puede recibir hasta 2 cartas y puede detenerlas respondiendo ALTO.</li>
          <li>Las cartas se eliminan 30 días después de su entrega.</li>
        </ul>
      </div>
      <SiteFooter />
    </AppWindow>
  );
}
