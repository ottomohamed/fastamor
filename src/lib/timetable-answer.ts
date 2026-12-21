// Routes with a full timetable on our own page (/travel/<slug>, data in api/_data/trips.json,
// copied to timetables.json): the assistant answers with the next departures and keeps the
// traveller on Fastamor instead of sending them to another site.
import TIMES from './timetables.json';
import { localizedPath, isLang } from './i18n-url';

type L = 'en' | 'ar' | 'fr' | 'es' | 'de';
type Group = { dir: 'go' | 'back'; op: string; rows: string[][] };
type Route = { mode: string; from: string; to: string; checked: string; dedupe?: Record<string, string>; tz?: string; groups: Group[] };
const ROUTES = TIMES as Record<string, Route>;

const SAY: Record<L, {
  head: (a: string, b: string, n: number, mode: string) => string; next: string; first: string; arr: string; nextDay: string;
  page: string; pageDesc: string; tickets: string; check: string;
}> = {
  en: { head: (a, b, n, m) => `From ${a} to ${b} there are about ${n} ${m === 'train' ? 'trains' : 'buses'} a day.`, next: 'The next departures', first: 'The first departures that day', arr: 'arrives', nextDay: 'next day',
    page: 'Full timetable', pageDesc: 'All departures and stations on Fastamor', tickets: 'Tickets', check: 'All times are on our timetable page. Times can change on holidays, so check your ticket.' },
  ar: { head: (a, b, n, m) => `من ${a} إلى ${b} يوجد حوالي ${n} ${m === 'train' ? (n > 10 ? 'قطارا' : 'قطارات') : (n > 10 ? 'رحلة حافلة' : 'رحلات حافلة')} في اليوم.`, next: 'أقرب المواعيد', first: 'أول مواعيد ذلك اليوم', arr: 'الوصول', nextDay: 'اليوم الموالي',
    page: 'جدول المواعيد الكامل', pageDesc: 'كل المواعيد والمحطات على فاستامور', tickets: 'التذاكر', check: 'كل المواعيد في صفحة الجدول عندنا. قد تتغير في الأعياد، فتأكد من تذكرتك.' },
  fr: { head: (a, b, n, m) => `De ${a} à ${b}, il y a environ ${n} ${m === 'train' ? 'trains' : 'bus'} par jour.`, next: 'Prochains départs', first: 'Premiers départs ce jour-là', arr: 'arrivée', nextDay: 'lendemain',
    page: 'Horaires complets', pageDesc: 'Tous les départs et les gares sur Fastamor', tickets: 'Billets', check: 'Tous les horaires sont sur notre page. Ils peuvent changer les jours fériés : vérifiez votre billet.' },
  es: { head: (a, b, n, m) => `De ${a} a ${b} hay unos ${n} ${m === 'train' ? 'trenes' : 'autobuses'} al día.`, next: 'Próximas salidas', first: 'Primeras salidas de ese día', arr: 'llega', nextDay: 'día siguiente',
    page: 'Horario completo', pageDesc: 'Todas las salidas y estaciones en Fastamor', tickets: 'Billetes', check: 'Todos los horarios están en nuestra página. Pueden cambiar en festivos: comprueba tu billete.' },
  de: { head: (a, b, n, m) => `Von ${a} nach ${b} fahren etwa ${n} ${m === 'train' ? 'Züge' : 'Busse'} am Tag.`, next: 'Nächste Abfahrten', first: 'Erste Abfahrten an dem Tag', arr: 'an', nextDay: 'Folgetag',
    page: 'Ganzer Fahrplan', pageDesc: 'Alle Abfahrten und Stationen bei Fastamor', tickets: 'Tickets', check: 'Alle Zeiten stehen auf unserer Fahrplanseite. An Feiertagen kann sich etwas ändern, prüfe dein Ticket.' },
};
const SHOP: Record<string, string> = {
  CTM: 'https://www.ctm.ma/', Supratours: 'https://www.supratours.ma/', ONCF: 'https://www.oncf-voyages.ma/',
  Avanza: 'https://www.avanzabus.com/', ALSA: 'https://www.alsa.com/', Comes: 'https://www.tgcomes.es/', Socibus: 'https://socibusventas.es/es/es', Interbus: 'https://grupointerbus.com/',
};

/** Clock time where the route is, as "HH:MM", today's date there and the weekday (0 = Sunday). */
function localNow(tz = 'Africa/Casablanca', now = new Date()) {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const p = Object.fromEntries(f.formatToParts(now).map(x => [x.type, x.value]));
  const day = `${p.year}-${p.month}-${p.day}`;
  return { time: `${p.hour}:${p.minute}`, day, wd: new Date(`${day}T12:00:00Z`).getUTCDay() };
}
/** Does a bus with this day code run on that weekday? Holidays are not known here. */
const runs = (code: string | undefined, wd: number) => !code || (code === 'lv' ? wd >= 1 && wd <= 5 : code === 'ls' ? wd >= 1 : code === 'sdf' ? wd === 0 || wd === 6 : true);

/** Answer from our timetable, or null when we have none for these two cities (English names). */
export function timetableAnswer(aEn: string, bEn: string, from: string, to: string, lang: string, date = '', mode = '') {
  const l = (lang in SAY ? lang : 'en') as L, say = SAY[l];
  const hit = Object.entries(ROUTES).find(([, r]) => (r.from === aEn && r.to === bEn) || (r.from === bEn && r.to === aEn));
  if (!hit || (mode && hit[1].mode !== mode)) return null;
  const [slug, r] = hit, dir = r.from === aEn ? 'go' : 'back';
  // One bus that calls at two stops of a city is listed twice: keep its first boarding.
  const by = r.dedupe?.[dir] || '', seen = new Set<string>();
  const now = localNow(r.tz);
  const later = !!date && date > now.day;
  const wd = later ? new Date(`${date}T12:00:00Z`).getUTCDay() : now.wd;
  const dayRows = (w: number) => {
    seen.clear();
    return r.groups.filter(g => g.dir === dir).flatMap(g => g.rows.filter(x => runs(x[2], w)).map(([d, a]) => ({ d, a, op: g.op })))
      .sort((x, y) => x.d.localeCompare(y.d) || x.a.localeCompare(y.a))
      .filter(x => { const k = `${x.op}|${by === 'a' ? x.a : by === 'd' ? x.d : x.d + x.a}`; return !seen.has(k) && !!seen.add(k); });
  };
  const rows = dayRows(wd);
  if (!rows.length) return null;
  const n = rows.length;
  // After the last bus of the day come the first ones of the next day, on that day's timetable.
  const next = later ? rows : [...rows.filter(x => x.d >= now.time), ...dayRows((wd + 1) % 7)];
  const at = (a: string) => (a.endsWith('+1') ? `${a.slice(0, -2)} ${say.nextDay}` : a);
  // Arabic without brackets: Latin names inside brackets jump around in right-to-left text.
  const shown = next.slice(0, 3).map(x => (l === 'ar' ? `${x.d} مع ${x.op}، ${say.arr} ${at(x.a)}` : `${x.d} (${x.op}, ${say.arr} ${at(x.a)})`));
  const sep = l === 'ar' ? '؛ ' : ', ';
  const ONE: Record<L, string> = {
    en: `From ${from} to ${to} there is one direct ${r.mode === 'train' ? 'train' : 'bus'} a day.`,
    ar: `من ${from} إلى ${to} ${r.mode === 'train' ? 'قطار مباشر واحد' : 'حافلة مباشرة واحدة'} في اليوم.`,
    fr: `De ${from} à ${to}, il y a un seul ${r.mode === 'train' ? 'train' : 'bus'} direct par jour.`,
    es: `De ${from} a ${to} hay un solo ${r.mode === 'train' ? 'tren' : 'autobús'} directo al día.`,
    de: `Von ${from} nach ${to} fährt ein direkter ${r.mode === 'train' ? 'Zug' : 'Bus'} am Tag.`,
  };
  const message = [n === 1 ? ONE[l] : say.head(from, to, n, r.mode), n === 1 ? `${shown[0]}.` : `${later ? say.first : say.next}: ${shown.join(sep)}.`, say.check].join(' ');
  const ops = [...new Set(r.groups.filter(g => g.dir === dir).map(g => g.op))];
  const route = `${from} – ${to}`;
  return {
    message,
    links: [
      { name: `${say.page}: ${route}`, desc: say.pageDesc, url: `${localizedPath(`/travel/${slug}`, isLang(l) ? l : 'en')}#timetable`, icon: 'guide' },
      ...ops.filter(o => SHOP[o]).slice(0, 2).map(o => ({ name: `${say.tickets} ${o}`, desc: route, url: SHOP[o], icon: 'bus' })),
    ],
  };
}
