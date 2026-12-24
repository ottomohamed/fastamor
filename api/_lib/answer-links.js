// Turns the assistant's link requests into real URLs, on the server.
// The model never writes URLs: it names what the traveller needs ("hotel in Rome"),
// and every address is built here from patterns that were opened and checked.
import { tiqetsPage, goCityPage, bagsPage, scooterPage } from './partner-pages.js';
import { rightsCase } from './passenger-rights.js';
// Titles of our pages on dishes (api/_data/food.json).
const DISHES = {
  "boeuf-bourguignon": {"en": "Bœuf bourguignon: what is in it, and a recipe with or without wine", "ar": "البوف بورغينيون: مكوناته ووصفته بالنبيذ أو بدونه", "fr": "Bœuf bourguignon : ce qu’il contient, et une recette avec ou sans vin", "es": "Bœuf bourguignon: qué lleva y receta con o sin vino", "de": "Bœuf bourguignon: was drin ist, Rezept mit oder ohne Wein"},
  "ratatouille": {"en": "Ratatouille: the vegetable stew of Nice, and the recipe", "ar": "الراتاتوي: يخنة خضار نيس ووصفتها", "fr": "Ratatouille : le plat de légumes de Nice, et la recette", "es": "Ratatouille: el pisto de Niza y su receta", "de": "Ratatouille: der Gemüseeintopf aus Nizza und das Rezept"},
  "crepes-galettes": {"en": "Crêpes and galettes of Brittany: the difference, and 2 recipes", "ar": "الكريب والغاليت من بريتاني: الفرق بينهما ووصفتان", "fr": "Crêpes et galettes bretonnes : la différence et 2 recettes", "es": "Crêpes y galettes de Bretaña: la diferencia y 2 recetas", "de": "Crêpes und Galettes aus der Bretagne: Unterschied und 2 Rezepte"},
  "quiche-lorraine": {"en": "Quiche lorraine: the original recipe, with or without cheese", "ar": "الكيش اللوريني: الوصفة الأصلية بالجبن أو بدونه", "fr": "Quiche lorraine : la recette d’origine, avec ou sans fromage", "es": "Quiche lorraine: la receta original, con o sin queso", "de": "Quiche lorraine: das Originalrezept, mit oder ohne Käse"},
  "bouillabaisse": {"en": "Bouillabaisse of Marseille: the charter, how it is served, a home recipe", "ar": "البويابيس المارسيلية: الميثاق وطريقة التقديم ووصفة منزلية", "fr": "Bouillabaisse marseillaise : la charte, le service et une recette maison", "es": "Bullabesa de Marsella: la carta, cómo se sirve y receta casera", "de": "Bouillabaisse aus Marseille: die Charta, der Service, ein Hausrezept"},
  "french-onion-soup": {"en": "French onion soup: the Paris classic, and a recipe without wine", "ar": "حساء البصل الفرنسي: طبق باريس الكلاسيكي ووصفة بلا نبيذ", "fr": "Soupe à l’oignon gratinée : le classique parisien, et une recette sans vin", "es": "Sopa de cebolla francesa: el clásico de París y una receta sin vino", "de": "Französische Zwiebelsuppe: der Pariser Klassiker und ein Rezept ohne Wein"},
  "baguette-croissant": {"en": "Baguette and croissant: how to buy them in France like a local", "ar": "الباغيت والكرواسون: كيف تشتريهما في فرنسا كأهلها", "fr": "Baguette et croissant : bien les choisir à la boulangerie", "es": "Baguette y cruasán: cómo comprarlos en Francia como un local", "de": "Baguette und Croissant: so kaufst du sie in Frankreich wie ein Einheimischer"},
  "creme-brulee": {"en": "Crème brûlée: its history since 1691, and an easy recipe", "ar": "الكريم بروليه: تاريخه منذ 1691 ووصفة سهلة", "fr": "Crème brûlée : son histoire depuis 1691, et une recette facile", "es": "Crème brûlée: su historia desde 1691 y una receta fácil", "de": "Crème brûlée: ihre Geschichte seit 1691 und ein einfaches Rezept"},
  "sushi": {"en": "Sushi in Japan: how to order, eat it right, and make it", "ar": "السوشي في اليابان: كيف تطلبه وتأكله وتصنعه", "fr": "Sushi au Japon : commander, manger et faire maison", "es": "Sushi en Japón: cómo pedirlo, comerlo y hacerlo en casa", "de": "Sushi in Japan: bestellen, richtig essen, selbst machen"},
  "ramen": {"en": "Ramen in Japan: the four broths, how to order, and recipe", "ar": "الرامن في اليابان: أربعة أنواع من المرق وكيف تطلبه ووصفة", "fr": "Ramen au Japon : les quatre bouillons, commander, recette", "es": "Ramen en Japón: los cuatro caldos, cómo pedirlo y receta", "de": "Ramen in Japan: die vier Brühen, bestellen, Rezept"},
  "tempura": {"en": "Tempura: its Portuguese roots, how to eat it, and recipe", "ar": "التمبورا: أصلها البرتغالي وكيف تؤكل ووصفة", "fr": "Tempura : ses racines portugaises, la manger, la recette", "es": "Tempura: sus raíces portuguesas, cómo comerla y receta", "de": "Tempura: portugiesische Wurzeln, richtig essen, Rezept"},
  "okonomiyaki": {"en": "Okonomiyaki: Osaka or Hiroshima style, and a recipe", "ar": "الأوكونومياكي: على طريقة أوساكا أم هيروشيما؟ مع الوصفة", "fr": "Okonomiyaki : façon Osaka ou Hiroshima, et la recette", "es": "Okonomiyaki: estilo Osaka o Hiroshima, y receta", "de": "Okonomiyaki: Osaka oder Hiroshima, mit Rezept"},
  "takoyaki": {"en": "Takoyaki: Osaka's octopus balls, how to eat them, recipe", "ar": "التاكوياكي: كرات الأخطبوط في أوساكا وكيف تؤكل ووصفة", "fr": "Takoyaki : les boulettes de poulpe d'Osaka, et la recette", "es": "Takoyaki: las bolas de pulpo de Osaka, y la receta", "de": "Takoyaki: Osakas Oktopusbällchen, richtig essen, Rezept"},
  "udon": {"en": "Udon: Kagawa, the udon prefecture, and kitsune udon recipe", "ar": "الأودون: كاغاوا عاصمته، ووصفة أودون «كيتسوني»", "fr": "Udon : Kagawa, la préfecture de l'udon, et la recette", "es": "Udon: Kagawa, la prefectura del udon, y kitsune udon", "de": "Udon: Kagawa, die Udon-Präfektur, und Kitsune-Udon"},
  "yakitori": {"en": "Yakitori: the skewers by name, salt or sauce, and recipe", "ar": "الياكيتوري: الأسياخ بأسمائها، بالملح أم بالصلصة، ووصفة", "fr": "Yakitori : les brochettes par leur nom, sel ou sauce", "es": "Yakitori: las brochetas por su nombre, sal o salsa, receta", "de": "Yakitori: Spieße beim Namen, Salz oder Soße, Rezept"},
  "mochi": {"en": "Mochi and daifuku: the rice cake of New Year, and recipe", "ar": "الموتشي والدايفوكو: كعكة أرز رأس السنة، مع الوصفة", "fr": "Mochi et daifuku : le gâteau de riz du Nouvel An", "es": "Mochi y daifuku: el pastel de arroz de Año Nuevo, y receta", "de": "Mochi und Daifuku: der Reiskuchen zu Neujahr, mit Rezept"},
  "turkish-kebab": {"en": "Turkish kebab: Adana, Urfa and the rest, with a recipe", "ar": "الكباب التركي: الفرق بين أضنة وأورفا ووصفة للبيت", "fr": "Kebab turc : Adana, Urfa et les autres, avec recette", "es": "Kebab turco: Adana, Urfa y los demás, con receta", "de": "Türkischer Kebab: Adana, Urfa und mehr, mit Rezept"},
  "doner-kebab": {"en": "Döner kebab: Turkey or Berlin? And an İskender recipe", "ar": "الدونر: تركي أم برليني؟ مع وصفة الإسكندر", "fr": "Döner kebab : turc ou berlinois ? Et la recette İskender", "es": "Döner kebab: ¿turco o berlinés? Y receta de İskender", "de": "Döner Kebab: türkisch oder Berlin? Mit İskender-Rezept"},
  "lahmacun": {"en": "Lahmacun: garlic or onion? How to eat it, and a recipe", "ar": "اللحم بعجين التركي: بالثوم أم بالبصل؟ مع الوصفة", "fr": "Lahmacun : à l'ail ou à l'oignon ? Avec la recette", "es": "Lahmacun: ¿con ajo o con cebolla? Y la receta", "de": "Lahmacun: mit Knoblauch oder Zwiebel? Mit Rezept"},
  "turkish-pide": {"en": "Turkish pide: open or closed, Black Sea style, and a recipe", "ar": "البيدا التركية: المفتوحة والمغلقة ووصفة بحشوتين", "fr": "Pide turc : ouvert ou fermé, mer Noire et recette", "es": "Pide turco: abierto o cerrado, mar Negro y receta", "de": "Türkische Pide: offen oder geschlossen, mit Rezept"},
  "turkish-manti": {"en": "Turkish mantı: forty on a spoon, Kayseri style, and recipe", "ar": "المانتي التركي: أربعون حبة في ملعقة، مع الوصفة", "fr": "Mantı turcs : quarante dans une cuillère, et la recette", "es": "Mantı turcos: cuarenta en una cuchara, y la receta", "de": "Türkische Mantı: vierzig auf einem Löffel, mit Rezept"},
  "turkish-breakfast": {"en": "Turkish breakfast: what is on the table, and menemen", "ar": "الفطور التركي: ماذا على المائدة؟ مع وصفة المينيمين", "fr": "Petit déjeuner turc : ce qu'il contient, et le menemen", "es": "Desayuno turco: qué hay en la mesa, y menemen", "de": "Türkisches Frühstück: was auf den Tisch kommt, Menemen"},
  "turkish-baklava": {"en": "Turkish baklava: how to spot a good one, and a recipe", "ar": "البقلاوة التركية: كيف تعرف الجيدة؟ مع الوصفة", "fr": "Baklava turc : reconnaître un bon, et la recette", "es": "Baklava turca: cómo reconocer la buena, y receta", "de": "Türkisches Baklava: gutes erkennen, mit Rezept"},
  "turkish-kunefe": {"en": "Künefe: the hot cheese dessert of Antakya, with recipe", "ar": "الكنافة التركية من أنطاكية: سر الجبن ووصفة بالمقلاة", "fr": "Künefe : le dessert au fromage d'Antakya, et la recette", "es": "Künefe: el postre de queso caliente de Antakya, y receta", "de": "Künefe: heißes Käsedessert aus Antakya, mit Rezept"},
  "pizza-napoletana": {"en": "Neapolitan pizza: the rules, how to order, and a recipe", "ar": "البيتزا النابوليتانية: قواعدها وكيف تطلبها ووصفتها", "fr": "Pizza napolitaine : règles, commande et recette", "es": "Pizza napolitana: las reglas, cómo pedirla y receta", "de": "Neapolitanische Pizza: Regeln, Bestellen und Rezept"},
  "spaghetti-carbonara": {"en": "Spaghetti carbonara: no cream, and how not to scramble it", "ar": "سباغيتي كاربونارا بلا كريمة: سر الصلصة الناعمة", "fr": "Spaghetti carbonara : sans crème, et sans œufs brouillés", "es": "Espaguetis carbonara: sin nata y sin que se cuaje", "de": "Spaghetti Carbonara ohne Sahne: so gerinnt nichts"},
  "lasagne-bolognese": {"en": "Lasagne alla bolognese: the real ragù, step by step", "ar": "اللازانيا البولونيزية: الراغو الأصلي خطوة بخطوة", "fr": "Lasagnes à la bolognaise : le vrai ragù pas à pas", "es": "Lasaña a la boloñesa: el ragú auténtico, paso a paso", "de": "Lasagne alla bolognese: das echte Ragù, Schritt für Schritt"},
  "risotto-milanese": {"en": "Risotto alla milanese: the saffron risotto of Milan", "ar": "الريزوتو الميلاني بالزعفران: أصله وسر قوامه", "fr": "Risotto à la milanaise : le risotto au safran de Milan", "es": "Risotto a la milanesa: el risotto de azafrán de Milán", "de": "Risotto alla milanese: Mailands Safranrisotto"},
  "pesto-genovese": {"en": "Pesto genovese: the 7 ingredients, and how to make it", "ar": "البيستو الجنوي: مكوناته السبعة وكيف تحضره أخضر", "fr": "Pesto génois : les 7 ingrédients et la recette", "es": "Pesto genovés: los 7 ingredientes y cómo hacerlo", "de": "Pesto genovese: die 7 Zutaten und das Rezept"},
  "tiramisu": {"en": "Tiramisù: who invented it, and a recipe with cooked egg", "ar": "التيراميسو: من اخترعه؟ ووصفة بلا كحول ولا بيض نيئ", "fr": "Tiramisù : qui l'a inventé, et une recette à l'œuf cuit", "es": "Tiramisú: quién lo inventó y receta con huevo cocido", "de": "Tiramisù: wer hat es erfunden? Rezept ohne rohes Ei"},
  "gelato-granita": {"en": "Gelato and granita: spot the good ones, and 2 recipes", "ar": "الجيلاتو والغرانيتا: كيف تعرف الجيد؟ مع وصفتين", "fr": "Gelato et granita : reconnaître les bons, et 2 recettes", "es": "Gelato y granita: cómo reconocer el bueno y 2 recetas", "de": "Gelato und Granita: gute Eisdielen erkennen, 2 Rezepte"},
  "arancini": {"en": "Arancini or arancine: Sicily's rice balls, and a recipe", "ar": "الأرانتشيني: كرات الأرز الصقلية وأسرارها ووصفتها", "fr": "Arancini ou arancine : les boules de riz de Sicile", "es": "Arancini o arancine: las bolas de arroz de Sicilia", "de": "Arancini oder Arancine: Siziliens Reisbällchen"},
  "paella-valenciana": {"en": "Paella valenciana: what goes in it, and the recipe", "ar": "باييا فالنسيا: مكوناتها الأصلية ووصفتها بالمقادير", "fr": "Paella valencienne : les vrais ingrédients et la recette", "es": "Paella valenciana: qué lleva y receta con cantidades", "de": "Paella valenciana: Zutaten und Rezept mit Mengen"},
  "tortilla-espanola": {"en": "Spanish tortilla: with or without onion, and the recipe", "ar": "التورتيا الإسبانية: بالبصل أم بدونه؟ مع الوصفة", "fr": "Tortilla espagnole : avec ou sans oignon, et la recette", "es": "Tortilla de patatas: con o sin cebolla, y receta", "de": "Spanische Tortilla: mit oder ohne Zwiebel, mit Rezept"},
  "gazpacho-salmorejo": {"en": "Gazpacho and salmorejo: the difference, and 2 recipes", "ar": "الغاسباتشو والسالموريخو: الفرق بينهما ووصفتان", "fr": "Gazpacho et salmorejo : la différence et 2 recettes", "es": "Gazpacho y salmorejo: en qué se diferencian y 2 recetas", "de": "Gazpacho und Salmorejo: der Unterschied und 2 Rezepte"},
  "spanish-tapas": {"en": "Spanish tapas: where they are free, and 2 recipes", "ar": "التاباس الإسبانية: أين تقدم مجانا؟ مع وصفتين", "fr": "Tapas espagnoles : où sont-elles gratuites ? Et 2 recettes", "es": "Tapas en España: dónde son gratis y 2 recetas", "de": "Tapas in Spanien: wo sie gratis sind, und 2 Rezepte"},
  "cocido-madrileno": {"en": "Cocido madrileño: the chickpea stew served in 3 rounds", "ar": "كوسيدو مدريد: طبق الحمص الذي يقدم على 3 مراحل", "fr": "Cocido madrilène : le pot-au-feu de pois chiches", "es": "Cocido madrileño: los tres vuelcos, paso a paso", "de": "Cocido madrileño: Madrids Kichererbseneintopf"},
  "pulpo-a-la-gallega": {"en": "Pulpo a la gallega: Galician octopus, and how to cook it", "ar": "الأخطبوط الغاليسي: كيف يطهى ليصير طريا", "fr": "Poulpe à la galicienne : cuisson tendre et recette", "es": "Pulpo a la gallega: cómo cocerlo para que quede tierno", "de": "Pulpo a la gallega: so wird Oktopus zart"},
  "fabada-asturiana": {"en": "Fabada asturiana: the bean stew of Asturias, with recipe", "ar": "الفابادا: طبق الفاصوليا الأشهر في أستورياس ووصفته", "fr": "Fabada asturienne : haricots, compango et recette", "es": "Fabada asturiana: fabes, compango y receta", "de": "Fabada asturiana: Bohneneintopf aus Asturien, Rezept"},
  "churros-con-chocolate": {"en": "Churros with chocolate: churros or porras, and a recipe", "ar": "التشوروس بالشوكولاتة: الفرق عن البوراس ووصفة آمنة", "fr": "Churros au chocolat : churros ou porras, et la recette", "es": "Churros con chocolate: churro o porra, y la receta", "de": "Churros mit Schokolade: Churro oder Porra, mit Rezept"},
  "moroccan-harira": {
    "en": "Harira: the Moroccan soup, city by city, and 2 recipes",
    "ar": "الحريرة المغربية: اختلافها بين المدن ووصفتان",
    "fr": "Harira marocaine : variantes par ville et 2 recettes",
    "es": "Harira marroquí: variantes por ciudad y 2 recetas",
    "de": "Harira: marokkanische Suppe, Varianten und 2 Rezepte"
  },
  "moroccan-pastilla": {
    "en": "Moroccan pastilla: Fes, the coast and 2 recipes",
    "ar": "البسطيلة المغربية: فاس والساحل ووصفتان",
    "fr": "Pastilla marocaine : Fès, la côte et 2 recettes",
    "es": "Pastela marroquí: Fez, la costa y 2 recetas",
    "de": "Marokkanische Pastilla: Fès, Küste, 2 Rezepte"
  },
  "moroccan-tangia": {
    "en": "Tangia of Marrakech: the jar, the hammam, 2 recipes",
    "ar": "الطنجية المراكشية: الجرة والحمام ووصفتان",
    "fr": "Tangia de Marrakech : jarre, hammam et 2 recettes",
    "es": "Tangia de Marrakech: la jarra, el hamam y 2 recetas",
    "de": "Tangia aus Marrakesch: Krug, Hammam, 2 Rezepte"
  },
  "moroccan-rfissa": {
    "en": "Rfissa: Moroccan chicken with lentils, and 2 recipes",
    "ar": "الرفيسة المغربية بالدجاج والعدس، مع وصفتين",
    "fr": "Rfissa marocaine au poulet et lentilles : 2 recettes",
    "es": "Rfissa marroquí de pollo y lentejas: 2 recetas",
    "de": "Rfissa: marokkanisches Huhn mit Linsen, 2 Rezepte"
  },
  "moroccan-msemen-baghrir": {
    "en": "Msemen and baghrir: Moroccan pancakes, 2 recipes",
    "ar": "المسمن والبغرير: الفرق بينهما ووصفتان",
    "fr": "Msemen et baghrir : crêpes marocaines, 2 recettes",
    "es": "Msemen y baghrir: tortitas marroquíes, 2 recetas",
    "de": "Msemen und Baghrir: Pfannkuchen aus Marokko, 2 Rezepte"
  },
  "moroccan-mint-tea-sweets": {
    "en": "Moroccan mint tea and sweets: how to make them",
    "ar": "أتاي بالنعناع والحلويات المغربية، مع وصفتين",
    "fr": "Thé à la menthe marocain et pâtisseries : 2 recettes",
    "es": "Té marroquí con menta y dulces: cómo se hacen",
    "de": "Marokkanischer Minztee und Gebäck: 2 Rezepte"
  }
};

export const T = {
  en: { tiqets: 'Museum and attraction tickets on Tiqets', nTickets: 'Entry tickets', pass: 'One pass for several sights with Go City', nPass: 'City pass', esim2: 'Data plans with Airalo', nEsim2: 'Another eSIM', bags: 'Leave your bags near you with Radical Storage', nBags: 'Luggage storage', scooter: 'Scooters, motorbikes and bicycles on BikesBooking', nScooter: 'Scooter hire',
    claim: 'Claims for you and keeps a share. Claiming yourself is free', nClaim: 'Claim with', carDeal: 'Cars, prices and dates on EconomyBookings', carMap: 'Rental companies with phone numbers on Google Maps', carAll: 'Compare several sites on Fastamor Car', nCarMap: 'Car hire companies', hotel: 'Compare prices and book', tours: 'Tours and tickets on Klook', car: 'Compare rental companies on Fastamor Car', transfer: 'Pre-booked driver with Kiwitaxi', esim: 'Data plans with Yesim', map: 'Places, ratings and opening hours on Google Maps', directions: 'Route and public transport on Google Maps', web: 'Search results on Google', rights: 'Official European Union page', guide: 'Fastamor guide',
    nHotel: 'Hotels', nTours: 'Tours and tickets', nCar: 'Car hire', nTransfer: 'Airport transfer', nEsim: 'Travel eSIM', nMap: 'On the map', nDirections: 'Directions', nWeb: 'More information', nRights: 'Air passenger rights' },
  ar: { tiqets: 'تذاكر المتاحف والمعالم على Tiqets', nTickets: 'تذاكر الدخول', pass: 'بطاقة واحدة لعدة معالم مع Go City', nPass: 'بطاقة المدينة السياحية', esim2: 'باقات إنترنت من Airalo', nEsim2: 'شريحة eSIM أخرى', bags: 'اترك حقائبك في مكان قريب مع Radical Storage', nBags: 'حفظ الأمتعة', scooter: 'سكوترات ودراجات على BikesBooking', nScooter: 'كراء سكوتر',
    claim: 'تطالب بالتعويض نيابة عنك وتأخذ نسبة منه. المطالبة بنفسك مجانية', nClaim: 'المطالبة عبر', carDeal: 'سيارات وأسعار وتواريخ على EconomyBookings', carMap: 'شركات الكراء وأرقام هواتفها على خرائط Google', carAll: 'قارن عدة مواقع في فاستامور كار', nCarMap: 'شركات كراء السيارات', hotel: 'قارن الأسعار واحجز', tours: 'جولات وتذاكر على Klook', car: 'قارن شركات الكراء في فاستامور كار', transfer: 'سائق محجوز مسبقاً مع Kiwitaxi', esim: 'باقات إنترنت من Yesim', map: 'أماكن وتقييمات وأوقات العمل على خرائط Google', directions: 'الطريق والنقل العام على خرائط Google', web: 'نتائج البحث في Google', rights: 'الصفحة الرسمية للاتحاد الأوروبي (بالإنجليزية)', guide: 'دليل فاستامور',
    nHotel: 'فنادق', nTours: 'جولات وتذاكر', nCar: 'كراء سيارة', nTransfer: 'النقل من المطار', nEsim: 'شريحة eSIM للسفر', nMap: 'على الخريطة', nDirections: 'الطريق', nWeb: 'معلومات إضافية', nRights: 'حقوق المسافرين جواً' },
  fr: { tiqets: 'Billets de musées et monuments sur Tiqets', nTickets: 'Billets d’entrée', pass: 'Un seul pass pour plusieurs sites avec Go City', nPass: 'Pass touristique', esim2: 'Forfaits data Airalo', nEsim2: 'Autre eSIM', bags: 'Déposez vos bagages près de vous avec Radical Storage', nBags: 'Consigne à bagages', scooter: 'Scooters, motos et vélos sur BikesBooking', nScooter: 'Location de scooter',
    claim: 'Réclame pour vous contre une part. Le faire vous-même est gratuit', nClaim: 'Réclamer avec', carDeal: 'Voitures, prix et dates sur EconomyBookings', carMap: 'Loueurs et numéros de téléphone sur Google Maps', carAll: 'Comparez plusieurs sites sur Fastamor Car', nCarMap: 'Agences de location', hotel: 'Comparez les prix et réservez', tours: 'Visites et billets sur Klook', car: 'Comparez les loueurs sur Fastamor Car', transfer: 'Chauffeur réservé à l’avance avec Kiwitaxi', esim: 'Forfaits data Yesim', map: 'Lieux, avis et horaires sur Google Maps', directions: 'Itinéraire et transports sur Google Maps', web: 'Résultats de recherche Google', rights: 'Page officielle de l’Union européenne', guide: 'Guide Fastamor',
    nHotel: 'Hôtels', nTours: 'Visites et billets', nCar: 'Location de voiture', nTransfer: 'Transfert aéroport', nEsim: 'eSIM de voyage', nMap: 'Sur la carte', nDirections: 'Itinéraire', nWeb: 'Plus d’informations', nRights: 'Droits des passagers aériens' },
  es: { tiqets: 'Entradas de museos y monumentos en Tiqets', nTickets: 'Entradas', pass: 'Un solo pase para varios lugares con Go City', nPass: 'Pase turístico', esim2: 'Planes de datos de Airalo', nEsim2: 'Otra eSIM', bags: 'Deja tu equipaje cerca con Radical Storage', nBags: 'Consigna de equipaje', scooter: 'Scooters, motos y bicicletas en BikesBooking', nScooter: 'Alquiler de scooter',
    claim: 'Reclama por ti a cambio de una parte. Hacerlo tú mismo es gratis', nClaim: 'Reclamar con', carDeal: 'Coches, precios y fechas en EconomyBookings', carMap: 'Empresas y teléfonos en Google Maps', carAll: 'Compara varios sitios en Fastamor Car', nCarMap: 'Empresas de alquiler', hotel: 'Compara precios y reserva', tours: 'Tours y entradas en Klook', car: 'Compara empresas en Fastamor Car', transfer: 'Conductor reservado con Kiwitaxi', esim: 'Planes de datos de Yesim', map: 'Lugares, valoraciones y horarios en Google Maps', directions: 'Ruta y transporte público en Google Maps', web: 'Resultados de búsqueda en Google', rights: 'Página oficial de la Unión Europea', guide: 'Guía Fastamor',
    nHotel: 'Hoteles', nTours: 'Tours y entradas', nCar: 'Alquiler de coche', nTransfer: 'Traslado al aeropuerto', nEsim: 'eSIM de viaje', nMap: 'En el mapa', nDirections: 'Cómo llegar', nWeb: 'Más información', nRights: 'Derechos de los pasajeros aéreos' },
  de: { tiqets: 'Tickets für Museen und Sehenswürdigkeiten bei Tiqets', nTickets: 'Eintrittskarten', pass: 'Ein Pass für mehrere Sehenswürdigkeiten mit Go City', nPass: 'City-Pass', esim2: 'Datenpakete von Airalo', nEsim2: 'Weitere eSIM', bags: 'Gepäck in der Nähe abgeben mit Radical Storage', nBags: 'Gepäckaufbewahrung', scooter: 'Roller, Motorräder und Fahrräder bei BikesBooking', nScooter: 'Roller mieten',
    claim: 'Fordert für dich gegen einen Anteil. Selbst einreichen ist kostenlos', nClaim: 'Einreichen mit', carDeal: 'Autos, Preise und Termine bei EconomyBookings', carMap: 'Vermieter mit Telefonnummern auf Google Maps', carAll: 'Mehrere Portale bei Fastamor Car vergleichen', nCarMap: 'Autovermieter', hotel: 'Preise vergleichen und buchen', tours: 'Touren und Tickets bei Klook', car: 'Mietwagenanbieter bei Fastamor Car vergleichen', transfer: 'Fahrer vorab buchen bei Kiwitaxi', esim: 'Datenpakete von Yesim', map: 'Orte, Bewertungen und Öffnungszeiten auf Google Maps', directions: 'Route und Nahverkehr auf Google Maps', web: 'Suchergebnisse bei Google', rights: 'Offizielle Seite der Europäischen Union', guide: 'Fastamor Reiseführer',
    nHotel: 'Hotels', nTours: 'Touren und Tickets', nCar: 'Mietwagen', nTransfer: 'Flughafentransfer', nEsim: 'Reise-eSIM', nMap: 'Auf der Karte', nDirections: 'Route', nWeb: 'Mehr Informationen', nRights: 'Fluggastrechte' },
};


// Countries with their own Yesim page (others open the country search on the home page).
const YESIM = new Set(['thailand', 'egypt', 'turkey', 'united-arab-emirates', 'united-kingdom', 'united-states', 'cape-verde', 'cuba', 'china', 'germany', 'vietnam', 'japan']);

const text = (v, max = 90) => (typeof v === 'string' ? v.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max) : '');
const slug = v => text(v).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const enc = encodeURIComponent;
export const go = (partner, kind, lang, to) => `/go/${partner}?${new URLSearchParams({ s: `chat_ai-${kind}_${lang}`, ...(to ? { to } : {}) })}`;
const webSearch = (q, lang) => `https://www.google.com/search?q=${enc(q)}&hl=${lang}`;
export const mapSearch = (q, lang) => `https://www.google.com/maps/search/?api=1&query=${enc(q)}&hl=${lang}`;

// EconomyBookings pages, taken from its own list of locations (our server cannot check
// them live). Every country listed has a page; airports only where the page was seen.
const CAR_COUNTRIES = {
  'oceania': 'australia fiji guam new-caledonia new-zealand saipan samoa vanuatu',
  'asia': 'brunei cambodia india indonesia japan jordan kazakhstan kuwait kyrgyzstan laos malaysia mongolia nepal philippines singapore south-korea sri-lanka taiwan thailand united-arab-emirates uzbekistan vietnam',
  'africa': 'algeria angola bahrain benin botswana cameroon cape-verde djibouti egypt ethiopia gabon gambia ivory-coast kenya lebanon lesotho libya madagascar malawi mauritania mauritius morocco mozambique namibia oman qatar reunion rwanda saudi-arabia senegal seychelles south-africa tanzania togo tunisia uganda zambia zimbabwe',
  'south-america': 'antigua-and-barbuda argentina aruba bahamas barbados bolivia brazil cayman-islands chile colombia costa-rica curacao dominican-republic ecuador el-salvador french-guiana guatemala guyana honduras martinique mexico nicaragua panama paraguay peru puerto-rico suriname trinidad-and-tobago uruguay venezuela',
  'north-america': 'belize canada grenada guadeloupe haiti jamaica',
  'europe': 'albania andorra armenia austria azerbaijan belarus belgium bosnia-and-herzegovina bulgaria croatia cyprus czech-republic denmark estonia faroe-islands finland france georgia germany greece hungary iceland ireland israel italy kosovo latvia lithuania luxembourg macedonia malta moldova monaco montenegro netherlands norway poland portugal romania serbia slovakia slovenia spain-mainland sweden switzerland turkey ukraine united-kingdom',
};
const CAR_REGION = Object.fromEntries(Object.entries(CAR_COUNTRIES).flatMap(([region, list]) => list.split(' ').map(c => [c, `${region}/${c}`])));
const CAR_ALIAS = { uae: 'united-arab-emirates', uk: 'united-kingdom', england: 'united-kingdom', scotland: 'united-kingdom', czechia: 'czech-republic', turkiye: 'turkey', 'north-macedonia': 'macedonia', 'cabo-verde': 'cape-verde', spain: 'spain-mainland', korea: 'south-korea', 'the-netherlands': 'netherlands' };
// Islands that have their own page instead of the country's.
const CAR_ISLANDS = { 'spain-canary-islands': 'tfs tfn lpa ace fue spc', 'spain-balearic-islands': 'pmi ibz mah', 'greece-crete-island': 'her chq', 'france-corsica': 'aja bia fsc cly', 'portugal-azores-islands': 'pdl ter hor' };
const CAR_AIRPORTS = Object.fromEntries(Object.entries({
  'africa/morocco': 'rabat/rba marrakech/rak casablanca/cmn agadir/aga tangier/tng fes/fez nador/ndr',
  'europe/spain-mainland': 'malaga/agp barcelona/bcn alicante/alc madrid/mad valencia/vlc seville/svq bilbao/bio',
}).flatMap(([base, list]) => list.split(' ').map(a => [a.slice(-3), `${base}/${a}`])));

export function carPage(country, iata) {
  if (CAR_AIRPORTS[iata]) return { exact: true, path: CAR_AIRPORTS[iata] };
  const island = Object.keys(CAR_ISLANDS).find(k => CAR_ISLANDS[k].split(' ').includes(iata));
  const path = island ? `europe/${island}` : CAR_REGION[CAR_ALIAS[country] || country];
  return path ? { exact: false, path } : null;
}

// Country names in our five languages -> English slug, to catch a country that
// contradicts the name shown on the button.
const COUNTRY_BY_NAME = new Map();
for (let a = 65; a <= 90; a++) for (let b = 65; b <= 90; b++) {
  const code = String.fromCharCode(a, b);
  const name = l => new Intl.DisplayNames([l], { type: 'region', fallback: 'none' }).of(code);
  const en = name('en');
  if (en) for (const l of ['en', 'ar', 'fr', 'es', 'de']) COUNTRY_BY_NAME.set((name(l) || en).toLowerCase(), slug(en));
}
const realCountry = r => COUNTRY_BY_NAME.get(text(r.country_label).toLowerCase()) || slug(r.country);

function carLinks(r, lang, t, label, place, L) {
  const iata = text(r.iata).toLowerCase(), where = text(r.place_label) || place;
  const page = carPage(realCountry(r), iata);
  const out = [];
  if (page) out.push({ name: page.exact ? `${t.nCar}: ${where}` : text(r.country_label) ? `${t.nCar}: ${text(r.country_label)}` : t.nCar, desc: t.carDeal,
    url: go('economybookings', 'car', lang, `https://www.economybookings.com/car-rental/${page.path}`), icon: 'car' });
  // The map always knows the exact place, so it comes first when the partner page is only for the country.
  if (place) out.splice(page?.exact ? 1 : 0, 0, { name: `${t.nCarMap}: ${where}`, desc: t.carMap, url: mapSearch(`car rental ${place}`, lang), icon: 'map' });
  // Our own comparison page always comes first.
  // It opens on the place asked for (see api/car-page.js).
  const q = new URLSearchParams({ to: where, q: place, c: realCountry(r), ...(iata.length === 3 ? { a: iata } : {}) });
  out.unshift({ name: where ? `Fastamor Car: ${where}` : 'Fastamor Car', desc: t.carAll, url: place ? `${L('/car')}?${q}` : L('/car'), icon: 'car' });
  return out;
}

async function build(r, lang, site) {
  const t = T[lang] || T.en;
  const L = p => (lang === 'en' ? p : `/${lang}${p}`);
  const place = text(r.place), shown = text(r.place_label) || place, q = text(r.q) || place, label = text(r.label, 70);
  switch (r.kind) {
    case 'hotel': {
      if (!place) return [];
      const p = new URLSearchParams({ aid: 'fastamor', campaign: `chat_ai-hotel_${lang}`, address: place });
      if (/^\d{4}-\d{2}-\d{2}$/.test(r.date || '')) p.set('checkin', r.date);
      return [{ name: label || `${t.nHotel}: ${shown}`, desc: t.hotel, url: `https://www.stay22.com/allez/roam?${p}`, icon: 'hotel' }];
    }
    case 'tours': {
      if (!q) return [];
      const city = slug((r.city || q).split(',')[0]), tickets = tiqetsPage(city, slug(q)), pass = goCityPage(city);
      // "extra" links come after everything else the assistant asked for.
      return [{ name: label || `${t.nTours}: ${q}`, desc: t.tours, url: go('klook', 'tours', lang, `https://www.klook.com/search/result/?query=${enc(q)}`), icon: 'experience' },
        ...(tickets ? [{ name: `${t.nTickets}: ${shown || text(r.city) || q}`, desc: t.tiqets, url: go('tiqets', 'tickets', lang, tickets), icon: 'experience', extra: true }] : []),
        ...(pass ? [{ name: `${t.nPass}: ${shown || text(r.city) || q}`, desc: t.pass, url: go('gocity', 'pass', lang, pass), icon: 'experience', extra: true }] : [])];
    }
    case 'bags': {
      const page = bagsPage(slug(place.split(',')[0]));
      const book = { name: `${t.nBags}${page && shown ? `: ${shown}` : ''}`, desc: t.bags, url: go('radicalstorage', 'bags', lang, page), icon: 'bags' };
      const map = place ? [{ name: `${t.nMap}: ${shown}`, desc: t.map, url: mapSearch(`luggage storage ${place}`, lang), icon: 'map' }] : [];
      // The partner is not in every city: where we have not seen its page, the map comes first.
      return page ? [book, ...map] : [...map, book];
    }
    case 'scooter': return [{ name: label || `${t.nScooter}${shown ? `: ${shown}` : ''}`, desc: t.scooter, url: go('bikesbooking', 'scooter', lang, scooterPage(slug(place.split(',')[0]))), icon: 'scooter' }];
    case 'car': return carLinks(r, lang, t, label, place, L);
    case 'transfer': return [{ name: label || t.nTransfer, desc: t.transfer, url: go('kiwitaxi', 'transfer', lang), icon: 'taxi' }];
    case 'esim': {
      const c = slug(place);
      return [{ name: label || t.nEsim, desc: t.esim, url: go('yesim', 'esim', lang, YESIM.has(c) ? `https://yesim.tech/country/${c}/` : ''), icon: 'esim' },
        { name: t.nEsim2, desc: t.esim2, url: go('airalo', 'esim2', lang), icon: 'esim', extra: true }];
    }
    case 'map': return q ? [{ name: label || `${t.nMap}: ${q}`, desc: t.map, url: mapSearch(q, lang), icon: 'map' }] : [];
    case 'directions': {
      const from = text(r.from), to = text(r.to);
      const mode = ['transit', 'driving', 'walking'].includes(r.mode) ? r.mode : 'transit';
      return from && to ? [{ name: label || `${t.nDirections}: ${from} – ${to}`, desc: t.directions, url: `https://www.google.com/maps/dir/?api=1&origin=${enc(from)}&destination=${enc(to)}&travelmode=${mode}&hl=${lang}`, icon: 'map' }] : [];
    }
    case 'rights': return [{ name: label || t.nRights, desc: t.rights, url: `https://europa.eu/youreurope/citizens/travel/passenger-rights/air/index_${['fr', 'es', 'de'].includes(lang) ? lang : 'en'}.htm`, icon: 'rights' },
      // Paid claim services come after the official page, and only when EU or UK rules may apply.
      ...(r.luggage || rightsCase(r) === 'none' ? [] : [['airhelp', 'AirHelp'], ['compensair', 'Compensair']].map(([p, n]) => ({ name: `${t.nClaim} ${n}`, desc: t.claim, url: go(p, 'claim', lang), icon: 'rights' })))];
    case 'tagine': return [{ name: { en: 'Moroccan tagine: kinds and recipes', ar: 'الطاجين المغربي: أنواعه ووصفاته', fr: 'Tajine marocain : types et recettes', es: 'Tajín marroquí: tipos y recetas', de: 'Marokkanische Tajine: Arten und Rezepte' }[lang] || 'Tagine', desc: t.guide, url: L('/food/moroccan-tagine'), icon: 'guide' }];
    case 'couscous': return [{ name: { en: 'Moroccan couscous: kinds and recipes', ar: 'الكسكس المغربي: أنواعه ووصفاته', fr: 'Couscous marocain : types et recettes', es: 'Cuscús marroquí: tipos y recetas', de: 'Marokkanischer Couscous: Arten und Rezepte' }[lang] || 'Couscous', desc: t.guide, url: L('/food/moroccan-couscous'), icon: 'guide' }];
    case 'cuisine': { const C = { morocco: ['Moroccan food', 'المطبخ المغربي', 'Cuisine marocaine', 'Cocina marroquí', 'Marokkanische Küche'], spain: ['Spanish food', 'المطبخ الإسباني', 'Cuisine espagnole', 'Cocina española', 'Spanische Küche'], italy: ['Italian food', 'المطبخ الإيطالي', 'Cuisine italienne', 'Cocina italiana', 'Italienische Küche'], turkey: ['Turkish food', 'المطبخ التركي', 'Cuisine turque', 'Cocina turca', 'Türkische Küche'], japan: ['Japanese food', 'المطبخ الياباني', 'Cuisine japonaise', 'Cocina japonesa', 'Japanische Küche'] }[r.country]; return C ? [{ name: C[['en', 'ar', 'fr', 'es', 'de'].indexOf(lang)] || C[0], desc: t.guide, url: L(`/food/${r.country}`), icon: 'guide' }] : []; }
    case 'dish': return DISHES[r.slug] ? [{ name: DISHES[r.slug][lang] || DISHES[r.slug].en, desc: t.guide, url: L(`/food/${r.slug}`), icon: 'guide' }] : [];
    case 'marhaba': return [{ name: { en: 'Marhaba 2027: our guide', ar: 'دليل مرحبا 2027', fr: 'Marhaba 2027 : notre guide', es: 'Marhaba 2027: nuestra guía', de: 'Marhaba 2027: alle Infos' }[lang] || 'Marhaba 2027', desc: t.guide, url: L('/travel/marhaba-2027'), icon: 'guide' }];
    case 'article': return site.articles[r.slug] ? [{ name: site.articles[r.slug], desc: t.guide, url: L(`/article/${r.slug}`), icon: 'guide' }] : [];
    case 'destination': return site.destinations[r.slug] ? [{ name: site.destinations[r.slug], desc: t.guide, url: L(`/destination/${r.slug}`), icon: 'guide' }] : [];
    default: {
      const about = q || label;
      return about ? [{ name: label || `${t.nWeb}: ${about}`, desc: t.web, url: webSearch(about, lang), icon: 'web' }] : [];
    }
  }
}

/**
 * Real links for a reply: valid, no duplicates, at most four. A question whose reply
 * has no usable link still gets a web search, except greetings and follow-up questions.
 */
export async function answerLinks(reply, asked, lang, site) {
  if (/<search>/.test(reply)) return [];
  const tag = reply.match(/<links>([\s\S]*?)<\/links>/);
  let items = [];
  try { const j = JSON.parse((tag?.[1] || '').trim()); items = Array.isArray(j) ? j : [j]; } catch { /* nothing usable */ }
  const built = (await Promise.all(items.filter(r => r && typeof r === 'object').slice(0, 5).map(r => build(r, lang, site)))).flat();
  const once = built.filter((l, i) => built.findIndex(o => o.url === l.url) === i);
  const out = [...once.filter(l => !l.extra), ...once.filter(l => l.extra)].slice(0, 4).map(({ extra, ...l }) => l);
  // A question back to the traveller needs an answer, not a search for their own words.
  const asks = /[?؟]\s*$/.test(reply.replace(/<links>[\s\S]*/, '').trim());
  if (asks && out.every(l => l.icon === 'web')) return [];
  if (out.length) return out;
  const question = text(asked, 150);
  if (question.split(' ').length < 3 || (!tag && /[?؟]\s*$/.test(reply.trim()))) return [];
  const t = T[lang] || T.en;
  return [{ name: t.nWeb, desc: t.web, url: webSearch(question, lang), icon: 'web' }];
}

// The model kept naming stations and airports "with lockers" that nobody had checked, so
// the sentence about leaving luggage is ours.
const BAGS = {
  en: 'You can book a place to leave your bags near where you are: check its opening hours first. If you have a hotel, ask whether it keeps bags before check-in or after check-out.',
  ar: 'يمكنك حجز مكان قريب منك لترك حقائبك، وتحقق أولاً من أوقات العمل. وإذا كنت تقيم في فندق، فاسأله هل يحفظ الحقائب قبل الدخول أو بعد المغادرة.',
  fr: 'Vous pouvez réserver un endroit près de vous pour laisser vos bagages : vérifiez d’abord ses horaires. Si vous avez un hôtel, demandez s’il garde les bagages avant l’arrivée ou après le départ.',
  es: 'Puedes reservar un lugar cerca de ti para dejar el equipaje: comprueba antes su horario. Si tienes hotel, pregunta si guarda las maletas antes de la entrada o después de la salida.',
  de: 'Du kannst in deiner Nähe einen Platz für dein Gepäck buchen: Prüfe vorher die Öffnungszeiten. Hast du ein Hotel, frag, ob es Gepäck vor dem Check-in oder nach dem Check-out aufbewahrt.',
};
export function bagsReply(reply, lang) {
  try {
    const j = JSON.parse((reply.match(/<links>([\s\S]*?)<\/links>/)?.[1] || '').trim());
    return (Array.isArray(j) ? j : [j])[0]?.kind === 'bags' ? BAGS[lang] || BAGS.en : '';
  } catch { return ''; }
}
