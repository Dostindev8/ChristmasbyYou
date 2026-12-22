import type { Metadata } from "next";
import { AppWindow } from "@/components/AppWindow";
import { LcsBadge } from "@/components/LcsBadge";

export const metadata: Metadata = {
  title: "Nosotros — ChristmasByou",
  description: "ChristmasByou es un proyecto de Logic Code Spot Software Solutions, de Santo Domingo, República Dominicana.",
};

export default function NosotrosPage() {
  return (
    <AppWindow>
      <div className="page-sec">
        <LcsBadge />
        <h1>Nosotros</h1>
        <p className="page-lead">
          ChristmasByou es un proyecto de <strong>Logic Code Spot Software Solutions</strong>, un estudio de software de Santo Domingo, República Dominicana.
        </p>
        <h2>Qué hacemos</h2>
        <p>Te ayudamos a escribir una carta navideña, elegirle un envoltorio y fijar el día en que se abre. Después tú la envías desde tu propio WhatsApp.</p>
        <h2>Qué no hacemos</h2>
        <ul className="plain-list">
          <li>No enviamos mensajes por ti: el WhatsApp lo envías tú, con un texto ya armado.</li>
          <li>No mostramos anuncios.</li>
          <li>No publicamos testimonios ni cifras que no podamos demostrar.</li>
        </ul>
      </div>
    </AppWindow>
  );
}
