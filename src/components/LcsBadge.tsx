export function LcsBadge({ compact = false }: { compact?: boolean }) {
  return (
    // Official LCS seal (ribbons included). object-contain — never crop.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={`lcs-badge${compact ? " is-compact" : ""}`}
      src="/brand/lcs-badge.png"
      width={compact ? 52 : 120}
      height={compact ? 44 : 102}
      alt="Logic Code Spot Software Solutions"
    />
  );
}
