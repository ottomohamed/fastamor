// Trains and buses: city names in the traveller's language, a factual answer for the main
// Spanish routes, and two links that open the exact route.
// Times are typical direct journeys, read in December 2026 from Trainline, Omio and ALSA.
// Any other route gets an honest general answer: never a guessed time or company.
import { plain } from './ferries';

type L = 'en' | 'ar' | 'fr' | 'es' | 'de';
type Names = { en: string; ar: string; fr?: string; es?: string; de?: string; alias?: string[] };

const CITIES: Record<string, Names> = {
  madrid: { en: 'Madrid', ar: 'مدريد' },
  seville: { en: 'Seville', ar: 'إشبيلية', fr: 'Séville', es: 'Sevilla', de: 'Sevilla' },
  barcelona: { en: 'Barcelona', ar: 'برشلونة', fr: 'Barcelone' },
  valencia: { en: 'Valencia', ar: 'فالنسيا', fr: 'Valence', alias: ['بلنسية'] },
  malaga: { en: 'Malaga', ar: 'مالقة', es: 'Málaga', de: 'Málaga', alias: ['مالاغا', 'ملقة'] },
  granada: { en: 'Granada', ar: 'غرناطة', fr: 'Grenade' },
  cordoba: { en: 'Cordoba', ar: 'قرطبة', fr: 'Cordoue', es: 'Córdoba', de: 'Córdoba' },
  toledo: { en: 'Toledo', ar: 'طليطلة', fr: 'Tolède' },
};

type Leg = { min: number; by: string[] };
const FAST = ['Renfe', 'Ouigo', 'Iryo'];
// andalusia: uses the Madrid–Andalusia line, closed from 28 Oct to 17 Dec 2026.
const ROUTES: Record<string, { train?: Leg; bus?: Leg; andalusia?: boolean }> = {
  'madrid-seville': { train: { min: 160, by: FAST }, bus: { min: 380, by: ['Socibus', 'FlixBus'] }, andalusia: true },
  'cordoba-madrid': { train: { min: 105, by: FAST }, andalusia: true },
  'madrid-malaga': { train: { min: 180, by: FAST }, bus: { min: 390, by: ['ALSA', 'Interbus'] }, andalusia: true },
  'granada-madrid': { train: { min: 205, by: ['Renfe'] }, bus: { min: 270, by: ['ALSA'] }, andalusia: true },
  'barcelona-madrid': { train: { min: 180, by: FAST }, bus: { min: 510, by: ['ALSA', 'FlixBus'] } },
  'madrid-valencia': { train: { min: 115, by: FAST }, bus: { min: 255, by: ['Avanza'] } },
  'barcelona-valencia': { train: { min: 170, by: ['Renfe'] }, bus: { min: 270, by: ['ALSA'] } },
  'granada-seville': { train: { min: 160, by: ['Renfe'] }, bus: { min: 180, by: ['ALSA'] } },
  'granada-malaga': { train: { min: 80, by: ['Renfe'] }, bus: { min: 90, by: ['ALSA'] } },
  'madrid-toledo': { train: { min: 35, by: ['Renfe'] } },
};
// Reopened with about 60% of the usual trains; full service expected within about two months.
const REDUCED_UNTIL = '2027-02-28';

const findCity = (text: string): string | undefined => {
  const q = plain(text);
  return Object.keys(CITIES).find(k => {
    const { alias = [], ...names } = CITIES[k];
    return [...Object.values(names), ...alias].some(n => plain(String(n)) === q);
  });
};

function time(min: number, l: L): string {
  const h = Math.floor(min / 60), m = min % 60;
  if (l === 'ar') {
    const hours = h === 0 ? '' : h === 1 ? 'ساعة' : h === 2 ? 'ساعتين' : `${h} ساعات`;
    const mins = m === 0 ? '' : h && m === 30 ? 'نصف' : `${m} دقيقة`;
    return [hours, mins].filter(Boolean).join(' و');
  }
  const unit = l === 'de' ? ['Std.', 'Min.'] : ['h', 'min'];
  return [h && `${h} ${unit[0]}`, m && `${m} ${unit[1]}`].filter(Boolean).join(' ');
}

const AND: Record<L, string> = { en: ' and ', ar: ' و', fr: ' et ', es: ' y ', de: ' und ' };
const list = (xs: string[], l: L) => xs.length < 2 ? xs[0] : xs.slice(0, -1).join(l === 'ar' ? '، ' : ', ') + (l === 'es' && /^I/.test(xs[xs.length - 1]) ? ' e ' : AND[l]) + xs[xs.length - 1];

const SAY: Record<L, {
  head: (a: string, b: string) => string; train: (t: string, c: string) => string; bus: (t: string, c: string) => string;
  reduced: string; check: string; unknown: (a: string, b: string) => string; all: string; maps: string; mapsDesc: string;
}> = {
  en: { head: (a, b) => `From ${a} to ${b}.`, train: (t, c) => `Train: about ${t}, with ${c}.`, bus: (t, c) => `Bus: about ${t}, with ${c}.`,
    reduced: 'This line reopened on 17 December 2026 with fewer trains than usual, so book early.', check: 'Open the links for times and prices.',
    unknown: (a, b) => `From ${a} to ${b}, open the links to see which trains and buses run, with journey times and prices.`, all: 'Trains and buses', maps: 'Departure times', mapsDesc: 'Public transport on Google Maps' },
  ar: { head: (a, b) => `من ${a} إلى ${b}.`, train: (t, c) => `القطار: حوالي ${t}، مع ${c}.`, bus: (t, c) => `الحافلة: حوالي ${t}، مع ${c}.`,
    reduced: 'أعيد فتح هذا الخط يوم 17 ديسمبر 2026 بعدد قطارات أقل من المعتاد، فاحجز مبكراً.', check: 'افتح الروابط لمعرفة المواعيد والأسعار.',
    unknown: (a, b) => `من ${a} إلى ${b}: افتح الروابط لترى القطارات والحافلات المتاحة ومدتها وأسعارها.`, all: 'قطارات وحافلات', maps: 'مواعيد الانطلاق', mapsDesc: 'النقل العام على خرائط Google' },
  fr: { head: (a, b) => `De ${a} à ${b}.`, train: (t, c) => `Train : environ ${t}, avec ${c}.`, bus: (t, c) => `Bus : environ ${t}, avec ${c}.`,
    reduced: 'Cette ligne a rouvert le 17 décembre 2026 avec moins de trains que d’habitude : réservez tôt.', check: 'Ouvrez les liens pour voir les horaires et les prix.',
    unknown: (a, b) => `De ${a} à ${b}, ouvrez les liens pour voir les trains et bus disponibles, avec durées et prix.`, all: 'Trains et bus', maps: 'Horaires de départ', mapsDesc: 'Transports en commun sur Google Maps' },
  es: { head: (a, b) => `De ${a} a ${b}.`, train: (t, c) => `Tren: unas ${t}, con ${c}.`, bus: (t, c) => `Autobús: unas ${t}, con ${c}.`,
    reduced: 'Esta línea reabrió el 17 de diciembre de 2026 con menos trenes de lo habitual, así que reserva pronto.', check: 'Abre los enlaces para ver horarios y precios.',
    unknown: (a, b) => `De ${a} a ${b}, abre los enlaces para ver qué trenes y autobuses hay, con duración y precios.`, all: 'Trenes y autobuses', maps: 'Horarios de salida', mapsDesc: 'Transporte público en Google Maps' },
  de: { head: (a, b) => `Von ${a} nach ${b}.`, train: (t, c) => `Zug: etwa ${t}, mit ${c}.`, bus: (t, c) => `Bus: etwa ${t}, mit ${c}.`,
    reduced: 'Die Strecke ist seit dem 17. Dezember 2026 wieder offen, aber mit weniger Zügen als üblich. Buche früh.', check: 'Über die Links siehst du Zeiten und Preise.',
    unknown: (a, b) => `Von ${a} nach ${b}: Über die Links siehst du, welche Züge und Busse fahren, mit Dauer und Preisen.`, all: 'Züge und Busse', maps: 'Abfahrtszeiten', mapsDesc: 'Öffentliche Verkehrsmittel auf Google Maps' },
};

export type GroundTrip = { origin: string; destination: string; originLabel?: string; destinationLabel?: string };

/** origin and destination are English names; the labels are the same names in the reply's language. */
export function groundSearch(trip: GroundTrip, lang: string, today = new Date().toISOString().slice(0, 10)) {
  const l = (lang in SAY ? lang : 'en') as L, say = SAY[l];
  const a = findCity(trip.origin), b = findCity(trip.destination);
  // An Arabic answer never shows a label in another script, and the other way round.
  const usable = (s?: string) => (s && /[\u0600-\u06FF]/.test(s) === (l === 'ar') ? s.trim() : '');
  const name = (key: string | undefined, label: string | undefined, raw: string) => (key ? CITIES[key][l] || CITIES[key].en : usable(label) || raw);
  const from = name(a, trip.originLabel, trip.origin), to = name(b, trip.destinationLabel, trip.destination);
  const info = a && b ? ROUTES[[a, b].sort().join('-')] : undefined;
  const leg = (f: (t: string, c: string) => string, x?: Leg) => (x ? f(time(x.min, l), list(x.by, l)) : '');
  const message = info
    ? [say.head(from, to), leg(say.train, info.train), leg(say.bus, info.bus), info.andalusia && today <= REDUCED_UNTIL ? say.reduced : '', say.check].filter(Boolean).join(' ')
    : say.unknown(from, to);

  const slug = (c: string) => encodeURIComponent(c.trim().replace(/\s+/g, '-'));
  const q = encodeURIComponent, route = `${from} – ${to}`;
  return {
    message,
    links: [
      { name: `${say.all}: ${route}`, desc: 'Rome2Rio', url: `https://www.rome2rio.com/map/${slug(trip.origin)}/${slug(trip.destination)}`, icon: 'bus' },
      { name: `${say.maps}: ${route}`, desc: say.mapsDesc, url: `https://www.google.com/maps/dir/?api=1&origin=${q(trip.origin)}&destination=${q(trip.destination)}&travelmode=transit&hl=${l}`, icon: 'map' },
    ],
  };
}
