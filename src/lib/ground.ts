// Trains and buses: city names in the traveller's language, checked facts for the main
// routes of about thirty countries (ground-data.ts), and two links that open the exact route.
// Any other route gets an honest general answer: never a guessed time or company.
import { plain } from './ferries';
import { CITY_LIST, ROUTE_LIST } from './ground-data';

type L = 'en' | 'ar' | 'fr' | 'es' | 'de';
type City = { names: Record<L, string>; alias: string[] };
const CITIES: City[] = CITY_LIST.trim().split('\n').map(line => {
  const [en, ar, fr, es, de, alias = ''] = line.split('|');
  return { names: { en, ar, fr: fr || en, es: es || en, de: de || en }, alias: alias.split(',').filter(Boolean) };
});
const CITY_INDEX = new Map(CITIES.flatMap(c => [...Object.values(c.names), ...c.alias].map(n => [plain(n), c] as const)).reverse());
const findCity = (text: string) => CITY_INDEX.get(plain(text));

type Leg = { min: number; change: boolean; by: string[] };
const leg = (s = ''): Leg | undefined => {
  const m = s.match(/^(\d+)(\+?) (.+)$/);
  return m ? { min: Number(m[1]), change: !!m[2], by: m[3].split(',') } : undefined;
};
const pair = (a: string, b: string) => [a, b].sort().join('|');
const ROUTES = new Map(ROUTE_LIST.trim().split('\n').map(line => {
  const [cities, train, bus, note = ''] = line.split('|');
  const [a, b] = cities.split('-');
  return [pair(a, b), { train: leg(train), bus: leg(bus), note }] as const;
}));

// Works and reopenings worth a warning, each shown only between its dates.
const NOTES: Record<string, { from?: string; until: string; text: Record<L, string> }> = {
  // Closed 28 Oct to 17 Dec 2026, reopened with about 60% of the trains for about two months.
  andalusia: { until: '2027-02-28', text: {
    en: 'This line reopened on 17 December 2026 with fewer trains than usual, so book early.',
    ar: 'أعيد فتح هذا الخط يوم 17 ديسمبر 2026 بعدد قطارات أقل من المعتاد، فاحجز مبكراً.',
    fr: 'Cette ligne a rouvert le 17 décembre 2026 avec moins de trains que d’habitude : réservez tôt.',
    es: 'Esta línea reabrió el 17 de diciembre de 2026 con menos trenes de lo habitual, así que reserva pronto.',
    de: 'Die Strecke ist seit dem 17. Dezember 2026 wieder offen, aber mit weniger Zügen als üblich. Buche früh.' } },
  hannover: { until: '2027-12-11', text: {
    en: 'Works between Berlin and Hanover until 11 December 2027 make trains on this route slower.',
    ar: 'تستمر أشغال بين برلين وهانوفر حتى 11 ديسمبر 2027، ولذلك تستغرق القطارات وقتاً أطول على هذا الخط.',
    fr: 'Des travaux entre Berlin et Hanovre jusqu’au 11 décembre 2027 allongent le trajet en train.',
    es: 'Las obras entre Berlín y Hannover, hasta el 11 de diciembre de 2027, alargan el viaje en tren.',
    de: 'Wegen Bauarbeiten zwischen Berlin und Hannover dauern Zugfahrten bis 11. Dezember 2027 länger.' } },
  salzburg: { until: '2027-07-09', text: {
    en: 'From 7 February to 9 July 2027 the line near Salzburg is closed for works: trains are diverted or replaced, so check before you book.',
    ar: 'من 7 فبراير إلى 9 يوليو 2027 يُغلق الخط قرب سالزبورغ بسبب الأشغال، فتُحوَّل القطارات أو تُستبدل. تحقق قبل الحجز.',
    fr: 'Du 7 février au 9 juillet 2027, la ligne est fermée pour travaux près de Salzbourg : trains déviés ou remplacés. Vérifiez avant de réserver.',
    es: 'Del 7 de febrero al 9 de julio de 2027 la línea está cerrada por obras cerca de Salzburgo: hay desvíos o servicios alternativos. Compruébalo antes de reservar.',
    de: 'Vom 7. Februar bis 9. Juli 2027 ist die Strecke bei Salzburg wegen Bauarbeiten gesperrt: Züge werden umgeleitet oder ersetzt. Prüfe das vor der Buchung.' } },
  fulda: { from: '2027-05-01', until: '2028-02-04', text: {
    en: 'From 13 August 2027 to 4 February 2028 works divert trains on this route, so allow more time.',
    ar: 'من 13 أغسطس 2027 إلى 4 فبراير 2028 تُحوَّل القطارات على هذا الخط بسبب الأشغال، فاحسب وقتاً إضافياً.',
    fr: 'Du 13 août 2027 au 4 février 2028, des travaux dévient les trains : prévoyez plus de temps.',
    es: 'Del 13 de agosto de 2027 al 4 de febrero de 2028 los trenes se desvían por obras: cuenta con más tiempo.',
    de: 'Vom 13. August 2027 bis 4. Februar 2028 werden Züge wegen Bauarbeiten umgeleitet. Plane mehr Zeit ein.' } },
  vigo: { until: '2027-04-07', text: {
    en: 'Until 7 April 2027 buses replace trains between Vigo and Valença.',
    ar: 'حتى 7 أبريل 2027 تحل حافلات محل القطارات بين فيغو وفالينسا.',
    fr: 'Jusqu’au 7 avril 2027, des bus remplacent les trains entre Vigo et Valença.',
    es: 'Hasta el 7 de abril de 2027, autobuses sustituyen a los trenes entre Vigo y Valença.',
    de: 'Bis 7. April 2027 fahren zwischen Vigo und Valença Busse statt Züge.' } },
};

function time(min: number, l: L): string {
  const h = Math.floor(min / 60), m = min % 60;
  if (l === 'ar') {
    const hours = h === 0 ? '' : h === 1 ? 'ساعة' : h === 2 ? 'ساعتين' : `${h} ${h <= 10 ? 'ساعات' : 'ساعة'}`;
    const mins = m === 0 ? '' : h && m === 30 ? 'نصف' : `${m} ${m <= 10 ? 'دقائق' : 'دقيقة'}`;
    return [hours, mins].filter(Boolean).join(' و');
  }
  const unit = l === 'de' ? ['Std.', 'Min.'] : ['h', 'min'];
  return [h && `${h} ${unit[0]}`, m && `${m} ${unit[1]}`].filter(Boolean).join(' ');
}

const AND: Record<L, string> = { en: ' and ', ar: ' و', fr: ' et ', es: ' y ', de: ' und ' };
const list = (xs: string[], l: L) => xs.length < 2 ? xs[0] : xs.slice(0, -1).join(l === 'ar' ? '، ' : ', ') + (l === 'es' && /^I/.test(xs[xs.length - 1]) ? ' e ' : AND[l]) + xs[xs.length - 1];

const SAY: Record<L, {
  head: (a: string, b: string) => string; train: (t: string, c: string) => string; bus: (t: string, c: string) => string;
  change: string; trainRuns: (c: string) => string; busRuns: (c: string) => string; check: string; unknown: (a: string, b: string) => string; all: string; maps: string; mapsDesc: string;
}> = {
  en: { head: (a, b) => `From ${a} to ${b}.`, train: (t, c) => `Train: about ${t}, with ${c}.`, bus: (t, c) => `Bus: about ${t}, with ${c}.`,
    change: 'with a change', trainRuns: c => `Train: available with ${c}.`, busRuns: c => `Bus: available with ${c}.`,
    check: 'Open the links for journey times, departures and prices.',
    unknown: (a, b) => `From ${a} to ${b}, open the links to see which trains and buses run, with journey times and prices.`, all: 'Trains and buses', maps: 'Departure times', mapsDesc: 'Public transport on Google Maps' },
  ar: { head: (a, b) => `من ${a} إلى ${b}.`, train: (t, c) => `القطار: حوالي ${t}، مع ${c}.`, bus: (t, c) => `الحافلة: حوالي ${t}، مع ${c}.`,
    change: 'مع تبديل القطار', trainRuns: c => `القطار: متوفر مع ${c}.`, busRuns: c => `الحافلة: متوفرة مع ${c}.`,
    check: 'افتح الروابط لمعرفة المدة والمواعيد والأسعار.',
    unknown: (a, b) => `من ${a} إلى ${b}: افتح الروابط لترى القطارات والحافلات المتاحة ومدتها وأسعارها.`, all: 'قطارات وحافلات', maps: 'مواعيد الانطلاق', mapsDesc: 'النقل العام على خرائط Google' },
  fr: { head: (a, b) => `De ${a} à ${b}.`, train: (t, c) => `Train : environ ${t}, avec ${c}.`, bus: (t, c) => `Bus : environ ${t}, avec ${c}.`,
    change: 'avec un changement', trainRuns: c => `Train : assuré par ${c}.`, busRuns: c => `Bus : assuré par ${c}.`,
    check: 'Ouvrez les liens pour voir durées, horaires et prix.',
    unknown: (a, b) => `De ${a} à ${b}, ouvrez les liens pour voir les trains et bus disponibles, avec durées et prix.`, all: 'Trains et bus', maps: 'Horaires de départ', mapsDesc: 'Transports en commun sur Google Maps' },
  es: { head: (a, b) => `De ${a} a ${b}.`, train: (t, c) => `Tren: unas ${t}, con ${c}.`, bus: (t, c) => `Autobús: unas ${t}, con ${c}.`,
    change: 'con transbordo', trainRuns: c => `Tren: con ${c}.`, busRuns: c => `Autobús: con ${c}.`,
    check: 'Abre los enlaces para ver duración, horarios y precios.',
    unknown: (a, b) => `De ${a} a ${b}, abre los enlaces para ver qué trenes y autobuses hay, con duración y precios.`, all: 'Trenes y autobuses', maps: 'Horarios de salida', mapsDesc: 'Transporte público en Google Maps' },
  de: { head: (a, b) => `Von ${a} nach ${b}.`, train: (t, c) => `Zug: etwa ${t}, mit ${c}.`, bus: (t, c) => `Bus: etwa ${t}, mit ${c}.`,
    change: 'mit Umstieg', trainRuns: c => `Zug: mit ${c}.`, busRuns: c => `Bus: mit ${c}.`,
    check: 'Über die Links siehst du Dauer, Abfahrten und Preise.',
    unknown: (a, b) => `Von ${a} nach ${b}: Über die Links siehst du, welche Züge und Busse fahren, mit Dauer und Preisen.`, all: 'Züge und Busse', maps: 'Abfahrtszeiten', mapsDesc: 'Öffentliche Verkehrsmittel auf Google Maps' },
};

export type GroundTrip = { origin: string; destination: string; originLabel?: string; destinationLabel?: string };

/** origin and destination are English names; the labels are the same names in the reply's language. */
export function groundSearch(trip: GroundTrip, lang: string, today = new Date().toISOString().slice(0, 10)) {
  const l = (lang in SAY ? lang : 'en') as L, say = SAY[l];
  const a = findCity(trip.origin), b = findCity(trip.destination);
  // An Arabic answer never shows a label in another script, and the other way round.
  const usable = (s?: string) => (s && /[\u0600-\u06FF]/.test(s) === (l === 'ar') ? s.trim() : '');
  const from = a?.names[l] || usable(trip.originLabel) || trip.origin, to = b?.names[l] || usable(trip.destinationLabel) || trip.destination;
  const info = a && b ? ROUTES.get(pair(a.names.en, b.names.en)) : undefined;
  const line = (x: Leg | undefined, timed: (t: string, c: string) => string, runs: (c: string) => string) =>
    !x ? '' : x.min ? timed(time(x.min, l) + (x.change ? ` ${say.change}` : ''), list(x.by, l)) : runs(list(x.by, l));
  const note = info && NOTES[info.note];
  const message = info
    ? [say.head(from, to), line(info.train, say.train, say.trainRuns), line(info.bus, say.bus, say.busRuns), note && today >= (note.from || '') && today <= note.until ? note.text[l] : '', say.check].filter(Boolean).join(' ')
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
