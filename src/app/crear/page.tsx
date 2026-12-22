import type { Metadata } from "next";
import { AppWindow } from "@/components/AppWindow";
import { Studio } from "@/components/studio/Studio";
import { getDictionary, pageTitle } from "@/i18n/server";
import { STUDIO_TEMPLATES } from "@/lib/studio";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: pageTitle(t.meta.create.title), description: t.meta.create.description };
}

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
