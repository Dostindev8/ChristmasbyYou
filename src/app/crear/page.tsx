import type { Metadata } from "next";
import { AppWindow } from "@/components/AppWindow";
import { Studio } from "@/components/studio/Studio";
import { STUDIO_TEMPLATES } from "@/lib/studio";

export const metadata: Metadata = {
  title: "Crea tu carta — ChristmasByou",
  description: "Diseña tu carta navideña en tiempo real: elige un envoltorio, una plantilla y personaliza tu mensaje.",
};

export default async function CrearPage({ searchParams }: { searchParams: Promise<{ plantilla?: string | string[] }> }) {
  const { plantilla } = await searchParams;
  const wanted = Array.isArray(plantilla) ? plantilla[0] : plantilla;
  const initialTemplate = STUDIO_TEMPLATES.find((t) => t.id === wanted)?.id;
  return (
    <AppWindow>
      <Studio initialTemplate={initialTemplate} />
    </AppWindow>
  );
}
