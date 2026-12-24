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


// Quick list at the top of the Moroccan cuisine article: people search for "moroccan food list" and the 18 dishes of the title.
const GLANCE = {"heading": {"en": "Moroccan food list: 18 dishes at a glance", "ar": "قائمة الأكلات المغربية: 18 طبقًا في لمحة", "fr": "Liste des plats marocains : 18 spécialités en un coup d’œil", "es": "Lista de comida marroquí: 18 platos de un vistazo", "de": "Marokkanische Gerichte: 18 Spezialitäten auf einen Blick"}, "intro": {"en": "Each one is explained further down; the linked dishes have their own page with recipes.", "ar": "كل طبق مشروح في الأسفل، والأطباق التي عليها رابط لها صفحة خاصة بها مع وصفات.", "fr": "Chaque plat est expliqué plus bas ; ceux qui ont un lien ont leur propre page avec des recettes.", "es": "Cada plato se explica más abajo; los que llevan enlace tienen su propia página con recetas.", "de": "Jedes Gericht wird weiter unten erklärt; die verlinkten haben eine eigene Seite mit Rezepten."}, "items": [{"path": "/food/moroccan-tagine", "t": {"en": ["Tagine", "slow-cooked stew in a clay pot"], "ar": ["الطاجين", "مرق يُطهى ببطء في إناء فخاري"], "fr": ["Tajine", "ragoût mijoté dans un plat en terre"], "es": ["Tajín", "guiso a fuego lento en olla de barro"], "de": ["Tajine", "im Tontopf geschmorter Eintopf"]}}, {"path": "/food/moroccan-couscous", "t": {"en": ["Couscous", "the Friday family meal"], "ar": ["الكسكس", "وجبة الجمعة العائلية"], "fr": ["Couscous", "le repas familial du vendredi"], "es": ["Cuscús", "la comida familiar del viernes"], "de": ["Couscous", "das Familienessen am Freitag"]}}, {"path": "/food/moroccan-pastilla", "t": {"en": ["Pastilla", "sweet and savoury festive pie"], "ar": ["البسطيلة", "فطيرة الأعياد الحلوة المالحة"], "fr": ["Pastilla", "tourte de fête sucrée-salée"], "es": ["Pastela", "pastel festivo dulce y salado"], "de": ["Pastilla", "süß-herzhafte Festpastete"]}}, {"path": "/food/moroccan-harira", "t": {"en": ["Harira", "tomato, lentil and chickpea soup"], "ar": ["الحريرة", "شوربة الطماطم والعدس والحمص"], "fr": ["Harira", "soupe tomate, lentilles et pois chiches"], "es": ["Harira", "sopa de tomate, lentejas y garbanzos"], "de": ["Harira", "Suppe aus Tomaten, Linsen und Kichererbsen"]}}, {"path": null, "t": {"en": ["Mechoui", "slow-roasted lamb"], "ar": ["المشوي", "خروف مشوي ببطء"], "fr": ["Méchoui", "agneau rôti lentement"], "es": ["Mechui", "cordero asado lentamente"], "de": ["Méchoui", "langsam gebratenes Lamm"]}}, {"path": "/food/moroccan-tangia", "t": {"en": ["Tangia", "Marrakech meat cooked in a clay jar"], "ar": ["الطنجية", "لحم مراكشي يُطهى في جرة"], "fr": ["Tangia", "viande de Marrakech cuite en jarre"], "es": ["Tangia", "carne de Marrakech cocida en jarra"], "de": ["Tangia", "Fleisch aus Marrakesch, im Tonkrug gegart"]}}, {"path": "/food/moroccan-rfissa", "t": {"en": ["Rfissa", "chicken and lentils on shredded flatbread"], "ar": ["الرفيسة", "دجاج وعدس فوق المسمن المقطع"], "fr": ["Rfissa", "poulet et lentilles sur crêpes effilochées"], "es": ["Rfissa", "pollo y lentejas sobre pan desmenuzado"], "de": ["Rfissa", "Huhn und Linsen auf gezupftem Fladenbrot"]}}, {"path": "/food/moroccan-msemen-baghrir", "t": {"en": ["Msemen", "layered square flatbread"], "ar": ["المسمن", "رغيف مربع بطبقات"], "fr": ["Msemen", "crêpe feuilletée carrée"], "es": ["Msemen", "torta cuadrada de capas"], "de": ["Msemen", "geschichtetes quadratisches Fladenbrot"]}}, {"path": "/food/moroccan-msemen-baghrir", "t": {"en": ["Baghrir", "“thousand-hole” pancake"], "ar": ["البغرير", "فطيرة “الألف ثقب”"], "fr": ["Baghrir", "crêpe « mille trous »"], "es": ["Baghrir", "tortita de “mil agujeros”"], "de": ["Baghrir", "„Tausend-Löcher“-Pfannkuchen"]}}, {"path": null, "t": {"en": ["Bissara", "fava-bean soup with olive oil"], "ar": ["البيصارة", "شوربة الفول بزيت الزيتون"], "fr": ["Bissara", "soupe de fèves à l’huile d’olive"], "es": ["Bissara", "sopa de habas con aceite de oliva"], "de": ["Bissara", "Ackerbohnensuppe mit Olivenöl"]}}, {"path": null, "t": {"en": ["Grilled sardines", "on the coast, in Essaouira, Safi and Agadir"], "ar": ["السردين المشوي", "على الساحل، في الصويرة وآسفي وأكادير"], "fr": ["Sardines grillées", "sur la côte, à Essaouira, Safi et Agadir"], "es": ["Sardinas a la brasa", "en la costa: Esauira, Safi y Agadir"], "de": ["Gegrillte Sardinen", "an der Küste, in Essaouira, Safi und Agadir"]}}, {"path": null, "t": {"en": ["Snail broth (babbouche)", "a Jemaa el-Fna classic"], "ar": ["مرق الحلزون (الببوش)", "من كلاسيكيات جامع الفنا"], "fr": ["Bouillon d’escargots (babbouche)", "un classique de Jemaa el-Fna"], "es": ["Caldo de caracoles (babbouche)", "un clásico de Jemaa el-Fna"], "de": ["Schneckensud (Babbouche)", "ein Klassiker am Djemaa el-Fna"]}}, {"path": null, "t": {"en": ["Sfenj", "fresh doughnut rings"], "ar": ["السفنج", "حلقات عجين مقلية طازجة"], "fr": ["Sfenj", "beignets en anneau"], "es": ["Sfenj", "rosquillas fritas recién hechas"], "de": ["Sfenj", "frische Krapfenringe"]}}, {"path": null, "t": {"en": ["Chebakia", "honey-coated sesame pastry for Ramadan"], "ar": ["الشباكية", "حلوى السمسم بالعسل في رمضان"], "fr": ["Chebakia", "pâtisserie au sésame et au miel du ramadan"], "es": ["Chebakia", "dulce de sésamo y miel de Ramadán"], "de": ["Chebakia", "Sesamgebäck mit Honig im Ramadan"]}}, {"path": "/food/moroccan-mint-tea-sweets", "t": {"en": ["Mint tea (atay)", "green tea with fresh mint"], "ar": ["أتاي بالنعناع", "شاي أخضر بالنعناع الطازج"], "fr": ["Thé à la menthe (atay)", "thé vert à la menthe fraîche"], "es": ["Té con menta (atay)", "té verde con menta fresca"], "de": ["Minztee (Atay)", "grüner Tee mit frischer Minze"]}}, {"path": "/food/moroccan-mint-tea-sweets", "t": {"en": ["Kaab el ghazal", "almond “gazelle horns”"], "ar": ["كعب الغزال", "حلوى اللوز على شكل هلال"], "fr": ["Cornes de gazelle", "pâtisserie aux amandes"], "es": ["Cuernos de gacela", "dulce de almendra"], "de": ["Gazellenhörnchen", "Mandelgebäck"]}}, {"path": null, "t": {"en": ["Ghriba", "crumbly cookies"], "ar": ["الغريبة", "حلوى هشة"], "fr": ["Ghriba", "biscuits fondants"], "es": ["Ghriba", "galletas que se deshacen"], "de": ["Ghriba", "mürbe Kekse"]}}, {"path": null, "t": {"en": ["Sellou (sfouf)", "toasted flour, almond and sesame mix"], "ar": ["السلو (السفوف)", "دقيق محمص مع اللوز والسمسم"], "fr": ["Sellou (sfouf)", "farine grillée, amandes et sésame"], "es": ["Sellou (sfouf)", "harina tostada, almendra y sésamo"], "de": ["Sellou (Sfouf)", "geröstetes Mehl mit Mandeln und Sesam"]}}]};
function glanceHtml(lang) {
  const pre = lang === 'en' ? '' : `/${lang}`;
  const li = GLANCE.items.map(({ path, t }) => {
    const [name, what] = t[lang];
    const n = path ? `<a href="${pre}${path}">${name}</a>` : name;
    return `<li><strong>${n}</strong>: ${what}</li>`;
  }).join('');
  return `<h2>${GLANCE.heading[lang]}</h2><p>${GLANCE.intro[lang]}</p><ol>${li}</ol>`;
}
function addGlance(body, lang) {
  if (!GLANCE.heading[lang] || body.includes('data-glance')) return body;
  const at = body.search(/<h2[\s>]/i);
  const html = glanceHtml(lang).replace('<h2>', '<h2 data-glance>');
  return at < 0 ? html + body : body.slice(0, at) + html + body.slice(at);
}

/** Copy of an articles row with the search titles, descriptions and dish links applied. */
export function seoArticle(a) {
  const own = a && ARTICLES[a.slug];
  if (!own) return a;
  const out = { ...a };
  if (a.slug === 'moroccan-cuisine-maghreb-table') {
    for (const lang of ['en', 'ar', 'fr', 'es', 'de']) if (out[`body_${lang}`]) out[`body_${lang}`] = addGlance(linkDishes(out[`body_${lang}`], lang), lang);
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
