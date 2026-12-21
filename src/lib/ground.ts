// Trains and buses: city names in the traveller's language, checked facts for the main
// routes of about thirty countries (ground-data.ts), and two links that open the exact route.
// Any other route gets an honest general answer: never a guessed time or company.
import { tripGuide } from './trip-guides';
import { plain } from './ferries';
import { longDate } from './ui-text';
import { CITY_LIST, ROUTE_LIST } from './ground-data';
import { timetableAnswer } from './timetable-answer';

type L = 'en' | 'ar' | 'fr' | 'es' | 'de';
type City = { names: Record<L, string>; alias: string[]; country: string };
let country = '';
const CITIES: City[] = CITY_LIST.trim().split('\n').flatMap(line => {
  if (line.startsWith('#')) { country = line.slice(1); return []; }
  const [en, ar, fr, es, de, alias = ''] = line.split('|');
  return [{ names: { en, ar, fr: fr || en, es: es || en, de: de || en }, alias: alias.split(',').filter(Boolean), country }];
});
const CITY_INDEX = new Map(CITIES.flatMap(c => [...Object.values(c.names), ...c.alias].map(n => [plain(n), c] as const)).reverse());
const AMBIGUOUS = new Set(['valence']); // Valencia in French, but a French city in the English names we receive
const ALSO_IN: Record<string, string> = { 'Niagara Falls': 'CA' }; // one place, two countries
const STATE: Record<string, string> = { Portland: 'oregon' }; // same name in another state of the same country
/** The city of our list, only when it is the one meant: Rome in Georgia is not Rome in Italy. */
const findCity = (p: Place) => {
  const c = AMBIGUOUS.has(plain(p.name)) ? undefined : CITY_INDEX.get(plain(p.name));
  if (!c || (p.country && p.country !== c.country && p.country !== ALSO_IN[c.names.en])) return undefined;
  const state = STATE[c.names.en];
  return state && p.region && plain(p.region) !== state ? undefined : c;
};

type Leg = { min: number; change: boolean; by: string[] };
const leg = (s = ''): Leg | 'none' | undefined => {
  if (s === '-') return 'none';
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

/** French: « De Paris », « D’Antananarivo ». */
export const de = (city: string) => (/^[AEIOUÀÂÉÈÊËÎÏÔÛÜŒ]/i.test(city) ? `D’${city}` : `De ${city}`);

const SAY: Record<L, {
  head: (a: string, b: string) => string; train: (t: string, c: string) => string; bus: (t: string, c: string) => string;
  others: string; otherWays: string; noTrain: string; noTrainTime: string; noBusTime: string; day: (d: string) => string; next: string;
  change: string; trainRuns: (c: string) => string; busRuns: (c: string) => string; check: string; unknown: (a: string, b: string) => string; all: string; maps: string; mapsDesc: string;
}> = {
  en: { head: (a, b) => `From ${a} to ${b}.`, train: (t, c) => `Train: about ${t}, with ${c}.`, bus: (t, c) => `Bus: about ${t}, with ${c}.`,
    others: 'The link shows the flights and ferries.', otherWays: 'Flights and ferries', noTrain: 'There is no direct train.', noTrainTime: 'I have no checked train times for this route.', noBusTime: 'I have no checked bus times for this route.', day: d => `Choose ${d} in the links.`, next: 'Then ask me about the next part of the trip.',
    change: 'with a change', trainRuns: c => `Train: available with ${c}.`, busRuns: c => `Bus: available with ${c}.`,
    check: 'Open the links for journey times, departures and prices.',
    unknown: (a, b) => `From ${a} to ${b}: I have no checked information for this route. The links show whether a train or bus runs, with journey times and prices.`, all: 'Trains and buses', maps: 'Departure times', mapsDesc: 'Public transport on Google Maps' },
  ar: { head: (a, b) => `من ${a} إلى ${b}.`, train: (t, c) => `القطار: حوالي ${t}، مع ${c}.`, bus: (t, c) => `الحافلة: حوالي ${t}، مع ${c}.`,
    others: 'يبيّن الرابط رحلات الطيران والبواخر الممكنة.', otherWays: 'طيران وبواخر', noTrain: 'لا يوجد قطار مباشر على هذا الخط.', noTrainTime: 'لا أملك مدة موثقة للقطار على هذا الخط.', noBusTime: 'لا أملك مدة موثقة للحافلة على هذا الخط.', day: d => `اختر يوم ${d} في الروابط.`, next: 'بعد ذلك اسألني عن الجزء التالي من الرحلة.',
    change: 'مع تبديل القطار', trainRuns: c => `القطار: متوفر مع ${c}.`, busRuns: c => `الحافلة: متوفرة مع ${c}.`,
    check: 'افتح الروابط لمعرفة المدة والمواعيد والأسعار.',
    unknown: (a, b) => `من ${a} إلى ${b}: ليست لدي معلومات موثقة عن هذا الخط. تبيّن الروابط هل يوجد قطار أو حافلة، مع المدة والأسعار.`, all: 'قطارات وحافلات', maps: 'مواعيد الانطلاق', mapsDesc: 'النقل العام على خرائط Google' },
  fr: { head: (a, b) => `${de(a)} à ${b}.`, train: (t, c) => `Train : environ ${t}, avec ${c}.`, bus: (t, c) => `Bus : environ ${t}, avec ${c}.`,
    others: 'Le lien montre les vols et les ferries possibles.', otherWays: 'Vols et ferries', noTrain: 'Il n’y a pas de train direct.', noTrainTime: 'Je n’ai pas de durée vérifiée pour le train sur ce trajet.', noBusTime: 'Je n’ai pas de durée vérifiée pour le bus sur ce trajet.', day: d => `Choisissez le ${d} sur les liens.`, next: 'Demandez-moi ensuite la suite du voyage.',
    change: 'avec un changement', trainRuns: c => `Train : assuré par ${c}.`, busRuns: c => `Bus : assuré par ${c}.`,
    check: 'Ouvrez les liens pour voir durées, horaires et prix.',
    unknown: (a, b) => `${de(a)} à ${b} : je n’ai pas d’information vérifiée sur ce trajet. Les liens indiquent s’il existe un train ou un bus, avec durées et prix.`, all: 'Trains et bus', maps: 'Horaires de départ', mapsDesc: 'Transports en commun sur Google Maps' },
  es: { head: (a, b) => `De ${a} a ${b}.`, train: (t, c) => `Tren: unas ${t}, con ${c}.`, bus: (t, c) => `Autobús: unas ${t}, con ${c}.`,
    others: 'El enlace muestra los vuelos y ferris posibles.', otherWays: 'Vuelos y ferris', noTrain: 'No hay tren directo.', noTrainTime: 'No tengo una duración comprobada del tren en este trayecto.', noBusTime: 'No tengo una duración comprobada del autobús en este trayecto.', day: d => `Elige el ${d} en los enlaces.`, next: 'Después pregúntame por la siguiente etapa.',
    change: 'con transbordo', trainRuns: c => `Tren: con ${c}.`, busRuns: c => `Autobús: con ${c}.`,
    check: 'Abre los enlaces para ver duración, horarios y precios.',
    unknown: (a, b) => `De ${a} a ${b}: no tengo información comprobada de este trayecto. Los enlaces muestran si hay tren o autobús, con duración y precios.`, all: 'Trenes y autobuses', maps: 'Horarios de salida', mapsDesc: 'Transporte público en Google Maps' },
  de: { head: (a, b) => `Von ${a} nach ${b}.`, train: (t, c) => `Zug: etwa ${t}, mit ${c}.`, bus: (t, c) => `Bus: etwa ${t}, mit ${c}.`,
    others: 'Der Link zeigt mögliche Flüge und Fähren.', otherWays: 'Flüge und Fähren', noTrain: 'Es gibt keinen direkten Zug.', noTrainTime: 'Für den Zug habe ich auf dieser Strecke keine geprüfte Dauer.', noBusTime: 'Für den Bus habe ich auf dieser Strecke keine geprüfte Dauer.', day: d => `Wähle über die Links den ${d}.`, next: 'Frag mich danach nach dem nächsten Reiseabschnitt.',
    change: 'mit Umstieg', trainRuns: c => `Zug: mit ${c}.`, busRuns: c => `Bus: mit ${c}.`,
    check: 'Über die Links siehst du Dauer, Abfahrten und Preise.',
    unknown: (a, b) => `Von ${a} nach ${b}: Zu dieser Strecke habe ich keine geprüften Angaben. Die Links zeigen, ob ein Zug oder Bus fährt, mit Dauer und Preisen.`, all: 'Züge und Busse', maps: 'Abfahrtszeiten', mapsDesc: 'Öffentliche Verkehrsmittel auf Google Maps' },
};

type Place = { name: string; label?: string; region?: string; country?: string };
export type GroundTrip = { from: Place; to: Place; mode?: string; date?: string; next?: boolean; noLand?: boolean };

const BUS = / (bus|buses|autobus|autobuses|autocar|car|coach|busse) |باص|حافل|طوبيس/;
const TRAIN = / (train|trains|tren|trenes|amtrak|zug|zuge|bahn) |قطار|تران/;
const askedMode = (question: string) => {
  const q = ` ${plain(question)} `, bus = BUS.test(q), train = TRAIN.test(q);
  return bus === train ? '' : bus ? 'bus' : 'train';
};

// Countries without any road or rail link to another country.
const ISLANDS = new Set('AG AU BB BS CU CV CY DM FJ GD GP IS JM JP KM KN KY LC LK MG MQ MT MU MV NC NZ PF PH PR RE SC ST TO TT TW VC VU WS'.split(' '));
const SOUTH_AMERICA = new Set('AR BO BR CL CO EC GF GY PE PY SR UY VE'.split(' '));
const NORTH_OF_DARIEN = new Set('PA CR NI HN SV GT BZ MX US CA'.split(' '));
const apart = (a = '', b = '') => !!a && !!b && a !== b && (ISLANDS.has(a) || ISLANDS.has(b) || (SOUTH_AMERICA.has(a) && NORTH_OF_DARIEN.has(b)) || (SOUTH_AMERICA.has(b) && NORTH_OF_DARIEN.has(a)));

const countryName = (code: string | undefined, l: string) => {
  try { return code ? new Intl.DisplayNames([l], { type: 'region' }).of(code) || '' : ''; } catch { return ''; }
};

/** Reads the assistant's tag. Names are English, labels are in the reply's language, countries are ISO codes. */
export function tripFromTag(tag: Record<string, unknown>, question = ''): GroundTrip {
  const s = (k: string) => String(tag[k] ?? '').replace(/[<>]/g, '').trim().slice(0, 80);
  const place = (k: string): Place => {
    const cc = s(`${k}_country`).toUpperCase();
    return { name: s(k), label: s(`${k}_label`), region: s(`${k}_region`), country: /^[A-Z]{2}$/.test(cc) ? (cc === 'UK' ? 'GB' : cc) : '' };
  };
  return { from: place('origin'), to: place('destination'), noLand: tag.no_land === true, mode: askedMode(question) || s('mode'), date: s('date'), next: tag.next_leg === true };
}

export function groundSearch(trip: GroundTrip, lang: string, today = new Date().toISOString().slice(0, 10)) {
  const l = (lang in SAY ? lang : 'en') as L, say = SAY[l];
  const a = findCity(trip.from), b = findCity(trip.to);
  // An Arabic answer never shows a label in another script, and the other way round.
  const usable = (s?: string) => (s && /[\u0600-\u06FF]/.test(s) === (l === 'ar') ? s : '');
  const shown = (p: Place, c?: City) => {
    if (c) return c.names[l];
    const name = usable(p.label) || p.name;
    // Same name as a better known city: say which one is meant.
    const where = CITY_INDEX.has(plain(p.name)) && (usable(p.region) || countryName(p.country, l));
    return where && !plain(name).includes(plain(where)) ? `${name} (${where})` : name;
  };
  const from = shown(trip.from, a), to = shown(trip.to, b);
  // A route with our own timetable: answer with the next departures and keep the traveller here.
  // When a fast train runs and no mode was asked, the train answer comes first; our bus timetable stays one link away.
  const info = a && b ? ROUTES.get(pair(a.names.en, b.names.en)) : undefined;
  const want = trip.mode || (info?.train && info.train !== 'none' ? 'train' : '');
  const tt = a && b ? timetableAnswer(a.names.en, b.names.en, from, to, l, /^\d{4}-\d{2}-\d{2}$/.test(trip.date || '') ? trip.date : '', want) : null;
  if (tt) return tt;

  const train = !info ? '' : info.train === 'none' ? (trip.mode === 'bus' ? '' : say.noTrain)
    : info.train ? (info.train.min ? say.train(time(info.train.min, l) + (info.train.change ? ` ${say.change}` : ''), list(info.train.by, l)) : say.trainRuns(list(info.train.by, l)))
    : trip.mode === 'train' ? say.noTrainTime : '';
  const bus = !info ? '' : info.bus && info.bus !== 'none' ? (info.bus.min ? say.bus(time(info.bus.min, l), list(info.bus.by, l)) : say.busRuns(list(info.bus.by, l)))
    : trip.mode === 'bus' ? say.noBusTime : '';
  const note = info && NOTES[info.note];
  const impossible = !info && (trip.noLand || apart(trip.from.country || a?.country, trip.to.country || b?.country));
  const date = /^\d{4}-\d{2}-\d{2}$/.test(trip.date || '') && trip.date! > today ? trip.date! : '';
  const message = [
    ...(info ? [say.head(from, to), ...(trip.mode === 'bus' ? [bus, train] : [train, bus]), note && today >= (note.from || '') && today <= note.until ? note.text[l] : '', say.check] : impossible ? [say.head(from, to), NO_LAND[l], say.others] : [say.unknown(from, to)]),
    date && !impossible && say.day(longDate(date, l)), trip.next && say.next,
  ].filter(Boolean).join(' ');

  // Our own cities are the best known of their name; any other place goes with its region and country.
  const full = (p: Place, c?: City) => [c?.names.en || p.name, c ? '' : p.region, countryName(p.country || c?.country, 'en')].filter((x, i, all) => x && all.indexOf(x) === i);
  const slug = (p: Place, c?: City) => encodeURIComponent((c ? [c.names.en] : full(p)).join(' ').replace(/[,\s]+/g, '-'));
  const q = (p: Place, c?: City) => encodeURIComponent(full(p, c).join(', ')), route = `${from} – ${to}`;
  return {
    message,
    links: [
      ...(a && b ? tripGuide('land', a.names.en, b.names.en, route, l) : []),
      { name: `${impossible ? say.otherWays : say.all}: ${route}`, desc: 'Rome2Rio', url: `https://www.rome2rio.com/map/${slug(trip.from, a)}/${slug(trip.to, b)}`, icon: 'bus' },
      ...(impossible ? [] : [{ name: `${say.maps}: ${route}`, desc: say.mapsDesc, url: `https://www.google.com/maps/dir/?api=1&origin=${q(trip.from, a)}&destination=${q(trip.to, b)}&travelmode=transit&hl=${l}`, icon: 'map' }]),
    ],
  };
}

const NO_LAND: Record<L, string> = {
  en: 'There is no train or bus on this route.', ar: 'لا يوجد قطار ولا حافلة على هذا الخط.', fr: 'Il n’y a ni train ni bus sur ce trajet.',
  es: 'No hay tren ni autobús en este trayecto.', de: 'Auf dieser Strecke fährt weder Zug noch Bus.',
};
const OTHER_WAY: Record<L, string> = {
  en: 'I have no train or bus for this trip, but this is another way to look.', ar: 'ليس لدي قطار أو حافلة لهذه الرحلة، لكن يمكنك البحث بطريقة أخرى.', fr: 'Je n’ai ni train ni bus pour ce trajet, mais voici une autre piste.',
  es: 'No tengo tren ni autobús para este viaje; aquí puedes buscar otra opción.', de: 'Für diese Reise habe ich weder Zug noch Bus. Hier kannst du anders suchen.',
};
const WHICH: Record<L, string> = {
  en: 'From which city to which city do you want to travel?', ar: 'من أي مدينة إلى أي مدينة تريد السفر؟', fr: 'De quelle ville à quelle ville voulez-vous aller ?',
  es: '¿De qué ciudad a qué ciudad quieres viajar?', de: 'Von welcher Stadt in welche Stadt möchtest du reisen?',
};
const asL = (lang: string) => (lang in SAY ? lang : 'en') as L;
export const askCities = (lang: string) => WHICH[asL(lang)];
/** Both cities are known and different. */
export const complete = (a: unknown, b: unknown) => !!a && !!b && plain(String(a)) !== plain(String(b));

/** Small words that show a language; "train Lyon Paris" has none, so the page decides. */
const WORDS = / (from|to|the|and|for|is|de|d|du|des|a|en|le|la|el|los|un|une|una|y|et|von|nach|und|mit|der|ein|tren|zug|autobus) /;
/** The language of the question: Arabic script always wins, then the assistant's own reading, then the page. */
export const replyLang = (question: string, tagLang: unknown, page: string) =>
  /[\u0600-\u06FF]{2}/.test(question) ? 'ar' : typeof tagLang === 'string' && tagLang in SAY && WORDS.test(` ${plain(question)} `) ? tagLang : page;

/** Said before a ferry or flight answer when the traveller asked only for a train or bus. */
export function landNotice(question: string, noLand: unknown, lang: string): string {
  const q = ` ${plain(question)} `;
  const land = BUS.test(q) || TRAIN.test(q);
  const other = / (fly|flight|flights|plane|vol|vols|avion|vuelo|vuelos|flug|fluge|ferry|ferries|ferri|boat|bateau|barco|fahre) |طيار|طائر|باخر|عبار/.test(q);
  if (other && !land) return ''; // asked for a flight or a ferry in the first place
  if (noLand === true) return `${NO_LAND[asL(lang)]} `;
  return land && !other ? `${OTHER_WAY[asL(lang)]} ` : '';
}
