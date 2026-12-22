import type { Metadata } from "next";
import { AppWindow } from "@/components/AppWindow";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = { title: "Reportar — ChristmasByou" };

export default function Page() {
  return (
    <AppWindow>
      <div className="info-page">
        <h1>Reportar una carta</h1>
        <p className="info-lead">
          Si una carta te lastima, ábrela y usa «Reportar»: queda retenida y no se vuelve a mostrar. También puedes escribirnos desde Contacto.
          «ALTO» es permanente: dejarás de recibir cartas de ChristmasByou.
        </p>
      </div>
      <SiteFooter />
    </AppWindow>
  );
}
