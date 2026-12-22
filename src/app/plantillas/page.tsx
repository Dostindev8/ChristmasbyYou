import type { Metadata } from "next";
import Link from "next/link";
import { AppWindow } from "@/components/AppWindow";
import { getDictionary, pageTitle } from "@/i18n/server";
import { STUDIO_TEMPLATES } from "@/lib/studio";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: pageTitle(t.meta.templates.title), description: t.meta.templates.description };
}

export default async function PlantillasPage() {
  const { t } = await getDictionary();
  const p = t.pages.templates;
  return (
    <AppWindow>
      <div className="page-sec">
        <h1>{p.title}</h1>
        <p className="page-lead">{p.lead}</p>
        <ul className="tpl-grid">
          {STUDIO_TEMPLATES.map(({ id }) => (
            <li key={id} className="tpl-card">
              <h2>{t.studio.templates[id].label}</h2>
              <blockquote>{t.studio.templates[id].text}</blockquote>
              <Link className="btn btn-ghost" href={`/crear?plantilla=${id}`}>
                {p.use}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </AppWindow>
  );
}
