// Destinations live in the database in en, ar, fr and es. This module adds what
// the database does not hold: the credit of the photos stored in public/destinations.
import { DEST_PHOTOS } from './dest-photos.js';


// Sections the database text lacks, added where people search for them (Search Console):
// "mogador island" reaches the Essaouira page, which did not mention the island.
const DEST_EXTRA = { essaouira: {"en": "<h3>Mogador Island</h3><p>The island you see from the beach and the ramparts is Mogador Island, the largest of the Îles Purpuraires, about 1.5 km offshore. Its old name comes from the purple dye made here in Roman times from shellfish gathered in the bay, and Phoenician pottery from the 7th century BC has been found on it. On the top you can make out the ruins of a 19th-century prison.</p><p>Today the island is a protected nature reserve and one of the main breeding sites of Eleonora’s falcon. You cannot land without an official permit, so watch it from the beach or the Skala: bring binoculars and come in the early evening, when the falcons hunt over the water, from late spring to October.</p>", "ar": "<h3>جزيرة موغادور</h3><p>الجزيرة التي تراها من الشاطئ ومن الأسوار هي جزيرة موغادور، كبرى جزر «الأرخبيل الأرجواني»، على بعد نحو كيلومتر ونصف من الساحل. جاء اسمها القديم من الصباغ الأرجواني الذي كان الرومان يستخرجونه هنا من محار الخليج، وعُثر فيها على فخار فينيقي من القرن السابع قبل الميلاد. وفي أعلاها تظهر أطلال سجن من القرن التاسع عشر.</p><p>الجزيرة اليوم محمية طبيعية، ومن أهم مواقع تعشيش صقر إليونورا. لا يُسمح بالنزول إليها دون ترخيص رسمي، فشاهدها من الشاطئ أو من السقالة: احمل منظارًا وتعال في أول المساء حين تصطاد الصقور فوق الماء، من أواخر الربيع إلى أكتوبر.</p>", "fr": "<h3>L’île de Mogador</h3><p>L’île que l’on voit depuis la plage et les remparts est l’île de Mogador, la plus grande des îles Purpuraires, à environ 1,5 km du rivage. Leur nom vient de la pourpre que les Romains tiraient ici des coquillages de la baie, et l’on y a trouvé des poteries phéniciennes du VIIe siècle av. J.-C. Au sommet se devinent les ruines d’une prison du XIXe siècle.</p><p>L’île est aujourd’hui une réserve naturelle protégée et l’un des principaux sites de nidification du faucon d’Éléonore. On ne peut pas y débarquer sans autorisation officielle : observez-la depuis la plage ou la Skala, avec des jumelles, en début de soirée, quand les faucons chassent au-dessus de l’eau, de la fin du printemps à octobre.</p>", "es": "<h3>La isla de Mogador</h3><p>La isla que se ve desde la playa y las murallas es la isla de Mogador, la mayor de las islas Purpurarias, a unos 1,5 km de la costa. Su nombre antiguo viene de la púrpura que los romanos obtenían aquí de los moluscos de la bahía, y en ella se ha encontrado cerámica fenicia del siglo VII a. C. En lo alto se distinguen las ruinas de una prisión del siglo XIX.</p><p>Hoy es una reserva natural protegida y uno de los principales lugares de cría del halcón de Eleonor. No se puede desembarcar sin permiso oficial, así que mírala desde la playa o la Skala: lleva prismáticos y ve al atardecer, cuando los halcones cazan sobre el agua, de finales de primavera a octubre.</p>", "de": "<h3>Die Insel Mogador</h3><p>Die Insel, die du vom Strand und von den Stadtmauern aus siehst, ist die Île de Mogador, die größte der Purpurinseln, rund 1,5 km vor der Küste. Ihr alter Name stammt vom Purpur, den die Römer hier aus Muscheln der Bucht gewannen; auf der Insel wurde phönizische Keramik aus dem 7. Jahrhundert v. Chr. gefunden. Oben erkennt man die Ruinen eines Gefängnisses aus dem 19. Jahrhundert.</p><p>Heute ist die Insel ein Naturschutzgebiet und einer der wichtigsten Brutplätze des Eleonorenfalken. Betreten darf man sie nur mit offizieller Genehmigung. Beobachte sie deshalb vom Strand oder von der Skala aus: Nimm ein Fernglas mit und komm am frühen Abend, wenn die Falken über dem Wasser jagen, vom späten Frühjahr bis Oktober.</p>"} };
function addExtra(d) {
  const extra = DEST_EXTRA[d.slug];
  if (!extra) return d;
  const out = { ...d };
  for (const [lang, html] of Object.entries(extra)) {
    const desc = out[`description_${lang}`];
    if (!desc || desc.includes(html.slice(0, 20))) continue;
    // After the "What to see" list: before the second h2, or at the end.
    const first = desc.search(/<h2[\s>]/i);
    const second = first < 0 ? -1 : desc.slice(first + 3).search(/<h2[\s>]/i);
    out[`description_${lang}`] = second < 0 ? desc + html : desc.slice(0, first + 3 + second) + html + desc.slice(first + 3 + second);
  }
  return out;
}

/** Copy of a destinations row, with the photo credit its licence requires. */
export function localizeDest(d) {
  if (!d || !d.slug) return d;
  d = addExtra(d);
  const photo = DEST_PHOTOS[d.slug];
  return photo && photo.src === d.image_url ? { ...d, image_credit: photo } : d;
}
