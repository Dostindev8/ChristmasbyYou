import type { Metadata } from "next";
import { AppWindow } from "@/components/AppWindow";
import { SiteFooter } from "@/components/SiteFooter";
import { getDictionary, pageTitle } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: pageTitle(t.meta.report.title) };
}

export default async function Page() {
  const { t } = await getDictionary();
  const p = t.pages.report;
  return (
    <AppWindow>
      <div className="info-page">
        <h1>{p.title}</h1>
        <p className="info-lead">{p.lead}</p>
      </div>
      <SiteFooter />
    </AppWindow>
  );
}
