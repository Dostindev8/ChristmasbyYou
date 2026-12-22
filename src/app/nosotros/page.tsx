import type { Metadata } from "next";
import { AppWindow } from "@/components/AppWindow";
import { LcsBadge } from "@/components/LcsBadge";
import { getDictionary, pageTitle } from "@/i18n/server";
import { rich } from "@/i18n/rich";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: pageTitle(t.meta.about.title), description: t.meta.about.description };
}

export default async function NosotrosPage() {
  const { t } = await getDictionary();
  const p = t.pages.about;
  return (
    <AppWindow>
      <div className="page-sec">
        <LcsBadge />
        <h1>{p.title}</h1>
        <p className="page-lead">{rich(p.lead, { brand: <strong>Logic Code Spot Software Solutions</strong> })}</p>
        <h2>{p.doTitle}</h2>
        <p>{p.doBody}</p>
        <h2>{p.dontTitle}</h2>
        <ul className="plain-list">
          {p.dont.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </AppWindow>
  );
}
