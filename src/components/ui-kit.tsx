// Shared button parts: service icon tiles, the "go" arrow and the language switch.
import { Plane, BedDouble, Ship, CarTaxiFront, KeyRound, Smartphone, Ticket, BusFront, Sailboat, Receipt, MapPin, Search, BookOpen, Scale, Luggage, Bike, ArrowUpRight, ArrowRight, type LucideIcon } from 'lucide-react';
import { LANGS, type Lang } from '@/lib/i18n-url';
import { ui } from '@/lib/ui-text';

// Every service keeps the same icon and colour on every page.
const KINDS: Record<string, [LucideIcon, string, string]> = {
  flight: [Plane, '#5B7CFF', '#2F49BE'],
  hotel: [BedDouble, '#3E4F8F', '#14204A'],
  esim: [Smartphone, '#9277FF', '#5B3FD1'],
  taxi: [CarTaxiFront, '#E08A12', '#AD5F00'],
  experience: [Ticket, '#F0637C', '#BF2F55'],
  car: [KeyRound, '#1FA39B', '#0B6B72'],
  ferry: [Ship, '#2E9BD6', '#12608F'],
  bus: [BusFront, '#3FA66B', '#1E7145'],
  cruise: [Sailboat, '#2E9BD6', '#12608F'],
  compensation: [Receipt, '#5B7CFF', '#2F49BE'],
  map: [MapPin, '#3FA66B', '#1E7145'],
  web: [Search, '#6B7699', '#454F73'],
  guide: [BookOpen, '#5B7CFF', '#2F49BE'],
  bags: [Luggage, '#E08A12', '#AD5F00'],
  scooter: [Bike, '#1FA39B', '#0B6B72'],
  rights: [Scale, '#3E4F8F', '#14204A'],
};

export function IconTile({ kind, size = 44 }: { kind: string; size?: number }) {
  const [Icon, a, b] = KINDS[kind] || KINDS.flight;
  return (
    <span className="tile" aria-hidden style={{ width: size, height: size, '--a': a, '--b': b } as React.CSSProperties}>
      <Icon size={Math.round(size * 0.5)} strokeWidth={1.9} />
    </span>
  );
}

/** Arrow at the end of a row: diagonal when the link leaves Fastamor. */
export const Go = ({ external = true }: { external?: boolean }) => (
  <span className="go" aria-hidden>{external ? <ArrowUpRight size={16} /> : <ArrowRight size={16} />}</span>
);

export function LangSwitch({ lang, onSelect, langs = LANGS, className = '' }:
  { lang: string; onSelect: (l: Lang) => void; langs?: readonly Lang[]; className?: string }) {
  return (
    <div className={`seg ${className}`} role="group" aria-label={ui('language', lang)}>
      {langs.map(l => (
        <button key={l} type="button" lang={l} onClick={() => onSelect(l)} aria-current={lang === l ? 'true' : undefined}>{l}</button>
      ))}
    </div>
  );
}
