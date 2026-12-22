import type { Metadata } from "next";
import { Inter, Source_Serif_4 } from "next/font/google";
import { AudioProvider } from "@/components/AudioProvider";
import { LivingScene } from "@/components/LivingScene";
import "./globals.css";

const display = Source_Serif_4({
  subsets: ["latin"],
  weight: ["600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display-loaded",
  display: "swap",
});
const body = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-body-loaded", display: "swap" });

export const metadata: Metadata = {
  applicationName: "ChristmasByou",
  title: "ChristmasByou — Comparte la magia de la Navidad",
  description: "Crea cartas navideñas personalizadas y envíalas por WhatsApp el 24, 25, 31 de diciembre o el 6 de enero. Hecho por Logic Code Spot.",
  icons: {
    icon: [{ url: "/brand/lcs-badge.png", type: "image/png" }],
    apple: [{ url: "/brand/lcs-badge.png" }],
  },
};

export const viewport = {
  themeColor: "#01132E",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className={`${display.variable} ${body.variable}`} style={{ ["--font-display" as string]: "var(--font-display-loaded), Georgia, serif", ["--font-body" as string]: "var(--font-body-loaded), system-ui, sans-serif" }}>
        <LivingScene />
        <AudioProvider>{children}</AudioProvider>
      </body>
    </html>
  );
}

