import { useState } from 'react';
import { Link } from 'wouter';
import { Menu, X, Sparkles } from 'lucide-react';
import { LANGS, localizedPath, type Lang } from '@/lib/i18n-url';
import { ui } from '@/lib/ui-text';
import { LangSwitch } from '@/components/ui-kit';
import { BrandLogo } from '@/components/BrandLogo';

// One navigation bar for the landing page, the magazine and articles:
// the same sections everywhere, so visitors (and Google) can reach every hub.
type Active = 'magazine' | 'home' | null;

export function SiteNav({ lang, setLang, langs, active = null, onPlan }: {
  lang: Lang;
  setLang: (l: Lang) => void;
  langs?: readonly Lang[];
  active?: Active;
  onPlan?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const L = (p: string) => localizedPath(p, lang);
  const items: { href: string; label: string; spa?: boolean; key?: Active }[] = [
    { href: L('/blog'), label: ui('magazine', lang), spa: true, key: 'magazine' },
    { href: L('/flights'), label: ui('flightRoutes', lang) },
    { href: L('/travel'), label: ui('travelRoutes', lang) },
    { href: L('/food'), label: ui('foodPages', lang) },
    { href: L('/car'), label: 'Fastamor Car' },
  ];
  const link = 'relative inline-flex items-center h-full px-1 text-[0.8125rem] font-bold transition-colors whitespace-nowrap';
  const plan = onPlan
    ? <button onClick={onPlan} className="btn btn-ai hidden sm:inline-flex"><Sparkles size={16} aria-hidden /> {ui('planTrip', lang)}</button>
    : <Link href={L('/')} className="btn btn-ai hidden sm:inline-flex"><Sparkles size={16} aria-hidden /> {ui('planTrip', lang)}</Link>;

  return (
    <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-[#E1E4F0]" aria-label="Fastamor">
      <div className="max-w-7xl mx-auto px-5 md:px-6 h-[4.5rem] flex items-center justify-between gap-4">
        <Link href={L('/')} aria-label="Fastamor" className="shrink-0 rounded-xl"><BrandLogo /></Link>
        <ul className="hidden lg:flex items-stretch h-full gap-6">
          {items.map(it => {
            const on = it.key && it.key === active;
            const cls = `${link} ${on ? 'text-[#3550C8] after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:rounded-t after:bg-[#3550C8]' : 'text-[#353D5C] hover:text-[#3550C8]'}`;
            return (
              <li key={it.href} className="flex">
                {it.spa
                  ? <Link href={it.href} aria-current={on ? 'page' : undefined} className={cls}>{it.label}</Link>
                  : <a href={it.href} className={cls}>{it.label}</a>}
              </li>
            );
          })}
        </ul>
        <div className="flex items-center gap-3">
          <LangSwitch lang={lang} onSelect={setLang} langs={langs} className="hidden sm:inline-flex" />
          {plan}
          <button onClick={() => setOpen(o => !o)} aria-expanded={open} aria-controls="site-menu"
            aria-label={ui('menu', lang)} className="icon-btn lg:hidden !text-ink">
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {open && (
        <div id="site-menu" className="lg:hidden border-t border-[#E1E4F0] bg-white px-5 py-4">
          <ul className="flex flex-col">
            {items.map(it => (
              <li key={it.href}>
                {it.spa
                  ? <Link href={it.href} onClick={() => setOpen(false)} className="flex items-center min-h-12 text-base font-bold text-[#14204A]">{it.label}</Link>
                  : <a href={it.href} className="flex items-center min-h-12 text-base font-bold text-[#14204A]">{it.label}</a>}
              </li>
            ))}
          </ul>
          <Link href={L('/')} onClick={() => setOpen(false)} className="btn btn-ai w-full justify-center mt-3 sm:hidden"><Sparkles size={16} aria-hidden /> {ui('planTrip', lang)}</Link>
          <div className="mt-3 flex gap-2" role="group" aria-label={ui('language', lang)}>
            {(langs || LANGS).map(l => (
              <a key={l} href={localizedPath('/', l)} hrefLang={l} lang={l}
                className={`flex-1 grid place-items-center min-h-12 rounded-xl text-sm font-bold ${lang === l ? 'bg-[#3550C8] text-white' : 'bg-[#EEF0F8] text-[#14204A]'}`}>
                {{ en: 'EN', ar: 'عربي', fr: 'FR', es: 'ES', de: 'DE' }[l]}
              </a>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
