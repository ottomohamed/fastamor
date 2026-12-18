// Cities we can name ourselves: one line per city, "CODE CC names".
// CODE is the city code (all airports of the city) that gives the fare API the most
// results, CC the country. Names: English first, then other spellings, German name
// marked with "de:", Arabic last. Used to correct a wrong code from the assistant.
import { plain } from './ferries';

const LIST = `
PAR FR Paris|باريس
LON GB London|Londres|Londra|لندن
BRU BE Brussels|Bruxelles|Bruselas|de:Brüssel|بروكسل
AMS NL Amsterdam|أمستردام
MAD ES Madrid|مدريد
BCN ES Barcelona|Barcelone|برشلونة
AGP ES Malaga|مالقة|ملقا
SVQ ES Seville|de:Sevilla|إشبيلية
VLC ES Valencia|فالنسيا|بلنسية
ALC ES Alicante|أليكانتي
BIO ES Bilbao|بلباو
PMI ES Palma de Mallorca|Palma|Mallorca|Majorca|Majorque|مايوركا|بالما دي مايوركا
IBZ ES Ibiza|إيبيزا
LPA ES Gran Canaria|Las Palmas|كناريا الكبرى
MRS FR Marseille|Marsella|مرسيليا
LYS FR Lyon|ليون
NCE FR Nice|Niza|de:Nizza|نيس
TLS FR Toulouse|تولوز
BOD FR Bordeaux|بوردو
NTE FR Nantes|نانت
DUS DE Dusseldorf|de:Düsseldorf|دوسلدورف
FRA DE Frankfurt|Francfort|فرانكفورت
BER DE Berlin|برلين
MUC DE Munich|de:München|ميونخ|ميونيخ
HAM DE Hamburg|هامبورغ
CGN DE Cologne|de:Köln|كولونيا
MIL IT Milan|Milano|de:Mailand|ميلانو
ROM IT Rome|Roma|de:Rom|روما
VCE IT Venice|Venise|Venecia|de:Venedig|البندقية
NAP IT Naples|Napoli|de:Neapel|نابولي
LIS PT Lisbon|Lisbonne|Lisboa|de:Lissabon|لشبونة
OPO PT Porto|Oporto|بورتو
ATH GR Athens|Athènes|Atenas|de:Athen|أثينا
VIE AT Vienna|Vienne|Viena|de:Wien|فيينا
ZRH CH Zurich|de:Zürich|زيورخ
GVA CH Geneva|Genève|Ginebra|de:Genf|جنيف
PRG CZ Prague|Praga|de:Prag|براغ
BUD HU Budapest|بودابست
WAW PL Warsaw|Varsovie|Varsovia|de:Warschau|وارسو
CPH DK Copenhagen|Copenhague|de:Kopenhagen|كوبنهاغن
STO SE Stockholm|Estocolmo|ستوكهولم
OSL NO Oslo|أوسلو
HEL FI Helsinki|هلسنكي
DUB IE Dublin|دبلن
EDI GB Edinburgh|Édimbourg|إدنبرة
MAN GB Manchester|مانشستر
CMN MA Casablanca|الدار البيضاء|كازابلانكا
RAK MA Marrakech|Marrakesh|de:Marrakesch|مراكش
AGA MA Agadir|أكادير|أغادير
NDR MA Nador|الناظور|الناضور
OUD MA Oujda|وجدة
TNG MA Tangier|Tangiers|Tánger|de:Tanger|طنجة
FEZ MA Fes|Fez|Fès|فاس
RBA MA Rabat|الرباط
ESU MA Essaouira|الصويرة
OZZ MA Ouarzazate|ورزازات
AHU MA Al Hoceima|الحسيمة
TTU MA Tetouan|Tétouan|تطوان
BEM MA Beni Mellal|Béni Mellal|بني ملال
ERH MA Errachidia|الرشيدية
VIL EH Dakhla|الداخلة
EUN EH Laayoune|Laâyoune|El Aaiun|العيون
DXB AE Dubai|Dubaï|دبي
AUH AE Abu Dhabi|أبوظبي|أبو ظبي
IST TR Istanbul|Estambul|إسطنبول|اسطنبول
AYT TR Antalya|أنطاليا
CAI EG Cairo|Le Caire|El Cairo|de:Kairo|القاهرة
JED SA Jeddah|Djeddah|Yeda|de:Dschidda|جدة
RUH SA Riyadh|Riyad|de:Riad|الرياض
MED SA Medina|Médine|المدينة المنورة
DOH QA Doha|الدوحة
MCT OM Muscat|Mascate|de:Maskat|مسقط
KWI KW Kuwait City|Kuwait|الكويت
BAH BH Bahrain|Manama|البحرين|المنامة
BEY LB Beirut|Beyrouth|بيروت
AMM JO Amman|عمان الأردن
TUN TN Tunis|Túnez|تونس
ALG DZ Algiers|Alger|Argel|de:Algier|الجزائر العاصمة|الجزائر
DKR SN Dakar|داكار
NYC US New York|New York City|Nueva York|نيويورك
LAX US Los Angeles|لوس أنجلوس
MIA US Miami|ميامي
YMQ CA Montreal|Montréal|مونتريال
YTO CA Toronto|تورونتو
SAO BR Sao Paulo|São Paulo|ساو باولو
RIO BR Rio de Janeiro|Rio|ريو دي جانيرو
BUE AR Buenos Aires|بوينس آيرس
MEX MX Mexico City|Ciudad de México|de:Mexiko-Stadt|مكسيكو سيتي
TYO JP Tokyo|Tokio|de:Tokio|طوكيو
OSA JP Osaka|أوساكا
SEL KR Seoul|Séoul|Seúl|سيول
BKK TH Bangkok|بانكوك
SIN SG Singapore|Singapour|Singapur|de:Singapur|سنغافورة
KUL MY Kuala Lumpur|كوالالمبور
DPS ID Bali|Denpasar|بالي
DEL IN Delhi|New Delhi|دلهي|نيودلهي
BOM IN Mumbai|Bombay|مومباي
`;

export type City = { code: string; country: string; en: string; de: string; ar: string };

const BY_CODE = new Map<string, City>();
const BY_NAME = new Map<string, City>();
for (const line of LIST.trim().split('\n')) {
  const [, code, country, rest] = line.match(/^(\S+) (\S+) (.+)$/)!;
  const names = rest.split('|');
  const en = names[0];
  const city: City = { code, country, en,
    de: names.find(n => n.startsWith('de:'))?.slice(3) || en,
    ar: names.find(n => /[\u0600-\u06FF]/.test(n)) || en };
  BY_CODE.set(code, city);
  for (const n of names) BY_NAME.set(plain(n.replace(/^de:/, '')), city);
}

// Airports of a city that has its own code.
const AIRPORT_TO_CITY: Record<string, string> = { CDG: 'PAR', ORY: 'PAR', BVA: 'PAR', LHR: 'LON', LGW: 'LON', STN: 'LON', LTN: 'LON', CRL: 'BRU', JFK: 'NYC', EWR: 'NYC', LGA: 'NYC', NRT: 'TYO', HND: 'TYO', FCO: 'ROM', CIA: 'ROM', MXP: 'MIL', BGY: 'MIL', LIN: 'MIL', SAW: 'IST', GRU: 'SAO', CGH: 'SAO', VCP: 'SAO', GIG: 'RIO', SDU: 'RIO', ICN: 'SEL', GMP: 'SEL', KIX: 'OSA', ITM: 'OSA', YUL: 'YMQ', YYZ: 'YTO', ARN: 'STO', EZE: 'BUE', AEP: 'BUE' };

const isCode = (v: string) => /^[A-Za-z]{3}$/.test(v.trim());

/** The city behind a code, or behind a name in any of our languages (whole name only: "Venice" is not "Nice"). */
export function knownCity(v?: string): City | undefined {
  if (!v) return undefined;
  const up = v.trim().toUpperCase();
  return (isCode(v) && BY_CODE.get(AIRPORT_TO_CITY[up] || up)) || BY_NAME.get(plain(v)) || BY_NAME.get(plain(v.split(',')[0]));
}

/**
 * Code to search with. The assistant sends a code and the English city name; when the
 * two disagree on a city we know (AGR, Agra, for Agadir) the name is right. A same-name
 * city in another country (Paris, Texas) keeps the code it came with.
 */
export function cityCode(code?: string, name?: string, country?: string): string | undefined {
  const named = BY_NAME.get(plain(name || ''));
  const cc = String(country || '').toUpperCase();
  const same = named && (!cc || cc === named.country || (cc === 'MA' && named.country === 'EH'));
  if (named && same) return named.code;
  const raw = String(code || '').trim();
  if (isCode(raw)) return AIRPORT_TO_CITY[raw.toUpperCase()] || raw.toUpperCase();
  return knownCity(raw)?.code;
}
