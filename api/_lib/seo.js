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

/** Copy of an articles row with the search titles (and descriptions) applied. */
export function seoArticle(a) {
  const own = a && ARTICLES[a.slug];
  if (!own) return a;
  const out = { ...a };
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
