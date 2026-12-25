import { useState } from 'react';
import { Link } from 'wouter';
import { Menu, X, Sparkles, Globe, ChevronDown, Search } from 'lucide-react';
import { LANGS, localizedPath, type Lang } from '@/lib/i18n-url';
import { ui } from '@/lib/ui-text';
import { BrandLogo } from '@/components/BrandLogo';

// One navigation bar for the landing page, the magazine and articles:
// the same sections everywhere, so visitors (and Google) can reach every hub.
type Active = 'magazine' | 'home' | null;
const NAMES: Record<string, string> = { en: 'English', ar: 'العربية', fr: 'Français', es: 'Español', de: 'Deutsch' };

export function SiteNav({ lang, setLang, langs, active = null, onPlan }: {
  lang: Lang;
  setLang: (l: Lang) => void;
  langs?: readonly Lang[];
  active?: Active;
  onPlan?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const L = (p: string) => localizedPath(p, lang);
  const items: { href: string; label: string; spa?: boolean; key?: Active }[] = [
    { href: L('/blog'), label: ui('magazine', lang), spa: true, key: 'magazine' },
    { href: L('/flights'), label: ui('flightRoutes', lang) },
    { href: L('/travel'), label: ui('travelRoutes', lang) },
    { href: L('/food'), label: ui('foodPages', lang) },
    { href: L('/car'), label: 'Fastamor Car' },
  ];
  const link = 'relative inline-flex items-center h-full px-1 text-[0.9375rem] font-semibold transition-colors whitespace-nowrap';
  const plan = onPlan
    ? <button onClick={onPlan} className="btn btn-ai hidden sm:inline-flex"><Sparkles size={16} aria-hidden /> {ui('planTrip', lang)}</button>
    : <Link href={L('/')} className="btn btn-ai hidden sm:inline-flex"><Sparkles size={16} aria-hidden /> {ui('planTrip', lang)}</Link>;

  return (
    <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-[#E1E4F0]" aria-label="Fastamor">
      <div className="max-w-7xl mx-auto px-5 md:px-6 h-[4.5rem] flex items-center justify-between gap-4">
        <Link href={L('/')} aria-label="Fastamor" className="shrink-0 rounded-xl"><BrandLogo /></Link>
        <ul className="hidden lg:flex items-stretch h-full gap-7">
          {items.map(it => {
            const on = it.key && it.key === active;
            const cls = `${link} ${on ? 'text-[#3550C8] after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:rounded-t after:bg-[#3550C8]' : 'text-[#1C2340] hover:text-[#3550C8]'}`;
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
          <div className="relative hidden sm:block">
            <button onClick={() => setLangOpen(o => !o)} aria-expanded={langOpen} aria-haspopup="listbox" aria-label={ui('language', lang)}
              className="inline-flex items-center gap-1.5 h-11 px-3.5 rounded-xl border border-[#E1E4F0] bg-white text-sm font-bold text-[#14204A] hover:border-[#C9CEE3]">
              <Globe size={16} aria-hidden /> {lang.toUpperCase()} <ChevronDown size={14} aria-hidden className={langOpen ? 'rotate-180 transition-transform' : 'transition-transform'} />
            </button>
            {langOpen && (
              <ul role="listbox" className="absolute end-0 mt-2 w-40 rounded-xl border border-[#E1E4F0] bg-white p-1 shadow-xl z-50">
                {(langs || LANGS).map(l => (
                  <li key={l}>
                    <button role="option" aria-selected={l === lang} lang={l} onClick={() => { setLangOpen(false); setLang(l); }}
                      className={`w-full text-start px-3 min-h-10 rounded-lg text-sm font-bold ${l === lang ? 'bg-[#EEF0FD] text-[#3550C8]' : 'text-[#14204A] hover:bg-[#F3F4FA]'}`}>
                      {NAMES[l]}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <Link href={`${L('/blog')}#search`} aria-label={ui('search', lang)} className="icon-btn hidden sm:inline-flex !text-ink"><Search size={20} /></Link>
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
