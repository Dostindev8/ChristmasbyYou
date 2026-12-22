import type { Metadata } from "next";
import { Mail, MessageCircle, ShieldAlert } from "lucide-react";
import { AppWindow } from "@/components/AppWindow";
import { SiteFooter, WHATSAPP_DISPLAY, WHATSAPP_URL } from "@/components/SiteFooter";
import { getDictionary, pageTitle } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: pageTitle(t.meta.contact.title), description: t.meta.contact.description };
}

export default async function ContactoPage() {
  const { t } = await getDictionary();
  const p = t.pages.contact;
  return (
    <AppWindow>
      <div className="info-page">
        <h1>{p.title}</h1>
        <p className="info-lead">{p.lead}</p>
        <div className="info-cards">
          <section className="info-card">
            <h2>
              <MessageCircle size={18} aria-hidden /> {p.whatsappTitle}
            </h2>
            <p>{WHATSAPP_DISPLAY}</p>
            <a className="btn sf-cta" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
              {p.cta}
            </a>
          </section>
          <section className="info-card">
            <h2>
              <ShieldAlert size={18} aria-hidden /> {p.reportTitle}
            </h2>
            <p>{p.reportBody}</p>
          </section>
          <section className="info-card">
            <h2>
              <Mail size={18} aria-hidden /> {p.dataTitle}
            </h2>
            <p>{p.dataBody}</p>
          </section>
        </div>
      </div>
      <SiteFooter />
    </AppWindow>
  );
}
