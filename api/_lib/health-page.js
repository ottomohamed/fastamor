// "Health when you travel": /health (guide and list) and /health/<country>.
// Text: api/_data/health.json, from official pages, reviewed on the date in "checked".
// Information only: no advice on treatment and no partner links on these pages.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { LANGS, urlFor } from './i18n.js';
import { esc, alternates, structured, factsHtml, faqHtml, sourcesHtml, checkedHtml, sectionsHtml } from './trip-page.js';

const SITE = 'https://www.fastamor.com', GUIDE = 'travel-health-insurance';
let cache = null;
export async function getHealth() {
  return (cache ||= JSON.parse(await readFile(path.join(process.cwd(), 'api/_data/health.json'), 'utf8')));
}
const T = {
  en: { name: 'Health and insurance', countries: 'Country by country', other: 'Other countries', guide: 'How travel health cover works', note: 'This page gives general information. It is not medical or legal advice. Your insurer and the official page have the last word. In an emergency, call the local number first.' },
  ar: { name: 'الصحة والتأمين', countries: 'حسب الدولة', other: 'دول أخرى', guide: 'كيف تعمل التغطية الصحية في السفر', note: 'هذه معلومات عامة وليست نصيحة طبية أو قانونية. المرجع الأخير هو صندوق تأمينك والصفحة الرسمية. في حالة الطوارئ اتصل أولا بالرقم المحلي.' },
  fr: { name: 'Santé et assurance', countries: 'Pays par pays', other: 'Autres pays', guide: 'Comment fonctionne la couverture santé en voyage', note: 'Cette page donne des informations générales. Ce n’est ni un avis médical ni un conseil juridique. Votre assurance et la page officielle font foi. En cas d’urgence, appelez d’abord le numéro local.' },
  es: { name: 'Salud y seguro', countries: 'País por país', other: 'Otros países', guide: 'Cómo funciona la cobertura sanitaria en viaje', note: 'Esta página da información general. No es consejo médico ni legal. Manda lo que digan tu seguro y la página oficial. En una emergencia, llama primero al número local.' },
  de: { name: 'Gesundheit und Versicherung', countries: 'Land für Land', other: 'Weitere Länder', guide: 'So funktioniert der Krankenschutz auf Reisen', note: 'Diese Seite gibt allgemeine Informationen. Sie ist keine medizinische oder rechtliche Beratung. Es gilt, was deine Krankenkasse und die offizielle Seite sagen. Im Notfall rufst du zuerst die örtliche Nummer an.' },
};

/** Arguments for the page shell; slug '' is the general guide with the list of countries. */
export async function healthPage(slug, lang) {
  const all = await getHealth(), key = slug || GUIDE;
  if (slug === GUIDE || !Object.hasOwn(all, key)) return null;
  const r = all[key], t = T[lang], c = r.content[lang], p = slug ? `/health/${slug}` : '/health', url = SITE + urlFor(p, lang);
  const list = Object.entries(all).filter(([s]) => s !== GUIDE && s !== slug).map(([s, x]) => `<a href="${urlFor(`/health/${s}`, lang)}">${esc(x.name[lang])}</a>`).join('');
  const countries = `<h2>${slug ? t.other : t.countries}</h2><div class="grid">${list}${slug ? `<a href="${urlFor('/health', lang)}">${t.guide}</a>` : ''}</div>`;
  const body = `<div class="rp"><nav><a href="${urlFor('/', lang)}">Fastamor</a>${slug ? `<a href="${urlFor('/health', lang)}">${t.name}</a>` : `<a href="${urlFor('/travel/marhaba-2027', lang)}">Marhaba 2027</a>`}` +
    LANGS.filter(l => l !== lang).map(l => `<a href="${urlFor(p, l)}" hreflang="${l}">${l.toUpperCase()}</a>`).join('') + `</nav>` +
    `<h1>${esc(c.title)}</h1>` + c.intro.map(x => `<p>${esc(x)}</p>`).join('') + checkedHtml(r, lang) + `<p class="note">${t.note}</p>` +
    (slug ? '' : countries) + factsHtml(c, lang) + sectionsHtml(c) + faqHtml(c, lang) + (slug ? countries : '') + sourcesHtml(r, lang) + `</div>`;
  return { lang, title: c.title, description: c.description, url, alternates: alternates(p), body,
    jsonLd: structured(c, url, lang, slug ? [t.name, SITE + urlFor('/health', lang)] : null) };
}
