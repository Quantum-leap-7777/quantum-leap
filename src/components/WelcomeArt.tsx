/** Small original drawings in the toad palette. Decorative only. No text. */

export function WelcomeArt({ name }: { name: string }) {
  if (name === "crypto") return <CryptoArt />;
  if (name === "coins") return <CoinsArt />;
  if (name === "chain") return <ChainArt />;
  if (name === "change") return <ChangeArt />;
  return <SiteArt />;
}

function CryptoArt() {
  return (
    <svg viewBox="0 0 320 140" role="presentation">
      <rect x="28" y="52" width="72" height="60" rx="8" fill="#e4f1fa" stroke="#164e86" strokeWidth="3" />
      <path d="M22 56 L64 28 L106 56" fill="#c9e4f6" stroke="#164e86" strokeWidth="3" strokeLinejoin="round" />
      <rect x="52" y="78" width="24" height="34" rx="4" fill="#164e86" />
      <path d="M118 84 H176" stroke="#123a66" strokeWidth="3" strokeDasharray="7 8" strokeLinecap="round" />
      <circle cx="230" cy="74" r="38" fill="#e5f3fc" stroke="#164e86" strokeWidth="3" />
      <circle cx="230" cy="74" r="22" fill="none" stroke="#3c2f86" strokeWidth="3" />
    </svg>
  );
}

function CoinsArt() {
  return (
    <svg viewBox="0 0 320 140" role="presentation">
      <rect x="36" y="112" width="248" height="12" rx="6" fill="#164e86" />
      <rect x="136" y="96" width="28" height="16" fill="#164e86" />
      <circle cx="78" cy="74" r="28" fill="#e4f1fa" stroke="#164e86" strokeWidth="3" />
      <circle cx="150" cy="62" r="36" fill="#c9e4f6" stroke="#12142c" strokeWidth="3" />
      <circle cx="232" cy="78" r="24" fill="#ece8f8" stroke="#3c2f86" strokeWidth="3" />
    </svg>
  );
}

function ChainArt() {
  return (
    <svg viewBox="0 0 320 140" role="presentation">
      <rect x="18" y="36" width="52" height="40" rx="8" fill="#e4f1fa" stroke="#164e86" strokeWidth="3" />
      <rect x="90" y="36" width="52" height="40" rx="8" fill="#e4f1fa" stroke="#164e86" strokeWidth="3" />
      <rect x="162" y="36" width="52" height="40" rx="8" fill="#e4f1fa" stroke="#164e86" strokeWidth="3" />
      <rect x="234" y="36" width="52" height="40" rx="8" fill="#c9e4f6" stroke="#164e86" strokeWidth="3" />
      <path d="M70 56 H90 M142 56 H162 M214 56 H234" stroke="#123a66" strokeWidth="3" strokeLinecap="round" />
      <circle cx="118" cy="108" r="14" fill="none" stroke="#12142c" strokeWidth="3" />
      <rect x="132" y="102" width="42" height="12" rx="3" fill="#12142c" />
      <rect x="162" y="98" width="8" height="8" fill="#12142c" />
    </svg>
  );
}

function ChangeArt() {
  return (
    <svg viewBox="0 0 320 140" role="presentation">
      <rect x="46" y="64" width="64" height="48" rx="10" fill="#e4f1fa" stroke="#164e86" strokeWidth="3" />
      <path d="M62 64 V48 a16 16 0 0 1 32 0" fill="none" stroke="#164e86" strokeWidth="3" strokeLinecap="round" />
      <rect x="190" y="64" width="72" height="52" rx="10" fill="#164e86" />
      <path d="M208 66 V46 a18 18 0 0 1 36 0 V66" fill="none" stroke="#12142c" strokeWidth="4" strokeLinecap="round" />
      <circle cx="226" cy="90" r="5" fill="#ffffff" />
    </svg>
  );
}

function SiteArt() {
  return (
    <svg viewBox="0 0 200 140" role="presentation">
      <rect x="16" y="18" width="150" height="108" rx="14" fill="#ffffff" stroke="#d3e2ef" strokeWidth="3" />
      <circle cx="48" cy="52" r="10" fill="#e5f6eb" stroke="#0e5c3a" strokeWidth="2" />
      <path d="M43 52 l4 4 7-8" fill="none" stroke="#0e5c3a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="70" y="46" width="72" height="8" rx="4" fill="#e4f1fa" />
      <circle cx="48" cy="80" r="10" fill="#e5f6eb" stroke="#0e5c3a" strokeWidth="2" />
      <path d="M43 80 l4 4 7-8" fill="none" stroke="#0e5c3a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="70" y="74" width="64" height="8" rx="4" fill="#e4f1fa" />
      <circle cx="48" cy="108" r="10" fill="#e5f3fc" stroke="#164e86" strokeWidth="2" />
      <rect x="70" y="102" width="52" height="8" rx="4" fill="#e4f1fa" />
    </svg>
  );
}
