export function Village({ gifts = 0 }: { gifts?: number }) {
  const lights = Math.min(12, Math.max(3, gifts + 3));
  return (
    <div className="village" aria-hidden>
      <svg viewBox="0 0 640 280" width="100%" height="280" role="presentation">
        <defs>
          <radialGradient id="moon" cx="50%" cy="50%">
            <stop offset="0%" stopColor="#fff6d4" />
            <stop offset="100%" stopColor="#f2c14e" stopOpacity="0.1" />
          </radialGradient>
        </defs>
        <circle cx="520" cy="58" r="36" fill="url(#moon)" />
        <path d="M80 210 L140 120 L200 210 Z" fill="#1F6B3A" />
        <path d="M420 210 L490 90 L560 210 Z" fill="#16532c" />
        <rect x="210" y="150" width="90" height="70" fill="#3b2416" />
        <rect x="310" y="130" width="110" height="90" fill="#4a2a18" />
        <rect x="230" y="168" width="16" height="16" fill={lights > 2 ? "#F2C14E" : "#12234F"} />
        <rect x="260" y="168" width="16" height="16" fill={lights > 4 ? "#F2C14E" : "#12234F"} />
        <rect x="340" y="150" width="18" height="18" fill={lights > 6 ? "#F2C14E" : "#12234F"} />
        <rect x="372" y="150" width="18" height="18" fill={lights > 8 ? "#F2C14E" : "#12234F"} />
        <ellipse cx="320" cy="250" rx="280" ry="24" fill="#F5F8FF" opacity="0.85" />
        <path d="M300 220 L340 110 L380 220 Z" fill="#1F6B3A" />
        <circle cx="340" cy="102" r="8" fill="#F2C14E" />
        {Array.from({ length: lights }).map((_, i) => (
          <circle key={i} cx={312 + (i % 5) * 12} cy={140 + Math.floor(i / 5) * 16} r="3" fill={i % 2 ? "#C8102E" : "#F2C14E"} />
        ))}
      </svg>
    </div>
  );
}
