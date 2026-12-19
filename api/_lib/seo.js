// Search titles: the wording people type into Google (Search Console, Sep-Dec 2026).
// Articles listed here override the headline stored in the database, on the server and in the app.
// Every title only promises what the page really contains; keep them at about 60 characters.

const ARTICLES = {
  'moroccan-cuisine-maghreb-table': {
    en: ['Moroccan Cuisine: 18 Traditional Foods You Should Try',
      'Moroccan cuisine explained: 18 traditional foods, from tagine and couscous to pastilla and harira, plus street food, prices in dirhams and table manners.'],
    ar: ['أشهر الأكلات المغربية: أطباق المطبخ المغربي التقليدية',
      'أشهر الأكلات المغربية: الطاجين والكسكس والبسطيلة والحريرة والطنجية، وأكلات الشارع والحلويات، مع ميزانية الأكل وآداب المائدة في المغرب.'],
    es: ['Gastronomía marroquí: comida típica de Marruecos y precios',
      'Comida típica de Marruecos: tajín, cuscús, pastela, harira y té a la menta. Platos por región, precios orientativos y costumbres en la mesa marroquí.'],
  },
  'customs-regulations-guide': { en: ['What to Declare at Customs: Cash, Food, Duty-Free Limits'] },
  'uae-luxury-hotels': {
    en: ['Best Hotels in the UAE: Where to Stay in Dubai & Abu Dhabi'],
    es: ['Dónde alojarse en Dubái y Abu Dhabi: hoteles y zonas'],
  },
  'travel-health-guide': { en: ['Travel Health Advice: Vaccines, Insurance, Common Illnesses'] },
  'ultimate-guide-airport-transfer-services': { en: ['How Do Airport Transfers Work? Types, Costs and Tips'] },
  'china-shopping-guide': { en: ['Shopping in China: Best Places to Shop, Payment, Tax Refund'] },
  'strange-famous-restaurants': {
    en: ['Strangest Restaurants in the World and How to Book Them'],
    ar: ['أغرب المطاعم في العالم وكيف تحجز فيها'],
  },
  'tour-guide-hiring-guide': { en: ['How to Hire a Local Tour Guide: Check, Price and Tip'] },
  'las-vegas-hotels-guide': { es: ['Mejores hoteles en Las Vegas por zona, tasas y aparcamiento'] },
  'vatican-city-guide': { es: ['El Vaticano por dentro: entradas, horarios y vestimenta'] },
  'greece-travel-guide': { es: ['Guía de viaje de Grecia: Atenas, islas, ferris, presupuesto'] },
  'france-festivals': { es: ['Festivales en Francia 2027: calendario y fechas por estación'] },
  'morocco-magic-of-the-east': {
    fr: ['Voyage au Maroc : Marrakech, Fès et Chefchaouen'],
    es: ['Viaje a Marruecos: Marrakech, Fez y Chefchaouen'],
  },
  'spain-mediterranean-treasure': {
    fr: ['Voyage en Espagne : Alhambra, Gaudí, cuisine et fêtes'],
    es: ['Viaje a España: la Alhambra, Gaudí, gastronomía y fiestas'],
  },
  'strange-laws-around-world': { ar: ['أغرب القوانين حول العالم: ما يجب أن تعرفه قبل السفر'] },
  'pet-travel-guide': { ar: ['السفر مع الحيوانات الأليفة: القوانين والوثائق ونصائح الطيران'] },
};

// Dishes of the Moroccan cuisine article that have a page of their own (api/_data/food.json).
// The link goes at the end of the dish's section, before the next heading.
const DISHES = [
  { path: '/food/moroccan-tagine', heading: /<h3[^>]*>\s*(?:<[^>]+>)*\s*(?:le |el |die )?(?:tagine|tajine|tajín|الطاجين)\s*</i, label: {"en": "Moroccan tagine: kinds, cities and 4 recipes", "ar": "الطاجين المغربي: أنواعه واختلافه بين المدن و4 وصفات", "fr": "Tajine marocain : types, villes et 4 recettes", "es": "Tajín marroquí: tipos, ciudades y 4 recetas", "de": "Marokkanische Tajine: Arten, Städte, 4 Rezepte"} },
  { path: '/food/moroccan-couscous', heading: /<h3[^>]*>\s*(?:<[^>]+>)*\s*(?:le |el |der )?(?:couscous|cuscús|الكسكس)\s*</i, label: {"en": "Moroccan couscous: kinds, cities and 4 recipes", "ar": "الكسكس المغربي: أنواعه واختلافه بين المدن و4 وصفات", "fr": "Couscous marocain : types, villes et 4 recettes", "es": "Cuscús marroquí: tipos, ciudades y 4 recetas", "de": "Marokkanischer Couscous: Arten, Städte, 4 Rezepte"} },
  { path: '/food/moroccan-pastilla', heading: /<h3[^>]*>\s*(?:<[^>]+>)*\s*(?:la |die )?(?:pastilla|pastela|bastilla|البسطيلة)[^<]*</i, label: {"en": "Moroccan pastilla: Fes, the coast and 2 recipes", "ar": "البسطيلة المغربية: فاس والساحل ووصفتان", "fr": "Pastilla marocaine : Fès, la côte et 2 recettes", "es": "Pastela marroquí: Fez, la costa y 2 recetas", "de": "Marokkanische Pastilla: Fès, Küste, 2 Rezepte"} },
  { path: '/food/moroccan-harira', heading: /<h3[^>]*>\s*(?:<[^>]+>)*\s*(?:la |die )?(?:harira|الحريرة)\s*</i, label: {"en": "Harira: the Moroccan soup, city by city, and 2 recipes", "ar": "الحريرة المغربية: اختلافها بين المدن ووصفتان", "fr": "Harira marocaine : variantes par ville et 2 recettes", "es": "Harira marroquí: variantes por ciudad y 2 recetas", "de": "Harira: marokkanische Suppe, Varianten und 2 Rezepte"} },
  { path: '/food/moroccan-tangia', heading: /<h3[^>]*>\s*(?:<[^>]+>)*\s*[^<]*(?:tangia|tanjia|الطنجية)\s*</i, label: {"en": "Tangia of Marrakech: the jar, the hammam, 2 recipes", "ar": "الطنجية المراكشية: الجرة والحمام ووصفتان", "fr": "Tangia de Marrakech : jarre, hammam et 2 recettes", "es": "Tangia de Marrakech: la jarra, el hamam y 2 recetas", "de": "Tangia aus Marrakesch: Krug, Hammam, 2 Rezepte"} },
  { path: '/food/moroccan-msemen-baghrir', heading: /<h3[^>]*>\s*(?:<[^>]+>)*\s*(?:street food|أكلات الشارع|comida callejera|cuisine de rue|street-?food|straßen|streetfood|stands)[^<]*</i, label: {"en": "Msemen and baghrir: Moroccan pancakes, 2 recipes", "ar": "المسمن والبغرير: الفرق بينهما ووصفتان", "fr": "Msemen et baghrir : crêpes marocaines, 2 recettes", "es": "Msemen y baghrir: tortitas marroquíes, 2 recetas", "de": "Msemen und Baghrir: Pfannkuchen aus Marokko, 2 Rezepte"} },
  { path: '/food/moroccan-mint-tea-sweets', heading: /<h3[^>]*>\s*(?:<[^>]+>)*\s*(?:mint tea|أتاي|thé à la menthe|le thé|té a la menta|té con menta|minztee)[^<]*</i, label: {"en": "Moroccan mint tea and sweets: how to make them", "ar": "أتاي بالنعناع والحلويات المغربية، مع وصفتين", "fr": "Thé à la menthe marocain et pâtisseries : 2 recettes", "es": "Té marroquí con menta y dulces: cómo se hacen", "de": "Marokkanischer Minztee und Gebäck: 2 Rezepte"} },
];
function linkDishes(body, lang) {
  for (const d of DISHES) {
    const at = body.search(d.heading);
    if (at < 0 || body.includes(d.path)) continue;
    const next = body.slice(at + 4).search(/<h[23][\s>]/i);
    if (next < 0) continue;
    const i = at + 4 + next;
    body = `${body.slice(0, i)}<p><a href="${lang === 'en' ? '' : `/${lang}`}${d.path}">${d.label[lang]}</a></p>${body.slice(i)}`;
  }
  return body;
}

/** Copy of an articles row with the search titles, descriptions and dish links applied. */
export function seoArticle(a) {
  const own = a && ARTICLES[a.slug];
  if (!own) return a;
  const out = { ...a };
  if (a.slug === 'moroccan-cuisine-maghreb-table') {
    for (const lang of ['en', 'ar', 'fr', 'es', 'de']) if (out[`body_${lang}`]) out[`body_${lang}`] = linkDishes(out[`body_${lang}`], lang);
  }
  for (const [lang, [title, description]] of Object.entries(own)) {
    // Only where that language exists, so no half-empty version is ever published.
    if (out[`title_${lang}`]) out[`title_${lang}`] = title;
    if (description && out[`excerpt_${lang}`]) out[`excerpt_${lang}`] = description;
  }
  return out;
}

const DEST_TITLE = {
  en: n => `${n} Travel Guide: What to See and When to Go`,
  ar: n => `السياحة في ${n}: أهم المعالم وأفضل وقت للزيارة`,
  fr: n => `${n} : que voir, quand partir et combien de jours`,
  es: n => `Qué ver en ${n}: lugares, mejor época y cuántos días`,
  de: n => `${n} Reiseführer: Sehenswürdigkeiten und Reisezeit`,
};
// Other names people search for.
const DEST_NAME = { essaouira: { en: 'Essaouira (Mogador)', fr: 'Essaouira (Mogador)', es: 'Esauira (Mogador)', de: 'Essaouira (Mogador)' } };

/** Search title of a destination page. */
export function destTitle(slug, name, lang) {
  const n = DEST_NAME[slug]?.[lang] || String(name || '').split(/\s*[:：]/)[0].trim();
  return (DEST_TITLE[lang] || DEST_TITLE.en)(n);
}
