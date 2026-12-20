export function LcsBadge({ compact = false }: { compact?: boolean }) {
  return (
    <svg viewBox="0 0 220 220" width={compact ? 56 : 88} height={compact ? 56 : 88} role="img" aria-label="Logic Code Spot Software Solutions">
      <circle cx="110" cy="110" r="104" fill="#0B1A3A" stroke="#F2C14E" strokeWidth="6" />
      <circle cx="110" cy="110" r="78" fill="#12234F" stroke="#2F5BEA" strokeWidth="4" />
      <path d="M40 118 L110 62 L180 118 L150 118 L110 86 L70 118 Z" fill="#2F5BEA" />
      <path d="M58 138 L110 96 L162 138 L140 138 L110 114 L80 138 Z" fill="#F5F8FF" />
      <text x="110" y="36" textAnchor="middle" fill="#F5F8FF" fontSize="11" fontFamily="Inter, system-ui">LOGIC CODE SPOT</text>
      <text x="110" y="196" textAnchor="middle" fill="#A9B6D6" fontSize="9" fontFamily="Inter, system-ui">SOFTWARE SOLUTIONS</text>
    </svg>
  );
}
