import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";

const display = Fraunces({ subsets: ["latin"], variable: "--font-display-loaded", display: "swap" });
const body = Inter({ subsets: ["latin"], variable: "--font-body-loaded", display: "swap" });

export const metadata: Metadata = {
  title: "Aguinaldo — Navidad Virtual por WhatsApp",
  description: "Arma cartas y regalos sellados, programa el día y envíalos por WhatsApp. Hecho por Logic Code Spot.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className={`${display.variable} ${body.variable}`} style={{ ["--font-display" as string]: "var(--font-display-loaded), Georgia, serif", ["--font-body" as string]: "var(--font-body-loaded), system-ui, sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
