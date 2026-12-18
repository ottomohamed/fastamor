// Shared language helpers for server-rendered pages and the sitemap.
// Every language has the full site.
export const LANGS = ['en', 'ar', 'fr', 'es', 'de'];
export const CONTENT_LANGS = LANGS;
export const MIN_BODY = 1500; // chars: below this a language version is too thin to publish
export const isLang = l => LANGS.includes(l);
export const isContentLang = l => CONTENT_LANGS.includes(l);
export const urlFor = (p, lang) => {
  if (lang === 'en') return p;
  return p === '/' ? `/${lang}` : `/${lang}${p}`;
};
export function articleLangs(a) {
  return CONTENT_LANGS.filter(l => (a[`body_${l}`] || '').length >= MIN_BODY && a[`title_${l}`]);
}
export function destinationLangs(d) {
  return LANGS.filter(l => d[`name_${l}`] && d[`description_${l}`]);
}

