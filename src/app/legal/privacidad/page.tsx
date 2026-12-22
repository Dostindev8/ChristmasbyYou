import type { Metadata } from "next";
import { Lock } from "lucide-react";
import { AppWindow } from "@/components/AppWindow";
import { SiteFooter } from "@/components/SiteFooter";
import { getDictionary, pageTitle } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: pageTitle(t.meta.privacy.title), description: t.meta.privacy.description };
}

export default async function Page() {
  const { t } = await getDictionary();
  const p = t.pages.privacy;
  return (
    <AppWindow>
      <div className="info-page">
        <h1>{p.title}</h1>
        <div className="info-panel">
          <span className="info-ico">
            <Lock size={24} aria-hidden />
          </span>
          <p>{p.panel}</p>
        </div>

        <h2>{p.detailTitle}</h2>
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
