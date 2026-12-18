// Turns the assistant's link requests into real URLs.
// The model never writes URLs: it names what the traveller needs ("hotel in Rome"),
// and every address is built here from patterns that were opened and checked.
import { goUrl, hotelSearchUrl, sid } from './tracking';
import { localizedPath, isLang } from './i18n-url';

export type AnswerLink = { name: string; desc: string; url: string; icon: string };
export type LinkRequest = { kind?: string; label?: string; place?: string; q?: string; from?: string; to?: string; slug?: string; date?: string; mode?: string };
export type SiteTitles = { articles?: Record<string, string>; destinations?: Record<string, string> };

type Row = { hotel: string; tours: string; car: string; transfer: string; esim: string; map: string; directions: string; web: string; rights: string; guide: string;
  nHotel: string; nTours: string; nCar: string; nTransfer: string; nEsim: string; nMap: string; nDirections: string; nWeb: string; nRights: string };
const T: Record<string, Row> = {
  en: { hotel: 'Compare prices and book', tours: 'Tours and tickets on Klook', car: 'Compare rental companies on Fastamor Car', transfer: 'Pre-booked driver with Kiwitaxi', esim: 'Data plans with Yesim', map: 'Places, ratings and opening hours on Google Maps', directions: 'Route and public transport on Google Maps', web: 'Search results on Google', rights: 'Official European Union page', guide: 'Fastamor guide',
    nHotel: 'Hotels', nTours: 'Tours and tickets', nCar: 'Car hire', nTransfer: 'Airport transfer', nEsim: 'Travel eSIM', nMap: 'On the map', nDirections: 'Directions', nWeb: 'More information', nRights: 'Air passenger rights' },
  ar: { hotel: 'قارن الأسعار واحجز', tours: 'جولات وتذاكر على Klook', car: 'قارن شركات الكراء في فاستامور كار', transfer: 'سائق محجوز مسبقاً مع Kiwitaxi', esim: 'باقات إنترنت من Yesim', map: 'أماكن وتقييمات وأوقات العمل على خرائط Google', directions: 'الطريق والنقل العام على خرائط Google', web: 'نتائج البحث في Google', rights: 'الصفحة الرسمية للاتحاد الأوروبي (بالإنجليزية)', guide: 'دليل فاستامور',
    nHotel: 'فنادق', nTours: 'جولات وتذاكر', nCar: 'كراء سيارة', nTransfer: 'النقل من المطار', nEsim: 'شريحة eSIM للسفر', nMap: 'على الخريطة', nDirections: 'الطريق', nWeb: 'معلومات إضافية', nRights: 'حقوق المسافرين جواً' },
  fr: { hotel: 'Comparez les prix et réservez', tours: 'Visites et billets sur Klook', car: 'Comparez les loueurs sur Fastamor Car', transfer: 'Chauffeur réservé à l’avance avec Kiwitaxi', esim: 'Forfaits data Yesim', map: 'Lieux, avis et horaires sur Google Maps', directions: 'Itinéraire et transports sur Google Maps', web: 'Résultats de recherche Google', rights: 'Page officielle de l’Union européenne', guide: 'Guide Fastamor',
    nHotel: 'Hôtels', nTours: 'Visites et billets', nCar: 'Location de voiture', nTransfer: 'Transfert aéroport', nEsim: 'eSIM de voyage', nMap: 'Sur la carte', nDirections: 'Itinéraire', nWeb: 'Plus d’informations', nRights: 'Droits des passagers aériens' },
  es: { hotel: 'Compara precios y reserva', tours: 'Tours y entradas en Klook', car: 'Compara empresas en Fastamor Car', transfer: 'Conductor reservado con Kiwitaxi', esim: 'Planes de datos de Yesim', map: 'Lugares, valoraciones y horarios en Google Maps', directions: 'Ruta y transporte público en Google Maps', web: 'Resultados de búsqueda en Google', rights: 'Página oficial de la Unión Europea', guide: 'Guía Fastamor',
    nHotel: 'Hoteles', nTours: 'Tours y entradas', nCar: 'Alquiler de coche', nTransfer: 'Traslado al aeropuerto', nEsim: 'eSIM de viaje', nMap: 'En el mapa', nDirections: 'Cómo llegar', nWeb: 'Más información', nRights: 'Derechos de los pasajeros aéreos' },
  de: { hotel: 'Preise vergleichen und buchen', tours: 'Touren und Tickets bei Klook', car: 'Mietwagenanbieter bei Fastamor Car vergleichen', transfer: 'Fahrer vorab buchen bei Kiwitaxi', esim: 'Datenpakete von Yesim', map: 'Orte, Bewertungen und Öffnungszeiten auf Google Maps', directions: 'Route und Nahverkehr auf Google Maps', web: 'Suchergebnisse bei Google', rights: 'Offizielle Seite der Europäischen Union', guide: 'Fastamor Reiseführer',
    nHotel: 'Hotels', nTours: 'Touren und Tickets', nCar: 'Mietwagen', nTransfer: 'Flughafentransfer', nEsim: 'Reise-eSIM', nMap: 'Auf der Karte', nDirections: 'Route', nWeb: 'Mehr Informationen', nRights: 'Fluggastrechte' },
};

// Countries with their own Yesim page (others open the country search on the home page).
const YESIM = new Set(['thailand', 'egypt', 'turkey', 'united-arab-emirates', 'united-kingdom', 'united-states', 'cape-verde', 'cuba', 'china', 'germany', 'vietnam', 'japan']);

const text = (v: unknown, max = 90) => (typeof v === 'string' ? v.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max) : '');
const enc = encodeURIComponent;

export const webSearch = (q: string, lang: string) => `https://www.google.com/search?q=${enc(q)}&hl=${lang}`;

function build(r: LinkRequest, lang: string, page: string, site: SiteTitles): AnswerLink | null {
  const t = T[lang] || T.en;
  const L = (p: string) => localizedPath(p, isLang(lang) ? lang : 'en');
  const place = text(r.place), q = text(r.q) || place, label = text(r.label, 70);
  const id = (k: string) => sid(page, `ai-${k}`, lang);
  switch (r.kind) {
    case 'hotel': return place ? { name: label || `${t.nHotel}: ${place}`, desc: t.hotel, url: hotelSearchUrl(place, id('hotel'), r.date), icon: 'hotel' } : null;
    case 'tours': return q ? { name: label || `${t.nTours}: ${q}`, desc: t.tours, url: goUrl('klook', id('tours'), `https://www.klook.com/search/result/?query=${enc(q)}`), icon: 'experience' } : null;
    case 'car': return { name: label || t.nCar, desc: t.car, url: L('/car'), icon: 'car' };
    case 'transfer': return { name: label || t.nTransfer, desc: t.transfer, url: goUrl('kiwitaxi', id('transfer')), icon: 'taxi' };
    case 'esim': {
      const c = place.toLowerCase().replace(/\s+/g, '-');
      return { name: label || t.nEsim, desc: t.esim, url: goUrl('yesim', id('esim'), YESIM.has(c) ? `https://yesim.tech/country/${c}/` : undefined), icon: 'esim' };
    }
    case 'map': return q ? { name: label || `${t.nMap}: ${q}`, desc: t.map, url: `https://www.google.com/maps/search/?api=1&query=${enc(q)}&hl=${lang}`, icon: 'map' } : null;
    case 'directions': {
      const from = text(r.from), to = text(r.to);
      const mode = ['transit', 'driving', 'walking'].includes(r.mode || '') ? r.mode : 'transit';
      return from && to ? { name: label || `${t.nDirections}: ${from} – ${to}`, desc: t.directions, url: `https://www.google.com/maps/dir/?api=1&origin=${enc(from)}&destination=${enc(to)}&travelmode=${mode}&hl=${lang}`, icon: 'map' } : null;
    }
    case 'rights': return { name: label || t.nRights, desc: t.rights, url: `https://europa.eu/youreurope/citizens/travel/passenger-rights/air/index_${['fr', 'es', 'de'].includes(lang) ? lang : 'en'}.htm`, icon: 'rights' };
    case 'article': { const title = site.articles?.[r.slug || '']; return title ? { name: title, desc: t.guide, url: L(`/article/${r.slug}`), icon: 'guide' } : null; }
    case 'destination': { const name = site.destinations?.[r.slug || '']; return name ? { name, desc: t.guide, url: L(`/destination/${r.slug}`), icon: 'guide' } : null; }
    case 'web': return q ? { name: label || `${t.nWeb}: ${q}`, desc: t.web, url: webSearch(q, lang), icon: 'web' } : null;
    default: { const about = q || label; return about ? { name: label || `${t.nWeb}: ${about}`, desc: t.web, url: webSearch(about, lang), icon: 'web' } : null; }
  }
}

/** Real links for an answer: valid, no duplicates, at most four. */
export function answerLinks(raw: string | undefined, lang: string, page: string, site: SiteTitles): AnswerLink[] {
  let items: LinkRequest[] = [];
  try { const j = JSON.parse((raw || '').trim()); items = Array.isArray(j) ? j : [j]; } catch { /* nothing usable */ }
  const out: AnswerLink[] = [];
  for (const r of items) {
    const link = r && typeof r === 'object' ? build(r, lang, page, site) : null;
    if (link && !out.some(o => o.url === link.url)) out.push(link);
  }
  return out.slice(0, 4);
}

/** Safety net: a question that got no link still leads somewhere useful. */
export function fallbackLink(question: string, lang: string): AnswerLink[] {
  const q = text(question, 150);
  return q.split(' ').length >= 3 ? [{ name: (T[lang] || T.en).nWeb, desc: (T[lang] || T.en).web, url: webSearch(q, lang), icon: 'web' }] : [];
}
