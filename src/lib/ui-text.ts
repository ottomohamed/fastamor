// Small interface texts shared by the home, blog, article and destination pages.
// t('key', lang) falls back to English.
type Row = { en: string; ar: string; fr: string; es: string; de: string };

const T = {
  magazine: { en: 'Magazine', ar: 'المجلة', fr: 'Magazine', es: 'Revista', de: 'Magazin' },
  destinations: { en: 'Destinations', ar: 'الوجهات', fr: 'Destinations', es: 'Destinos', de: 'Reiseziele' },
  allStories: { en: 'All stories', ar: 'كل المقالات', fr: 'Tous les articles', es: 'Todos los artículos', de: 'Alle Artikel' },
  fastamorMagazine: { en: 'Fastamor Magazine', ar: 'مجلة فاستامور', fr: 'Magazine Fastamor', es: 'Revista Fastamor', de: 'Fastamor Magazin' },
  latestStories: { en: 'Latest stories', ar: 'أحدث المقالات', fr: 'Derniers articles', es: 'Últimos artículos', de: 'Neueste Artikel' },
  noStories: { en: 'No stories yet', ar: 'لا توجد مقالات بعد', fr: 'Pas encore d’articles', es: 'Todavía no hay artículos', de: 'Noch keine Artikel' },
  topDestinations: { en: 'Top destinations', ar: 'وجهات مميزة', fr: 'Destinations phares', es: 'Destinos destacados', de: 'Beliebte Reiseziele' },
  exploreWorld: { en: 'Explore the world', ar: 'اكتشف العالم', fr: 'Explorez le monde', es: 'Explora el mundo', de: 'Entdecke die Welt' },
  curated: { en: 'Curated services', ar: 'خدمات مختارة', fr: 'Services sélectionnés', es: 'Servicios seleccionados', de: 'Ausgewählte Angebote' },
  concierge: { en: 'AI travel concierge', ar: 'مساعد السفر الذكي', fr: 'Assistant de voyage IA', es: 'Asistente de viajes con IA', de: 'KI-Reiseassistent' },
  planWithAi: { en: 'Plan your trip with AI', ar: 'خطط لرحلتك بالذكاء الاصطناعي', fr: 'Préparez votre voyage avec l’IA', es: 'Planifica tu viaje con IA', de: 'Plane deine Reise mit KI' },
  tellUs: { en: 'Tell us your destination and we’ll look for good fares right away.', ar: 'أخبرنا بوجهتك وسنبحث لك فوراً عن أسعار جيدة.', fr: 'Dites-nous où vous allez : nous cherchons tout de suite de bons tarifs.', es: 'Dinos tu destino y buscamos buenas tarifas al momento.', de: 'Sag uns, wohin du willst, und wir suchen sofort nach guten Preisen.' },
  tagline: { en: 'The digital travel magazine with an AI assistant, for travellers everywhere.', ar: 'المجلة الرقمية للمسافرين حول العالم، مع مساعد سفر ذكي.', fr: 'Le magazine de voyage numérique, avec un assistant IA, pour les voyageurs du monde entier.', es: 'La revista digital de viajes, con asistente de IA, para viajeros de todo el mundo.', de: 'Das digitale Reisemagazin mit KI-Assistent, für Reisende aus aller Welt.' },
  travelTips: { en: 'Travel tips', ar: 'نصائح السفر', fr: 'Conseils de voyage', es: 'Consejos de viaje', de: 'Reisetipps' },
  menu: { en: 'Menu', ar: 'القائمة', fr: 'Menu', es: 'Menú', de: 'Menü' },
  language: { en: 'Language', ar: 'اللغة', fr: 'Langue', es: 'Idioma', de: 'Sprache' },
  rights: { en: 'All rights reserved.', ar: 'جميع الحقوق محفوظة.', fr: 'Tous droits réservés.', es: 'Todos los derechos reservados.', de: 'Alle Rechte vorbehalten.' },

  voicePage: { en: 'Ask by voice', ar: 'اسأل بصوتك', fr: 'Recherche vocale', es: 'Pregunta con la voz', de: 'Per Stimme fragen' },
  travelRoutes: { en: 'Ferries, trains and buses', ar: 'بواخر وقطارات وحافلات', fr: 'Ferries, trains et bus', es: 'Ferris, trenes y autobuses', de: 'Fähren, Züge und Busse' },
  foodPages: { en: 'World food', ar: 'مطابخ العالم', fr: 'Cuisines du monde', es: 'Cocinas del mundo', de: 'Küchen der Welt' },
  flightRoutes: { en: 'Flight routes', ar: 'خطوط الطيران', fr: 'Lignes aériennes', es: 'Rutas de vuelo', de: 'Flugstrecken' },
  information: { en: 'Information', ar: 'معلومات', fr: 'Informations', es: 'Información', de: 'Informationen' },
  carBar: { en: 'New: Fastamor Car, compare car rental worldwide', ar: 'جديد: فاستامور كار، قارن أسعار كراء السيارات حول العالم', fr: 'Nouveau : Fastamor Car, comparez la location de voiture dans le monde', es: 'Nuevo: Fastamor Car, compara el alquiler de coches en todo el mundo', de: 'Neu: Fastamor Car, Mietwagen weltweit vergleichen' },
  freeNote: { en: 'Fastamor is free to use: we may earn a commission from partners when you book, at no extra cost to you.', ar: 'فاستامور مجاني للمسافرين: قد نحصل على عمولة من شركائنا عند الحجز، دون أي تكلفة إضافية عليك.', fr: 'Fastamor est gratuit : nous pouvons percevoir une commission de nos partenaires quand vous réservez, sans coût supplémentaire pour vous.', es: 'Fastamor es gratis: podemos recibir una comisión de nuestros socios cuando reservas, sin coste adicional para ti.', de: 'Fastamor ist kostenlos. Einige Links sind Partnerlinks (Werbung): Wenn du darüber buchst, erhalten wir eventuell eine Provision. Für dich ändert sich der Preis nicht.' },

  // Full-screen assistant
  whereTo: { en: 'Where would you like to travel?', ar: 'إلى أين تريد السفر؟', fr: 'Où souhaitez-vous voyager ?', es: '¿Adónde quieres viajar?', de: 'Wohin möchtest du reisen?' },
  bookLabel: { en: 'Book', ar: 'احجز', fr: 'Réserver', es: 'Reservar', de: 'Buchen' },
  direct: { en: 'Direct', ar: 'مباشر', fr: 'Direct', es: 'Directo', de: 'Direktflug' },
  partnerOffers: { en: 'Partner links', ar: 'روابط الشركاء', fr: 'Liens partenaires', es: 'Enlaces de socios', de: 'Partnerlinks (Werbung)' },
  searching: { en: 'Searching…', ar: 'جارٍ البحث…', fr: 'Recherche…', es: 'Buscando…', de: 'Suche läuft…' },
  assistantTitle: { en: 'Your travel assistant', ar: 'مساعدك للسفر', fr: 'Votre assistant de voyage', es: 'Tu asistente de viajes', de: 'Dein Reiseassistent' },
  assistantIntro: { en: 'Tell me where and when you want to go. I look for fares and link to our partners, where you book.', ar: 'أخبرني إلى أين ومتى تريد السفر. أبحث لك عن الأسعار وأوجهك إلى شركائنا حيث تُكمل الحجز.', fr: 'Dites-moi où et quand vous partez. Je cherche des tarifs et vous oriente vers nos partenaires, où vous réservez.', es: 'Dime adónde y cuándo quieres ir. Busco tarifas y te enlazo con nuestros socios, donde haces la reserva.', de: 'Sag mir, wohin und wann du reisen willst. Ich suche Preise und verlinke unsere Partner, bei denen du buchst.' },
  goodToKnow: { en: 'Good to know', ar: 'معلومات مفيدة', fr: 'Bon à savoir', es: 'Conviene saber', de: 'Gut zu wissen' },
  know1: { en: 'Prices come from partners and can change', ar: 'الأسعار من الشركاء وقد تتغير', fr: 'Les prix viennent des partenaires et peuvent changer', es: 'Los precios son de los socios y pueden cambiar', de: 'Preise stammen von Partnern und können sich ändern' },
  know2: { en: 'You book and pay on the partner’s site', ar: 'الحجز والدفع في موقع الشريك', fr: 'Vous réservez et payez sur le site du partenaire', es: 'Reservas y pagas en la web del socio', de: 'Du buchst und bezahlst beim Partner' },
  know3: { en: 'AI can make mistakes: check dates and rules', ar: 'قد يخطئ الذكاء الاصطناعي: تحقق من التواريخ والشروط', fr: 'L’IA peut se tromper : vérifiez dates et conditions', es: 'La IA puede equivocarse: comprueba fechas y condiciones', de: 'KI kann Fehler machen: Prüfe Daten und Bedingungen' },

  // Article and blog pages
  loading: { en: 'Loading…', ar: 'جارٍ التحميل…', fr: 'Chargement…', es: 'Cargando…', de: 'Wird geladen…' },
  notFound: { en: 'Article not found', ar: 'المقال غير موجود', fr: 'Article introuvable', es: 'Artículo no encontrado', de: 'Artikel nicht gefunden' },
  backToMagazine: { en: 'Back to the magazine', ar: 'العودة إلى المجلة', fr: 'Retour au magazine', es: 'Volver a la revista', de: 'Zurück zum Magazin' },
  planTrip: { en: 'Plan a trip', ar: 'خطط لرحلة', fr: 'Planifier', es: 'Planear viaje', de: 'Reise planen' },
  noBody: { en: 'This article is not available in this language.', ar: 'المحتوى غير متوفر بهذه اللغة.', fr: 'Cet article n’est pas disponible dans cette langue.', es: 'Este artículo no está disponible en este idioma.', de: 'Dieser Artikel ist in dieser Sprache nicht verfügbar.' },
  helpful: { en: 'Found this helpful?', ar: 'أعجبك هذا المقال؟', fr: 'Cet article vous a été utile ?', es: '¿Te ha resultado útil?', de: 'War das hilfreich?' },
  ready: { en: 'Ready to travel?', ar: 'مستعد للسفر؟', fr: 'Prêt à partir ?', es: '¿Listo para viajar?', de: 'Bereit zu verreisen?' },
  letAi: { en: 'Let our AI assistant look for good fares', ar: 'دع مساعدنا الذكي يبحث لك عن أسعار جيدة', fr: 'Laissez notre assistant IA chercher de bons tarifs', es: 'Deja que nuestro asistente de IA busque buenas tarifas', de: 'Lass unseren KI-Assistenten nach guten Preisen suchen' },
  startPlanning: { en: 'Start planning', ar: 'ابدأ البحث الآن', fr: 'Commencer', es: 'Empezar a planear', de: 'Jetzt planen' },
  bookTrip: { en: 'Book your trip', ar: 'احجز رحلتك', fr: 'Réservez votre voyage', es: 'Reserva tu viaje', de: 'Buche deine Reise' },
  affiliateNote: { en: 'Booking links are partner links: the commission helps keep Fastamor free.', ar: 'روابط الحجز روابط شركاء، وعمولتها تساعدنا في إبقاء الموقع مجانياً.', fr: 'Les liens de réservation sont des liens partenaires : la commission aide à garder Fastamor gratuit.', es: 'Los enlaces de reserva son de socios: la comisión ayuda a que Fastamor siga siendo gratis.', de: 'Buchungslinks sind Partnerlinks (Werbung): Die Provision hält Fastamor kostenlos.' },
  sideFlights: { en: 'Compare flights', ar: 'قارن أسعار الرحلات', fr: 'Comparez les vols', es: 'Compara vuelos', de: 'Flüge vergleichen' },
  sideEsim: { en: 'Mobile data abroad', ar: 'إنترنت الهاتف في الخارج', fr: 'Données mobiles à l’étranger', es: 'Datos móviles en el extranjero', de: 'Mobile Daten im Ausland' },
  sideTransfer: { en: 'Airport transfers', ar: 'النقل من المطار', fr: 'Transferts aéroport', es: 'Traslados al aeropuerto', de: 'Flughafentransfer' },
  sideTours: { en: 'Tours and tickets', ar: 'جولات وتذاكر', fr: 'Visites et billets', es: 'Tours y entradas', de: 'Touren und Tickets' },
  blogBar: { en: 'The Fastamor travel magazine: guides, tips and AI trip planning', ar: 'مجلة فاستامور للسفر: أدلة ونصائح وتخطيط الرحلات بالذكاء الاصطناعي', fr: 'Le magazine de voyage Fastamor : guides, conseils et itinéraires avec l’IA', es: 'La revista de viajes de Fastamor: guías, consejos y planificación con IA', de: 'Das Fastamor Reisemagazin: Reiseführer, Tipps und Reiseplanung mit KI' },
  travelMagazine: { en: 'Travel magazine', ar: 'مجلة السفر', fr: 'Magazine de voyage', es: 'Revista de viajes', de: 'Reisemagazin' },

  pageNotFound: { en: 'This page does not exist', ar: 'هذه الصفحة غير موجودة', fr: 'Cette page n’existe pas', es: 'Esta página no existe', de: 'Diese Seite gibt es nicht' },
  home: { en: 'Home', ar: 'الرئيسية', fr: 'Accueil', es: 'Inicio', de: 'Startseite' },

  // Destination page
  send: { en: 'Send', ar: 'إرسال', fr: 'Envoyer', es: 'Enviar', de: 'Senden' },
  speak: { en: 'Speak your question', ar: 'اسأل بصوتك', fr: 'Poser la question à voix haute', es: 'Haz tu pregunta en voz alta', de: 'Frage einsprechen' },
  back: { en: 'Back', ar: 'رجوع', fr: 'Retour', es: 'Volver', de: 'Zurück' },
  destNotFound: { en: 'Destination not found', ar: 'الوجهة غير موجودة', fr: 'Destination introuvable', es: 'Destino no encontrado', de: 'Reiseziel nicht gefunden' },
  attractions: { en: 'Top attractions', ar: 'أبرز المعالم', fr: 'Incontournables', es: 'Imprescindibles', de: 'Sehenswürdigkeiten' },
  quickInfo: { en: 'Quick info', ar: 'معلومات سريعة', fr: 'En bref', es: 'Datos rápidos', de: 'Auf einen Blick' },
  bestTime: { en: 'Best time to visit', ar: 'أفضل وقت للزيارة', fr: 'Meilleure période', es: 'Mejor época para ir', de: 'Beste Reisezeit' },
  currency: { en: 'Currency', ar: 'العملة', fr: 'Monnaie', es: 'Moneda', de: 'Währung' },
  viaAviasales: { en: 'Compare fares on Aviasales', ar: 'قارن الأسعار على Aviasales', fr: 'Comparez les tarifs sur Aviasales', es: 'Compara tarifas en Aviasales', de: 'Preise bei Aviasales vergleichen' },
  compareHotels: { en: 'Compare hotel and apartment prices across sites', ar: 'قارن أسعار الفنادق والشقق بين المواقع', fr: 'Comparez hôtels et appartements sur plusieurs sites', es: 'Compara hoteles y apartamentos en varios sitios', de: 'Hotels und Apartments auf mehreren Portalen vergleichen' },
  chatWith: { en: 'Chat with Fastamor', ar: 'تحدث مع فاستامور', fr: 'Parler à Fastamor', es: 'Hablar con Fastamor', de: 'Mit Fastamor chatten' },
  trending: { en: 'Trending articles', ar: 'الأكثر قراءة', fr: 'Les plus lus', es: 'Lo más leído', de: 'Meistgelesen' },
  popularGuides: { en: 'Popular guides', ar: 'أدلة مختارة', fr: 'Guides populaires', es: 'Guías destacadas', de: 'Beliebte Reiseführer' },
  minRead: { en: 'min read', ar: 'دقائق قراءة', fr: 'min de lecture', es: 'min de lectura', de: 'Min. Lesezeit' },
  searchArticles: { en: 'Search articles, destinations…', ar: 'ابحث في المقالات والوجهات…', fr: 'Rechercher un article, une destination…', es: 'Buscar artículos, destinos…', de: 'Artikel, Reiseziele suchen…' },
  search: { en: 'Search', ar: 'بحث', fr: 'Rechercher', es: 'Buscar', de: 'Suchen' },
  travelGuide: { en: 'Travel Guide', ar: 'دليل السفر', fr: 'Guide de voyage', es: 'Guía de viaje', de: 'Reiseführer' },
} satisfies Record<string, Row>;

export const ui = (key: keyof typeof T, lang: string): string => {
  const row = T[key] as Row;
  return row[lang as keyof Row] || row.en;
};

const CATEGORY: Record<string, Row> = {
  destination_guide: { en: 'Destination guide', ar: 'دليل وجهة', fr: 'Guide de destination', es: 'Guía de destino', de: 'Reiseführer' },
  hotel_review: { en: 'Hotels', ar: 'فنادق', fr: 'Hôtels', es: 'Hoteles', de: 'Hotels' },
  travel_tips: { en: 'Travel tips', ar: 'نصائح السفر', fr: 'Conseils', es: 'Consejos', de: 'Reisetipps' },
  itinerary: { en: 'Itinerary', ar: 'برنامج رحلة', fr: 'Itinéraire', es: 'Itinerario', de: 'Reiseroute' },
  news: { en: 'Travel news', ar: 'أخبار السفر', fr: 'Actualités', es: 'Noticias', de: 'Reisenews' },
  travel: { en: 'Destinations', ar: 'وجهات', fr: 'Destinations', es: 'Destinos', de: 'Reiseziele' },
  tips: { en: 'Travel tips', ar: 'نصائح السفر', fr: 'Conseils', es: 'Consejos', de: 'Reisetipps' },
  culture: { en: 'Culture', ar: 'ثقافة', fr: 'Culture', es: 'Cultura', de: 'Kultur' },
  food: { en: 'Food', ar: 'طعام', fr: 'Cuisine', es: 'Gastronomía', de: 'Essen' },
  restaurants: { en: 'Restaurants', ar: 'مطاعم', fr: 'Restaurants', es: 'Restaurantes', de: 'Restaurants' },
  shopping: { en: 'Shopping', ar: 'تسوق', fr: 'Shopping', es: 'Compras', de: 'Shopping' },
  hotels: { en: 'Hotels', ar: 'فنادق', fr: 'Hôtels', es: 'Hoteles', de: 'Hotels' },
  tours: { en: 'Tours', ar: 'جولات', fr: 'Excursions', es: 'Excursiones', de: 'Touren' },
};
const STORY: Row = { en: 'Article', ar: 'مقال', fr: 'Article', es: 'Artículo', de: 'Artikel' };
export const categoryLabel = (id: string, lang: string): string => {
  const row = CATEGORY[id] || STORY;
  return row[lang as keyof Row] || row.en;
};

const LOCALE: Record<string, string> = { en: 'en-GB', ar: 'ar-MA', fr: 'fr-FR', es: 'es-ES', de: 'de-DE' };

/** "18 December 2026" in the page's language. */
export function longDate(iso: string, lang: string): string {
  const d = new Date(iso);
  return isNaN(d.getTime()) ? '' : new Intl.DateTimeFormat(LOCALE[lang] || 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', ...(iso.length === 10 ? { timeZone: 'UTC' } : {}) }).format(d);
}

/** "Sun 8 Mar" in the page's language, from YYYY-MM-DD (no time-zone shift). */
export function shortDay(day: string | undefined, lang: string): string {
  if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return '';
  return new Intl.DateTimeFormat(LOCALE[lang] || 'en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${day}T12:00:00Z`));
}

/** 23 € / $23, as written in the page's language. */
export const money = (amount: number, currency: string, lang: string): string =>
  new Intl.NumberFormat(LOCALE[lang] || 'en-GB', { style: 'currency', currency: (currency || 'USD').toUpperCase(), currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 }).format(amount);
