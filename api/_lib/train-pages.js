// "Fastamor Train": Spain trains & buses hub (/train) and route pages (/train/:route),
// in en / ar / fr / es. Rendered by api/route-page.js (kind=train) to stay within the
// serverless function limit. Facts are typical ranges; readers are told to check timetables.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { LANGS, urlFor } from './i18n.js';

const SITE = 'https://www.fastamor.com';
// When Travelpayouts approves the Omio program, set this to true: every booking button
// then becomes an Omio deep link via /go/omio (commission 6%). Until then, official sites.
const OMIO_APPROVED = false;

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let data = null;
export async function getTrains() {
  if (data) return data;
  return (data = JSON.parse(await readFile(path.join(process.cwd(), 'api/_data/trains.json'), 'utf8')));
}

const T = {
  en: {
    brand: 'Trains & buses in Spain', hubTitle: 'Trains and buses in Spain: routes, times and how to book',
    hubDesc: 'Spain by train and bus: AVE, Avlo, Ouigo and Iryo high-speed trains, ALSA buses, journey times and tips for the most popular routes.',
    hubIntro: ['Spain has one of the largest high-speed rail networks in the world. Madrid is the hub, with fast lines to Barcelona, Seville, Málaga, Valencia and Granada, so many trips that would take a day by road take two or three hours by train.',
      'Since the market opened to competition, three companies run high-speed trains on the main lines: Renfe (with its AVE trains and low-cost Avlo brand), Ouigo and Iryo. Prices change with demand, so comparing operators and booking early make a real difference. For shorter or cross-country trips, long-distance buses such as ALSA are often a good alternative.'],
    how: 'How it works', howList: ['<strong>AVE and Avlo (Renfe):</strong> the national operator. AVE is the classic high-speed service; Avlo is its low-cost brand with fewer extras.',
      '<strong>Ouigo:</strong> a low-cost high-speed operator; luggage beyond a small bag is usually paid as an extra.',
      '<strong>Iryo:</strong> a newer high-speed operator with several comfort classes.',
      '<strong>Media Distancia and Avant:</strong> regional trains for shorter trips, such as Madrid–Toledo or Málaga–Granada.',
      '<strong>Buses:</strong> ALSA is the largest long-distance bus company; FlixBus also runs some routes. Buses are slower but cheap and reach smaller towns.'],
    tips: 'Booking tips', tipsList: ['Compare the three high-speed operators on the same day: the cheapest one changes from date to date.',
      'Book a few weeks ahead for weekends, public holidays and summer.', 'Check what luggage your fare includes, especially on low-cost brands.',
      'High-speed stations scan luggage before boarding: arrive about 20 to 30 minutes early.', 'Timetables and prices change; always confirm on the operator\'s site before travelling.'],
    routes: 'Popular routes', faq: 'Frequently asked questions', ask: 'Plan your trip with the Fastamor AI assistant',
    by: 'By train', byBus: 'By bus', time: 'Journey time', ops: 'Operators', stations: 'Stations', book: 'Book with', busOps: 'Several companies; compare on the day',
    check: 'Times are typical ranges and can change. Check current timetables before you travel.',
    rTitle: (a, b) => `${a} to ${b} by train or bus: times, operators and tips`,
    rDesc: (a, b, t) => `Travel from ${a} to ${b}: trains in ${t}, bus options, which operators run the route and how to find the best fare.`,
    rIntro: (a, b, tt, bt, brands) => `The fastest way from ${a} to ${b} is the train, which takes ${tt} with ${brands}. By bus the trip takes about ${bt}. Below are the operators, stations and tips for this route.`,
    car: 'Rather drive?', carText: 'Compare car rental in Spain with Fastamor Car.',
    faqR: (a, b, tt, bt, brands, st) => [
      [`How long is the train from ${a} to ${b}?`, `Usually ${tt}, depending on the service and stops.`],
      [`Which companies run trains from ${a} to ${b}?`, `${brands}. Compare them on the same date, as prices vary.`],
      [`Is the bus a good option?`, `The bus takes about ${bt}. It is usually slower but can be cheaper, especially when booked late.`],
      [`Which stations do the trains use?`, `${st}.`]],
    faqHub: [['Which is cheaper in Spain, train or bus?', 'Buses are usually cheaper, but low-cost high-speed fares (Avlo, Ouigo, Iryo) booked early can be very close in price and much faster.'],
      ['Do I need to book Spanish trains in advance?', 'For high-speed trains it is strongly recommended, especially at weekends and in summer, because the cheapest fares sell out first.'],
      ['Can I take luggage on Spanish trains?', 'Yes. Allowances depend on the operator and fare; low-cost brands may charge for larger bags. Luggage is scanned at high-speed stations.']],
    other: 'Other routes',
  },
  ar: {
    brand: 'القطارات والحافلات في إسبانيا', hubTitle: 'القطارات والحافلات في إسبانيا: الخطوط والمدة وطريقة الحجز',
    hubDesc: 'السفر في إسبانيا بالقطار والحافلة: قطارات AVE وAvlo وOuigo وIryo السريعة، وحافلات ALSA، ومدة الرحلات ونصائح لأشهر الخطوط.',
    hubIntro: ['تملك إسبانيا واحدة من أكبر شبكات القطارات السريعة في العالم. مدريد هي المركز، ومنها خطوط سريعة إلى برشلونة وإشبيلية ومالقة وفالنسيا وغرناطة، فرحلات تستغرق يوماً بالسيارة تصبح ساعتين أو ثلاثاً بالقطار.',
      'منذ فتح السوق للمنافسة، تشغّل ثلاث شركات القطارات السريعة على الخطوط الرئيسية: Renfe (بقطارات AVE وعلامتها منخفضة التكلفة Avlo) وOuigo وIryo. تتغير الأسعار حسب الطلب، لذلك تُحدث المقارنة بين الشركات والحجز المبكر فرقاً حقيقياً. وللرحلات الأقصر أو بين المدن الصغيرة، تكون حافلات ALSA غالباً بديلاً جيداً.'],
    how: 'كيف يعمل النظام', howList: ['<strong>AVE وAvlo (‏Renfe):</strong> الشركة الوطنية. AVE هو القطار السريع الكلاسيكي، وAvlo علامتها منخفضة التكلفة بخدمات أقل.',
      '<strong>Ouigo:</strong> شركة قطارات سريعة منخفضة التكلفة، والأمتعة الإضافية تُدفع عادة بشكل منفصل.',
      '<strong>Iryo:</strong> شركة قطارات سريعة أحدث بعدة درجات راحة.',
      '<strong>Media Distancia وAvant:</strong> قطارات إقليمية للرحلات الأقصر، مثل مدريد–طليطلة أو مالقة–غرناطة.',
      '<strong>الحافلات:</strong> ‏ALSA أكبر شركة حافلات بين المدن، وتشغّل FlixBus بعض الخطوط. الحافلة أبطأ لكنها رخيصة وتصل إلى المدن الصغيرة.'],
    tips: 'نصائح الحجز', tipsList: ['قارن الشركات الثلاث للقطار السريع في اليوم نفسه، فالأرخص يتغير من تاريخ لآخر.',
      'احجز قبل بضعة أسابيع لعطلات نهاية الأسبوع والأعياد والصيف.', 'تحقق من الأمتعة المشمولة في تذكرتك، خصوصاً مع العلامات منخفضة التكلفة.',
      'تُفحص الأمتعة في محطات القطار السريع قبل الصعود، فاحضر قبل 20 إلى 30 دقيقة.', 'المواعيد والأسعار تتغير، فتأكد دائماً من موقع الشركة قبل السفر.'],
    routes: 'أشهر الخطوط', faq: 'أسئلة شائعة', ask: 'خطط لرحلتك مع مساعد فاستامور الذكي',
    by: 'بالقطار', byBus: 'بالحافلة', time: 'مدة الرحلة', ops: 'الشركات', stations: 'المحطات', book: 'احجز مع', busOps: 'عدة شركات، قارن يوم السفر',
    check: 'المدد تقريبية وقد تتغير. تحقق من المواعيد الحالية قبل السفر.',
    rTitle: (a, b) => `من ${a} إلى ${b} بالقطار أو الحافلة: المدة والشركات ونصائح`,
    rDesc: (a, b, t) => `السفر من ${a} إلى ${b}: القطار في ${t}، وخيارات الحافلات، والشركات التي تشغّل الخط وكيف تجد أفضل سعر.`,
    rIntro: (a, b, tt, bt, brands) => `أسرع طريقة من ${a} إلى ${b} هي القطار، ويستغرق ${tt} مع ${brands}. وبالحافلة تستغرق الرحلة نحو ${bt}. في الأسفل الشركات والمحطات ونصائح هذا الخط.`,
    car: 'تفضّل القيادة؟', carText: 'قارن أسعار كراء السيارات في إسبانيا مع فاستامور كار.',
    faqR: (a, b, tt, bt, brands, st) => [
      [`كم يستغرق القطار من ${a} إلى ${b}؟`, `عادة ${tt}، حسب نوع القطار والتوقفات.`],
      [`ما الشركات التي تشغّل القطارات من ${a} إلى ${b}؟`, `${brands}. قارن بينها في التاريخ نفسه لأن الأسعار تختلف.`],
      [`هل الحافلة خيار جيد؟`, `تستغرق الحافلة نحو ${bt}. هي عادة أبطأ لكنها قد تكون أرخص، خصوصاً عند الحجز المتأخر.`],
      [`ما المحطات التي تستخدمها القطارات؟`, `${st}.`]],
    faqHub: [['أيهما أرخص في إسبانيا، القطار أم الحافلة؟', 'الحافلات أرخص عادة، لكن أسعار القطارات السريعة منخفضة التكلفة (Avlo وOuigo وIryo) عند الحجز المبكر قد تكون قريبة جداً وأسرع بكثير.'],
      ['هل يجب حجز القطارات الإسبانية مسبقاً؟', 'يُنصح بذلك بشدة للقطارات السريعة، خصوصاً في نهاية الأسبوع والصيف، لأن أرخص التذاكر تنفد أولاً.'],
      ['هل يمكنني حمل أمتعة في القطارات الإسبانية؟', 'نعم. الحد المسموح يختلف حسب الشركة والتذكرة، وقد تفرض العلامات منخفضة التكلفة رسوماً على الحقائب الكبيرة. تُفحص الأمتعة في محطات القطار السريع.']],
    other: 'خطوط أخرى',
  },
  fr: {
    brand: 'Trains et bus en Espagne', hubTitle: 'Trains et bus en Espagne : trajets, durées et réservation',
    hubDesc: 'L\'Espagne en train et en bus : trains à grande vitesse AVE, Avlo, Ouigo et Iryo, bus ALSA, durées et conseils pour les trajets les plus demandés.',
    hubIntro: ['L\'Espagne possède l\'un des plus grands réseaux à grande vitesse au monde. Madrid en est le centre, avec des lignes rapides vers Barcelone, Séville, Malaga, Valence et Grenade : des trajets d\'une journée en voiture se font en deux ou trois heures en train.',
      'Depuis l\'ouverture à la concurrence, trois compagnies exploitent la grande vitesse sur les axes principaux : Renfe (trains AVE et marque low cost Avlo), Ouigo et Iryo. Les prix varient selon la demande : comparer les opérateurs et réserver tôt fait une vraie différence. Pour les trajets plus courts ou transversaux, les bus longue distance comme ALSA sont souvent une bonne alternative.'],
    how: 'Comment ça marche', howList: ['<strong>AVE et Avlo (Renfe) :</strong> l\'opérateur national. L\'AVE est la grande vitesse classique ; Avlo, sa marque low cost avec moins de services.',
      '<strong>Ouigo :</strong> grande vitesse low cost ; les bagages au-delà d\'un petit sac sont généralement payants.',
      '<strong>Iryo :</strong> opérateur à grande vitesse plus récent, avec plusieurs niveaux de confort.',
      '<strong>Media Distancia et Avant :</strong> trains régionaux pour les trajets plus courts, comme Madrid–Tolède ou Malaga–Grenade.',
      '<strong>Bus :</strong> ALSA est la principale compagnie de bus longue distance ; FlixBus dessert aussi certaines lignes. Plus lents mais économiques, ils desservent les petites villes.'],
    tips: 'Conseils de réservation', tipsList: ['Comparez les trois opérateurs à grande vitesse pour la même date : le moins cher change d\'un jour à l\'autre.',
      'Réservez quelques semaines à l\'avance pour les week-ends, jours fériés et l\'été.', 'Vérifiez les bagages inclus dans votre tarif, surtout avec les marques low cost.',
      'Les bagages sont contrôlés avant l\'embarquement dans les gares grande vitesse : arrivez 20 à 30 minutes avant.', 'Horaires et prix changent : vérifiez toujours sur le site de l\'opérateur avant de partir.'],
    routes: 'Trajets populaires', faq: 'Questions fréquentes', ask: 'Préparez votre voyage avec l\'assistant IA Fastamor',
    by: 'En train', byBus: 'En bus', time: 'Durée', ops: 'Opérateurs', stations: 'Gares', book: 'Réserver chez', busOps: 'Plusieurs compagnies ; comparez le jour même',
    check: 'Les durées sont indicatives et peuvent changer. Vérifiez les horaires en vigueur avant de voyager.',
    rTitle: (a, b) => `${a} – ${b} en train ou en bus : durée, compagnies et conseils`,
    rDesc: (a, b, t) => `Aller de ${a} à ${b} : train en ${t}, options en bus, compagnies qui desservent la ligne et comment trouver le meilleur prix.`,
    rIntro: (a, b, tt, bt, brands) => `Le moyen le plus rapide d'aller de ${a} à ${b} est le train : ${tt} avec ${brands}. En bus, le trajet prend environ ${bt}. Voici les compagnies, les gares et nos conseils pour ce trajet.`,
    car: 'Plutôt en voiture ?', carText: 'Comparez la location de voiture en Espagne avec Fastamor Car.',
    faqR: (a, b, tt, bt, brands, st) => [
      [`Combien de temps dure le train de ${a} à ${b} ?`, `En général ${tt}, selon le service et les arrêts.`],
      [`Quelles compagnies desservent ${a} – ${b} en train ?`, `${brands}. Comparez-les à la même date, car les prix varient.`],
      [`Le bus est-il une bonne option ?`, `Le bus met environ ${bt}. Il est en général plus lent mais peut être moins cher, surtout en réservant tard.`],
      [`Quelles gares sont desservies ?`, `${st}.`]],
    faqHub: [['En Espagne, le train ou le bus est-il moins cher ?', 'Le bus est souvent moins cher, mais les tarifs grande vitesse low cost (Avlo, Ouigo, Iryo) réservés tôt peuvent être très proches et bien plus rapides.'],
      ['Faut-il réserver les trains espagnols à l\'avance ?', 'C\'est fortement conseillé pour la grande vitesse, surtout le week-end et l\'été, car les tarifs les plus bas partent en premier.'],
      ['Peut-on voyager avec des bagages ?', 'Oui. Les franchises dépendent de l\'opérateur et du tarif ; les marques low cost peuvent facturer les grands bagages. Les bagages sont contrôlés dans les gares grande vitesse.']],
    other: 'Autres trajets',
  },
  es: {
    brand: 'Trenes y autobuses en España', hubTitle: 'Trenes y autobuses en España: rutas, duración y cómo reservar',
    hubDesc: 'España en tren y autobús: alta velocidad con AVE, Avlo, Ouigo e Iryo, autobuses ALSA, duración y consejos para las rutas más buscadas.',
    hubIntro: ['España tiene una de las mayores redes de alta velocidad del mundo. Madrid es el centro, con líneas rápidas a Barcelona, Sevilla, Málaga, Valencia y Granada, así que viajes que llevarían un día por carretera se hacen en dos o tres horas en tren.',
      'Desde la liberalización, tres empresas operan la alta velocidad en los grandes ejes: Renfe (con el AVE y su marca low cost Avlo), Ouigo e Iryo. Los precios cambian según la demanda, así que comparar operadores y reservar pronto marca la diferencia. Para trayectos más cortos o transversales, el autobús de larga distancia, como ALSA, suele ser una buena alternativa.'],
    how: 'Cómo funciona', howList: ['<strong>AVE y Avlo (Renfe):</strong> el operador nacional. El AVE es la alta velocidad clásica; Avlo, su marca low cost con menos servicios.',
      '<strong>Ouigo:</strong> alta velocidad low cost; el equipaje más allá de un bolso pequeño suele pagarse aparte.',
      '<strong>Iryo:</strong> operador de alta velocidad más reciente, con varios niveles de confort.',
      '<strong>Media Distancia y Avant:</strong> trenes regionales para trayectos cortos, como Madrid–Toledo o Málaga–Granada.',
      '<strong>Autobuses:</strong> ALSA es la mayor empresa de autobuses de larga distancia; FlixBus también cubre algunas rutas. Son más lentos pero baratos y llegan a pueblos pequeños.'],
    tips: 'Consejos para reservar', tipsList: ['Compara los tres operadores de alta velocidad para la misma fecha: el más barato cambia de un día a otro.',
      'Reserva con unas semanas de antelación para fines de semana, festivos y verano.', 'Revisa qué equipaje incluye tu tarifa, sobre todo en las marcas low cost.',
      'En las estaciones de alta velocidad se escanea el equipaje antes de embarcar: llega 20 o 30 minutos antes.', 'Horarios y precios cambian; confírmalos siempre en la web del operador antes de viajar.'],
    routes: 'Rutas populares', faq: 'Preguntas frecuentes', ask: 'Planifica tu viaje con el asistente IA de Fastamor',
    by: 'En tren', byBus: 'En autobús', time: 'Duración', ops: 'Operadores', stations: 'Estaciones', book: 'Reservar con', busOps: 'Varias empresas; compara el mismo día',
    check: 'Las duraciones son orientativas y pueden cambiar. Consulta los horarios vigentes antes de viajar.',
    rTitle: (a, b) => `De ${a} a ${b} en tren o autobús: duración, operadores y consejos`,
    rDesc: (a, b, t) => `Viajar de ${a} a ${b}: tren en ${t}, opciones en autobús, qué operadores cubren la ruta y cómo encontrar el mejor precio.`,
    rIntro: (a, b, tt, bt, brands) => `La forma más rápida de ir de ${a} a ${b} es el tren: ${tt} con ${brands}. En autobús el viaje dura unas ${bt}. Aquí tienes los operadores, las estaciones y consejos para esta ruta.`,
    car: '¿Prefieres conducir?', carText: 'Compara el alquiler de coches en España con Fastamor Car.',
    faqR: (a, b, tt, bt, brands, st) => [
      [`¿Cuánto dura el tren de ${a} a ${b}?`, `Normalmente ${tt}, según el servicio y las paradas.`],
      [`¿Qué empresas operan trenes de ${a} a ${b}?`, `${brands}. Compáralas para la misma fecha, porque los precios varían.`],
      [`¿Es buena opción el autobús?`, `El autobús tarda unas ${bt}. Suele ser más lento, pero puede salir más barato, sobre todo si reservas tarde.`],
      [`¿Qué estaciones usan los trenes?`, `${st}.`]],
    faqHub: [['¿Qué es más barato en España, el tren o el autobús?', 'El autobús suele ser más barato, pero las tarifas low cost de alta velocidad (Avlo, Ouigo, Iryo) reservadas con antelación pueden estar muy cerca y son mucho más rápidas.'],
      ['¿Hay que reservar los trenes con antelación?', 'Es muy recomendable en alta velocidad, sobre todo en fines de semana y verano, porque las tarifas más baratas se agotan primero.'],
      ['¿Puedo llevar equipaje en el tren?', 'Sí. Lo permitido depende del operador y la tarifa; las marcas low cost pueden cobrar las maletas grandes. En las estaciones de alta velocidad se escanea el equipaje.']],
    other: 'Otras rutas',
  },
};

const CSS = `<style>
body{margin:0;background:#F7F8FC}.tr{max-width:1040px;margin:0 auto;padding:24px 18px 64px;font-family:Cairo,system-ui,sans-serif;color:#14204A;line-height:1.7}
.tr nav{font-size:14px;margin-bottom:18px}.tr nav a{color:#3550C8;text-decoration:none;margin-inline-end:12px;font-weight:700}
.tr .eyebrow{font-weight:800;color:#3550C8;font-size:15px;margin:0}
.tr h1{font-size:clamp(1.7rem,4vw,2.4rem);line-height:1.2;margin:6px 0 14px;font-weight:900}.tr h2{font-size:21px;margin:36px 0 12px;font-weight:800}
.tr p{margin:0 0 12px;max-width:70ch}.tr ul{padding-inline-start:20px;max-width:70ch}.tr li{margin:6px 0}
.tr .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;margin:18px 0}
.tr .card{background:#fff;border:1px solid #E1E4F0;border-radius:16px;padding:16px 18px}
.tr .card h3{margin:0 0 8px;font-size:18px}.tr dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:4px 12px;font-size:15px}.tr dt{color:#5B6488}.tr dd{margin:0;font-weight:700}
.tr .btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.tr .btn{display:inline-block;background:#3550C8;color:#fff;border-radius:999px;padding:8px 14px;font-weight:800;text-decoration:none;font-size:14px}
.tr .btn.alt{background:#fff;color:#3550C8;border:1px solid #3550C8}
.tr .cta{display:inline-block;background:#F2A93B;color:#14204A;padding:12px 22px;border-radius:999px;font-weight:800;text-decoration:none;margin:8px 0}
.tr .note{font-size:13px;color:#5B6488}.tr details{background:#fff;border:1px solid #E1E4F0;border-radius:12px;padding:10px 14px;margin:8px 0;max-width:70ch}
.tr summary{font-weight:700;cursor:pointer}.tr .grid{display:flex;flex-wrap:wrap;gap:8px}
.tr .grid a{background:#fff;border:1px solid #E1E4F0;border-radius:999px;padding:7px 14px;text-decoration:none;color:#14204A;font-weight:700;font-size:14px}
.tr a:focus-visible{outline:3px solid #F2A93B;outline-offset:2px}
</style>`;

const name = (o, lang) => o[lang] || o.en;
// Journey times are stored as "2 h 30 – 3 h 10"; Arabic gets Arabic units so they read correctly right-to-left.
const tm = (x, lang) => lang === 'ar' ? String(x).replace(/(\d+) h/g, '$1 س').replace(/(\d+) min/g, '$1 د') : x;
const alts = p => [...LANGS.map(l => ({ hreflang: l, href: SITE + urlFor(p, l) })), { hreflang: 'x-default', href: SITE + urlFor(p, 'en') }];

function bookButtons(ops, D, lang, slug, t) {
  return ops.map((op, i) => {
    const href = OMIO_APPROVED ? `/go/omio?s=${encodeURIComponent(`train-${slug}_${op.toLowerCase()}_${lang}`)}` : D.operators[op];
    return `<a class="btn${i ? ' alt' : ''}" href="${esc(href)}" target="_blank" rel="nofollow noopener${OMIO_APPROVED ? ' sponsored' : ''}">${esc(t.book)} ${esc(op)}</a>`;
  }).join('');
}

function nav(lang, p, t) {
  return `<nav><a href="${urlFor('/', lang)}">Fastamor</a><a href="${urlFor('/train', lang)}">${esc(t.brand)}</a><a href="${urlFor('/car', lang)}">Fastamor Car</a>` +
    LANGS.filter(l => l !== lang).map(l => `<a href="${urlFor(p, l)}" hreflang="${l}">${l.toUpperCase()}</a>`).join('') + `</nav>`;
}

export async function trainHub(lang) {
  const D = await getTrains(); const t = T[lang];
  const p = '/train';
  const routes = Object.entries(D.routes);
  const body = `<div class="tr">${nav(lang, p, t)}<p class="eyebrow">Fastamor Train</p><h1>${esc(t.hubTitle)}</h1>` +
    t.hubIntro.map(x => `<p>${esc(x)}</p>`).join('') +
    `<h2>${esc(t.routes)}</h2><div class="cards">` + routes.map(([s, r]) =>
      `<div class="card"><h3><a href="${urlFor(`/train/${s}`, lang)}" style="color:inherit;text-decoration:none">${esc(name(r.from, lang))} → ${esc(name(r.to, lang))}</a></h3>` +
      `<dl><dt>${esc(t.by)}</dt><dd>${esc(tm(r.train.time, lang))}</dd><dt>${esc(t.byBus)}</dt><dd>${esc(tm(r.bus.time, lang))}</dd></dl></div>`).join('') + `</div>` +
    `<h2>${esc(t.how)}</h2><ul>${t.howList.map(x => `<li>${x}</li>`).join('')}</ul>` +
    `<h2>${esc(t.tips)}</h2><ul>${t.tipsList.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` +
    `<h2>${esc(t.faq)}</h2>${t.faqHub.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}` +
    `<p><a class="cta" href="${urlFor('/', lang)}">${esc(t.ask)}</a></p><p class="note">${esc(t.check)}</p></div>`;
  return {
    title: t.hubTitle, description: t.hubDesc, url: SITE + urlFor(p, lang), alternates: alts(p), css: CSS, body,
    jsonLd: [{ '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: lang,
      mainEntity: t.faqHub.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }],
  };
}

export async function trainRoute(slug, lang) {
  const D = await getTrains(); const r = D.routes[slug];
  if (!r) return null;
  const t = T[lang]; const p = `/train/${slug}`;
  const a = name(r.from, lang), b = name(r.to, lang);
  const faq = t.faqR(a, b, tm(r.train.time, lang), tm(r.bus.time, lang), r.train.brands, r.train.stations);
  const others = Object.entries(D.routes).filter(([s]) => s !== slug);
  const busOps = r.bus.operators.length ? r.bus.operators.join(', ') : t.busOps;
  const body = `<div class="tr">${nav(lang, p, t)}<p class="eyebrow">Fastamor Train</p><h1>${esc(t.rTitle(a, b))}</h1>` +
    `<p>${esc(t.rIntro(a, b, tm(r.train.time, lang), tm(r.bus.time, lang), r.train.brands))}</p><p>${esc(r.tip[lang] || r.tip.en)}</p>` +
    `<div class="cards"><div class="card"><h3>🚄 ${esc(t.by)}</h3><dl><dt>${esc(t.time)}</dt><dd>${esc(tm(r.train.time, lang))}</dd><dt>${esc(t.ops)}</dt><dd>${esc(r.train.brands)}</dd><dt>${esc(t.stations)}</dt><dd>${esc(r.train.stations)}</dd></dl>` +
    `<div class="btns">${bookButtons(r.train.operators, D, lang, slug, t)}</div></div>` +
    `<div class="card"><h3>🚌 ${esc(t.byBus)}</h3><dl><dt>${esc(t.time)}</dt><dd>${esc(tm(r.bus.time, lang))}</dd><dt>${esc(t.ops)}</dt><dd>${esc(busOps)}</dd></dl>` +
    (r.bus.operators.length ? `<div class="btns">${bookButtons(r.bus.operators, D, lang, slug, t)}</div>` : '') + `</div></div>` +
    `<p class="note">${esc(t.check)}</p>` +
    `<h2>${esc(t.tips)}</h2><ul>${t.tipsList.slice(0, 4).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` +
    `<h2>${esc(t.car)}</h2><p>${esc(t.carText)}</p><p><a class="cta" href="${urlFor('/car', lang)}">Fastamor Car</a></p>` +
    `<h2>${esc(t.faq)}</h2>${faq.map(([q, x]) => `<details><summary>${esc(q)}</summary><p>${esc(x)}</p></details>`).join('')}` +
    `<p><a class="cta" href="${urlFor('/', lang)}">${esc(t.ask)}</a></p>` +
    `<h2>${esc(t.other)}</h2><div class="grid">${others.map(([s, x]) => `<a href="${urlFor(`/train/${s}`, lang)}">${esc(name(x.from, lang))} → ${esc(name(x.to, lang))}</a>`).join('')}</div></div>`;
  return {
    title: t.rTitle(a, b), description: t.rDesc(a, b, tm(r.train.time, lang)), url: SITE + urlFor(p, lang), alternates: alts(p), css: CSS, body,
    jsonLd: [
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Fastamor', item: SITE + urlFor('/', lang) },
        { '@type': 'ListItem', position: 2, name: t.brand, item: SITE + urlFor('/train', lang) },
        { '@type': 'ListItem', position: 3, name: `${a} → ${b}`, item: SITE + urlFor(p, lang) }] },
      { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: lang,
        mainEntity: faq.map(([q, x]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: x } })) }],
  };
}
