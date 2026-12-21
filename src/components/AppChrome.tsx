"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LcsBadge } from "./LcsBadge";

export function AppChrome() {
  const path = usePathname();
  const current =
    path === "/" ? "home"
    : path.startsWith("/legal/reportar") ? "contact"
    : path.startsWith("/legal") ? "about"
    : path.startsWith("/crear") || path.startsWith("/entrar") || path.startsWith("/mi") ? "home"
    : undefined;

  return (
    <header className="chrome">
      <div className="chrome-brand">
        <span className="dots" aria-hidden><i className="r" /><i className="y" /><i className="g" /></span>
        <Link href="/" className="brand" aria-label="ChristmasByou inicio">
          <LcsBadge compact />
          <span>ChristmasByou</span>
        </Link>
      </div>
      <nav className="nav" aria-label="Principal">
        <Link href="/" aria-current={current === "home" ? "page" : undefined}>
          <HomeIcon /> Home
        </Link>
        <Link href="/#como">
          <NewsIcon /> News
        </Link>
        <Link href="/legal/privacidad" aria-current={current === "about" ? "page" : undefined}>
          <AboutIcon /> About
        </Link>
        <Link href="/legal/reportar" aria-current={current === "contact" ? "page" : undefined}>
          <MailIcon /> Contact
        </Link>
      </nav>
    </header>
  );
}

function HomeIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 11 12 4l8 7v9H4z" />
    </svg>
  );
}
function NewsIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="5" y="4" width="14" height="16" rx="2" />
      <path d="M8 9h8M8 13h6" />
    </svg>
  );
}
function AboutIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="8" r="3" />
      <path d="M6 19c1.4-3 4-4.5 6-4.5S16.6 16 18 19" />
    </svg>
  );
}
function MailIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <path d="m3 8 9 6 9-6" />
    </svg>
  );
}
