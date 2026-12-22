export function Village({ gifts = 0 }: { gifts?: number }) {
  const lights = Math.min(14, Math.max(4, gifts + 4));
  return (
    <div className="village-art" aria-hidden>
      <svg viewBox="0 0 640 520" width="100%" style={{ height: "auto" }} role="presentation">
        <defs>
          <radialGradient id="sky" cx="70%" cy="20%">
            <stop offset="0%" stopColor="#4a6fb3" />
            <stop offset="55%" stopColor="#132a58" />
            <stop offset="100%" stopColor="#0b1a3a" />
          </radialGradient>
          <radialGradient id="moonG" cx="50%" cy="50%">
            <stop offset="0%" stopColor="#fff6d4" />
            <stop offset="100%" stopColor="#f2c14e" stopOpacity="0.05" />
          </radialGradient>
        </defs>
        <rect width="640" height="520" fill="url(#sky)" rx="20" />
        {Array.from({ length: 28 }).map((_, i) => (
          <circle key={i} cx={(i * 47) % 640} cy={(i * 19) % 220} r={i % 4 === 0 ? 1.6 : 0.9} fill="#F5F8FF" opacity="0.85" />
        ))}
        <circle cx="520" cy="78" r="46" fill="url(#moonG)" />
        <circle cx="520" cy="78" r="28" fill="#fff4c8" />
        <path d="M430 70 c18-6 40 2 62 8" stroke="#12234f" strokeWidth="3" fill="none" />
        <path d="M470 58 l70 14" stroke="#0E1630" strokeWidth="2" />
        <ellipse cx="505" cy="64" rx="10" ry="4" fill="#12234F" />
        <path d="M40 360 L110 210 L180 360 Z" fill="#164a2c" />
        <path d="M70 360 L140 170 L210 360 Z" fill="#1F6B3A" />
        <circle cx="140" cy="158" r="10" fill="#F2C14E" />
        {Array.from({ length: lights }).map((_, i) => (
          <circle key={`l${i}`} cx={118 + (i % 6) * 10} cy={210 + Math.floor(i / 6) * 18} r="3.2" fill={i % 3 === 0 ? "#C8102E" : i % 3 === 1 ? "#F2C14E" : "#7ad0ff"} />
        ))}
        <rect x="250" y="250" width="130" height="110" fill="#5a341c" />
        <polygon points="240,250 315,190 390,250" fill="#3a2214" />
        <rect x="270" y="280" width="22" height="22" fill="#F2C14E" />
        <rect x="310" y="280" width="22" height="22" fill="#ffd56a" />
        <rect x="348" y="280" width="18" height="22" fill="#F2C14E" />
        <rect x="400" y="230" width="150" height="130" fill="#6b3d20" />
        <polygon points="390,230 475,160 560,230" fill="#422616" />
        <rect x="430" y="262" width="24" height="24" fill="#ffe08a" />
        <rect x="478" y="262" width="24" height="24" fill="#F2C14E" />
        <rect x="430" y="300" width="24" height="24" fill="#ffd56a" />
        <ellipse cx="320" cy="430" rx="300" ry="48" fill="#eef4ff" />
        <rect x="300" y="360" width="36" height="28" rx="4" fill="#C8102E" />
        <rect x="314" y="348" width="8" height="48" fill="#F2C14E" />
        <rect x="338" y="368" width="32" height="24" rx="4" fill="#1F6B3A" />
        <circle cx="548" cy="360" r="38" fill="#F5F8FF" />
        <circle cx="548" cy="310" r="26" fill="#F5F8FF" />
        <rect x="530" y="300" width="36" height="10" fill="#C8102E" />
        <circle cx="540" cy="308" r="2" fill="#0E1630" />
        <circle cx="556" cy="308" r="2" fill="#0E1630" />
        <path d="M538 318 q10 8 20 0" stroke="#C8102E" strokeWidth="2" fill="none" />
        <path d="M20 250 L70 360 L20 360 Z" fill="#12234F" opacity="0.35" />
      </svg>
    </div>
  );
}

