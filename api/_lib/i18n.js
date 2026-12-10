// Shared language helpers for server-rendered pages and the sitemap.
// LANGS: full interface languages (home, assistant, flights, car).
// CONTENT_LANGS: languages an article can be published in. German is content-only
// for now: it has /de/blog and /de/article/:slug, and no home, flights or car page.
export const LANGS = ['en', 'ar', 'fr', 'es'];
export const CONTENT_LANGS = [...LANGS, 'de'];
export const MIN_BODY = 1500; // chars: below this a language version is too thin to publish
export const isLang = l => LANGS.includes(l);
export const isContentLang = l => CONTENT_LANGS.includes(l);
export const urlFor = (p, lang) => {
  if (lang === 'en') return p;
  if (!isLang(lang)) {
    if (p === '/') return `/${lang}/blog`;
    if (p !== '/blog' && !p.startsWith('/article/')) return p; // no page in this language: English
  }
  return p === '/' ? `/${lang}` : `/${lang}${p}`;
};
export function articleLangs(a) {
  return CONTENT_LANGS.filter(l => (a[`body_${l}`] || '').length >= MIN_BODY && a[`title_${l}`]);
}
export function destinationLangs(d) {
  return ['en', 'ar'].filter(l => d[`name_${l}`] && d[`description_${l}`]);
}

