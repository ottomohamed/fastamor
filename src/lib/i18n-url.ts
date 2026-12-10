// Language-prefixed URLs: English is unprefixed, other languages use /ar, /fr, /es, /de.
// LANGS are the full interface languages (home, assistant, car, flights).
// German is a content-only language for now: blog and articles under /de.
export const LANGS = ['en', 'ar', 'fr', 'es'] as const;
export const CONTENT_LANGS = ['en', 'ar', 'fr', 'es', 'de'] as const;
export type UiLang = (typeof LANGS)[number];
export type Lang = (typeof CONTENT_LANGS)[number];

/** A full interface language (has home page, assistant, car and flight pages). */
export function isLang(x: unknown): x is UiLang {
  return typeof x === 'string' && (LANGS as readonly string[]).includes(x);
}

/** Any language articles can be published in. */
export function isContentLang(x: unknown): x is Lang {
  return typeof x === 'string' && (CONTENT_LANGS as readonly string[]).includes(x);
}

/** '/article/x' + 'ar' -> '/ar/article/x'; English stays unprefixed.
 *  Content-only languages have no home page: '/' goes to their blog. */
export function localizedPath(path: string, lang: Lang): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (lang === 'en') return clean;
  if (!isLang(lang)) {
    if (clean === '/') return `/${lang}/blog`;
    if (clean !== '/blog' && !clean.startsWith('/article/')) return clean; // English page
  }
  return clean === '/' ? `/${lang}` : `/${lang}${clean}`;
}

/** Language implied by the current URL. */
export function langFromPath(pathname: string): Lang {
  const seg = pathname.split('/')[1];
  return isContentLang(seg) && seg !== 'en' ? seg : 'en';
}
