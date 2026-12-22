import type { Metadata } from "next";
import { AppWindow } from "@/components/AppWindow";
import { SiteFooter } from "@/components/SiteFooter";
import { getDictionary, pageTitle } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: pageTitle(t.meta.terms.title) };
}

export default async function Page() {
  const { t } = await getDictionary();
  const p = t.pages.terms;
  return (
    <AppWindow>
      <div className="info-page">
        <h1>{p.title}</h1>
        <p className="info-lead">{p.lead}</p>
        <ul className="info-list">
          {p.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        {t.common.legalNote ? <p className="info-note">{t.common.legalNote}</p> : null}
      </div>
      <SiteFooter />
    </AppWindow>
  );
}
