// Ferry, train and bus route guides: /travel and /travel/<slug>, in five languages.
// Text: api/_data/trips.json (researched and reviewed on the date in "checked").
// Rendered by api/route-page.js, which owns the page shell.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { LANGS, urlFor } from './i18n.js';

const SITE = 'https://www.fastamor.com';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let cache = null, guideCache = null;
/** Longer guides on the same pages (Marhaba): sections instead of booking links and tips. */
export async function getGuides() {
  return (guideCache ||= JSON.parse(await readFile(path.join(process.cwd(), 'api/_data/guides.json'), 'utf8')));
}
export async function getTrips() {
  return (cache ||= JSON.parse(await readFile(path.join(process.cwd(), 'api/_data/trips.json'), 'utf8')));
}

const T = {
  en: { read: 'Good to read', facts: 'At a glance', book: 'Times and tickets', free: 'We earn no commission from these links. Times and prices change: the official page has the last word.', tips: 'Practical tips', faq: 'Frequently asked questions', sources: 'Sources', checked: 'Checked on', other: 'Other routes', ask: 'Ask the Fastamor assistant about this trip', q: { ferry: (a, b) => `Ferry from ${a} to ${b}`, train: (a, b) => `Train from ${a} to ${b}`, bus: (a, b) => `Bus from ${a} to ${b}` }, kinds: { ferry: 'Ferries', train: 'Trains', bus: 'Buses' }, hub: 'Ferries, trains and buses to and in Morocco', hubDesc: 'Checked guides to the main ferry lines from Spain and France to Morocco and the main trains and buses between Moroccan cities: duration, companies, stations and tips.' },
  ar: { read: 'اقرأ أيضا', facts: 'الخلاصة', book: 'المواعيد والتذاكر', free: 'لا نربح أي عمولة من هذه الروابط. المواعيد والأسعار تتغير، والمرجع الأخير هو الصفحة الرسمية.', tips: 'نصائح عملية', faq: 'أسئلة شائعة', sources: 'المصادر', checked: 'تاريخ التحقق', other: 'خطوط أخرى', ask: 'اسأل مساعد فاستامور عن هذه الرحلة', q: { ferry: (a, b) => `باخرة من ${a} إلى ${b}`, train: (a, b) => `قطار من ${a} إلى ${b}`, bus: (a, b) => `حافلة من ${a} إلى ${b}` }, kinds: { ferry: 'بواخر', train: 'قطارات', bus: 'حافلات' }, hub: 'بواخر وقطارات وحافلات إلى المغرب وداخله', hubDesc: 'أدلة موثقة لأهم خطوط البواخر من إسبانيا وفرنسا إلى المغرب، وأهم القطارات والحافلات بين المدن المغربية: المدة والشركات والمحطات ونصائح عملية.' },
  fr: { read: 'À lire aussi', facts: 'En bref', book: 'Horaires et billets', free: 'Nous ne touchons aucune commission sur ces liens. Horaires et prix changent : seule la page officielle fait foi.', tips: 'Conseils pratiques', faq: 'Questions fréquentes', sources: 'Sources', checked: 'Vérifié le', other: 'Autres trajets', ask: 'Posez vos questions à l’assistant Fastamor', q: { ferry: (a, b) => `Ferry de ${a} à ${b}`, train: (a, b) => `Train de ${a} à ${b}`, bus: (a, b) => `Bus de ${a} à ${b}` }, kinds: { ferry: 'Ferries', train: 'Trains', bus: 'Bus' }, hub: 'Ferries, trains et bus vers et dans le Maroc', hubDesc: 'Guides vérifiés des principaux ferries d’Espagne et de France vers le Maroc, et des trains et bus entre les villes marocaines : durée, compagnies, gares, conseils.' },
  es: { read: 'Lee también', facts: 'De un vistazo', book: 'Horarios y billetes', free: 'No ganamos comisión con estos enlaces. Los horarios y precios cambian: manda la página oficial.', tips: 'Consejos prácticos', faq: 'Preguntas frecuentes', sources: 'Fuentes', checked: 'Comprobado el', other: 'Otras rutas', ask: 'Pregunta al asistente de Fastamor por este viaje', q: { ferry: (a, b) => `Ferry de ${a} a ${b}`, train: (a, b) => `Tren de ${a} a ${b}`, bus: (a, b) => `Autobús de ${a} a ${b}` }, kinds: { ferry: 'Ferris', train: 'Trenes', bus: 'Autobuses' }, hub: 'Ferris, trenes y autobuses a Marruecos y dentro del país', hubDesc: 'Guías comprobadas de los principales ferris de España y Francia a Marruecos y de los trenes y autobuses entre ciudades marroquíes: duración, compañías y consejos.' },
  de: { read: 'Auch interessant', facts: 'Auf einen Blick', book: 'Zeiten und Tickets', free: 'Für diese Links bekommen wir keine Provision. Zeiten und Preise ändern sich: Es gilt die offizielle Seite.', tips: 'Praktische Tipps', faq: 'Häufige Fragen', sources: 'Quellen', checked: 'Geprüft am', other: 'Weitere Strecken', ask: 'Frag den Fastamor-Assistenten zu dieser Reise', q: { ferry: (a, b) => `Fähre von ${a} nach ${b}`, train: (a, b) => `Zug von ${a} nach ${b}`, bus: (a, b) => `Bus von ${a} nach ${b}` }, kinds: { ferry: 'Fähren', train: 'Züge', bus: 'Busse' }, hub: 'Fähren, Züge und Busse nach und in Marokko', hubDesc: 'Geprüfte Infos zu den wichtigsten Fähren von Spanien und Frankreich nach Marokko und zu Zügen und Bussen zwischen marokkanischen Städten: Dauer, Anbieter, Tipps.' },
};
const LOCALE = { en: 'en-GB', ar: 'ar-MA-u-nu-latn', fr: 'fr-FR', es: 'es-ES', de: 'de-DE' };
const day = (iso, lang) => new Date(`${iso}T12:00:00Z`).toLocaleDateString(LOCALE[lang], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const name = (r, lang) => `${r.from[lang]} ${lang === 'ar' ? '←' : '→'} ${r.to[lang]}`;
const alternates = p => [...LANGS.map(l => ({ hreflang: l, href: SITE + urlFor(p, l) })), { hreflang: 'x-default', href: SITE + p }];
const nav = (p, lang) => `<nav><a href="${urlFor('/', lang)}">Fastamor</a><a href="${urlFor('/travel', lang)}">${esc(T[lang].hub)}</a>` +
  LANGS.filter(l => l !== lang).map(l => `<a href="${urlFor(p, l)}" hreflang="${l}">${l.toUpperCase()}</a>`).join('') + `</nav>`;

const guideLinks = (guides, lang) => `<div class="grid">${Object.entries(guides).map(([s, g]) => `<a href="${urlFor(`/travel/${s}`, lang)}">${esc(g.content[lang].title)}</a>`).join('')}</div>`;
const faqHtml = (c, t) => `<h2>${t.faq}</h2>${c.faq.map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}`;
const factsHtml = (c, t) => `<h2>${t.facts}</h2><table class="facts"><tbody>${c.facts.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table>`;
const sourcesHtml = (r, t) => `<h2>${t.sources}</h2><p class="note">${r.sources.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener nofollow">${esc(s.name)}</a>`).join(' · ')}</p>`;
const checkedHtml = (r, t, lang) => `<p class="note">${t.checked} <time datetime="${r.checked}">${esc(day(r.checked, lang))}</time></p>`;
// Timetable: trips.json "schedule" = { checked, groups: [{ dir: go|back, op, note?, rows: [[dep, arr, [keys]]] }] }.
const TT = {
  en: { h: 'Timetable', dep: 'Departs', arr: 'Arrives', op: 'Company', info: 'Details', next: 'next day', seen: 'Times seen on', warn: 'Times can change on public holidays, in Ramadan and in summer. Check your ticket before you travel.', old: 'older timetable, confirm with the company', notdaily: 'not every day of the week' },
  ar: { h: 'جدول المواعيد', dep: 'الانطلاق', arr: 'الوصول', op: 'الشركة', info: 'تفاصيل', next: 'اليوم الموالي', seen: 'مواعيد اطلعنا عليها يوم', warn: 'قد تتغير المواعيد في الأعياد ورمضان والصيف. تأكد من تذكرتك قبل السفر.', old: 'جدول أقدم، تأكد من الشركة', notdaily: 'ليس كل أيام الأسبوع' },
  fr: { h: 'Horaires', dep: 'Départ', arr: 'Arrivée', op: 'Compagnie', info: 'Détails', next: 'lendemain', seen: 'Horaires relevés le', warn: 'Les horaires peuvent changer les jours fériés, pendant le ramadan et en été. Vérifiez votre billet avant de partir.', old: 'horaire plus ancien, à confirmer', notdaily: 'pas tous les jours' },
  es: { h: 'Horarios', dep: 'Salida', arr: 'Llegada', op: 'Compañía', info: 'Detalles', next: 'día siguiente', seen: 'Horarios consultados el', warn: 'Los horarios pueden cambiar en festivos, en Ramadán y en verano. Comprueba tu billete antes de viajar.', old: 'horario más antiguo, confírmalo', notdaily: 'no todos los días' },
  de: { h: 'Fahrplan', dep: 'Abfahrt', arr: 'Ankunft', op: 'Firma', info: 'Details', next: 'Folgetag', seen: 'Zeiten abgerufen am', warn: 'An Feiertagen, im Ramadan und im Sommer können sich die Zeiten ändern. Prüfe vor der Reise dein Ticket.', old: 'älterer Fahrplan, bitte bestätigen', notdaily: 'nicht täglich' },
};
const KEYS = {
  laayoune: { en: 'Laayoune, 200 Rue Makka', ar: 'العيون، 200 شارع مكة', fr: 'Laâyoune, 200 rue Makka', es: 'El Aaiún, 200 Rue Makka', de: 'Laayoune, 200 Rue Makka' },
  port: { en: 'Laayoune Port', ar: 'ميناء العيون', fr: 'Laâyoune Port', es: 'Puerto de El Aaiún', de: 'Laayoune Hafen' },
  maarif: { en: 'Casablanca Maarif', ar: 'الدار البيضاء المعاريف', fr: 'Casablanca Maârif', es: 'Casablanca Maarif', de: 'Casablanca Maarif' },
  far: { en: 'Casablanca FAR', ar: 'الدار البيضاء شارع FAR', fr: 'Casablanca FAR', es: 'Casablanca FAR', de: 'Casablanca FAR' },
  ainsebaa: { en: 'Casablanca Ain Sebaa', ar: 'الدار البيضاء عين السبع', fr: 'Casablanca Aïn Sebaâ', es: 'Casablanca Ain Sebaa', de: 'Casablanca Ain Sebaa' },
  premium: { en: 'Premium', ar: 'بريميوم', fr: 'Premium', es: 'Premium', de: 'Premium' },
  boraq: { en: 'Al Boraq', ar: 'البراق', fr: 'Al Boraq', es: 'Al Boraq', de: 'Al Boraq' },
  atlas: { en: 'Al Atlas', ar: 'الأطلس', fr: 'Al Atlas', es: 'Al Atlas', de: 'Al Atlas' },
  tnr: { en: 'TNR', ar: 'قطار TNR', fr: 'TNR', es: 'TNR', de: 'TNR' },
  direct: { en: 'direct', ar: 'مباشر', fr: 'direct', es: 'directo', de: 'direkt' },
  change: { en: 'with a change', ar: 'مع تغيير القطار', fr: 'avec correspondance', es: 'con transbordo', de: 'mit Umstieg' },
  kenitra: { en: 'change at Kenitra', ar: 'تغيير في القنيطرة', fr: 'correspondance à Kénitra', es: 'transbordo en Kenitra', de: 'Umstieg in Kenitra' },
  casa: { en: 'change at Casa Voyageurs', ar: 'تغيير في الدار البيضاء المسافرين', fr: 'correspondance à Casa Voyageurs', es: 'transbordo en Casa Voyageurs', de: 'Umstieg in Casa Voyageurs' },
  lv: { en: 'Mon–Fri, not holidays', ar: 'من الإثنين إلى الجمعة، ما عدا العطل', fr: 'lun–ven, sauf fériés', es: 'lunes a viernes laborables', de: 'Mo–Fr, nicht an Feiertagen' },
  ls: { en: 'Mon–Sat, not holidays', ar: 'من الإثنين إلى السبت، ما عدا العطل', fr: 'lun–sam, sauf fériés', es: 'lunes a sábado laborables', de: 'Mo–Sa, nicht an Feiertagen' },
  sdf: { en: 'Sat, Sun and holidays', ar: 'السبت والأحد والعطل', fr: 'sam, dim et fériés', es: 'sábados, domingos y festivos', de: 'Sa, So und Feiertage' },
  tocadiz: { en: 'continues to Cádiz', ar: 'تكمل إلى قادس', fr: 'continue vers Cadix', es: 'continúa a Cádiz', de: 'fährt weiter nach Cádiz' },
  coast: { en: 'stops in many towns', ar: 'تتوقف في بلدات كثيرة', fr: 'dessert de nombreuses villes', es: 'para en muchos pueblos', de: 'hält in vielen Orten' },
  rabat: { en: 'change at Rabat Agdal', ar: 'تغيير في الرباط أكدال', fr: 'correspondance à Rabat Agdal', es: 'transbordo en Rabat Agdal', de: 'Umstieg in Rabat Agdal' },
};
const OPS = { ar: { Supratours: 'سوبراتور', ONCF: 'ONCF', CTM: 'CTM' } };
function scheduleHtml(r, lang) {
  const sc = r.schedule; if (!sc?.groups?.length) return '';
  const t = TT[lang];
  const side = d => d === 'go' ? name(r, lang) : `${r.to[lang]} ${lang === 'ar' ? '←' : '→'} ${r.from[lang]}`;
  const time = x => x.endsWith('+1') ? `${x.slice(0, -2)} <small>(+1 ${esc(t.next)})</small>` : x;
  return `<h2 id="timetable">${t.h}</h2><p class="note">${t.seen} <time datetime="${sc.checked}">${esc(day(sc.checked, lang))}</time>. ${esc(t.warn)}</p>` +
    ['go', 'back'].map(d => {
      const rows = sc.groups.filter(g => g.dir === d).flatMap(g => g.rows.map(([a, b, k = []]) => ({ a, b, op: OPS[lang]?.[g.op] || g.op, info: [...k.map(x => KEYS[x]?.[lang] || ''), g.note ? t[g.note] : ''].filter(Boolean).join(lang === 'ar' ? '، ' : ', ') })))
        .sort((x, y) => x.a.localeCompare(y.a) || x.b.localeCompare(y.b));
      if (!rows.length) return '';
      return `<h3>${esc(side(d))}</h3><div class="tt-wrap"><table class="tt"><thead><tr><th>${t.dep}</th><th>${t.arr}</th><th>${t.op}</th><th>${t.info}</th></tr></thead><tbody>` +
        rows.map(x => `<tr><td dir="ltr">${x.a}</td><td dir="ltr">${time(x.b)}</td><td>${esc(x.op)}</td><td>${esc(x.info)}</td></tr>`).join('') + `</tbody></table></div>`;
    }).join('');
}

function structured(c, url, lang) {
  const t = T[lang];
  return [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Fastamor', SITE + urlFor('/', lang)], [t.hub, SITE + urlFor('/travel', lang)], [c.title, url]].map(([n, item], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item })) },
    { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: lang, mainEntity: c.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
  ];
}

async function guidePage(slug, g, lang) {
  const t = T[lang], c = g.content[lang], p = `/travel/${slug}`, url = SITE + urlFor(p, lang);
  const ferries = Object.entries(await getTrips()).filter(([, r]) => r.mode === 'ferry');
  const body = `<div class="rp">${nav(p, lang)}<h1>${esc(c.title)}</h1>` + c.intro.map(x => `<p>${esc(x)}</p>`).join('') + checkedHtml(g, t, lang) + factsHtml(c, t) +
    c.sections.map(s => `<h2>${esc(s.h)}</h2>${(s.p || []).map(x => `<p>${esc(x)}</p>`).join('')}${s.ul?.length ? `<ul>${s.ul.map(x => `<li>${esc(x).replace(/\b(\d{10,14})\b/g, '<a href="tel:$1" dir="ltr">$1</a>')}</li>`).join('')}</ul>` : ''}`).join('') +
    faqHtml(c, t) + `<h2>${t.kinds.ferry}</h2><div class="grid">${ferries.map(([s, r]) => `<a href="${urlFor(`/travel/${s}`, lang)}">${esc(name(r, lang))}</a>`).join('')}</div>` +
    `<p><a class="cta ai" href="${urlFor('/', lang)}">${t.ask}</a></p>${sourcesHtml(g, t)}</div>`;
  return { lang, title: c.title, description: c.description, url, alternates: alternates(p), jsonLd: structured(c, url, lang), body };
}

/** Arguments for the page shell, or null when the route does not exist. */
export async function tripPage(slug, lang) {
  const guides = await getGuides();
  if (Object.hasOwn(guides, slug)) return guidePage(slug, guides[slug], lang);
  const trips = await getTrips(), r = Object.hasOwn(trips, slug) ? trips[slug] : null;
  if (!r) return null;
  const t = T[lang], c = r.content[lang], p = `/travel/${slug}`, url = SITE + urlFor(p, lang);
  // Same kind of trip first, then the rest.
  const others = Object.entries(trips).filter(([s]) => s !== slug).sort((a, b) => (b[1].mode === r.mode) - (a[1].mode === r.mode));
  const body = `<div class="rp">${nav(p, lang)}<h1>${esc(c.title)}</h1>` + c.intro.map(x => `<p>${esc(x)}</p>`).join('') +
    checkedHtml(r, t, lang) + factsHtml(c, t) + scheduleHtml(r, lang) +
    `<h2>${t.book}</h2><ul class="links">${r.links.map(l => `<li><a class="btn" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.name)}</a>${l.note?.[lang] ? ` <span>${esc(l.note[lang])}</span>` : ''}</li>`).join('')}</ul><p class="note">${t.free}</p>` +
    `<h2>${t.tips}</h2><ul>${c.tips.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` +
    faqHtml(c, t) +
    `<p><a class="cta ai" href="${urlFor('/', lang)}?q=${encodeURIComponent(t.q[r.mode](r.from[lang], r.to[lang]))}">${t.ask}</a></p>` +
    (r.mode === 'ferry' ? `<h2>${t.read}</h2>${guideLinks(guides, lang)}` : '') +
    `<h2>${t.other}</h2><div class="grid">${others.map(([s, x]) => `<a href="${urlFor(`/travel/${s}`, lang)}">${esc(t.kinds[x.mode])}: ${esc(name(x, lang))}</a>`).join('')}</div>` +
    `${sourcesHtml(r, t)}</div>`;
  const jsonLd = structured(c, url, lang);
  return { lang, title: c.title, description: c.description, url, alternates: alternates(p), jsonLd, body };
}

export async function tripHub(lang) {
  const trips = Object.entries(await getTrips()), t = T[lang];
  const body = `<div class="rp">${nav('/travel', lang)}<h1>${esc(t.hub)}</h1><p>${esc(t.hubDesc)}</p>${guideLinks(await getGuides(), lang)}` +
    ['ferry', 'train', 'bus'].map(m => `<h2>${t.kinds[m]}</h2><div class="grid">${trips.filter(([, r]) => r.mode === m).map(([s, r]) => `<a href="${urlFor(`/travel/${s}`, lang)}">${esc(name(r, lang))}</a>`).join('')}</div>`).join('') + `</div>`;
  return { lang, title: `${t.hub} | Fastamor`, description: t.hubDesc, url: SITE + urlFor('/travel', lang), alternates: alternates('/travel'), body };
}
