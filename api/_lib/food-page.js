// Moroccan food: /food (list of dishes) and /food/<dish>, in five languages.
// Text: api/_data/food.json (researched and reviewed). Photos: public/food/<dish>.jpg, 1200 px wide.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { LANGS, urlFor } from './i18n.js';

const SITE = 'https://www.fastamor.com';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let cache = null;
export async function getFood() {
  return (cache ||= JSON.parse(await readFile(path.join(process.cwd(), 'api/_data/food.json'), 'utf8')));
}

const T = {
  en: { hub: 'Moroccan food', hubTitle: 'Moroccan food: dishes, cities and recipes', hubDesc: 'Moroccan dishes one by one: their kinds, how they change from city to city, and recipes with exact quantities you can cook at home.', facts: 'At a glance', recipes: 'Recipes', serves: n => `Serves ${n}`, prep: 'Preparation', cook: 'Cooking', min: 'min', ingredients: 'Ingredients', steps: 'Method', tip: 'Tip', note: 'We wrote these recipes after comparing several published ones. Times depend on your pot and your hob.', voices: 'What well-known people have said', original: 'Original words', faq: 'Frequently asked questions', sources: 'Sources', photo: 'Photo', checked: 'Checked on', more: 'Read also', cuisine: 'Moroccan cuisine: what to eat and where', trip: 'Plan a trip to Morocco with the assistant' },
  ar: { hub: 'المطبخ المغربي', hubTitle: 'المطبخ المغربي: الأكلات والمدن والوصفات', hubDesc: 'الأكلات المغربية واحدة واحدة: أنواعها، وكيف تتغير من مدينة إلى أخرى، ووصفات بمقادير دقيقة يمكنك طهيها في البيت.', facts: 'الخلاصة', recipes: 'الوصفات', serves: n => `تكفي ${n} أشخاص`, prep: 'التحضير', cook: 'الطهي', min: 'دقيقة', ingredients: 'المقادير', steps: 'الطريقة', tip: 'نصيحة', note: 'كتبنا هذه الوصفات بعد مقارنة وصفات منشورة عديدة. وتختلف المدة حسب الإناء والنار.', voices: 'ماذا قال المشاهير', original: 'النص الأصلي', faq: 'أسئلة شائعة', sources: 'المصادر', photo: 'الصورة', checked: 'تاريخ التحقق', more: 'اقرأ أيضا', cuisine: 'المطبخ المغربي: ماذا تأكل وأين', trip: 'خطط لرحلة إلى المغرب مع المساعد' },
  fr: { hub: 'Cuisine marocaine', hubTitle: 'Cuisine marocaine : plats, villes et recettes', hubDesc: 'Les plats marocains un par un : leurs variantes, ce qui change d’une ville à l’autre et des recettes aux quantités précises à faire chez vous.', facts: 'En bref', recipes: 'Recettes', serves: n => `Pour ${n} personnes`, prep: 'Préparation', cook: 'Cuisson', min: 'min', ingredients: 'Ingrédients', steps: 'Préparation pas à pas', tip: 'Conseil', note: 'Nous avons écrit ces recettes après en avoir comparé plusieurs publiées. Les temps dépendent de votre plat et de votre feu.', voices: 'Ce qu’en ont dit des personnalités', original: 'Texte original', faq: 'Questions fréquentes', sources: 'Sources', photo: 'Photo', checked: 'Vérifié le', more: 'À lire aussi', cuisine: 'La cuisine marocaine : que manger et où', trip: 'Préparez un voyage au Maroc avec l’assistant' },
  es: { hub: 'Cocina marroquí', hubTitle: 'Cocina marroquí: platos, ciudades y recetas', hubDesc: 'Los platos marroquíes uno a uno: sus variantes, qué cambia de una ciudad a otra y recetas con cantidades exactas para hacer en casa.', facts: 'De un vistazo', recipes: 'Recetas', serves: n => `Para ${n} personas`, prep: 'Preparación', cook: 'Cocción', min: 'min', ingredients: 'Ingredientes', steps: 'Elaboración', tip: 'Consejo', note: 'Hemos escrito estas recetas tras comparar varias publicadas. Los tiempos dependen de tu olla y de tu fuego.', voices: 'Qué han dicho personas conocidas', original: 'Texto original', faq: 'Preguntas frecuentes', sources: 'Fuentes', photo: 'Foto', checked: 'Comprobado el', more: 'Lee también', cuisine: 'La cocina marroquí: qué comer y dónde', trip: 'Planifica un viaje a Marruecos con el asistente' },
  de: { hub: 'Marokkanische Küche', hubTitle: 'Marokkanische Küche: Gerichte, Städte, Rezepte', hubDesc: 'Marokkanische Gerichte einzeln erklärt: ihre Arten, die Unterschiede von Stadt zu Stadt und Rezepte mit genauen Mengen für zu Hause.', facts: 'Auf einen Blick', recipes: 'Rezepte', serves: n => `Für ${n} Personen`, prep: 'Vorbereitung', cook: 'Garzeit', min: 'Min.', ingredients: 'Zutaten', steps: 'Zubereitung', tip: 'Tipp', note: 'Wir haben diese Rezepte nach dem Vergleich mehrerer veröffentlichter Rezepte geschrieben. Die Zeiten hängen von Topf und Herd ab.', voices: 'Was bekannte Leute gesagt haben', original: 'Originaltext', faq: 'Häufige Fragen', sources: 'Quellen', photo: 'Foto', checked: 'Geprüft am', more: 'Auch interessant', cuisine: 'Marokkanische Küche: was du wo isst', trip: 'Plane eine Marokko-Reise mit dem Assistenten' },
};
const LOCALE = { en: 'en-GB', ar: 'ar-MA-u-nu-latn', fr: 'fr-FR', es: 'es-ES', de: 'de-DE' };
const day = (iso, lang) => new Date(`${iso}T12:00:00Z`).toLocaleDateString(LOCALE[lang], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const alternates = p => [...LANGS.map(l => ({ hreflang: l, href: SITE + urlFor(p, l) })), { hreflang: 'x-default', href: SITE + p }];
const nav = (p, lang) => `<nav><a href="${urlFor('/', lang)}">Fastamor</a><a href="${urlFor('/food', lang)}">${T[lang].hub}</a>` +
  LANGS.filter(l => l !== lang).map(l => `<a href="${urlFor(p, l)}" hreflang="${l}">${l.toUpperCase()}</a>`).join('') + `</nav>`;
const CSS = `<style>.fd img{display:block;width:100%;height:auto;border-radius:16px}.fd figure{margin:0 0 18px}.fd figcaption{font-size:12px;color:#6b7280;margin-top:6px}
.fd .rc{background:#fff;border:1px solid #E1E4F0;border-radius:16px;padding:18px;margin:0 0 18px}.fd .rc h3{margin:0 0 6px;font-size:19px}.fd .rc h4{margin:14px 0 6px;font-size:15px}.fd .rc ol{padding-inline-start:22px;margin:0}.fd .rc li{margin:0 0 6px}
.fd blockquote{margin:0 0 14px;padding:12px 16px;background:#fff;border-radius:12px;border:1px solid #E1E4F0}.fd blockquote p{margin:0 0 6px}.fd .jump{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}
@media(min-width:760px){.fd .two{display:grid;grid-template-columns:1fr 1.5fr;gap:24px}}</style>`;
const slugId = i => `recipe-${i + 1}`;

/** Arguments for the page shell, or null. */
export async function foodPage(slug, lang) {
  const all = await getFood(), d = Object.hasOwn(all, slug) ? all[slug] : null;
  if (!d) return null;
  const t = T[lang], c = d.content[lang], p = `/food/${slug}`, url = SITE + urlFor(p, lang), img = `/food/${slug}.jpg`;
  const recipe = (r, i) => `<section class="rc" id="${slugId(i)}"><h3>${esc(r.name)}</h3><p>${esc(r.intro)}</p>` +
    `<p class="note">${t.serves(r.serves)} · ${t.prep}: ${r.prep_min} ${t.min} · ${t.cook}: ${r.cook_min} ${t.min}</p>` +
    `<div class="two"><div><h4>${t.ingredients}</h4><ul>${r.ingredients.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` +
    `<div><h4>${t.steps}</h4><ol>${r.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol><p><strong>${t.tip}:</strong> ${esc(r.tip)}</p></div></div></section>`;
  // The quote in its own language is shown only when the text above it is a translation.
  const voice = v => `<blockquote><p>${esc(v.text)}</p>${v.quote && !v.text.includes(v.quote.replace(/[.]$/, '')) ? `<p class="note">${t.original}: <q lang="${/[éèêàçœ]|C’est/.test(v.quote) ? 'fr' : 'en'}" dir="ltr">${esc(v.quote)}</q></p>` : ''}` +
    `<footer class="note"><strong>${esc(v.who)}</strong>, ${esc(v.role)}. ${esc(v.date)}, <a href="${esc(v.url)}" target="_blank" rel="noopener nofollow">${esc(v.source)}</a></footer></blockquote>`;
  const others = Object.entries(all).filter(([s]) => s !== slug);
  const body = `${CSS}<div class="rp fd">${nav(p, lang)}<h1>${esc(c.title)}</h1>` +
    `<figure><img src="${img}" alt="${esc(d.photo.alt[lang])}" width="1200" height="674" fetchpriority="high"><figcaption>${t.photo}: <a href="${esc(d.photo.page)}" target="_blank" rel="noopener nofollow">${esc(d.photo.author)}</a>, <a href="${esc(d.photo.licence_url)}" target="_blank" rel="noopener nofollow">${esc(d.photo.licence)}</a></figcaption></figure>` +
    c.intro.map(x => `<p>${esc(x)}</p>`).join('') +
    `<div class="grid jump">${c.recipes.map((r, i) => `<a href="#${slugId(i)}">${esc(r.name)}</a>`).join('')}</div>` +
    `<h2>${t.facts}</h2><table class="facts"><tbody>${c.facts.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table>` +
    c.sections.map(s => `<h2>${esc(s.h)}</h2>${(s.p || []).map(x => `<p>${esc(x)}</p>`).join('')}${s.ul?.length ? `<ul>${s.ul.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}`).join('') +
    `<h2>${t.recipes}</h2><p class="note">${t.note}</p>${c.recipes.map(recipe).join('')}` +
    (c.voices.length ? `<h2>${t.voices}</h2>${c.voices.map(voice).join('')}` : '') +
    `<h2>${t.faq}</h2>${c.faq.map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}` +
    `<h2>${t.more}</h2><div class="grid">${others.map(([s, x]) => `<a href="${urlFor(`/food/${s}`, lang)}">${esc(x.content[lang].name)}</a>`).join('')}<a href="${urlFor('/article/moroccan-cuisine-maghreb-table', lang)}">${t.cuisine}</a></div>` +
    `<p><a class="cta ai" href="${urlFor('/', lang)}">${t.trip}</a></p>` +
    `<h2>${t.sources}</h2><p class="note">${d.sources.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener nofollow">${esc(s.name)}</a>`).join(' · ')}</p>` +
    `<p class="note">${t.checked} <time datetime="${d.checked}">${esc(day(d.checked, lang))}</time></p></div>`;
  const author = { '@type': 'Organization', name: 'Fastamor', url: SITE };
  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Fastamor', SITE + urlFor('/', lang)], [t.hub, SITE + urlFor('/food', lang)], [c.title, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
    { '@context': 'https://schema.org', '@type': 'Article', headline: c.title, description: c.description, inLanguage: lang, image: SITE + img, datePublished: d.checked, author, publisher: author, mainEntityOfPage: url },
    ...c.recipes.map((r, i) => ({ '@context': 'https://schema.org', '@type': 'Recipe', name: r.name, description: r.intro, inLanguage: lang, url: `${url}#${slugId(i)}`, ...(i === 0 ? { image: SITE + img } : {}), author, datePublished: d.checked, recipeCuisine: 'Moroccan',
      recipeYield: String(r.serves), prepTime: `PT${r.prep_min}M`, cookTime: `PT${r.cook_min}M`, totalTime: `PT${r.prep_min + r.cook_min}M`, recipeIngredient: r.ingredients, recipeInstructions: r.steps.map(text => ({ '@type': 'HowToStep', text })) })),
    { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: lang, mainEntity: c.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
  ];
  return { lang, title: c.title, description: c.description, url, alternates: alternates(p), jsonLd, body, image: SITE + img };
}

/** List of dishes. Too short for search engines until there are three. */
export const hubReady = all => Object.keys(all).length >= 3;
export async function foodHub(lang) {
  const all = await getFood(), t = T[lang];
  const body = `${CSS}<div class="rp fd">${nav('/food', lang)}<h1>${t.hubTitle}</h1><p>${t.hubDesc}</p>` +
    Object.entries(all).map(([s, d]) => `<a href="${urlFor(`/food/${s}`, lang)}" style="display:block;max-width:560px;color:inherit;text-decoration:none"><figure><img src="/food/${s}.jpg" alt="${esc(d.photo.alt[lang])}" width="1200" height="674"></figure><h2 style="margin-top:0">${esc(d.content[lang].title)}</h2><p>${esc(d.content[lang].description)}</p></a>`).join('') +
    `<h2>${t.more}</h2><div class="grid"><a href="${urlFor('/article/moroccan-cuisine-maghreb-table', lang)}">${t.cuisine}</a></div></div>`;
  return { lang, title: `${t.hubTitle} | Fastamor`, description: t.hubDesc, url: SITE + urlFor('/food', lang), alternates: alternates('/food'), body, robots: hubReady(all) ? '' : 'noindex, follow' };
}
