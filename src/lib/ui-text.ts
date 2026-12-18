// Small interface texts shared by the home, blog, article and destination pages.
// t('key', lang) falls back to English.
type Row = { en: string; ar: string; fr: string; es: string; de?: string };

const T = {
  magazine: { en: 'Magazine', ar: 'المجلة', fr: 'Magazine', es: 'Revista', de: 'Magazin' },
  destinations: { en: 'Destinations', ar: 'الوجهات', fr: 'Destinations', es: 'Destinos', de: 'Reiseziele' },
  allStories: { en: 'All stories', ar: 'كل المقالات', fr: 'Tous les articles', es: 'Todos los artículos', de: 'Alle Artikel' },
  fastamorMagazine: { en: 'Fastamor Magazine', ar: 'مجلة فاستامور', fr: 'Magazine Fastamor', es: 'Revista Fastamor', de: 'Fastamor Magazin' },
  latestStories: { en: 'Latest stories', ar: 'أحدث المقالات', fr: 'Derniers articles', es: 'Últimos artículos', de: 'Neueste Artikel' },
  noStories: { en: 'No stories yet', ar: 'لا توجد مقالات بعد', fr: 'Pas encore d’articles', es: 'Todavía no hay artículos', de: 'Noch keine Artikel' },
  topDestinations: { en: 'Top destinations', ar: 'وجهات مميزة', fr: 'Destinations phares', es: 'Destinos destacados' },
  exploreWorld: { en: 'Explore the world', ar: 'اكتشف العالم', fr: 'Explorez le monde', es: 'Explora el mundo' },
  curated: { en: 'Curated services', ar: 'خدمات مختارة', fr: 'Services sélectionnés', es: 'Servicios seleccionados' },
  concierge: { en: 'AI travel concierge', ar: 'مساعد السفر الذكي', fr: 'Assistant de voyage IA', es: 'Asistente de viajes con IA', de: 'KI-Reiseassistent' },
  planWithAi: { en: 'Plan your trip with AI', ar: 'خطط لرحلتك بالذكاء الاصطناعي', fr: 'Préparez votre voyage avec l’IA', es: 'Planifica tu viaje con IA', de: 'Plane deine Reise mit KI' },
  tellUs: { en: 'Tell us your destination and we’ll look for good fares right away.', ar: 'أخبرنا بوجهتك وسنبحث لك فوراً عن أسعار جيدة.', fr: 'Dites-nous où vous allez : nous cherchons tout de suite de bons tarifs.', es: 'Dinos tu destino y buscamos buenas tarifas al momento.' },
  tagline: { en: 'The digital travel magazine with an AI assistant, for travellers everywhere.', ar: 'المجلة الرقمية للمسافرين حول العالم، مع مساعد سفر ذكي.', fr: 'Le magazine de voyage numérique, avec un assistant IA, pour les voyageurs du monde entier.', es: 'La revista digital de viajes, con asistente de IA, para viajeros de todo el mundo.' },
  travelTips: { en: 'Travel tips', ar: 'نصائح السفر', fr: 'Conseils de voyage', es: 'Consejos de viaje' },
  menu: { en: 'Menu', ar: 'القائمة', fr: 'Menu', es: 'Menú' },
  language: { en: 'Language', ar: 'اللغة', fr: 'Langue', es: 'Idioma' },
  rights: { en: 'All rights reserved.', ar: 'جميع الحقوق محفوظة.', fr: 'Tous droits réservés.', es: 'Todos los derechos reservados.', de: 'Alle Rechte vorbehalten.' },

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
  back: { en: 'Back', ar: 'رجوع', fr: 'Retour', es: 'Volver' },
  destNotFound: { en: 'Destination not found', ar: 'الوجهة غير موجودة', fr: 'Destination introuvable', es: 'Destino no encontrado' },
  attractions: { en: 'Top attractions', ar: 'أبرز المعالم', fr: 'Incontournables', es: 'Imprescindibles' },
  quickInfo: { en: 'Quick info', ar: 'معلومات سريعة', fr: 'En bref', es: 'Datos rápidos' },
  bestTime: { en: 'Best time to visit', ar: 'أفضل وقت للزيارة', fr: 'Meilleure période', es: 'Mejor época para ir' },
  currency: { en: 'Currency', ar: 'العملة', fr: 'Monnaie', es: 'Moneda' },
  viaAviasales: { en: 'Compare fares on Aviasales', ar: 'قارن الأسعار على Aviasales', fr: 'Comparez les tarifs sur Aviasales', es: 'Compara tarifas en Aviasales' },
  compareHotels: { en: 'Compare hotel and apartment prices across sites', ar: 'قارن أسعار الفنادق والشقق بين المواقع', fr: 'Comparez hôtels et appartements sur plusieurs sites', es: 'Compara hoteles y apartamentos en varios sitios' },
  chatWith: { en: 'Chat with Fastamor', ar: 'تحدث مع فاستامور', fr: 'Parler à Fastamor', es: 'Hablar con Fastamor' },
  travelGuide: { en: 'Travel Guide', ar: 'دليل السفر', fr: 'Guide de voyage', es: 'Guía de viaje' },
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
  return isNaN(d.getTime()) ? '' : new Intl.DateTimeFormat(LOCALE[lang] || 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
}

/** "Sun 8 Mar" in the page's language, from YYYY-MM-DD (no time-zone shift). */
export function shortDay(day: string | undefined, lang: string): string {
  if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return '';
  return new Intl.DateTimeFormat(LOCALE[lang] || 'en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${day}T12:00:00Z`));
}
