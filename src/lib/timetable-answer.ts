// Routes with a full timetable on our own page (/travel/<slug>, data in api/_data/trips.json,
// copied to timetables.json): the assistant answers with the next departures and keeps the
// traveller on Fastamor instead of sending them to another site.
import TIMES from './timetables.json';
import { localizedPath, isLang } from './i18n-url';

type L = 'en' | 'ar' | 'fr' | 'es' | 'de';
type Group = { dir: 'go' | 'back'; op: string; rows: [string, string][] };
type Route = { mode: string; from: string; to: string; checked: string; dedupe?: Record<string, string>; groups: Group[] };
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
const SHOP: Record<string, string> = { CTM: 'https://www.ctm.ma/', Supratours: 'https://www.supratours.ma/', ONCF: 'https://www.oncf-voyages.ma/' };

/** Clock time in Morocco now, as "HH:MM", and today's date there. */
function moroccoNow(now = new Date()) {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Casablanca', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const p = Object.fromEntries(f.formatToParts(now).map(x => [x.type, x.value]));
  return { time: `${p.hour}:${p.minute}`, day: `${p.year}-${p.month}-${p.day}` };
}

/** Answer from our timetable, or null when we have none for these two cities (English names). */
export function timetableAnswer(aEn: string, bEn: string, from: string, to: string, lang: string, date = '') {
  const l = (lang in SAY ? lang : 'en') as L, say = SAY[l];
  const hit = Object.entries(ROUTES).find(([, r]) => (r.from === aEn && r.to === bEn) || (r.from === bEn && r.to === aEn));
  if (!hit) return null;
  const [slug, r] = hit, dir = r.from === aEn ? 'go' : 'back';
  // One bus that calls at two stops of a city is listed twice: keep its first boarding.
  const by = r.dedupe?.[dir] || '', seen = new Set<string>();
  const rows = r.groups.filter(g => g.dir === dir).flatMap(g => g.rows.map(([d, a]) => ({ d, a, op: g.op })))
    .sort((x, y) => x.d.localeCompare(y.d) || x.a.localeCompare(y.a))
    .filter(x => { const k = `${x.op}|${by === 'a' ? x.a : by === 'd' ? x.d : x.d + x.a}`; return !seen.has(k) && !!seen.add(k); });
  if (!rows.length) return null;
  const n = rows.length;
  const now = moroccoNow();
  const later = !!date && date > now.day;
  const next = later ? rows : [...rows.filter(x => x.d >= now.time), ...rows.filter(x => x.d < now.time)];
  const at = (a: string) => (a.endsWith('+1') ? `${a.slice(0, -2)} ${say.nextDay}` : a);
  // Arabic without brackets: Latin names inside brackets jump around in right-to-left text.
  const shown = next.slice(0, 3).map(x => (l === 'ar' ? `${x.d} مع ${x.op}، ${say.arr} ${at(x.a)}` : `${x.d} (${x.op}, ${say.arr} ${at(x.a)})`));
  const sep = l === 'ar' ? '؛ ' : ', ';
  const message = [say.head(from, to, n, r.mode), `${later ? say.first : say.next}: ${shown.join(sep)}.`, say.check].join(' ');
  const ops = [...new Set(r.groups.filter(g => g.dir === dir).map(g => g.op))];
  const route = `${from} – ${to}`;
  return {
    message,
    links: [
      { name: `${say.page}: ${route}`, desc: say.pageDesc, url: `${localizedPath(`/travel/${slug}`, isLang(l) ? l : 'en')}#timetable`, icon: 'guide' },
      ...ops.filter(o => SHOP[o]).map(o => ({ name: `${say.tickets} ${o}`, desc: route, url: SHOP[o], icon: 'bus' })),
    ],
  };
}
