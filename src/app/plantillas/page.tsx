import type { Metadata } from "next";
import Link from "next/link";
import { AppWindow } from "@/components/AppWindow";
import { STUDIO_TEMPLATES } from "@/lib/studio";

export const metadata: Metadata = {
  title: "Plantillas — ChristmasByou",
  description: "Cinco plantillas de mensaje navideño listas para editar: familia, pareja, amistad, trabajo y secreta.",
};

export default function PlantillasPage() {
  return (
    <AppWindow>
      <div className="page-sec">
        <h1>Plantillas</h1>
        <p className="page-lead">Un punto de partida para decir lo que sientes. Elige una y edítala a tu manera: es tu carta.</p>
        <ul className="tpl-grid">
          {STUDIO_TEMPLATES.map((t) => (
            <li key={t.id} className="tpl-card">
              <h2>{t.label}</h2>
              <blockquote>{t.text}</blockquote>
              <Link className="btn btn-ghost" href={`/crear?plantilla=${t.id}`}>
                Usar esta plantilla
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </AppWindow>
  );
}
