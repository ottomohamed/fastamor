// Our own route guides (/travel/<slug>, text in api/_data/trips.json), offered by the
// assistant under a ferry, train or bus answer.
import { localizedPath, isLang } from './i18n-url';

const GUIDES: Record<string, string> = {
  'ferry:TRF-PTM': 'ferry-tarifa-tangier', 'ferry:ALG-TNG': 'ferry-algeciras-tangier', 'ferry:LEI-NDR': 'ferry-almeria-nador',
  'ferry:BRC-TNG': 'ferry-barcelona-tangier', 'ferry:SET-NDR': 'ferry-sete-nador',
  'land:Casablanca-Tangier': 'train-tangier-casablanca', 'land:Marrakech-Tangier': 'train-tangier-marrakech', 'land:Casablanca-Marrakech': 'train-casablanca-marrakech',
  'land:Agadir-Marrakech': 'bus-marrakech-agadir', 'land:Essaouira-Marrakech': 'bus-marrakech-essaouira',
  'land:Laayoune-Agadir': 'bus-laayoune-agadir', 'land:Dakhla-Agadir': 'bus-dakhla-agadir', 'land:Agadir-Casablanca': 'bus-agadir-casablanca',
  'land:Casablanca-Fes': 'train-casablanca-fes', 'land:Tangier-Fes': 'train-tangier-fes', 'land:Nador-Fes': 'train-nador-fes',
  'land:Malaga-Algeciras': 'bus-malaga-algeciras', 'land:Algeciras-Tarifa': 'bus-algeciras-tarifa', 'land:Algeciras-Bilbao': 'bus-algeciras-bilbao',
  'land:Bilbao-Seville': 'bus-bilbao-seville', 'land:Bilbao-Malaga': 'bus-bilbao-malaga', 'land:Bilbao-Cordoba': 'bus-bilbao-cordoba', 'land:Bilbao-Cadiz': 'bus-bilbao-cadiz',
  'land:Madrid-Seville': 'bus-madrid-seville', 'land:Madrid-Cordoba': 'bus-madrid-cordoba', 'land:Madrid-Cadiz': 'bus-madrid-cadiz', 'land:Madrid-Huelva': 'bus-madrid-huelva', 'land:Madrid-Malaga': 'bus-madrid-malaga',
  'land:Badajoz-Merida': 'bus-badajoz-merida',
};
const SAY: Record<string, [string, string]> = {
  en: ['Route guide', 'Stations, check-in, luggage and tips on Fastamor'], ar: ['دليل الخط', 'المحطات ووقت الحضور والأمتعة ونصائح على فاستامور'],
  fr: ['Guide du trajet', 'Gares, enregistrement, bagages et conseils sur Fastamor'], es: ['Guía de la ruta', 'Estaciones, facturación, equipaje y consejos en Fastamor'],
  de: ['Infos zur Strecke', 'Bahnhöfe, Check-in, Gepäck und Tipps bei Fastamor'],
};

/** Link to the guide of a route, in either direction, or nothing. */
export function tripGuide(kind: 'ferry' | 'land', a: string, b: string, route: string, lang: string) {
  const slug = GUIDES[`${kind}:${a}-${b}`] || GUIDES[`${kind}:${b}-${a}`];
  if (!slug) return [];
  const [name, desc] = SAY[lang] || SAY.en;
  return [{ name: `${name}: ${route}`, desc, url: localizedPath(`/travel/${slug}`, isLang(lang) ? lang : 'en'), icon: 'guide' }];
}
