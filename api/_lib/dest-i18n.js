// French and Spanish versions of the destination pages, plus real photos for the
// destinations whose stored image was dead or showed another place.
// The database only has English and Arabic columns; localizeDest() adds
// name_/country_/description_/best_time_ for fr and es to a destination row.
// Used by the SPA (src/), by api/render.js and by api/sitemap.js.
import { DEST_PHOTOS } from './dest-photos.js';

const C = {
  ma: { fr: 'Maroc', es: 'Marruecos' },
  es: { fr: 'Espagne', es: 'España' },
  tr: { fr: 'Turquie', es: 'Turquía' },
};
const list = (title, items) => `<h3>${title}</h3><ul>${items.map(([a, b]) => `<li><strong>${a}${title === 'Incontournables' ? ' :' : ':'}</strong> ${b}</li>`).join('')}</ul>`;
const FR = 'Incontournables', ES = 'Imprescindibles';

const DEST_TEXT = {
  marrakech: {
    country: C.ma,
    fr: { name: 'Marrakech : la ville rouge', best: 'De mars à mai et de septembre à novembre', desc: 'Marrakech mêle couleurs, parfums et sons. De l’animation de la place Jemaa el-Fna au calme du jardin Majorelle, la ville se découvre avec tous les sens.' },
    es: { name: 'Marrakech: la ciudad roja', best: 'De marzo a mayo y de septiembre a noviembre', desc: 'Marrakech mezcla colores, aromas y sonidos. Del bullicio de la plaza Jemaa el-Fna a la calma del jardín Majorelle, es una ciudad que se descubre con todos los sentidos.' },
  },
  essaouira: {
    country: C.ma,
    fr: { name: 'Essaouira : Mogador, la cité des vents', best: 'Printemps et automne ; l’été est idéal pour les sports de vent', desc: 'Ville côtière paisible, connue pour ses remparts historiques et son port aux barques bleues. Essaouira attire autant les artistes que les amateurs de sports nautiques.' },
    es: { name: 'Esauira: Mogador, la ciudad del viento', best: 'Primavera y otoño; el verano es ideal para los deportes de viento', desc: 'Ciudad costera tranquila, conocida por sus murallas históricas y su puerto de barcas azules. Esauira atrae tanto a artistas como a aficionados a los deportes náuticos.' },
  },
  tangier: {
    country: C.ma,
    fr: { name: 'Tanger : la porte entre deux continents', best: 'D’avril à juin et de septembre à octobre', desc: 'Là où la Méditerranée rejoint l’Atlantique, Tanger garde une riche histoire littéraire et des cafés légendaires, entre modernité et héritage international.' },
    es: { name: 'Tánger: la puerta entre dos continentes', best: 'De abril a junio y de septiembre a octubre', desc: 'Donde el Mediterráneo se encuentra con el Atlántico, Tánger conserva una rica historia literaria y cafés legendarios, entre la modernidad y su herencia internacional.' },
  },
  dakhla: {
    country: C.ma,
    fr: { name: 'Dakhla : le désert face à l’océan', best: 'Toute l’année ; vent plus régulier d’avril à septembre', desc: 'Dakhla est connue pour sa lagune turquoise et ses dunes claires au bord de l’océan. C’est l’un des spots de kitesurf les plus réputés au monde.' },
    es: { name: 'Dajla: el desierto frente al océano', best: 'Todo el año; viento más constante de abril a septiembre', desc: 'Dajla es conocida por su laguna turquesa y sus dunas claras junto al océano. Es uno de los lugares más reputados del mundo para el kitesurf.' },
  },
  'gran-canaria': {
    country: C.es,
    fr: { name: 'Grande Canarie : un continent en miniature', best: 'Toute l’année', desc: 'On la surnomme « continent en miniature » pour la variété de ses climats et de ses paysages : des dunes de Maspalomas aux montagnes vertes du centre de l’île.' },
    es: { name: 'Gran Canaria: un continente en miniatura', best: 'Todo el año', desc: 'La llaman «continente en miniatura» por la variedad de sus climas y paisajes: de las dunas de Maspalomas a las montañas verdes del centro de la isla.' },
  },
  ibiza: {
    country: C.es,
    fr: { name: 'Ibiza : l’île blanche', best: 'De mai à octobre', desc: 'Au-delà de ses nuits célèbres, Ibiza est une île de nature et de criques. Sa vieille ville fortifiée, Dalt Vila, est inscrite au patrimoine mondial de l’UNESCO.' },
    es: { name: 'Ibiza: la isla blanca', best: 'De mayo a octubre', desc: 'Más allá de su famosa vida nocturna, Ibiza es una isla de naturaleza y calas. Su casco antiguo amurallado, Dalt Vila, es Patrimonio Mundial de la UNESCO.' },
  },
  lanzarote: {
    country: C.es,
    fr: { name: 'Lanzarote : des paysages d’une autre planète', best: 'Toute l’année', desc: 'Lanzarote est célèbre pour ses paysages volcaniques presque lunaires et pour son architecture singulière, préservée grâce à l’artiste César Manrique.' },
    es: { name: 'Lanzarote: paisajes de otro planeta', best: 'Todo el año', desc: 'Lanzarote es famosa por sus paisajes volcánicos casi lunares y por su arquitectura singular, conservada gracias al artista César Manrique.' },
  },
  mallorca: {
    country: C.es,
    fr: { name: 'Majorque : le joyau des Baléares', best: 'De mai à octobre', desc: 'La plus grande des Baléares alterne les montagnes de la Serra de Tramuntana et des criques turquoise. Palma, sa capitale, est dominée par une majestueuse cathédrale gothique.' },
    es: { name: 'Mallorca: la joya de Baleares', best: 'De mayo a octubre', desc: 'La mayor de las Baleares combina las montañas de la Serra de Tramuntana con calas de agua turquesa. Palma, su capital, está presidida por una majestuosa catedral gótica.' },
  },
  menorca: {
    country: C.es,
    fr: { name: 'Minorque : calme et nature', best: 'De mai à octobre', desc: 'Plus tranquille que ses voisines, Minorque séduit par ses espaces naturels et ses plages préservées. L’île est réserve de biosphère de l’UNESCO.' },
    es: { name: 'Menorca: calma y naturaleza', best: 'De mayo a octubre', desc: 'Más tranquila que sus vecinas, Menorca conquista con sus espacios naturales y sus playas vírgenes. La isla es Reserva de la Biosfera de la UNESCO.' },
  },
  tenerife: {
    country: C.es,
    fr: { name: 'Tenerife : l’île du Teide', best: 'Toute l’année', desc: 'La plus grande des Canaries abrite le point culminant d’Espagne, le Teide. Ses paysages vont des forêts du nord aux plages ensoleillées du sud.' },
    es: { name: 'Tenerife: la isla del Teide', best: 'Todo el año', desc: 'La mayor de las Canarias alberga el pico más alto de España, el Teide. Sus paisajes van de los bosques del norte a las playas soleadas del sur.' },
  },
  istanbul: {
    country: C.tr,
    fr: { name: 'Istanbul', best: 'D’avril à juin et de septembre à novembre', desc: 'Un pont entre deux continents, où l’histoire ottomane côtoie la vie moderne des rives du Bosphore.' },
    es: { name: 'Estambul', best: 'De abril a junio y de septiembre a noviembre', desc: 'Un puente entre dos continentes, donde la historia otomana convive con la vida moderna a orillas del Bósforo.' },
  },
  london: {
    country: { fr: 'Royaume-Uni', es: 'Reino Unido' },
    fr: { name: 'Londres', best: 'De mai à septembre', desc: 'Une ville d’histoire et de culture, parfaite pour les musées, les théâtres et le shopping.' },
    es: { name: 'Londres', best: 'De mayo a septiembre', desc: 'Una ciudad de historia y cultura, perfecta para disfrutar de museos, teatros y compras.' },
  },
  paris: {
    country: { fr: 'France', es: 'Francia' },
    fr: { name: 'Paris', best: 'D’avril à juin et de septembre à octobre', desc: 'La Ville Lumière réunit la tour Eiffel, le Louvre et quelques-uns des plus beaux musées du monde.' },
    es: { name: 'París', best: 'De abril a junio y de septiembre a octubre', desc: 'La Ciudad de la Luz reúne la torre Eiffel, el Louvre y algunos de los mejores museos del mundo.' },
  },
  dubai: {
    country: { fr: 'Émirats arabes unis', es: 'Emiratos Árabes Unidos' },
    fr: { name: 'Dubaï', best: 'De novembre à mars', desc: 'Dubaï associe charme oriental et luxe futuriste : le Burj Khalifa, le shopping au Dubai Mall et les excursions dans le désert.' },
    es: { name: 'Dubái', best: 'De noviembre a marzo', desc: 'Dubái combina el encanto oriental con el lujo futurista: el Burj Khalifa, las compras en el Dubai Mall y las excursiones por el desierto.' },
  },
  cyprus: {
    country: { fr: 'Chypre', es: 'Chipre' },
    fr: { name: 'Chypre', best: 'D’avril à juin et de septembre à octobre', desc: '<p>Chypre, l’île où naquit selon la légende Aphrodite, réunit influences grecques et turques, une nature superbe et des millénaires d’histoire.</p>' + list(FR, [['Paphos', 'mosaïques romaines et Tombeaux des Rois'], ['Ayia Napa', 'la plage de Nissi et ses eaux turquoise'], ['Cap Greco', 'grottes marines et panoramas'], ['Massif du Troodos', 'villages traditionnels et églises byzantines'], ['Rocher d’Aphrodite', 'le lieu de naissance légendaire de la déesse, superbe au coucher du soleil']]) },
    es: { name: 'Chipre', best: 'De abril a junio y de septiembre a octubre', desc: '<p>Chipre, la isla donde según la leyenda nació Afrodita, reúne influencias griegas y turcas, una naturaleza espectacular y milenios de historia.</p>' + list(ES, [['Pafos', 'mosaicos romanos y Tumbas de los Reyes'], ['Ayia Napa', 'la playa de Nissi y sus aguas turquesas'], ['Cabo Greco', 'cuevas marinas y miradores'], ['Montes Troodos', 'pueblos tradicionales e iglesias bizantinas'], ['Roca de Afrodita', 'el legendario lugar de nacimiento de la diosa, precioso al atardecer']]) },
  },
  egypt: {
    country: { fr: 'Égypte', es: 'Egipto' },
    fr: { name: 'Égypte', best: 'D’octobre à avril', desc: '<p>L’Égypte est l’un des berceaux de la civilisation : des pyramides de Gizeh aux temples de Louxor et de Karnak, le long du Nil et jusqu’à Alexandrie, sur la Méditerranée.</p>' + list(FR, [['Pyramides de Gizeh', 'la seule des Sept Merveilles du monde antique encore debout'], ['Sphinx', 'le gardien du plateau de Gizeh'], ['Temple de Karnak', 'l’un des plus vastes ensembles religieux de l’Antiquité'], ['Vallée des Rois', 'les tombeaux des pharaons'], ['Khan el-Khalili', 'le souk historique du Caire'], ['Citadelle de Saladin', 'la forteresse qui domine Le Caire']]) + '<h3>Cuisine égyptienne</h3><p>À goûter : le koshary, plat populaire par excellence, la taamiya (falafel aux fèves), les grillades et, sur la côte, les poissons et fruits de mer.</p>' },
    es: { name: 'Egipto', best: 'De octubre a abril', desc: '<p>Egipto es una de las cunas de la civilización: de las pirámides de Guiza a los templos de Luxor y Karnak, a lo largo del Nilo y hasta Alejandría, en el Mediterráneo.</p>' + list(ES, [['Pirámides de Guiza', 'la única de las Siete Maravillas del mundo antiguo que sigue en pie'], ['Esfinge', 'la guardiana de la meseta de Guiza'], ['Templo de Karnak', 'uno de los mayores conjuntos religiosos de la Antigüedad'], ['Valle de los Reyes', 'las tumbas de los faraones'], ['Jan el-Jalili', 'el zoco histórico de El Cairo'], ['Ciudadela de Saladino', 'la fortaleza que domina El Cairo']]) + '<h3>Cocina egipcia</h3><p>Prueba el koshary, el plato popular por excelencia, la taamiya (falafel de habas), las carnes a la parrilla y, en la costa, el pescado y el marisco.</p>' },
  },
  maldives: {
    country: { fr: 'Maldives', es: 'Maldivas' },
    fr: { name: 'Maldives', best: 'De décembre à avril', desc: '<p>Plus d’un millier d’îles coralliennes au cœur de l’océan Indien, du sable blanc et des eaux turquoise : les Maldives sont une destination de choix pour le calme et la mer.</p>' + list(FR, [['Villas sur pilotis', 'des chambres posées sur le lagon'], ['Récifs coralliens', 'plongée et snorkeling'], ['Malé', 'la capitale, dense et animée'], ['Maafushi', 'une île habitée, pour découvrir l’hospitalité locale'], ['Îles-hôtels', 'un hôtel par île, pour s’isoler']]) + '<h3>Cuisine maldivienne</h3><p>À goûter : le mas huni (thon et noix de coco, au petit-déjeuner) et le poisson grillé du jour.</p>' },
    es: { name: 'Maldivas', best: 'De diciembre a abril', desc: '<p>Más de mil islas de coral en pleno océano Índico, arena blanca y aguas turquesas: Maldivas es un destino ideal para la calma y el mar.</p>' + list(ES, [['Villas sobre el agua', 'habitaciones suspendidas sobre la laguna'], ['Arrecifes de coral', 'buceo y snorkel'], ['Malé', 'la capital, densa y animada'], ['Maafushi', 'una isla habitada, para conocer la hospitalidad local'], ['Islas hotel', 'un hotel por isla, para desconectar']]) + '<h3>Cocina maldiva</h3><p>Prueba el mas huni (atún con coco, para desayunar) y el pescado fresco a la parrilla.</p>' },
  },
  morocco: {
    country: C.ma,
    fr: { name: 'Maroc', best: 'De mars à mai et de septembre à novembre', desc: '<p>Le Maroc réunit des héritages amazigh, arabe, africain et andalou. Des sommets enneigés de l’Atlas aux dunes de l’Erg Chebbi, chaque région a ses paysages, ses épices et son hospitalité.</p>' + list(FR, [['Marrakech', 'la ville rouge et la place Jemaa el-Fna'], ['Chefchaouen', 'la ville bleue, dans les montagnes du Rif'], ['Fès', 'sa médina et la Quaraouiyine, l’une des plus anciennes universités du monde'], ['Erg Chebbi', 'de grandes dunes dorées près de Merzouga'], ['Essaouira', 'la cité des vents et son festival Gnaoua']]) + '<h3>Cuisine marocaine</h3><p>À goûter : le tajine mijoté lentement, le couscous du vendredi, la pastilla sucrée-salée et le thé à la menthe, symbole d’hospitalité.</p>' },
    es: { name: 'Marruecos', best: 'De marzo a mayo y de septiembre a noviembre', desc: '<p>Marruecos reúne herencias amazigh, árabe, africana y andalusí. De las cumbres nevadas del Atlas a las dunas de Erg Chebbi, cada región tiene sus paisajes, sus especias y su hospitalidad.</p>' + list(ES, [['Marrakech', 'la ciudad roja y la plaza Jemaa el-Fna'], ['Chauen', 'la ciudad azul, en las montañas del Rif'], ['Fez', 'su medina y la Qarawiyyin, una de las universidades más antiguas del mundo'], ['Erg Chebbi', 'grandes dunas doradas junto a Merzouga'], ['Esauira', 'la ciudad del viento y su festival Gnaoua']]) + '<h3>Cocina marroquí</h3><p>Prueba el tajín cocinado a fuego lento, el cuscús de los viernes, la pastela agridulce y el té con menta, símbolo de hospitalidad.</p>' },
  },
  spain: {
    country: C.es,
    fr: { name: 'Espagne', best: 'D’avril à juin et de septembre à octobre', desc: '<p>L’Espagne mêle héritage andalou et villes contemporaines, avec une culture qui change d’une région à l’autre.</p>' + list(FR, [['Alhambra', 'le joyau de l’art nasride, à Grenade ; réservez vos billets bien à l’avance'], ['Sagrada Família', 'le chef-d’œuvre de Gaudí, à Barcelone'], ['Madrid', 'la capitale et le musée du Prado'], ['Séville', 'la ville du flamenco et des tapas']]) },
    es: { name: 'España', best: 'De abril a junio y de septiembre a octubre', desc: '<p>España combina la herencia andalusí con ciudades contemporáneas y una cultura que cambia de una región a otra.</p>' + list(ES, [['Alhambra', 'la joya del arte nazarí, en Granada; reserva las entradas con bastante antelación'], ['Sagrada Família', 'la obra maestra de Gaudí, en Barcelona'], ['Madrid', 'la capital y el Museo del Prado'], ['Sevilla', 'la ciudad del flamenco y las tapas']]) },
  },
  turkey: {
    country: C.tr,
    fr: { name: 'Turquie', best: 'D’avril à juin et de septembre à octobre', desc: '<p>Entre Europe et Asie, la Turquie va des plages de la Méditerranée aux montagnes enneigées, avec des siècles d’histoire dans chaque ville.</p>' + list(FR, [['Sainte-Sophie', 'un monument majeur de l’architecture byzantine, devenu mosquée sous les Ottomans'], ['Mosquée bleue', 'ses faïences bleues et ses six minarets'], ['Bosphore', 'le détroit qui sépare deux continents'], ['Cappadoce', 'cheminées de fées et montgolfières'], ['Antalya', 'la grande station de la côte méditerranéenne']]) + '<h3>Cuisine turque</h3><p>À goûter : les kebabs, les baklavas, le kaymak au miel, le thé et le café turcs.</p>' },
    es: { name: 'Turquía', best: 'De abril a junio y de septiembre a octubre', desc: '<p>Entre Europa y Asia, Turquía va de las playas del Mediterráneo a montañas nevadas, con siglos de historia en cada ciudad.</p>' + list(ES, [['Santa Sofía', 'obra cumbre de la arquitectura bizantina, convertida en mezquita por los otomanos'], ['Mezquita Azul', 'sus azulejos azules y sus seis minaretes'], ['Bósforo', 'el estrecho que separa dos continentes'], ['Capadocia', 'chimeneas de hadas y globos aerostáticos'], ['Antalya', 'la gran ciudad turística de la costa mediterránea']]) + '<h3>Cocina turca</h3><p>Prueba los kebabs, el baklava, el kaymak con miel, y el té y el café turcos.</p>' },
  },
};
DEST_TEXT['dubai-uae'] = DEST_TEXT.dubai;
DEST_TEXT['france-paris'] = DEST_TEXT.paris;

/** Returns a copy of a destinations row with fr/es fields and a working photo. */
export function localizeDest(d) {
  if (!d || !d.slug) return d;
  const out = { ...d };
  const photo = DEST_PHOTOS[d.slug];
  if (photo) {
    out.image_url = photo.src;
    out.image_credit = photo;
  }
  const x = DEST_TEXT[d.slug];
  if (x) {
    for (const l of ['fr', 'es']) {
      out[`name_${l}`] = x[l].name;
      out[`country_${l}`] = x.country[l];
      out[`description_${l}`] = x[l].desc;
      out[`best_time_${l}`] = x[l].best;
    }
  }
  return out;
}

/** "Egypt" instead of "Egypt, Egypt" when the destination is the country itself. */
export function destTitle(name, country, guide, lang) {
  const place = country && country !== name ? `${name}${lang === 'ar' ? '،' : ','} ${country}` : name;
  return `${place} — ${guide}`;
}
