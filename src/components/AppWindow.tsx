import Link from "next/link";
import type { ReactNode } from "react";
import { LcsBadge } from "./LcsBadge";

export function AppWindow({
  children,
  current,
}: {
  children: ReactNode;
  current?: "home" | "news" | "about" | "contact";
}) {
  return (
    <div className="stage">
      <div className="window">
        <header className="chrome">
          <Link href="/" aria-label="Aguinaldo inicio" style={{ display: "flex", gap: 12, alignItems: "center", color: "inherit", textDecoration: "none" }}>
            <LcsBadge compact />
            <strong>Aguinaldo</strong>
          </Link>
          <nav className="nav" aria-label="Principal">
            <Link href="/" aria-current={current === "home" ? "page" : undefined}>Home</Link>
            <Link href="/#como" aria-current={current === "news" ? "page" : undefined}>News</Link>
            <Link href="/legal/privacidad" aria-current={current === "about" ? "page" : undefined}>About</Link>
            <Link href="/legal/reportar" aria-current={current === "contact" ? "page" : undefined}>Contact</Link>
          </nav>
        </header>
        {children}
      </div>
    </div>
  );
}
