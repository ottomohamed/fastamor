// Food of the world: /food (list), /food/<country> (one cuisine, once there are two) and /food/<dish>, in five languages.
// Text: api/_data/food.json (researched and reviewed). Photos: public/food/<dish>.jpg, 1200 px wide.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { LANGS, urlFor } from './i18n.js';
import { readNextHtml } from './read-next.js';

const SITE = 'https://www.fastamor.com';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let cache = null;
export async function getFood() {
  return (cache ||= JSON.parse(await readFile(path.join(process.cwd(), 'api/_data/food.json'), 'utf8')));
}

const T = {
  en: { facts: 'At a glance', recipes: 'Recipes', serves: n => `Serves ${n}`, prep: 'Preparation', cook: 'Cooking', min: 'min', ingredients: 'Ingredients', steps: 'Method', tip: 'Tip', note: 'We wrote these recipes after comparing several published ones. Times depend on your pot and your hob.', voices: 'What well-known people have said', original: 'Original words', faq: 'Frequently asked questions', sources: 'Sources', photo: 'Photo', checked: 'Checked on', more: 'Read also' },
  ar: { facts: 'الخلاصة', recipes: 'الوصفات', serves: n => `تكفي ${n} أشخاص`, prep: 'التحضير', cook: 'الطهي', min: 'دقيقة', ingredients: 'المقادير', steps: 'الطريقة', tip: 'نصيحة', note: 'كتبنا هذه الوصفات بعد مقارنة وصفات منشورة عديدة. وتختلف المدة حسب الإناء والنار.', voices: 'ماذا قال المشاهير', original: 'النص الأصلي', faq: 'أسئلة شائعة', sources: 'المصادر', photo: 'الصورة', checked: 'تاريخ التحقق', more: 'اقرأ أيضا' },
  fr: { facts: 'En bref', recipes: 'Recettes', serves: n => `Pour ${n} personnes`, prep: 'Préparation', cook: 'Cuisson', min: 'min', ingredients: 'Ingrédients', steps: 'Préparation pas à pas', tip: 'Conseil', note: 'Nous avons écrit ces recettes après en avoir comparé plusieurs publiées. Les temps dépendent de votre plat et de votre feu.', voices: 'Ce qu’en ont dit des personnalités', original: 'Texte original', faq: 'Questions fréquentes', sources: 'Sources', photo: 'Photo', checked: 'Vérifié le', more: 'À lire aussi' },
  es: { facts: 'De un vistazo', recipes: 'Recetas', serves: n => `Para ${n} personas`, prep: 'Preparación', cook: 'Cocción', min: 'min', ingredients: 'Ingredientes', steps: 'Elaboración', tip: 'Consejo', note: 'Hemos escrito estas recetas tras comparar varias publicadas. Los tiempos dependen de tu olla y de tu fuego.', voices: 'Qué han dicho personas conocidas', original: 'Texto original', faq: 'Preguntas frecuentes', sources: 'Fuentes', photo: 'Foto', checked: 'Comprobado el', more: 'Lee también' },
  de: { facts: 'Auf einen Blick', recipes: 'Rezepte', serves: n => `Für ${n} Personen`, prep: 'Vorbereitung', cook: 'Garzeit', min: 'Min.', ingredients: 'Zutaten', steps: 'Zubereitung', tip: 'Tipp', note: 'Wir haben diese Rezepte nach dem Vergleich mehrerer veröffentlichter Rezepte geschrieben. Die Zeiten hängen von Topf und Herd ab.', voices: 'Was bekannte Leute gesagt haben', original: 'Originaltext', faq: 'Häufige Fragen', sources: 'Quellen', photo: 'Foto', checked: 'Geprüft am', more: 'Auch interessant' },
};
// One entry per cuisine. Add the country here before adding its dishes. `article` is optional.
const CUISINES = {
  morocco: { adjective: 'Moroccan', article: 'moroccan-cuisine-maghreb-table',
    en: { hub: 'Moroccan food', hubTitle: 'Moroccan food: dishes, cities and recipes', hubDesc: 'Moroccan dishes one by one: their kinds, how they change from city to city, and recipes with exact quantities you can cook at home.', cuisine: 'Moroccan cuisine: what to eat and where', trip: 'Plan a trip to Morocco with the assistant' },
    ar: { hub: 'المطبخ المغربي', hubTitle: 'المطبخ المغربي: الأكلات والمدن والوصفات', hubDesc: 'الأكلات المغربية واحدة واحدة: أنواعها، وكيف تتغير من مدينة إلى أخرى، ووصفات بمقادير دقيقة يمكنك طهيها في البيت.', cuisine: 'المطبخ المغربي: ماذا تأكل وأين', trip: 'خطط لرحلة إلى المغرب مع المساعد' },
    fr: { hub: 'Cuisine marocaine', hubTitle: 'Cuisine marocaine : plats, villes et recettes', hubDesc: 'Les plats marocains un par un : leurs variantes, ce qui change d’une ville à l’autre et des recettes aux quantités précises à faire chez vous.', cuisine: 'La cuisine marocaine : que manger et où', trip: 'Préparez un voyage au Maroc avec l’assistant' },
    es: { hub: 'Cocina marroquí', hubTitle: 'Cocina marroquí: platos, ciudades y recetas', hubDesc: 'Los platos marroquíes uno a uno: sus variantes, qué cambia de una ciudad a otra y recetas con cantidades exactas para hacer en casa.', cuisine: 'La cocina marroquí: qué comer y dónde', trip: 'Planifica un viaje a Marruecos con el asistente' },
    de: { hub: 'Marokkanische Küche', hubTitle: 'Marokkanische Küche: Gerichte, Städte, Rezepte', hubDesc: 'Marokkanische Gerichte einzeln erklärt: ihre Arten, die Unterschiede von Stadt zu Stadt und Rezepte mit genauen Mengen für zu Hause.', cuisine: 'Marokkanische Küche: was du wo isst', trip: 'Plane eine Marokko-Reise mit dem Assistenten' },
  },
  spain: { adjective: 'Spanish', article: '',
    en: { hub: 'Spanish food', hubTitle: 'Spanish food: dishes, regions and recipes', hubDesc: 'Spanish dishes one by one: their kinds, how they change from region to region, and recipes with exact quantities you can cook at home.', trip: 'Plan a trip to Spain with the assistant' },
    ar: { hub: 'المطبخ الإسباني', hubTitle: 'المطبخ الإسباني: الأكلات والمناطق والوصفات', hubDesc: 'الأكلات الإسبانية واحدة واحدة: أنواعها، وكيف تتغير من منطقة إلى أخرى، ووصفات بمقادير دقيقة يمكنك طهيها في البيت.', trip: 'خطط لرحلة إلى إسبانيا مع المساعد' },
    fr: { hub: 'Cuisine espagnole', hubTitle: 'Cuisine espagnole : plats, régions et recettes', hubDesc: 'Les plats espagnols un par un : leurs variantes, ce qui change d’une région à l’autre et des recettes aux quantités précises à faire chez vous.', trip: 'Préparez un voyage en Espagne avec l’assistant' },
    es: { hub: 'Cocina española', hubTitle: 'Cocina española: platos, regiones y recetas', hubDesc: 'Los platos españoles uno a uno: sus variantes, qué cambia de una región a otra y recetas con cantidades exactas para hacer en casa.', trip: 'Planifica un viaje a España con el asistente' },
    de: { hub: 'Spanische Küche', hubTitle: 'Spanische Küche: Gerichte, Regionen, Rezepte', hubDesc: 'Spanische Gerichte einzeln erklärt: ihre Arten, die Unterschiede von Region zu Region und Rezepte mit genauen Mengen für zu Hause.', trip: 'Plane eine Spanien-Reise mit dem Assistenten' },
  },
  italy: { adjective: 'Italian', article: 'italian-cuisine-art',
    en: { hub: 'Italian food', hubTitle: 'Italian food: dishes, cities and recipes', hubDesc: 'Italian dishes one by one: where each one comes from, how it changes from city to city, and recipes with exact quantities you can cook at home.', cuisine: 'Italian cuisine: what to eat and where', trip: 'Plan a trip to Italy with the assistant' },
    ar: { hub: 'المطبخ الإيطالي', hubTitle: 'المطبخ الإيطالي: الأكلات والمدن والوصفات', hubDesc: 'الأكلات الإيطالية واحدة واحدة: موطن كل منها، وكيف تتغير من مدينة إلى أخرى، ووصفات بمقادير دقيقة يمكنك طهيها في البيت.', cuisine: 'المطبخ الإيطالي: ماذا تأكل وأين', trip: 'خطط لرحلة إلى إيطاليا مع المساعد' },
    fr: { hub: 'Cuisine italienne', hubTitle: 'Cuisine italienne : plats, villes et recettes', hubDesc: 'Les plats italiens un par un : d’où vient chacun, ce qui change d’une ville à l’autre et des recettes aux quantités précises à faire chez vous.', cuisine: 'La cuisine italienne : que manger et où', trip: 'Préparez un voyage en Italie avec l’assistant' },
    es: { hub: 'Cocina italiana', hubTitle: 'Cocina italiana: platos, ciudades y recetas', hubDesc: 'Los platos italianos uno a uno: de dónde es cada uno, qué cambia de una ciudad a otra y recetas con cantidades exactas para hacer en casa.', cuisine: 'La cocina italiana: qué comer y dónde', trip: 'Planifica un viaje a Italia con el asistente' },
    de: { hub: 'Italienische Küche', hubTitle: 'Italienische Küche: Gerichte, Städte, Rezepte', hubDesc: 'Italienische Gerichte einzeln erklärt: woher sie kommen, die Unterschiede von Stadt zu Stadt und Rezepte mit genauen Mengen für zu Hause.', cuisine: 'Italienische Küche: was du wo isst', trip: 'Plane eine Italien-Reise mit dem Assistenten' },
  },
  turkey: { adjective: 'Turkish', article: '',
    en: { hub: 'Turkish food', hubTitle: 'Turkish food: dishes, cities and recipes', hubDesc: 'Turkish dishes one by one: where each one comes from, how it changes from city to city, how to order it, and recipes with exact quantities.', trip: 'Plan a trip to Turkey with the assistant' },
    ar: { hub: 'المطبخ التركي', hubTitle: 'المطبخ التركي: الأكلات والمدن والوصفات', hubDesc: 'الأكلات التركية واحدة واحدة: موطن كل منها، وكيف تتغير من مدينة إلى أخرى، وكيف تطلبها في المطعم، ووصفات بمقادير دقيقة.', trip: 'خطط لرحلة إلى تركيا مع المساعد' },
    fr: { hub: 'Cuisine turque', hubTitle: 'Cuisine turque : plats, villes et recettes', hubDesc: 'Les plats turcs un par un : d’où vient chacun, ce qui change d’une ville à l’autre, comment les commander et des recettes aux quantités précises.', trip: 'Préparez un voyage en Turquie avec l’assistant' },
    es: { hub: 'Cocina turca', hubTitle: 'Cocina turca: platos, ciudades y recetas', hubDesc: 'Los platos turcos uno a uno: de dónde es cada uno, qué cambia de una ciudad a otra, cómo pedirlos y recetas con cantidades exactas.', trip: 'Planifica un viaje a Turquía con el asistente' },
    de: { hub: 'Türkische Küche', hubTitle: 'Türkische Küche: Gerichte, Städte, Rezepte', hubDesc: 'Türkische Gerichte einzeln erklärt: woher sie kommen, die Unterschiede von Stadt zu Stadt, richtig bestellen und Rezepte mit genauen Mengen.', trip: 'Plane eine Türkei-Reise mit dem Assistenten' },
  },
  japan: { adjective: 'Japanese', article: '',
    en: { hub: 'Japanese food', hubTitle: 'Japanese food: dishes, cities and recipes', hubDesc: 'Japanese dishes one by one: where each one comes from, how to order and eat it without mistakes, what to know about pork and alcohol, and recipes.', trip: 'Plan a trip to Japan with the assistant' },
    ar: { hub: 'المطبخ الياباني', hubTitle: 'المطبخ الياباني: الأكلات والمدن والوصفات', hubDesc: 'الأكلات اليابانية واحدة واحدة: موطن كل منها، وكيف تطلبها وتأكلها بلا أخطاء، وما يجب معرفته عن الخنزير والكحول، ووصفات للبيت.', trip: 'خطط لرحلة إلى اليابان مع المساعد' },
    fr: { hub: 'Cuisine japonaise', hubTitle: 'Cuisine japonaise : plats, villes et recettes', hubDesc: 'Les plats japonais un par un : d’où vient chacun, comment les commander et les manger, ce qu’il faut savoir sur le porc et l’alcool, et des recettes.', trip: 'Préparez un voyage au Japon avec l’assistant' },
    es: { hub: 'Cocina japonesa', hubTitle: 'Cocina japonesa: platos, ciudades y recetas', hubDesc: 'Los platos japoneses uno a uno: de dónde es cada uno, cómo pedirlos y comerlos, qué saber del cerdo y el alcohol, y recetas para casa.', trip: 'Planifica un viaje a Japón con el asistente' },
    de: { hub: 'Japanische Küche', hubTitle: 'Japanische Küche: Gerichte, Städte, Rezepte', hubDesc: 'Japanische Gerichte einzeln erklärt: woher sie kommen, richtig bestellen und essen, was man über Schwein und Alkohol wissen muss, und Rezepte.', trip: 'Plane eine Japan-Reise mit dem Assistenten' },
  },
  france: { adjective: 'French', article: '',
    en: { hub: 'French food', hubTitle: 'French food: dishes, regions and recipes', hubDesc: 'French dishes one by one: which region each one comes from, how to order it in a bakery, crêperie or brasserie, and recipes with exact quantities, with options without wine or pork.', trip: 'Plan a trip to France with the assistant' },
    ar: { hub: 'المطبخ الفرنسي', hubTitle: 'المطبخ الفرنسي: الأكلات والمناطق والوصفات', hubDesc: 'الأكلات الفرنسية واحدة واحدة: من أي منطقة جاءت كل منها، وكيف تطلبها في المخبز أو محل الكريب أو البراسري، ووصفات بمقادير دقيقة مع بدائل بلا نبيذ ولا خنزير.', trip: 'خطط لرحلة إلى فرنسا مع المساعد' },
    fr: { hub: 'Cuisine française', hubTitle: 'Cuisine française : plats, régions et recettes', hubDesc: 'Les plats français un par un : la région de chacun, comment commander en boulangerie, en crêperie ou en brasserie, et des recettes aux quantités précises, avec des options sans vin ni porc.', trip: 'Préparez un voyage en France avec l’assistant' },
    es: { hub: 'Cocina francesa', hubTitle: 'Cocina francesa: platos, regiones y recetas', hubDesc: 'Los platos franceses uno a uno: de qué región es cada uno, cómo pedirlo en una panadería, crêperie o brasserie, y recetas con cantidades exactas, con opciones sin vino ni cerdo.', trip: 'Planifica un viaje a Francia con el asistente' },
    de: { hub: 'Französische Küche', hubTitle: 'Französische Küche: Gerichte, Regionen, Rezepte', hubDesc: 'Französische Gerichte einzeln erklärt: aus welcher Region sie kommen, wie man in Bäckerei, Crêperie oder Brasserie bestellt, und Rezepte mit genauen Mengen, auch ohne Wein oder Schwein.', trip: 'Plane eine Frankreich-Reise mit dem Assistenten' },
  },
};
const WORLD = {
  en: { hub: 'World food', hubTitle: 'World food: famous dishes, their cities and recipes', hubDesc: 'Famous dishes from the great cuisines of the world: their kinds, where each one is at home, and recipes with exact quantities.' },
  ar: { hub: 'مطابخ العالم', hubTitle: 'مطابخ العالم: أشهر الأكلات ومدنها ووصفاتها', hubDesc: 'أشهر الأكلات من المطابخ الكبرى في العالم: أنواعها، وموطن كل واحدة، ووصفات بمقادير دقيقة.' },
  fr: { hub: 'Cuisines du monde', hubTitle: 'Cuisines du monde : plats célèbres, villes et recettes', hubDesc: 'Les plats célèbres des grandes cuisines du monde : leurs variantes, leur lieu d’origine et des recettes aux quantités précises.' },
  es: { hub: 'Cocinas del mundo', hubTitle: 'Cocinas del mundo: platos famosos, ciudades y recetas', hubDesc: 'Platos famosos de las grandes cocinas del mundo: sus variantes, de dónde es cada uno y recetas con cantidades exactas.' },
  de: { hub: 'Küchen der Welt', hubTitle: 'Küchen der Welt: berühmte Gerichte und Rezepte', hubDesc: 'Berühmte Gerichte aus den großen Küchen der Welt: ihre Arten, woher sie kommen und Rezepte mit genauen Mengen.' },
};
const countries = all => [...new Set(Object.values(all).map(d => d.country))];
/** Pages of one cuisine exist only when there is more than one; until then /food is that cuisine. */
export const cuisinePages = all => countries(all).length > 1 ? countries(all) : [];
const cuisinePath = (all, c) => cuisinePages(all).length ? `/food/${c}` : '/food';
const LOCALE = { en: 'en-GB', ar: 'ar-MA-u-nu-latn', fr: 'fr-FR', es: 'es-ES', de: 'de-DE' };
const day = (iso, lang) => new Date(`${iso}T12:00:00Z`).toLocaleDateString(LOCALE[lang], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const alternates = p => [...LANGS.map(l => ({ hreflang: l, href: SITE + urlFor(p, l) })), { hreflang: 'x-default', href: SITE + p }];
const nav = (p, lang, all, country) => `<nav><a href="${urlFor('/', lang)}">Fastamor</a>` + (cuisinePages(all).length ? `<a href="${urlFor('/food', lang)}">${WORLD[lang].hub}</a>` : '') +
  (country ? `<a href="${urlFor(cuisinePath(all, country), lang)}">${CUISINES[country][lang].hub}</a>` : '') +
  LANGS.filter(l => l !== lang).map(l => `<a href="${urlFor(p, l)}" hreflang="${l}">${l.toUpperCase()}</a>`).join('') + `</nav>`;
const CSS = `<style>.fd img{display:block;width:100%;height:auto;border-radius:16px}.fd figure{margin:0 0 18px}.fd figcaption{font-size:12px;color:#6b7280;margin-top:6px}
.fd .rc{background:#fff;border:1px solid #E1E4F0;border-radius:16px;padding:18px;margin:0 0 18px}.fd .rc h3{margin:0 0 6px;font-size:19px}.fd .rc h4{margin:14px 0 6px;font-size:15px}.fd .rc ol{padding-inline-start:22px;margin:0}.fd .rc li{margin:0 0 6px}
.fd blockquote{margin:0 0 14px;padding:12px 16px;background:#fff;border-radius:12px;border:1px solid #E1E4F0}.fd blockquote p{margin:0 0 6px}.fd .jump{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}
/* Eight dishes per cuisine: four columns, then two, then one. */
.rp.fh{max-width:1240px}.fh .cards{display:grid;gap:20px;margin:22px 0 0}.fh .card{display:flex;flex-direction:column;background:#fff;border:1px solid #E1E4F0;border-radius:16px;overflow:hidden;color:inherit;text-decoration:none;transition:border-color .18s}
.fh .card:hover{border-color:#3550C8}.fh .card img{border-radius:0;aspect-ratio:16/10;object-fit:cover}.fh .card figure{margin:0}.fh .card h2,.fh .card h3{font-size:17px;line-height:1.45;margin:14px 16px 6px;font-weight:800}.fh .card p{font-size:14.5px;margin:0 16px 16px;color:#4A5578}
@media(min-width:600px){.fh .cards{grid-template-columns:1fr 1fr}}@media(min-width:1040px){.fh .cards{grid-template-columns:repeat(4,1fr)}}
@media(min-width:760px){.fd .two{display:grid;grid-template-columns:1fr 1.5fr;gap:24px}}</style>`;
const articleLink = (c, lang) => CUISINES[c].article ? `<a href="${urlFor(`/article/${CUISINES[c].article}`, lang)}">${CUISINES[c][lang].cuisine}</a>` : '';
const minutes = (n, lang) => `${n} ${lang === 'ar' && n > 2 && n < 11 ? 'دقائق' : T[lang].min}`;
const slugId = i => `recipe-${i + 1}`;

/** Arguments for the page shell, or null. */
export async function foodPage(slug, lang) {
  const all = await getFood(), d = Object.hasOwn(all, slug) ? all[slug] : null;
  if (!d && cuisinePages(all).includes(slug)) return foodHub(lang, slug);
  if (!d) return null;
  const t = T[lang], k = CUISINES[d.country], kt = k[lang], c = d.content[lang], p = `/food/${slug}`, url = SITE + urlFor(p, lang), img = `/food/${slug}.jpg`;
  const recipe = (r, i) => `<section class="rc" id="${slugId(i)}"><h3>${esc(r.name)}</h3><p>${esc(r.intro)}</p>` +
    `<p class="note">${t.serves(r.serves)} · ${t.prep}: ${minutes(r.prep_min, lang)} · ${t.cook}: ${minutes(r.cook_min, lang)}</p>` +
    `<div class="two"><div><h4>${t.ingredients}</h4><ul>${r.ingredients.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` +
    `<div><h4>${t.steps}</h4><ol>${r.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol><p><strong>${t.tip}:</strong> ${esc(r.tip)}</p></div></div></section>`;
  // The quote in its own language is shown only when the text above it is a translation.
  const voice = v => `<blockquote><p>${esc(v.text)}</p>${v.quote && !v.text.includes(v.quote.replace(/[.]$/, '')) ? `<p class="note">${t.original}: <q lang="${/[éèêàçœ]|C’est/.test(v.quote) ? 'fr' : 'en'}" dir="ltr">${esc(v.quote)}</q></p>` : ''}` +
    `<footer class="note"><strong>${esc(v.who)}</strong>, ${esc(v.role)}. ${esc(v.date)}, <a href="${esc(v.url)}" target="_blank" rel="noopener nofollow">${esc(v.source)}</a></footer></blockquote>`;
  const others = Object.entries(all).filter(([s, x]) => s !== slug && x.country === d.country);
  const body = `${CSS}<div class="rp fd">${nav(p, lang, all, d.country)}<h1>${esc(c.title)}</h1>` +
    `<figure><img src="${img}" alt="${esc(d.photo.alt[lang])}" width="1200" height="674" fetchpriority="high"><figcaption>${t.photo}: <a href="${esc(d.photo.page)}" target="_blank" rel="noopener nofollow">${esc(d.photo.author)}</a>, <a href="${esc(d.photo.licence_url)}" target="_blank" rel="noopener nofollow">${esc(d.photo.licence)}</a></figcaption></figure>` +
    c.intro.map(x => `<p>${esc(x)}</p>`).join('') +
    `<div class="grid jump">${c.recipes.map((r, i) => `<a href="#${slugId(i)}">${esc(r.name)}</a>`).join('')}</div>` +
    `<h2>${t.facts}</h2><table class="facts"><tbody>${c.facts.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table>` +
    c.sections.map(s => `<h2>${esc(s.h)}</h2>${(s.p || []).map(x => `<p>${esc(x)}</p>`).join('')}${s.ul?.length ? `<ul>${s.ul.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}`).join('') +
    `<h2>${t.recipes}</h2><p class="note">${t.note}</p>${c.recipes.map(recipe).join('')}` +
    (c.voices.length ? `<h2>${t.voices}</h2>${c.voices.map(voice).join('')}` : '') +
    `<h2>${t.faq}</h2>${c.faq.map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}` +
    `<h2>${t.more}</h2><div class="grid">${others.map(([s, x]) => `<a href="${urlFor(`/food/${s}`, lang)}">${esc(x.content[lang].name)}</a>`).join('')}${articleLink(d.country, lang)}<a href="${urlFor(cuisinePath(all, d.country), lang)}">${kt.hub}</a></div>` +
    (d.country === 'morocco' ? readNextHtml('morocco', lang) : '') +
    `<p><a class="cta ai" href="${urlFor('/', lang)}">${kt.trip}</a></p>` +
    `<h2>${t.sources}</h2><p class="note">${d.sources.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener nofollow">${esc(s.name)}</a>`).join(' · ')}</p>` +
    `<p class="note">${t.checked} <time datetime="${d.checked}">${esc(day(d.checked, lang))}</time></p></div>`;
  const author = { '@type': 'Organization', name: 'Fastamor', url: SITE };
  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Fastamor', SITE + urlFor('/', lang)], [kt.hub, SITE + urlFor(cuisinePath(all, d.country), lang)], [c.title, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
    { '@context': 'https://schema.org', '@type': 'Article', headline: c.title, description: c.description, inLanguage: lang, image: SITE + img, datePublished: d.checked, author, publisher: author, mainEntityOfPage: url },
    ...c.recipes.map((r, i) => ({ '@context': 'https://schema.org', '@type': 'Recipe', name: r.name, description: r.intro, inLanguage: lang, url: `${url}#${slugId(i)}`, ...(i === 0 ? { image: SITE + img } : {}), author, datePublished: d.checked, recipeCuisine: k.adjective,
      recipeYield: String(r.serves), prepTime: `PT${r.prep_min}M`, cookTime: `PT${r.cook_min}M`, totalTime: `PT${r.prep_min + r.cook_min}M`, recipeIngredient: r.ingredients, recipeInstructions: r.steps.map(text => ({ '@type': 'HowToStep', text })) })),
    { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: lang, mainEntity: c.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
  ];
  return { lang, title: c.title, description: c.description, url, alternates: alternates(p), jsonLd, body, image: SITE + img };
}

/** List of dishes. Too short for search engines until there are three. */
export const hubReady = all => Object.keys(all).length >= 3;
export async function foodHub(lang, country = null) {
  const all = await getFood(), t = T[lang], list = cuisinePages(all);
  const one = country || (list.length ? null : countries(all)[0]);
  const h = one ? CUISINES[one][lang] : WORLD[lang], p = country ? `/food/${country}` : '/food', url = SITE + urlFor(p, lang);
  const card = ([s, d], tag, i) => `<a class="card" href="${urlFor(`/food/${s}`, lang)}"><figure><img src="/food/${s}.jpg" alt="${esc(d.photo.alt[lang])}" width="1200" height="674"${i < 4 ? '' : ' loading="lazy"'}></figure><${tag}>${esc(d.content[lang].title)}</${tag}><p>${esc(d.content[lang].description)}</p></a>`;
  const cards = (c, tag) => `<div class="cards">${of(c).map((x, i) => card(x, tag, i)).join('')}</div>`;
  const of = c => Object.entries(all).filter(([, d]) => d.country === c);
  const more = (one ? [articleLink(one, lang), ...list.filter(c => c !== one).map(c => `<a href="${urlFor(`/food/${c}`, lang)}">${CUISINES[c][lang].hub}</a>`)] : list.map(c => articleLink(c, lang))).join('');
  const body = `${CSS}<div class="rp fd fh">${nav(p, lang, all, one)}<h1>${h.hubTitle}</h1><p>${h.hubDesc}</p>` +
    (one ? cards(one, 'h2') : list.map(c => `<h2><a href="${urlFor(`/food/${c}`, lang)}">${CUISINES[c][lang].hub}</a></h2>${cards(c, 'h3')}`).join('')) +
    (more ? `<h2>${t.more}</h2><div class="grid">${more}</div>` : '') + `</div>`;
  const ready = country ? of(country).length >= 3 : hubReady(all);
  const first = one ? of(one)[0] : Object.entries(all)[0]; // the first dish photo, for link previews
  return { lang, title: `${h.hubTitle} | Fastamor`, description: h.hubDesc, url, alternates: alternates(p), body, robots: ready ? '' : 'noindex, follow', ...(first ? { image: `${SITE}/food/${first[0]}.jpg` } : {}) };
}
/** Cuisine pages with enough dishes for search engines. */
export const readyCuisines = all => cuisinePages(all).filter(c => Object.values(all).filter(d => d.country === c).length >= 3);
