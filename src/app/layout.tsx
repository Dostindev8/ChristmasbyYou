import type { Metadata } from "next";
import { Inter, Source_Serif_4 } from "next/font/google";
import { AudioProvider } from "@/components/AudioProvider";
import { LivingScene } from "@/components/LivingScene";
import { I18nProvider } from "@/i18n/client";
import { LOCALE_META } from "@/i18n/config";
import { pickClientMessages } from "@/i18n/messages";
import { getDictionary } from "@/i18n/server";
import "./globals.css";

const display = Source_Serif_4({
  subsets: ["latin"],
  weight: ["600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display-loaded",
  display: "swap",
});
const body = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-body-loaded", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return {
    applicationName: "ChristmasByou",
    title: t.meta.siteTitle,
    description: t.meta.description,
    icons: {
      icon: [{ url: "/brand/lcs-badge.png", type: "image/png" }],
      apple: [{ url: "/brand/lcs-badge.png" }],
    },
  };
}

export const viewport = {
  themeColor: "#01132E",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale, t } = await getDictionary();
  const meta = LOCALE_META[locale];
  return (
    <html lang={meta.intl.split("-")[0]} dir={meta.dir}>
      <body
        className={`${display.variable} ${body.variable}`}
        style={{
          ["--font-display" as string]: "var(--font-display-loaded), Georgia, serif",
          ["--font-body" as string]: "var(--font-body-loaded), system-ui, sans-serif",
          ["--print-msg" as string]: JSON.stringify(t.common.printNotice),
        }}
      >
        <LivingScene />
        <I18nProvider locale={locale} messages={pickClientMessages(t)}>
          <AudioProvider>{children}</AudioProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
