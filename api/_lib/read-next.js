// Hand-picked newer guides linked from pages Google already crawls often,
// so the new articles are found sooner. Titles copied from the live articles.
const T = {
 "morocco-sahara-desert-winter": {
  "en": "Morocco's Sahara Desert in Winter: Merzouga or Chigaga?",
  "ar": "الصحراء في المغرب شتاءً: مرزوقة أم عرق شكاكة؟",
  "fr": "Désert marocain en hiver : Merzouga ou erg Chigaga ?",
  "es": "Desierto de Marruecos en invierno: ¿Merzouga o Chigaga?",
  "de": "Marokkos Wüste im Winter: Merzouga oder Erg Chigaga?"
 },
 "marrakech-day-trips": {
  "de": "Ausflüge ab Marrakesch: Die 8 besten Tagesausflüge"
 },
 "agadir-from-europe-cheap-flights": {
  "en": "Agadir from Europe: Best Time to Fly and Cheaper Flights",
  "ar": "السفر إلى أكادير من أوروبا: أفضل وقت وأرخص الرحلات",
  "fr": "Agadir depuis l'Europe : quand partir et payer moins cher",
  "es": "Agadir desde Europa: cuándo volar y cómo pagar menos",
  "de": "Flüge nach Agadir: beste Reisezeit und günstige Preise"
 },
 "tangier-from-spain-ferry-or-flight": {
  "en": "Tangier from Spain: Ferry or Flight? Routes Compared",
  "ar": "من إسبانيا إلى طنجة: العبّارة أم الطائرة؟",
  "fr": "Tanger depuis l'Espagne : ferry ou avion ?",
  "es": "De España a Tánger: ¿ferry o avión?",
  "de": "Von Spanien nach Tanger: Fähre oder Flug?"
 },
 "nador-rif-from-europe-flights-ferries": {
  "en": "Nador and the Rif from Europe: Flights, Ferries, Timing",
  "ar": "السفر إلى الناظور والريف من أوروبا: رحلات وعبّارات وأسعار",
  "fr": "Nador et le Rif depuis l'Europe : vols, ferries et prix",
  "es": "Nador y el Rif desde Europa: vuelos, ferris y precios",
  "de": "Nador und das Rif: Flüge, Fähren und beste Buchungszeit"
 },
 "travelling-during-ramadan-and-eid-guide": {
  "en": "Travelling During Ramadan and Eid 2027: A Practical Guide",
  "ar": "السفر في رمضان والعيد 2027: دليل عملي للتخطيط",
  "fr": "Voyager pendant le ramadan et l'Aïd 2027 : guide pratique",
  "es": "Viajar en Ramadán y Eid 2027: guía práctica",
  "de": "Reisen im Ramadan und zum Fest 2027: praktischer Ratgeber"
 },
 "how-to-find-cheap-flights": {
  "en": "How to Find Cheap Flights: Search Tactics That Work",
  "ar": "كيف تجد تذاكر طيران رخيصة: طرق بحث فعّالة",
  "fr": "Comment trouver un vol pas cher : la méthode qui marche",
  "es": "Cómo encontrar vuelos baratos: trucos de búsqueda útiles",
  "de": "Günstige Flüge finden: So suchst du richtig"
 },
 "hand-luggage-rules-guide": {
  "en": "Hand Luggage Rules: Sizes, Liquids and Power Banks",
  "ar": "قواعد حقائب اليد: المقاسات والسوائل والشواحن المتنقلة",
  "fr": "Bagage à main : dimensions, liquides et batteries",
  "es": "Equipaje de mano: medidas, líquidos y baterías",
  "de": "Handgepäck-Regeln: Maße, Flüssigkeiten, Powerbanks"
 },
 "travel-insurance-guide": {
  "en": "Travel Insurance Explained: What It Covers, How to Choose",
  "ar": "تأمين السفر: ماذا يغطي وكيف تختار الوثيقة المناسبة",
  "fr": "Assurance voyage : ce qu'elle couvre et comment choisir",
  "es": "Seguro de viaje: qué cubre y cómo elegir el adecuado",
  "de": "Reiseversicherung: Was sie abdeckt und wie du wählst"
 },
 "winter-sun-near-europe": {
  "en": "Winter Sun Near Europe: Canaries, Marrakech, Egypt, Dubai",
  "ar": "شمس الشتاء قرب أوروبا: الكناري ومراكش ومصر ودبي",
  "fr": "Soleil d'hiver près de l'Europe : Canaries, Égypte, Dubaï",
  "es": "Sol de invierno cerca de Europa: Canarias, Egipto y Dubái",
  "de": "Wintersonne nahe Europa: Kanaren, Marokko, Ägypten, Dubai"
 }
};
const GROUPS = {"morocco": ["morocco-sahara-desert-winter", "agadir-from-europe-cheap-flights", "tangier-from-spain-ferry-or-flight", "nador-rif-from-europe-flights-ferries", "travelling-during-ramadan-and-eid-guide", "winter-sun-near-europe", "marrakech-day-trips"], "flights": ["how-to-find-cheap-flights", "hand-luggage-rules-guide", "travel-insurance-guide", "agadir-from-europe-cheap-flights", "tangier-from-spain-ferry-or-flight", "nador-rif-from-europe-flights-ferries"]};
const H = { en: 'Read next', ar: 'اقرأ أيضًا', fr: 'À lire aussi', es: 'Te puede interesar', de: 'Weiterlesen' };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const href = (slug, lang) => (lang === 'en' ? '' : `/${lang}`) + `/article/${slug}`;
export const MOROCCO_RE = /morocc|marrakech|agadir|casablanca|rabat|tangier|fes$|essaouira|dakhla|chefchaouen|merzouga|nador|ouarzazate|oujda|tetouan|al-hoceima|ifrane|meknes|laayoune/;
export function readNextHtml(group, lang, exclude = '') {
  const items = (GROUPS[group] || []).filter(s => s !== exclude && T[s] && T[s][lang]).slice(0, 6);
  if (items.length < 2) return '';
  return `<aside class="read-next"><h2>${H[lang] || H.en}</h2><ul>${items.map(s => `<li><a href="${href(s, lang)}">${esc(T[s][lang])}</a></li>`).join('')}</ul></aside>`;
}
