// Fastamor logo: a compass rose with a paper-plane needle (travel + guidance),
// and the wordmark "Fastamor" with "amor" in the brand orange.
export function LogoMark({ size = 36, tone = 'light' }: { size?: number; tone?: 'light' | 'dark' }) {
  const bg = tone === 'dark' ? '#FFFFFF' : '#14204A';
  const fg = tone === 'dark' ? '#14204A' : '#FFFFFF';
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <rect width="48" height="48" rx="13" fill={bg} />
      <circle cx="24" cy="24" r="14.5" fill="none" stroke={fg} strokeOpacity=".28" strokeWidth="1.5" />
      <path d="M24 6.5v4M24 37.5v4M6.5 24h4M37.5 24h4" stroke={fg} strokeOpacity=".5" strokeWidth="2" strokeLinecap="round" />
      <path d="M33.5 14.5 21.2 26.8l-4.9-2.2a.8.8 0 0 1 .1-1.5l16.2-8.7a.6.6 0 0 1 .9.1z" fill="#F7931E" />
      <path d="M33.5 14.5 26.8 31.6a.8.8 0 0 1-1.5.1l-4.1-4.9z" fill={fg} />
    </svg>
  );
}

export function BrandLogo({ tone = 'light', size = 'md' }: { tone?: 'light' | 'dark'; size?: 'md' | 'lg' }) {
  const ink = tone === 'dark' ? 'text-white' : 'text-[#14204A]';
  return (
    <span className="inline-flex items-center gap-2.5" dir="ltr">
      <LogoMark size={size === 'lg' ? 44 : 36} tone={tone} />
      <span className={`font-serif font-black tracking-tight leading-none ${size === 'lg' ? 'text-[1.75rem]' : 'text-[1.4rem]'} ${ink}`}>
        Fast<span className="text-[#F7931E]">amor</span>
      </span>
    </span>
  );
}
