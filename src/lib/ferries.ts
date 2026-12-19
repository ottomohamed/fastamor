// Ferry search: turns "Tarifa → Tangier" into a Ferryhopper results page for that
// route and day (all companies, times and prices), plus a short factual answer.
// Port codes and crossing times were read from ferryhopper.com in December 2026.
import { longDate } from './ui-text';

type Names = { en: string; ar: string; fr?: string; es?: string; de?: string };
type Port = { code: string; name: Names; city?: Names; aliases?: string[] };

const TANGIER: Names = { en: 'Tangier', ar: 'طنجة', fr: 'Tanger', es: 'Tánger', de: 'Tanger' };
const PORTS: Port[] = [
  { code: 'PTM', city: TANGIER, name: { en: 'Tangier (city port)', ar: 'طنجة المدينة', fr: 'Tanger Ville', es: 'Tánger Ville', de: 'Tanger (Stadthafen)' }, aliases: ['tanger ville', 'tangier ville', 'tangier city'] },
  { code: 'TNG', city: TANGIER, name: { en: 'Tanger Med', ar: 'طنجة المتوسط' }, aliases: ['tangier med', 'tanger mediterranee', 'طنجة ميد'] },
  { code: 'NDR', name: { en: 'Nador', ar: 'الناظور' }, aliases: ['ناظور', 'الناضور', 'beni ensar', 'بني انصار'] },
  { code: 'AHU', name: { en: 'Al Hoceima', ar: 'الحسيمة', es: 'Alhucemas' }, aliases: ['hoceima', 'الحسيمه'] },
  { code: 'CEU', name: { en: 'Ceuta', ar: 'سبتة' } },
  { code: 'MLN', name: { en: 'Melilla', ar: 'مليلية' } },
  { code: 'TRF', name: { en: 'Tarifa', ar: 'طريفة' }, aliases: ['طارفة', 'طرفة', 'طريفا'] },
  { code: 'ALG', name: { en: 'Algeciras', ar: 'الجزيرة الخضراء', fr: 'Algésiras' }, aliases: ['الخزيرات', 'الجزيرات', 'الخضراء', 'algesiras'] },
  { code: 'GIB', name: { en: 'Gibraltar', ar: 'جبل طارق' } },
  { code: 'MAL', name: { en: 'Malaga', ar: 'مالقة', es: 'Málaga', de: 'Málaga' }, aliases: ['مالاغا', 'ملقة'] },
  { code: 'LEI', name: { en: 'Almeria', ar: 'ألميريا', es: 'Almería', de: 'Almería' }, aliases: ['المرية', 'الميرية'] },
  { code: 'MOT', name: { en: 'Motril', ar: 'موتريل' } },
  { code: 'BRC', name: { en: 'Barcelona', ar: 'برشلونة', fr: 'Barcelone' } },
  { code: 'VAL', name: { en: 'Valencia', ar: 'فالنسيا', fr: 'Valence' }, aliases: ['بلنسية'] },
  { code: 'DEN', name: { en: 'Denia', ar: 'دانية', es: 'Dénia', de: 'Dénia' } },
  { code: 'PAL', name: { en: 'Palma de Mallorca', ar: 'بالما دي مايوركا', fr: 'Palma de Majorque' }, aliases: ['palma', 'mallorca', 'majorca', 'majorque', 'مايوركا', 'بالما', 'ميورقة'] },
  { code: 'IBZ', name: { en: 'Ibiza', ar: 'إيبيزا' }, aliases: ['eivissa', 'يابسة'] },
  { code: 'FOR', name: { en: 'Formentera', ar: 'فورمينتيرا' } },
  { code: 'MAH', name: { en: 'Mahón (Menorca)', ar: 'ماهون (مينورقة)' }, aliases: ['mahon', 'menorca', 'minorca', 'minorque', 'مينورقة'] },
  { code: 'MRS', name: { en: 'Marseille', ar: 'مرسيليا', es: 'Marsella' }, aliases: ['marseilles', 'مارسيليا'] },
  { code: 'SET', name: { en: 'Sète', ar: 'سيت' }, aliases: ['sete'] },
  { code: 'GOA', name: { en: 'Genoa', ar: 'جنوة', fr: 'Gênes', es: 'Génova', de: 'Genua' }, aliases: ['genova', 'genes'] },
  { code: 'CIV', name: { en: 'Civitavecchia (Rome)', ar: 'تشيفيتافيكيا (روما)' }, aliases: ['civitavecchia', 'rome', 'roma', 'rom', 'روما'] },
  { code: 'TUN', name: { en: 'Tunis', ar: 'تونس', es: 'Túnez' }, aliases: ['la goulette', 'حلق الوادي'] },
  { code: 'DZALG', name: { en: 'Algiers', ar: 'الجزائر العاصمة', fr: 'Alger', es: 'Argel', de: 'Algier' }, aliases: ['الجزائر'] },
  { code: 'BJA', name: { en: 'Béjaïa', ar: 'بجاية' }, aliases: ['bejaia', 'bougie'] },
  { code: 'PIR', name: { en: 'Athens (Piraeus)', ar: 'أثينا (بيرايوس)', fr: 'Athènes (Le Pirée)', es: 'Atenas (El Pireo)', de: 'Athen (Piräus)' }, aliases: ['piraeus', 'athens', 'athenes', 'atenas', 'athen', 'اثينا', 'بيرايوس'] },
  { code: 'JTR', name: { en: 'Santorini', ar: 'سانتوريني', fr: 'Santorin', de: 'Santorin' }, aliases: ['thira'] },
];

// Both directions. Hours: typical for the short crossings, shortest listed for the long ones.
// months: the line only sails from month m1 to month m2. pause: suspended between two dates.
// rare: a few sailings a week at most. alt: the line to propose instead (Europe first, like the keys).
// Checked on ferryhopper.com, marokkofaehre.de and shippax.com on 19 December 2026.
type Route = { h?: number; by?: string[]; months?: [number, number]; pause?: [string, string]; rare?: boolean; alt?: string };
const ROUTES: Record<string, Route> = {
  'TRF-PTM': { h: 1, by: ['Baleària', 'AML'] },
  'ALG-TNG': { h: 1.5, by: ['Baleària', 'DFDS', 'AML'] },
  'ALG-CEU': { h: 1, by: ['Baleària', 'DFDS'] },
  'GIB-TNG': { h: 1.5, by: ['DFDS'], rare: true, alt: 'ALG-TNG' },
  'LEI-NDR': { h: 7, by: ['Baleària', 'GNV'] },
  'MOT-NDR': { h: 5, months: [7, 9], alt: 'LEI-NDR' }, 'MOT-AHU': { h: 5, months: [6, 9], alt: 'LEI-NDR' }, 'MOT-MLN': { h: 5 }, 'LEI-MLN': { h: 6 },
  'MAL-MLN': { h: 6, by: ['Baleària'] },
  'BRC-TNG': { h: 31, by: ['GNV'] }, 'BRC-NDR': { h: 24, by: ['GNV'] },
  'SET-TNG': { h: 31, by: ['GNV'] }, 'SET-NDR': { h: 38, by: ['GNV'] },
  'GOA-TNG': { h: 40, by: ['GNV'] }, 'CIV-TNG': { h: 56, by: ['GNV'], months: [6, 8], alt: 'GOA-TNG' },
  'MRS-TNG': { h: 41, by: ['La Méridionale'], pause: ['2026-09-15', '2027-06-15'], alt: 'SET-TNG' },
  'MRS-TUN': { h: 21, by: ['CTN', 'Corsica Linea'] }, 'MRS-DZALG': { h: 21, by: ['Corsica Linea'] }, 'MRS-BJA': { h: 23, by: ['Corsica Linea'] },
  'BRC-PAL': { h: 7, by: ['Baleària', 'Trasmed', 'GNV'] }, 'VAL-PAL': { h: 7, by: ['Baleària', 'Trasmed', 'GNV'] }, 'DEN-PAL': { h: 5, by: ['Baleària'] },
  'BRC-IBZ': { h: 8, by: ['Baleària', 'Trasmed', 'GNV'] }, 'VAL-IBZ': { h: 4, by: ['Baleària', 'Trasmed', 'GNV'] }, 'DEN-IBZ': { h: 2, by: ['Baleària'] },
  'PAL-IBZ': { h: 2, by: ['Baleària', 'Trasmed'] },
  'IBZ-FOR': {}, 'FOR-PAL': {}, 'MAH-PAL': {}, 'PIR-JTR': {},
};

/** Lower case, no accents or Arabic vowel marks, one spelling for alef and ta marbuta. */
export const plain = (s: string) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064B-\u0652\u0640]/g, '')
  .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

const INDEX = PORTS.flatMap(p => [...Object.values(p.name), ...(p.aliases || [])].map(a => [plain(a), p] as const))
  .sort((a, b) => b[0].length - a[0].length);
const byCode = (code: string) => PORTS.find(p => p.code === code)!;

function findPort(text: string): Port | 'tangier' | undefined {
  const q = ` ${plain(text)} `;
  const hit = INDEX.find(([a]) => q.includes(` ${a} `));
  if (hit) return hit[1];
  return Object.values(TANGIER).some(t => q.includes(` ${plain(t)} `)) ? 'tangier' : undefined;
}

const label = (n: Names, lang: string) => n[lang as keyof Names] || n.en;

function hours(h: number, lang: string): string {
  if (lang === 'ar') return h === 1 ? 'ساعة واحدة' : h === 1.5 ? 'ساعة ونصف' : h === 2 ? 'ساعتين' : h <= 10 ? `${h} ساعات` : `${h} ساعة`;
  const n = String(h).replace('.', lang === 'en' ? '.' : ',');
  if (lang === 'de') return `${n} ${h === 1 ? 'Stunde' : 'Stunden'}`;
  if (lang === 'fr') return h === 1.5 ? '1 h 30' : `${n} h`;
  if (lang === 'es') return `${n} ${h === 1 ? 'hora' : 'horas'}`;
  return `${n} ${h === 1 ? 'hour' : 'hours'}`;
}
const AND: Record<string, string> = { en: ' and ', ar: ' و', fr: ' et ', es: ' y ', de: ' und ' };
const list = (xs: string[], lang: string) => xs.length < 2 ? xs[0] : xs.slice(0, -1).join(lang === 'ar' ? '، ' : ', ') + (AND[lang] || AND.en) + xs[xs.length - 1];

const SAY: Record<string, { ferry: (a: string, b: string) => string; time: (t: string, long: boolean) => string; by: (c: string) => string; open: (d: string) => string; unknown: string }> = {
  en: { ferry: (a, b) => `Ferry from ${a} to ${b}`, time: (t, l) => l ? `crossing from ${t}` : `about ${t}`, by: c => `with ${c}`, open: d => `Open the link to see ${d ? `the departures on ${d}` : 'departures'} and prices, and to book.`,
    unknown: 'I don’t have a direct ferry on file for this route. Check here which crossings run, with times and prices.' },
  ar: { ferry: (a, b) => `باخرة من ${a} إلى ${b}`, time: (t, l) => l ? `مدة العبور ابتداءً من ${t}` : `مدة العبور حوالي ${t}`, by: c => `مع ${c}`, open: d => `افتح الرابط لترى ${d ? `مواعيد يوم ${d}` : 'المواعيد'} والأسعار وتحجز.`,
    unknown: 'لا يوجد لدي خط بحري مباشر مسجل بين هاتين المدينتين. تحقق هنا من الخطوط المتاحة ومواعيدها وأسعارها.' },
  fr: { ferry: (a, b) => `Ferry ${/^[AEIOUÉÈÎÔ]/i.test(a) ? 'd’' : 'de '}${a} à ${b}`, time: (t, l) => l ? `traversée à partir de ${t}` : `environ ${t} de traversée`, by: c => `avec ${c}`, open: d => `Ouvrez le lien pour voir les départs${d ? ` du ${d}` : ''} et les prix, et réserver.`,
    unknown: 'Je n’ai pas de ligne directe enregistrée pour ce trajet. Vérifiez ici les traversées disponibles, avec horaires et prix.' },
  es: { ferry: (a, b) => `Ferri de ${a} a ${b}`, time: (t, l) => l ? `travesía desde ${t}` : `unas ${t} de travesía`.replace('unas 1 hora', 'una hora'), by: c => `con ${c}`, open: d => `Abre el enlace para ver las salidas${d ? ` del ${d}` : ''} y los precios, y reservar.`,
    unknown: 'No tengo registrada una línea directa para este trayecto. Consulta aquí qué travesías hay, con horarios y precios.' },
  de: { ferry: (a, b) => `Fähre von ${a} nach ${b}`, time: (t, l) => l ? `Überfahrt ab ${t}` : `etwa ${t} Überfahrt`, by: c => `mit ${c}`, open: d => `Über den Link siehst du die Abfahrten${d ? ` am ${d}` : ''} und Preise und kannst buchen.`,
    unknown: 'Für diese Strecke habe ich keine direkte Fähre gespeichert. Hier siehst du, welche Überfahrten es gibt, mit Zeiten und Preisen.' },
};

// When a line does not sail on the traveller's date, say so first and give the nearest one that does.
const NOTE: Record<string, { season: (r: string, a: string, b: string) => string; summer: (a: string, b: string) => string; pause: (r: string, a: string, b: string) => string; rare: string; alt: (r: string) => string }> = {
  en: { season: (r, a, b) => `The ${r} ferry only sails in summer, from ${a} to ${b}, so there are no sailings in that period.`, summer: (a, b) => `This line only sails from about ${a} to ${b}, so check that your day is on sale.`, pause: (r, a, b) => `The ${r} ferry is suspended from ${a} to ${b}.`, rare: 'It only sails one or two days a week, and not all year.', alt: r => `The nearest alternative is ${r}` },
  ar: { season: (r, a, b) => `باخرة ${r} تعمل في الصيف فقط، من ${a} إلى ${b}، فلا توجد رحلات في هذه الفترة.`, summer: (a, b) => `هذا الخط يعمل تقريباً من ${a} إلى ${b} فقط، فتأكد أن يومك معروض للبيع.`, pause: (r, a, b) => `باخرة ${r} متوقفة من ${a} إلى ${b}.`, rare: 'تعمل يوماً أو يومين في الأسبوع فقط، وليس طوال السنة.', alt: r => `أقرب بديل هو ${r}` },
  fr: { season: (r, a, b) => `Le ferry ${r} ne circule qu’en été, de ${a} à ${b} : pas de départ à cette période.`, summer: (a, b) => `Cette ligne ne circule que de ${a} à ${b} environ : vérifiez que votre jour est en vente.`, pause: (r, a, b) => `Le ferry ${r} est suspendu du ${a} au ${b}.`, rare: 'Il ne part qu’un ou deux jours par semaine, et pas toute l’année.', alt: r => `L’alternative la plus proche est ${r}` },
  es: { season: (r, a, b) => `El ferri ${r} solo navega en verano, de ${a} a ${b}, así que no hay salidas en ese periodo.`, summer: (a, b) => `Esta línea solo navega de ${a} a ${b} aproximadamente: comprueba que tu día está a la venta.`, pause: (r, a, b) => `El ferri ${r} está suspendido del ${a} al ${b}.`, rare: 'Solo sale uno o dos días por semana, y no todo el año.', alt: r => `La alternativa más cercana es ${r}` },
  de: { season: (r, a, b) => `Die Fähre ${r} fährt nur im Sommer, von ${a} bis ${b}, also nicht in diesem Zeitraum.`, summer: (a, b) => `Diese Linie fährt nur etwa von ${a} bis ${b}. Prüfe, ob dein Tag buchbar ist.`, pause: (r, a, b) => `Die Fähre ${r} ist vom ${a} bis zum ${b} eingestellt.`, rare: 'Sie fährt nur an ein bis zwei Tagen pro Woche und nicht das ganze Jahr.', alt: r => `Die nächste Alternative ist ${r}` },
};
const monthName = (m: number, l: string) => new Date(Date.UTC(2026, m - 1, 15)).toLocaleDateString(l === 'ar' ? 'ar-MA' : l, { month: 'long', timeZone: 'UTC' });
const dayName = (d: string, l: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString(l === 'ar' ? 'ar-MA-u-nu-latn' : l === 'en' ? 'en-GB' : l, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export type FerryAnswer = { codes?: [string, string]; alt?: { url: string; route: string }; known: boolean; url: string; route: string; message: string; dest?: { name: string; city: string; checkin?: string } };

export function ferrySearch(from: string, to: string, date: string, lang: string): FerryAnswer {
  const l = SAY[lang] ? lang : 'en';
  const say = SAY[l];
  const site = `https://www.ferryhopper.com/${l === 'ar' ? 'en' : l}/`;
  let a = findPort(from), b = findPort(to);
  // "Tangier" means the city port for Tarifa, and Tanger Med for every other line.
  const tangier = (other: typeof a) => byCode(other && other !== 'tangier' && other.code === 'TRF' ? 'PTM' : 'TNG');
  if (a === 'tangier') a = tangier(b);
  if (b === 'tangier') b = tangier(a);
  const pa = a as Port | undefined, pb = b as Port | undefined;

  const tomorrow = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
  const today = new Date().toISOString().slice(0, 10);
  const given = /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= today ? date : '';
  // Only a month ("2027-01"): open on its first day.
  const month = !given && /^\d{4}-\d{2}/.test(date) && `${date.slice(0, 7)}-01` > today ? `${date.slice(0, 7)}-01` : '';
  const nameA = pa ? label(pa.name, l) : from, nameB = pb ? label(pb.name, l) : to;
  const dest = pb ? { name: label(pb.city || pb.name, l), city: (pb.city || pb.name).en.replace(/\s*\(.*\)/, ''), checkin: given || undefined } : undefined;
  const info = pa && pb && (ROUTES[`${pa.code}-${pb.code}`] || ROUTES[`${pb.code}-${pa.code}`]);
  if (!pa || !pb || !info) return { known: false, url: site, route: `${nameA} – ${nameB}`, message: say.unknown, dest };

  const factsOf = (r: Route) => [r.h && say.time(hours(r.h, l), r.h >= 4), r.by && say.by(list(r.by, l))].filter(Boolean).join(l === 'ar' ? '، ' : ', ');
  const when = given || month || today;
  const link = (x: Port, y: Port) => `${site}booking/results?itinerary=${x.code},${y.code}&dates=${(given || month || tomorrow).replace(/-/g, '')}`;
  const route = `${nameA} – ${nameB}`, note = NOTE[l];
  const stopped = !!info.pause && when >= info.pause[0] && when < info.pause[1];
  const m = +when.slice(5, 7), closed = !!info.months && (m < info.months[0] || m > info.months[1]);
  const other = info.alt ? info.alt.split('-').map(byCode) : null;
  if (other && !ROUTES[`${pa.code}-${pb.code}`]) other.reverse(); // same direction as the traveller
  const alt = other ? { url: link(other[0], other[1]), route: `${label(other[0].name, l)} – ${label(other[1].name, l)}` } : undefined;
  const opening = say.open(given ? longDate(given, l) : '');

  if ((stopped || closed) && alt) {
    const why = stopped ? note.pause(route, dayName(info.pause![0], l), dayName(info.pause![1], l)) : note.season(route, monthName(info.months![0], l), monthName(info.months![1], l));
    const facts = factsOf(ROUTES[info.alt!]);
    return { known: true, codes: [other![0].code, other![1].code], url: alt.url, route: alt.route, dest, message: `${why} ${note.alt(alt.route)}${facts ? `: ${facts}` : ''}. ${opening}` };
  }
  const facts = factsOf(info);
  const extra = info.months ? ` ${note.summer(monthName(info.months[0], l), monthName(info.months[1], l))}` : info.rare ? ` ${note.rare}${alt ? ` ${note.alt(alt.route)}.` : ''}` : '';
  return {
    known: true,
    codes: [pa.code, pb.code],
    url: link(pa, pb),
    route,
    alt: info.rare ? alt : undefined,
    message: `${say.ferry(nameA, nameB)}${facts ? `: ${facts}` : ''}.${extra} ${opening}`,
    dest,
  };
}
