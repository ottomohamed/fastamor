// Which rules cover a cancelled, delayed or overbooked flight. The assistant only names
// the route and the airline's country; the rule is applied here, because the model gave
// different answers to the same question. Rules: Regulation (EC) 261/2004, art. 3
// (EU, Iceland, Norway, Switzerland) and its UK version.
const EU = new Set('AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS NO CH RE GP MQ GF YT'.split(' '));
const iso = v => { const c = String(v || '').trim().toUpperCase(); return /^[A-Z]{2}$/.test(c) ? (c === 'UK' ? 'GB' : c) : ''; };

/** 'eu' | 'uk' | 'none' (neither applies) | 'unknown' (route or airline missing) */
export function rightsCase({ from, to, airline_country } = {}) {
  const f = iso(from), t = iso(to), a = iso(airline_country);
  if (EU.has(f)) return 'eu';
  if (f === 'GB') return 'uk';
  if (!f || !t) return 'unknown';
  if (EU.has(t)) return a ? (EU.has(a) ? 'eu' : 'none') : 'unknown';
  if (t === 'GB') return a ? (EU.has(a) || a === 'GB' ? 'uk' : 'none') : 'unknown';
  return 'none';
}

const SAY = {
  en: {
    eu: 'EU passenger rights cover this flight, whatever your nationality.',
    uk: 'UK passenger rights, which are close to the EU rules, cover this flight, whatever your nationality.',
    none: 'EU and UK passenger rights do not cover this flight. What counts is the law of the countries on the route and the airline’s conditions, not your nationality.',
    unknown: 'Your rights depend on the route and the airline, not on your nationality. EU rules cover every flight leaving an EU airport, and flights arriving in the EU from outside only with an EU airline.',
    claim: 'Claim from the airline first: it is free. Compensation depends on the length of the delay or the notice you were given, and is not due for extraordinary causes such as severe weather.',
    ask: 'Ask the airline first, in writing: it is free.' },
  ar: {
    eu: 'رحلتك مشمولة بقواعد الاتحاد الأوروبي لحقوق المسافرين، مهما كانت جنسيتك.',
    uk: 'رحلتك مشمولة بالقواعد البريطانية لحقوق المسافرين، وهي قريبة من قواعد الاتحاد الأوروبي، مهما كانت جنسيتك.',
    none: 'قواعد الاتحاد الأوروبي وبريطانيا لا تشمل هذه الرحلة. المرجع هو قوانين بلدان الرحلة وشروط شركة الطيران، وليس جنسيتك.',
    unknown: 'حقوقك تعتمد على مسار الرحلة وشركة الطيران، لا على جنسيتك. قواعد الاتحاد الأوروبي تشمل كل رحلة تنطلق من مطار أوروبي، أما الرحلات القادمة إلى الاتحاد من خارجه فتشملها فقط إذا كانت الشركة أوروبية.',
    claim: 'طالب شركة الطيران أولاً، فهذا مجاني. يتوقف التعويض على مدة التأخير أو موعد إبلاغك بالإلغاء، ولا يُستحق في الظروف الاستثنائية مثل الطقس الشديد.',
    ask: 'راسل شركة الطيران أولاً كتابةً، فهذا مجاني.' },
  fr: {
    eu: 'Ce vol est couvert par les droits des passagers de l’Union européenne, quelle que soit votre nationalité.',
    uk: 'Ce vol est couvert par les règles britanniques, proches des règles européennes, quelle que soit votre nationalité.',
    none: 'Les règles de l’Union européenne et du Royaume-Uni ne couvrent pas ce vol. Ce sont les lois des pays du trajet et les conditions de la compagnie qui comptent, pas votre nationalité.',
    unknown: 'Vos droits dépendent du trajet et de la compagnie, pas de votre nationalité. Les règles européennes couvrent tous les vols au départ d’un aéroport de l’UE, et les vols arrivant dans l’UE depuis l’extérieur seulement avec une compagnie européenne.',
    claim: 'Réclamez d’abord auprès de la compagnie : c’est gratuit. L’indemnisation dépend de la durée du retard ou du délai de préavis, et n’est pas due en cas de circonstances extraordinaires, comme une météo extrême.',
    ask: 'Écrivez d’abord à la compagnie : c’est gratuit.' },
  es: {
    eu: 'Este vuelo está cubierto por los derechos de los pasajeros de la Unión Europea, sea cual sea tu nacionalidad.',
    uk: 'Este vuelo está cubierto por las normas británicas, parecidas a las europeas, sea cual sea tu nacionalidad.',
    none: 'Las normas de la Unión Europea y del Reino Unido no cubren este vuelo. Cuentan las leyes de los países del trayecto y las condiciones de la aerolínea, no tu nacionalidad.',
    unknown: 'Tus derechos dependen de la ruta y de la aerolínea, no de tu nacionalidad. Las normas europeas cubren todos los vuelos que salen de un aeropuerto de la UE, y los que llegan a la UE desde fuera solo con una aerolínea europea.',
    claim: 'Reclama primero a la aerolínea: es gratis. La compensación depende de la duración del retraso o de la antelación del aviso, y no corresponde en circunstancias extraordinarias, como un temporal fuerte.',
    ask: 'Escribe primero a la aerolínea: es gratis.' },
  de: {
    eu: 'Für diesen Flug gelten die Fluggastrechte der EU, egal welche Staatsangehörigkeit du hast.',
    uk: 'Für diesen Flug gelten die britischen Regeln, die den EU-Regeln ähneln, egal welche Staatsangehörigkeit du hast.',
    none: 'Die Regeln der EU und Großbritanniens gelten für diesen Flug nicht. Es zählen die Gesetze der Länder auf der Strecke und die Bedingungen der Airline, nicht deine Staatsangehörigkeit.',
    unknown: 'Deine Rechte hängen von Strecke und Airline ab, nicht von deiner Staatsangehörigkeit. Die EU-Regeln gelten für jeden Flug ab einem EU-Flughafen, für Flüge von außerhalb in die EU nur mit einer EU-Airline.',
    claim: 'Wende dich zuerst an die Airline, das ist kostenlos. Ob dir eine Entschädigung zusteht, hängt von der Dauer der Verspätung oder der Vorwarnzeit ab. Bei außergewöhnlichen Umständen wie schwerem Unwetter gibt es keine.',
    ask: 'Schreib zuerst der Airline, das ist kostenlos.' },
};

export function rightsText(item, lang) {
  const t = SAY[lang] || SAY.en, k = rightsCase(item);
  return `${t[k]} ${k === 'none' ? t.ask : t.claim}`;
}

/** The answer for a reply about a disrupted flight, or '' when the model's own words stand. */
export function rightsReply(reply, lang, history = []) {
  let items = [];
  try { const j = JSON.parse((reply.match(/<links>([\s\S]*?)<\/links>/)?.[1] || '').trim()); items = Array.isArray(j) ? j : [j]; } catch { return ''; }
  const item = items.find(i => i?.kind === 'rights' && !i.luggage);
  if (!item) return '';
  const said = rightsText(item, SAY[item.lang] ? item.lang : lang);
  // A follow-up ("how do I write to them?") is not answered with the same words again.
  return history.some(m => m.role === 'assistant' && m.content.includes(said)) ? '' : said;
}
