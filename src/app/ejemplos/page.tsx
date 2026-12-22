import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AppWindow } from "@/components/AppWindow";
import { getDictionary, pageTitle } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: pageTitle(t.meta.examples.title), description: t.meta.examples.description };
}

/** Envoltorio de cada ejemplo (el texto vive en `pages.examples.items`, en el mismo orden). */
const EXAMPLE_WRAPS = [
  { id: "letter", src: "/wraps/letter.jpg" },
  { id: "box", src: "/wraps/box.jpg" },
  { id: "party", src: "/wraps/party.jpg" },
] as const;

export default async function EjemplosPage() {
  const { t } = await getDictionary();
  const p = t.pages.examples;
  return (
    <AppWindow>
      <div className="page-sec">
        <h1>{p.title}</h1>
        <p className="page-lead">{p.lead}</p>
        <ul className="ex-grid">
          {p.items.map((item, i) => {
            const wrap = EXAMPLE_WRAPS[i]!;
            return (
              <li key={wrap.id} className="ex-card">
                <span className="ex-photo">
                  <Image src={wrap.src} alt="" fill sizes="(max-width: 767px) 30vw, 120px" quality={70} />
                </span>
                <div>
                  <p className="ex-meta">
                    {t.wraps[wrap.id]} · {item.to}
                  </p>
                  <blockquote>{item.text}</blockquote>
                </div>
              </li>
            );
          })}
        </ul>
        <Link className="btn btn-gold" href="/crear">
          {p.cta}
        </Link>
      </div>
    </AppWindow>
  );
}
