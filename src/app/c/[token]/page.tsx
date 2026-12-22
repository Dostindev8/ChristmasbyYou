import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppWindow } from "@/components/AppWindow";
import { LetterReader } from "@/components/LetterReader";
import { getDictionary, pageTitle } from "@/i18n/server";
import { viewLetter } from "@/lib/letters";

// Siempre dinámico: la decisión sellada/abierta usa el reloj del servidor en cada petición.
export const dynamic = "force-dynamic";

// Vista previa genérica: nada del contenido ni del remitente sale en enlaces compartidos.
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  const m = t.meta.letter;
  return {
    title: pageTitle(m.title),
    description: m.description,
    robots: { index: false, follow: false, nocache: true },
    referrer: "no-referrer",
    openGraph: { title: m.title, description: m.ogDescription, type: "website" },
  };
}

export default async function LetterPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const { locale } = await getDictionary();
  const decoded = decodeURIComponent(token);
  const view = viewLetter(decoded, undefined, locale);
  if (view.state === "invalid") notFound();
  return (
    <AppWindow>
      <div className="reader">
        <LetterReader view={view} token={decoded} />
      </div>
    </AppWindow>
  );
}
