// Turns the assistant's link requests into real URLs, on the server.
// The model never writes URLs: it names what the traveller needs ("hotel in Rome"),
// and every address is built here from patterns that were opened and checked.
const T = {
  en: { carDeal: 'Cars, prices and dates on EconomyBookings', carMap: 'Rental companies with phone numbers on Google Maps', carAll: 'Compare several sites on Fastamor Car', nCarMap: 'Car hire companies', hotel: 'Compare prices and book', tours: 'Tours and tickets on Klook', car: 'Compare rental companies on Fastamor Car', transfer: 'Pre-booked driver with Kiwitaxi', esim: 'Data plans with Yesim', map: 'Places, ratings and opening hours on Google Maps', directions: 'Route and public transport on Google Maps', web: 'Search results on Google', rights: 'Official European Union page', guide: 'Fastamor guide',
    nHotel: 'Hotels', nTours: 'Tours and tickets', nCar: 'Car hire', nTransfer: 'Airport transfer', nEsim: 'Travel eSIM', nMap: 'On the map', nDirections: 'Directions', nWeb: 'More information', nRights: 'Air passenger rights' },
  ar: { carDeal: 'سيارات وأسعار وتواريخ على EconomyBookings', carMap: 'شركات الكراء وأرقام هواتفها على خرائط Google', carAll: 'قارن عدة مواقع في فاستامور كار', nCarMap: 'شركات كراء السيارات', hotel: 'قارن الأسعار واحجز', tours: 'جولات وتذاكر على Klook', car: 'قارن شركات الكراء في فاستامور كار', transfer: 'سائق محجوز مسبقاً مع Kiwitaxi', esim: 'باقات إنترنت من Yesim', map: 'أماكن وتقييمات وأوقات العمل على خرائط Google', directions: 'الطريق والنقل العام على خرائط Google', web: 'نتائج البحث في Google', rights: 'الصفحة الرسمية للاتحاد الأوروبي (بالإنجليزية)', guide: 'دليل فاستامور',
    nHotel: 'فنادق', nTours: 'جولات وتذاكر', nCar: 'كراء سيارة', nTransfer: 'النقل من المطار', nEsim: 'شريحة eSIM للسفر', nMap: 'على الخريطة', nDirections: 'الطريق', nWeb: 'معلومات إضافية', nRights: 'حقوق المسافرين جواً' },
  fr: { carDeal: 'Voitures, prix et dates sur EconomyBookings', carMap: 'Loueurs et numéros de téléphone sur Google Maps', carAll: 'Comparez plusieurs sites sur Fastamor Car', nCarMap: 'Agences de location', hotel: 'Comparez les prix et réservez', tours: 'Visites et billets sur Klook', car: 'Comparez les loueurs sur Fastamor Car', transfer: 'Chauffeur réservé à l’avance avec Kiwitaxi', esim: 'Forfaits data Yesim', map: 'Lieux, avis et horaires sur Google Maps', directions: 'Itinéraire et transports sur Google Maps', web: 'Résultats de recherche Google', rights: 'Page officielle de l’Union européenne', guide: 'Guide Fastamor',
    nHotel: 'Hôtels', nTours: 'Visites et billets', nCar: 'Location de voiture', nTransfer: 'Transfert aéroport', nEsim: 'eSIM de voyage', nMap: 'Sur la carte', nDirections: 'Itinéraire', nWeb: 'Plus d’informations', nRights: 'Droits des passagers aériens' },
  es: { carDeal: 'Coches, precios y fechas en EconomyBookings', carMap: 'Empresas y teléfonos en Google Maps', carAll: 'Compara varios sitios en Fastamor Car', nCarMap: 'Empresas de alquiler', hotel: 'Compara precios y reserva', tours: 'Tours y entradas en Klook', car: 'Compara empresas en Fastamor Car', transfer: 'Conductor reservado con Kiwitaxi', esim: 'Planes de datos de Yesim', map: 'Lugares, valoraciones y horarios en Google Maps', directions: 'Ruta y transporte público en Google Maps', web: 'Resultados de búsqueda en Google', rights: 'Página oficial de la Unión Europea', guide: 'Guía Fastamor',
    nHotel: 'Hoteles', nTours: 'Tours y entradas', nCar: 'Alquiler de coche', nTransfer: 'Traslado al aeropuerto', nEsim: 'eSIM de viaje', nMap: 'En el mapa', nDirections: 'Cómo llegar', nWeb: 'Más información', nRights: 'Derechos de los pasajeros aéreos' },
  de: { carDeal: 'Autos, Preise und Termine bei EconomyBookings', carMap: 'Vermieter mit Telefonnummern auf Google Maps', carAll: 'Mehrere Portale bei Fastamor Car vergleichen', nCarMap: 'Autovermieter', hotel: 'Preise vergleichen und buchen', tours: 'Touren und Tickets bei Klook', car: 'Mietwagenanbieter bei Fastamor Car vergleichen', transfer: 'Fahrer vorab buchen bei Kiwitaxi', esim: 'Datenpakete von Yesim', map: 'Orte, Bewertungen und Öffnungszeiten auf Google Maps', directions: 'Route und Nahverkehr auf Google Maps', web: 'Suchergebnisse bei Google', rights: 'Offizielle Seite der Europäischen Union', guide: 'Fastamor Reiseführer',
    nHotel: 'Hotels', nTours: 'Touren und Tickets', nCar: 'Mietwagen', nTransfer: 'Flughafentransfer', nEsim: 'Reise-eSIM', nMap: 'Auf der Karte', nDirections: 'Route', nWeb: 'Mehr Informationen', nRights: 'Fluggastrechte' },
};


// Countries with their own Yesim page (others open the country search on the home page).
const YESIM = new Set(['thailand', 'egypt', 'turkey', 'united-arab-emirates', 'united-kingdom', 'united-states', 'cape-verde', 'cuba', 'china', 'germany', 'vietnam', 'japan']);

const text = (v, max = 90) => (typeof v === 'string' ? v.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max) : '');
const slug = v => text(v).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const enc = encodeURIComponent;
const go = (partner, kind, lang, to) => `/go/${partner}?${new URLSearchParams({ s: `chat_ai-${kind}_${lang}`, ...(to ? { to } : {}) })}`;
const webSearch = (q, lang) => `https://www.google.com/search?q=${enc(q)}&hl=${lang}`;
const mapSearch = (q, lang) => `https://www.google.com/maps/search/?api=1&query=${enc(q)}&hl=${lang}`;

// EconomyBookings has one page per airport and city; unknown ones redirect to /not-found.
const checked = new Map();
async function livePage(url) {
  if (checked.has(url)) return checked.get(url);
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(3500), headers: { 'user-agent': 'Mozilla/5.0 (compatible; FastamorLinkCheck/1.0; +https://www.fastamor.com)' } });
    const ok = r.ok && !/not-found/.test(r.url);
    r.body?.cancel().catch(() => {});
    if (checked.size > 2000) checked.clear();
    checked.set(url, ok);
    return ok;
  } catch {
    return false; // not cached: try again next time
  }
}

async function carLinks(r, lang, t, label, place, L) {
  const parts = [slug(r.continent), slug(r.country), slug(r.city)];
  const iata = /^[a-z]{3}$/i.test(r.iata || '') ? r.iata.toLowerCase() : '';
  const base = parts.every(Boolean) ? `https://www.economybookings.com/car-rental/${parts.join('/')}` : '';
  const out = [];
  if (base) {
    const [airport, city] = await Promise.all([iata ? livePage(`${base}/${iata}`) : false, livePage(base)]);
    const url = airport ? `${base}/${iata}` : city ? base : '';
    if (url) out.push({ name: label || `${t.nCar}: ${place}`, desc: t.carDeal, url: go('economybookings', 'car', lang, url), icon: 'car' });
  }
  if (place) out.push({ name: `${t.nCarMap}: ${text(r.local) || place}`, desc: t.carMap, url: mapSearch(`car rental ${place}`, lang), icon: 'map' });
  out.push({ name: 'Fastamor Car', desc: t.carAll, url: L('/car'), icon: 'car' });
  return out;
}

async function build(r, lang, site) {
  const t = T[lang] || T.en;
  const L = p => (lang === 'en' ? p : `/${lang}${p}`);
  const place = text(r.place), q = text(r.q) || place, label = text(r.label, 70);
  switch (r.kind) {
    case 'hotel': {
      if (!place) return [];
      const p = new URLSearchParams({ aid: 'fastamor', campaign: `chat_ai-hotel_${lang}`, address: place });
      if (/^\d{4}-\d{2}-\d{2}$/.test(r.date || '')) p.set('checkin', r.date);
      return [{ name: label || `${t.nHotel}: ${place}`, desc: t.hotel, url: `https://www.stay22.com/allez/roam?${p}`, icon: 'hotel' }];
    }
    case 'tours': return q ? [{ name: label || `${t.nTours}: ${q}`, desc: t.tours, url: go('klook', 'tours', lang, `https://www.klook.com/search/result/?query=${enc(q)}`), icon: 'experience' }] : [];
    case 'car': return carLinks(r, lang, t, label, place, L);
    case 'transfer': return [{ name: label || t.nTransfer, desc: t.transfer, url: go('kiwitaxi', 'transfer', lang), icon: 'taxi' }];
    case 'esim': {
      const c = slug(place);
      return [{ name: label || t.nEsim, desc: t.esim, url: go('yesim', 'esim', lang, YESIM.has(c) ? `https://yesim.tech/country/${c}/` : ''), icon: 'esim' }];
    }
    case 'map': return q ? [{ name: label || `${t.nMap}: ${q}`, desc: t.map, url: mapSearch(q, lang), icon: 'map' }] : [];
    case 'directions': {
      const from = text(r.from), to = text(r.to);
      const mode = ['transit', 'driving', 'walking'].includes(r.mode) ? r.mode : 'transit';
      return from && to ? [{ name: label || `${t.nDirections}: ${from} – ${to}`, desc: t.directions, url: `https://www.google.com/maps/dir/?api=1&origin=${enc(from)}&destination=${enc(to)}&travelmode=${mode}&hl=${lang}`, icon: 'map' }] : [];
    }
    case 'rights': return [{ name: label || t.nRights, desc: t.rights, url: `https://europa.eu/youreurope/citizens/travel/passenger-rights/air/index_${['fr', 'es', 'de'].includes(lang) ? lang : 'en'}.htm`, icon: 'rights' }];
    case 'article': return site.articles[r.slug] ? [{ name: site.articles[r.slug], desc: t.guide, url: L(`/article/${r.slug}`), icon: 'guide' }] : [];
    case 'destination': return site.destinations[r.slug] ? [{ name: site.destinations[r.slug], desc: t.guide, url: L(`/destination/${r.slug}`), icon: 'guide' }] : [];
    default: {
      const about = q || label;
      return about ? [{ name: label || `${t.nWeb}: ${about}`, desc: t.web, url: webSearch(about, lang), icon: 'web' }] : [];
    }
  }
}

/**
 * Real links for a reply: valid, no duplicates, at most four. A question whose reply
 * has no usable link still gets a web search, except greetings and follow-up questions.
 */
export async function answerLinks(reply, asked, lang, site) {
  if (/<search>/.test(reply)) return [];
  const tag = reply.match(/<links>([\s\S]*?)<\/links>/);
  let items = [];
  try { const j = JSON.parse((tag?.[1] || '').trim()); items = Array.isArray(j) ? j : [j]; } catch { /* nothing usable */ }
  const built = (await Promise.all(items.filter(r => r && typeof r === 'object').slice(0, 5).map(r => build(r, lang, site)))).flat();
  const out = built.filter((l, i) => built.findIndex(o => o.url === l.url) === i).slice(0, 4);
  if (out.length) return out;
  const question = text(asked, 150);
  if (question.split(' ').length < 3 || (!tag && /[?؟]\s*$/.test(reply.trim()))) return [];
  const t = T[lang] || T.en;
  return [{ name: t.nWeb, desc: t.web, url: webSearch(question, lang), icon: 'web' }];
}
