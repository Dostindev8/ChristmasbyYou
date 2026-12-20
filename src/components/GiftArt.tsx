import type { GiftKind } from "@/lib/sealing";

export function GiftArt({ tipo, paper = "#C8102E", ribbon = "#F2C14E" }: { tipo: GiftKind; paper?: string; ribbon?: string }) {
  const p = paper.startsWith("#") ? paper : "#C8102E";
  const r = ribbon.startsWith("#") ? ribbon : "#F2C14E";
  if (tipo === "bag") {
    return (
      <svg viewBox="0 0 80 80" width="72" height="72" aria-hidden>
        <path d="M20 28 h40 v36 q0 8-8 8h-24q-8 0-8-8z" fill={p} />
        <path d="M28 28 c0-14 24-14 24 0" stroke={r} strokeWidth="4" fill="none" />
      </svg>
    );
  }
  if (tipo === "ornament") {
    return (
      <svg viewBox="0 0 80 80" width="72" height="72" aria-hidden>
        <circle cx="40" cy="46" r="22" fill={p} />
        <rect x="34" y="16" width="12" height="10" rx="2" fill={r} />
      </svg>
    );
  }
  if (tipo === "stocking") {
    return (
      <svg viewBox="0 0 80 80" width="72" height="72" aria-hidden>
        <path d="M30 14 h20 v32 l16 12 q8 8-2 14 l-22 0 q-18 0-18-16 z" fill={p} />
        <rect x="28" y="10" width="24" height="10" fill={r} />
      </svg>
    );
  }
  if (tipo === "sealed_letter") {
    return (
      <svg viewBox="0 0 80 80" width="72" height="72" aria-hidden>
        <rect x="10" y="22" width="60" height="40" rx="6" fill="#FBF3E4" />
        <path d="M10 22 L40 44 L70 22" fill="none" stroke={p} strokeWidth="3" />
        <circle cx="40" cy="44" r="8" fill={p} />
      </svg>
    );
  }
  if (tipo === "party") {
    return (
      <svg viewBox="0 0 80 80" width="72" height="72" aria-hidden>
        <path d="M40 12 l12 28 h-24 z" fill={p} />
        <circle cx="22" cy="56" r="5" fill={r} />
        <circle cx="40" cy="62" r="5" fill="#22A559" />
        <circle cx="58" cy="54" r="5" fill="#2F5BEA" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 80 80" width="72" height="72" aria-hidden>
      <rect x="16" y="28" width="48" height="36" rx="6" fill={p} />
      <rect x="36" y="20" width="8" height="44" fill={r} />
      <rect x="16" y="40" width="48" height="8" fill={r} />
    </svg>
  );
}
