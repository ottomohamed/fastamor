// A small bar on English pages for visitors whose phone is set to another language we have.
import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { X } from 'lucide-react';
import { isLang, langFromPath, localizedPath, type Lang } from '@/lib/i18n-url';

const COPY: Partial<Record<Lang, { text: string; go: string; close: string }>> = {
  ar: { text: 'فاستامور متوفر بالعربية', go: 'افتح بالعربية', close: 'إغلاق' },
  fr: { text: 'Fastamor existe en français', go: 'Ouvrir en français', close: 'Fermer' },
  es: { text: 'Fastamor está en español', go: 'Abrir en español', close: 'Cerrar' },
  de: { text: 'Fastamor gibt es auf Deutsch', go: 'Auf Deutsch öffnen', close: 'Schließen' },
};
const CLOSED = 'fa_lang_hint', CHOSE = 'fa_lang_chosen';
const read = (s: () => Storage, k: string) => { try { return s().getItem(k); } catch { return null; } };
const write = (s: () => Storage, k: string) => { try { s().setItem(k, '1'); } catch { /* private window */ } };

/** The visitor's first language that the site has; null when that is English. */
function preferred(): Lang | null {
  for (const tag of navigator.languages?.length ? navigator.languages : [navigator.language || '']) {
    const l = tag.slice(0, 2).toLowerCase();
    if (isLang(l)) return l === 'en' ? null : l;
  }
  return null;
}

export function LangHint() {
  const [path] = useLocation();
  const [closed, setClosed] = useState(() => !!read(() => localStorage, CLOSED));
  const here = langFromPath(path);
  // Someone who was on another language and came to English chose it: do not insist.
  useEffect(() => { if (here !== 'en') write(() => sessionStorage, CHOSE); }, [here]);
  if (here !== 'en' || closed || read(() => sessionStorage, CHOSE)) return null;
  const lang = preferred(), c = lang && COPY[lang];
  if (!lang || !c) return null;
  // An article may not exist in every language: the page lists those it has.
  if (path.startsWith('/article/') && !document.querySelector(`link[rel="alternate"][hreflang="${lang}"][href$="${localizedPath(path, lang)}"]`)) return null;
  return (
    <aside lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'} aria-label={c.text}
      className="relative z-30 flex items-center justify-center gap-3 bg-[#14204A] px-3 py-1.5 text-sm text-white">
      <span className="min-w-0 truncate">{c.text}</span>
      <a href={localizedPath(path, lang)} hrefLang={lang} className="shrink-0 rounded-full bg-white px-3 py-1.5 font-bold text-[#14204A]">{c.go}</a>
      <button type="button" aria-label={c.close} onClick={() => { write(() => localStorage, CLOSED); setClosed(true); }} className="shrink-0 p-2.5"><X size={16} aria-hidden /></button>
    </aside>
  );
}
