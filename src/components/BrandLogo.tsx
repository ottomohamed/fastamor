// Fastamor logo: a compass ring (navy left half, orange right half) with eight points,
// a paper-plane needle in orange, and the wordmark "Fastamor" in navy.
const NAVY = '#1E2A78';
const ORANGE = '#F7931E';
const ORANGE_DARK = '#E8711E';

export function LogoMark({ size = 36, tone = 'light' }: { size?: number; tone?: 'light' | 'dark' }) {
  const navy = tone === 'dark' ? '#FFFFFF' : NAVY;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      {/* long points: N, S, W (navy) and E (orange) */}
      <path d="M50 2 55 15H45z" fill={navy} /><path d="M50 2 55 15H50z" fill={ORANGE} />
      <path d="M50 98 45 85H55z" fill={navy} /><path d="M50 98 55 85H50z" fill={ORANGE} />
      <path d="M2 50 15 45V55z" fill={navy} />
      <path d="M98 50 85 55V45z" fill={ORANGE} />
      {/* short diagonal points */}
      <path d="M17 17l11 5-6 6z" fill={navy} /><path d="M17 83l5-11 6 6z" fill={navy} />
      <path d="M83 17l-5 11-6-6z" fill={ORANGE} /><path d="M83 83l-11-5 6-6z" fill={ORANGE} />
      {/* ring: left half navy, right half orange, open at the top right for the plane */}
      <path d="M50 16A34 34 0 0 0 50 84" fill="none" stroke={navy} strokeWidth="8" />
      <path d="M50 84A34 34 0 0 0 79 33" fill="none" stroke={ORANGE} strokeWidth="8" />
      <path d="M50 16a34 34 0 0 1 10 1.5" fill="none" stroke={ORANGE} strokeWidth="8" />
      {/* paper plane */}
      <path d="M86 14 22 46l22 7z" fill={ORANGE} />
      <path d="M86 14 44 53l8 23z" fill={ORANGE_DARK} />
    </svg>
  );
}

export function BrandLogo({ tone = 'light', size = 'md' }: { tone?: 'light' | 'dark'; size?: 'md' | 'lg' }) {
  return (
    <span className="inline-flex items-center gap-2" dir="ltr">
      <LogoMark size={size === 'lg' ? 44 : 38} tone={tone} />
      <span
        className={`font-sans font-extrabold leading-none tracking-[-0.01em] ${size === 'lg' ? 'text-[1.875rem]' : 'text-[1.5rem]'}`}
        style={{ color: tone === 'dark' ? '#FFFFFF' : NAVY }}
      >
        Fastamor
      </span>
    </span>
  );
}
