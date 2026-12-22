import Image from "next/image";

export function LcsBadge({ compact = false }: { compact?: boolean }) {
  return (
    // Official LCS seal (ribbons included). object-contain — never crop. AVIF/WebP vía next/image.
    <Image
      className={`lcs-badge${compact ? " is-compact" : ""}`}
      src="/brand/lcs-badge.png"
      width={compact ? 52 : 120}
      height={compact ? 44 : 102}
      sizes={compact ? "58px" : "120px"}
      quality={75}
      alt="Logic Code Spot Software Solutions"
    />
  );
}
