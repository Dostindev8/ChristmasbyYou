import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppWindow } from "@/components/AppWindow";
import { LetterReader } from "@/components/LetterReader";
import { viewLetter } from "@/lib/letters";

// Siempre dinámico: la decisión sellada/abierta usa el reloj del servidor en cada petición.
export const dynamic = "force-dynamic";

// Vista previa genérica: nada del contenido ni del remitente sale en enlaces compartidos.
export const metadata: Metadata = {
  title: "Una carta de Navidad te espera — ChristmasByou",
  description: "Alguien te envió una carta de Navidad. Se abre en la fecha que eligió.",
  robots: { index: false, follow: false, nocache: true },
  referrer: "no-referrer",
  openGraph: { title: "Una carta de Navidad te espera", description: "Ábrela en la fecha elegida.", type: "website" },
};

export default async function LetterPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const decoded = decodeURIComponent(token);
  const view = viewLetter(decoded);
  if (view.state === "invalid") notFound();
  return (
    <AppWindow>
      <div className="reader">
        <LetterReader view={view} token={decoded} />
      </div>
    </AppWindow>
  );
}
