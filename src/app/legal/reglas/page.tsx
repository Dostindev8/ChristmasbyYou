import type { Metadata } from "next";
import { AppWindow } from "@/components/AppWindow";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = { title: "Reglas de convivencia — ChristmasByou" };

const RULES = [
  "Mi mensaje es amable y respetuoso: no incluye insultos, amenazas, acoso, discriminación ni contenido sexual.",
  "No comparto datos personales, bancarios ni enlaces sospechosos.",
  "Tengo el consentimiento de la persona para enviarle esta carta por WhatsApp.",
  "Entiendo que mi mensaje pasa por moderación automática y que, si hay duda, no se sella.",
  "Aunque elija firmar como anónimo, el WhatsApp con el enlace sale desde mi teléfono, así que el destinatario puede reconocerme.",
] as const;

export default function Page() {
  return (
    <AppWindow>
      <div className="info-page">
        <h1>Reglas de convivencia</h1>
        <ul className="info-list">
          {RULES.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      </div>
      <SiteFooter />
    </AppWindow>
  );
}
