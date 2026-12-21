// Cities and routes for the train and bus answers (see ground.ts).
// Typical direct journeys, read in December 2026 from Trainline, Omio, Rome2Rio, Wanderu,
// seat61 and operators' own pages. A route without a reliable figure has no time here.

/** English | Arabic | French | Spanish | German | other spellings (comma separated). Empty = same as English.
 *  "#ES" starts the cities of a country: the facts are only used for the city in that country. */
export const CITY_LIST = `
#ES
Madrid|مدريد
Seville|إشبيلية|Séville|Sevilla|Sevilla
Barcelona|برشلونة|Barcelone
Valencia|فالنسيا|Valence|||بلنسية
Malaga|مالقة||Málaga|Málaga|مالاغا,ملقة
Granada|غرناطة|Grenade
Cordoba|قرطبة|Cordoue|Córdoba|Córdoba
Toledo|طليطلة|Tolède
Algeciras|الجزيرة الخضراء|Algésiras|||الخزيرات,algesiras
Tarifa|طريفة
Bilbao|بلباو||||بيلباو,بلباوو,bilbo
Cadiz|قادس|Cadix|Cádiz|Cádiz|cádiz
Huelva|ولبة||||هويلفا
Badajoz|باداخوس||||بطليوس
Merida|ماريدا|Mérida|Mérida|Mérida|ميريدا,mérida
Vigo|فيغو
#PT
Lisbon|لشبونة|Lisbonne|Lisboa|Lissabon
Porto|بورتو||Oporto||oporto
Faro|فارو
#MA
Casablanca|الدار البيضاء||||كازابلانكا,casa
Rabat|الرباط
Tangier|طنجة|Tanger|Tánger|Tanger
Fes|فاس|Fès|Fez|Fès|fez
Marrakech|مراكش|||Marrakesch|marrakesh
Agadir|أكادير||||اكادير,اغادير
Essaouira|الصويرة
Chefchaouen|شفشاون||Chauen||chaouen
Oujda|وجدة||Uchda
Nador|الناظور||||الناضور
Ouarzazate|ورزازات
#SA
Mecca|مكة المكرمة|La Mecque|La Meca|Mekka|makkah,مكة
Medina|المدينة المنورة|Médine|||madinah,al madinah,المدينة
Jeddah|جدة|Djeddah|Yeda|Dschidda|jedda
#EG
Cairo|القاهرة|Le Caire|El Cairo|Kairo
Alexandria|الإسكندرية|Alexandrie|Alejandría
Luxor|الأقصر|Louxor|Lúxor
#TR
Istanbul|إسطنبول||Estambul||اسطنبول
Ankara|أنقرة
Izmir|إزمير||Esmirna
Konya|قونية
#AE
Dubai|دبي|Dubaï|Dubái
Abu Dhabi|أبوظبي|Abou Dabi|Abu Dabi||ابو ظبي
#FR
Paris|باريس||París
Lyon|ليون
Marseille|مرسيليا||Marsella
Nice|نيس||Niza|Nizza
Bordeaux|بوردو||Burdeos
Toulouse|تولوز||Toulouse
Lille|ليل
Strasbourg|ستراسبورغ||Estrasburgo|Straßburg
Nantes|نانت
Rennes|رين
Montpellier|مونبلييه
#BE
Brussels|بروكسل|Bruxelles|Bruselas|Brüssel
#NL
Amsterdam|أمستردام||Ámsterdam
Rotterdam|روتردام||Róterdam
#BE
Bruges|بروج||Brujas|Brügge|brugge
Antwerp|أنتويرب|Anvers|Amberes|Antwerpen
#GB
London|لندن|Londres|Londres
Manchester|مانشستر||Mánchester
Edinburgh|إدنبرة|Édimbourg|Edimburgo
Glasgow|غلاسكو
Liverpool|ليفربول
Birmingham|برمنغهام
Bristol|بريستول
Cardiff|كارديف
#IE
Dublin|دبلن||Dublín
#GB
Belfast|بلفاست
#IE
Cork|كورك
Galway|غالواي
#DE
Berlin|برلين||Berlín
Munich|ميونخ||Múnich|München|ميونيخ
Hamburg|هامبورغ|Hambourg|Hamburgo
Frankfurt|فرانكفورت|Francfort|Fráncfort||frankfurt am main
Cologne|كولونيا||Colonia|Köln
Dresden|دريسدن|Dresde|Dresde
Leipzig|لايبزيغ
Stuttgart|شتوتغارت
Nuremberg|نورمبرغ||Núremberg|Nürnberg
#AT
Salzburg|سالزبورغ|Salzbourg|Salzburgo
Vienna|فيينا|Vienne|Viena|Wien
#HU
Budapest|بودابست
#CZ
Prague|براغ||Praga|Prag
#SK
Bratislava|براتيسلافا
#CH
Zurich|زيورخ||Zúrich|Zürich
Geneva|جنيف|Genève|Ginebra|Genf
#PL
Warsaw|وارسو|Varsovie|Varsovia|Warschau
Krakow|كراكوف|Cracovie|Cracovia|Krakau
Gdansk|غدانسك||Gdansk|Danzig
#DK
Copenhagen|كوبنهاغن|Copenhague|Copenhague|Kopenhagen
#SE
Stockholm|ستوكهولم||Estocolmo
#NO
Oslo|أوسلو
Bergen|بيرغن
#GR
Athens|أثينا|Athènes|Atenas|Athen
Thessaloniki|سالونيك|Thessalonique|Tesalónica
#IT
Milan|ميلانو||Milán|Mailand|milano
Rome|روما||Roma|Rom
Florence|فلورنسا||Florencia|Florenz|firenze
Venice|البندقية|Venise|Venecia|Venedig|venezia
Naples|نابولي||Nápoles|Neapel|napoli
Salerno|ساليرنو|Salerne
Pisa|بيزا|Pise
Bologna|بولونيا|Bologne|Bolonia
Turin|تورينو||Turín||torino
#US
New York|نيويورك||Nueva York||new york city,nyc
Washington|واشنطن||||washington dc,washington d c
Boston|بوسطن
Philadelphia|فيلادلفيا|Philadelphie|Filadelfia
Niagara Falls|شلالات نياغارا|Chutes du Niagara|Cataratas del Niágara|Niagarafälle|niagara
#CA
Montreal|مونتريال|Montréal
Toronto|تورونتو
Ottawa|أوتاوا
Quebec City|مدينة كيبيك|Québec|Quebec|Québec|quebec
#US
Los Angeles|لوس أنجلوس||Los Ángeles
San Diego|سان دييغو
San Francisco|سان فرانسيسكو
Las Vegas|لاس فيغاس
Sacramento|ساكرامنتو
Seattle|سياتل
Portland|بورتلاند
#CA
Vancouver|فانكوفر
#US
Miami|ميامي
Orlando|أورلاندو
Chicago|شيكاغو
Milwaukee|ميلووكي
Dallas|دالاس
Houston|هيوستن
#JP
Tokyo|طوكيو||Tokio|Tokio
Kyoto|كيوتو||Kioto
Osaka|أوساكا
Hiroshima|هيروشيما
#KR
Seoul|سيول|Séoul|Seúl
Busan|بوسان
#CN
Beijing|بكين|Pékin|Pekín|Peking
Shanghai|شنغهاي||Shanghái
#HK
Hong Kong|هونغ كونغ|||Hongkong
#CN
Guangzhou|غوانزو|Canton|Cantón||قوانغتشو
#TH
Bangkok|بانكوك
Chiang Mai|شيانغ ماي
#VN
Hanoi|هانوي|Hanoï|Hanói
Ho Chi Minh City|مدينة هو تشي منه|Hô Chi Minh-Ville|Ciudad Ho Chi Minh|Ho-Chi-Minh-Stadt|saigon,ho chi minh
#IN
Delhi|دلهي||||new delhi,نيودلهي
Agra|أغرا
Jaipur|جايبور
#ID
Jakarta|جاكرتا||Yakarta
Bandung|باندونغ
#AU
Sydney|سيدني||Sídney
Melbourne|ملبورن
Canberra|كانبرا
#SA
Riyadh|الرياض|Riyad|Riad|Riad
Dammam|الدمام
Qassim|القصيم||||buraydah,buraidah,بريدة
Taif|الطائف
#BH
Manama|المنامة
#QA
Doha|الدوحة
#KW
Kuwait City|مدينة الكويت|Koweït|Kuwait|Kuwait-Stadt|kuwait,الكويت
#OM
Muscat|مسقط|Mascate|Mascate|Maskat
#JO
Amman|عمّان||Amán
#LB
Beirut|بيروت|Beyrouth|Beirut|Beirut
#TN
Tunis|تونس||Túnez
Sfax|صفاقس
Sousse|سوسة||Susa
#DZ
Algiers|الجزائر العاصمة|Alger|Argel|Algier
Oran|وهران||Orán
Constantine|قسنطينة||Constantina
#MA
Dakhla|الداخلة||Dajla
Laayoune|العيون|Laâyoune|El Aaiún||el aaiun
Tetouan|تطوان|Tétouan|Tetuán
Meknes|مكناس|Meknès|Mequinez|Meknès
Al Hoceima|الحسيمة||Alhucemas||hoceima`;

/**
 * City-City|train|bus|note. A leg is "minutes operators": 0 = it runs, no checked time;
 * "+" after the minutes = with a change;
 * "-" = checked, no direct service; empty = not checked. Notes are explained in ground.ts.
 */
export const ROUTE_LIST = `
Madrid-Seville|160 Renfe,Ouigo,Iryo|380 Socibus,FlixBus|andalusia
Madrid-Cordoba|105 Renfe,Ouigo,Iryo||andalusia
Madrid-Malaga|180 Renfe,Ouigo,Iryo|390 Interbus|andalusia
Madrid-Granada|205 Renfe|270 ALSA|andalusia
Madrid-Barcelona|180 Renfe,Ouigo,Iryo|510 ALSA,FlixBus
Madrid-Valencia|115 Renfe,Ouigo,Iryo|255 Avanza
Barcelona-Valencia|170 Renfe|270 ALSA
Seville-Granada|160 Renfe|180 ALSA
Malaga-Granada|80 Renfe|90 ALSA
Malaga-Seville|125 Renfe|165 ALSA
Madrid-Toledo|35 Renfe
Madrid-Bilbao|310 Renfe|250 ALSA
Lisbon-Porto|170 CP|195 FlixBus,Rede Expressos
Lisbon-Faro|180 CP|195 FlixBus,Rede Expressos
Lisbon-Madrid|645+ CP,Renfe|450 FlixBus,BlaBlaCar Bus
Lisbon-Seville||390 FlixBus,Rede Expressos
Porto-Vigo|0 CP|130 FlixBus,Autna|vigo
Casablanca-Marrakech|175 ONCF|235 CTM
Casablanca-Tangier|135 ONCF (Al Boraq)|335 CTM
Casablanca-Rabat|60 ONCF|75 CTM
Casablanca-Fes|230 ONCF|255 CTM
Rabat-Tangier|80 ONCF (Al Boraq)
Rabat-Marrakech|245 ONCF|270 CTM
Rabat-Fes|180 ONCF|180 CTM
Fes-Marrakech|425 ONCF|610 CTM
Tangier-Marrakech|340+ ONCF
Tangier-Fes|255 ONCF|405 CTM
Marrakech-Agadir|-|210 Supratours,CTM
Marrakech-Essaouira|-|180 Supratours,CTM
Marrakech-Ouarzazate|-|245 Supratours,CTM
Tangier-Chefchaouen|-|150 CTM
Fes-Chefchaouen|-|280 CTM
Casablanca-Agadir|-|360 CTM,Supratours
Fes-Oujda|330 ONCF|300 CTM
Fes-Nador|0 ONCF
Mecca-Medina|140 Haramain
Jeddah-Mecca|45 Haramain
Jeddah-Medina|120 Haramain|360 Northwest Bus
Cairo-Alexandria|150 ENR|180 Go Bus,Blue Bus
Cairo-Luxor|570 ENR|535 Go Bus,Blue Bus
Istanbul-Ankara|255 TCDD|395 Metro Turizm
Istanbul-Izmir|915+ TCDD|450 Pamukkale
Istanbul-Konya|280 TCDD|630 Metro Turizm
Ankara-Konya|0 TCDD
Dubai-Abu Dhabi|60 Etihad Rail|0 RTA
Paris-Lyon|115 SNCF,Trenitalia|335 FlixBus,BlaBlaCar Bus
Paris-Marseille|205 SNCF,Trenitalia|655 FlixBus,BlaBlaCar Bus
Paris-Nice|350 SNCF|765 FlixBus,BlaBlaCar Bus
Paris-Bordeaux|130 SNCF|435 FlixBus
Paris-Toulouse|285 SNCF|510 ALSA
Paris-Lille|60 SNCF|175 BlaBlaCar Bus
Paris-Strasbourg|105 SNCF|385 FlixBus,BlaBlaCar Bus
Paris-Nantes|130 SNCF|315 BlaBlaCar Bus
Paris-Rennes|90 SNCF|275 FlixBus,BlaBlaCar Bus
Paris-Montpellier|210 SNCF
Lyon-Marseille|105 SNCF,Trenitalia|270 BlaBlaCar Bus
Marseille-Nice|155 SNCF,ZOU!|155 FlixBus,BlaBlaCar Bus
Bordeaux-Toulouse|145 SNCF|185 FlixBus,BlaBlaCar Bus
Lyon-Nice|300 SNCF|430 FlixBus,BlaBlaCar Bus
Paris-Brussels|80 Eurostar|230 BlaBlaCar Bus
Paris-Amsterdam|190 Eurostar|475 FlixBus,BlaBlaCar Bus
Paris-London|140 Eurostar|540 FlixBus
Paris-Geneva|200 TGV Lyria|450 FlixBus,BlaBlaCar Bus
Paris-Barcelona|415 SNCF|900 BlaBlaCar Bus
Paris-Milan|425 SNCF,Trenitalia|750 Itabus
Paris-Frankfurt|240 Deutsche Bahn,SNCF|500 FlixBus,BlaBlaCar Bus
Paris-Cologne|205 Eurostar|485 BlaBlaCar Bus
Brussels-Amsterdam|115 Eurostar|230 FlixBus,BlaBlaCar Bus
Brussels-London|125 Eurostar
Amsterdam-London|255 Eurostar|710 FlixBus
Brussels-Cologne|110 Eurostar,Deutsche Bahn|250 FlixBus,BlaBlaCar Bus
Amsterdam-Rotterdam|0 NS,Eurostar
Brussels-Bruges|55 SNCB
Brussels-Antwerp|45 SNCB
Barcelona-Marseille|300 Renfe|425 FlixBus,BlaBlaCar Bus
Barcelona-Toulouse|250+ Renfe,SNCF|330 BlaBlaCar Bus
London-Manchester|130 Avanti West Coast|290 FlixBus
London-Edinburgh|255 LNER,Lumo|495 FlixBus
London-Liverpool|135 Avanti West Coast|365 FlixBus,National Express
London-Birmingham|80 Avanti West Coast|165 FlixBus
London-Bristol|95 GWR|170 FlixBus,National Express
London-Cardiff|110 GWR|205 FlixBus,National Express
Edinburgh-Glasgow|50 ScotRail|80 FlixBus,National Express
Dublin-Belfast|130 Enterprise|145 Dublin Express,Aircoach
Dublin-Cork|170 Irish Rail|215 Aircoach
Dublin-Galway|165 Irish Rail|150 Citylink
Berlin-Munich|240 Deutsche Bahn|455 FlixBus
Berlin-Hamburg|120 Deutsche Bahn,FlixTrain|195 FlixBus
Berlin-Frankfurt|240 Deutsche Bahn,FlixTrain|460 FlixBus|fulda
Berlin-Cologne|0 Deutsche Bahn|565 FlixBus|hannover
Berlin-Dresden|100 Deutsche Bahn|155 RegioJet,FlixBus
Berlin-Leipzig|80 Deutsche Bahn,FlixTrain|125 FlixBus
Frankfurt-Munich|215 Deutsche Bahn|375 FlixBus
Frankfurt-Cologne|75 Deutsche Bahn|160 RegioJet,FlixBus
Munich-Stuttgart|115 Deutsche Bahn|180 FlixBus,BlaBlaCar Bus
Munich-Nuremberg|65 Deutsche Bahn
Hamburg-Cologne|245 Deutsche Bahn,FlixTrain|440 FlixBus
Hamburg-Munich|320 Deutsche Bahn
Munich-Salzburg|105 Deutsche Bahn,ÖBB|110 FlixBus|salzburg
Munich-Vienna|275 Deutsche Bahn,ÖBB|325 FlixBus|salzburg
Munich-Zurich|220 Deutsche Bahn,ÖBB
Berlin-Prague|240 České dráhy,Deutsche Bahn|270 RegioJet,FlixBus
Berlin-Warsaw|305 Deutsche Bahn|480 FlixBus
Berlin-Amsterdam|410 Deutsche Bahn|475 FlixBus|hannover
Cologne-Amsterdam|160 Deutsche Bahn|275 FlixBus,RegioJet
Hamburg-Copenhagen||410 FlixBus
Vienna-Salzburg|145 ÖBB,Westbahn
Vienna-Budapest|150 ÖBB,RegioJet|200 FlixBus
Vienna-Prague|255 ÖBB,České dráhy,RegioJet|285 RegioJet,FlixBus
Vienna-Bratislava|55 ÖBB|90 RegioJet
Zurich-Geneva|170 SBB
Zurich-Milan|200 Trenitalia,SBB
Prague-Budapest|410 České dráhy|440 FlixBus
Krakow-Warsaw|135 PKP Intercity|250 FlixBus
Gdansk-Warsaw|150 PKP Intercity|300 FlixBus
Copenhagen-Stockholm|340+ SJ,Öresundståg|595 FlixBus
Oslo-Bergen|395 Vy|805 FlixBus,Vy
Athens-Thessaloniki|0 Hellenic Train|345 KTEL
Rome-Milan|175 Trenitalia,Italo|475 Itabus
Rome-Florence|85 Trenitalia,Italo
Rome-Venice|225 Trenitalia,Italo
Rome-Naples|70 Trenitalia,Italo
Milan-Venice|140 Trenitalia,Italo
Milan-Florence|100 Trenitalia,Italo
Florence-Venice|125 Trenitalia,Italo
Florence-Pisa|45 Trenitalia
Florence-Bologna|35 Trenitalia,Italo
Milan-Bologna|60 Trenitalia,Italo
Milan-Turin|45 Trenitalia,Italo
Rome-Bologna|115 Trenitalia,Italo
Naples-Salerno|25 Trenitalia,Italo
New York-Washington|180 Amtrak|295 FlixBus,OurBus
New York-Boston|210 Amtrak|280 FlixBus,OurBus
New York-Philadelphia|80 Amtrak|125 FlixBus,Peter Pan
Boston-Washington|400 Amtrak|625 FlixBus,Peter Pan
Philadelphia-Washington|120 Amtrak|175 FlixBus
New York-Niagara Falls|555 Amtrak|515 OurBus
New York-Montreal|665 Amtrak|590 Greyhound,Adirondack Trailways
Los Angeles-San Diego|175 Amtrak|205 Greyhound,FlixBus
Los Angeles-San Francisco||485 FlixBus
Los Angeles-Las Vegas|-|310 Tufesa,Las Vegas Shuttles
San Francisco-Sacramento||150 Greyhound
Seattle-Portland|210 Amtrak|230 FlixBus,Greyhound
Seattle-Vancouver|240 Amtrak|235 FlixBus,Greyhound
Miami-Orlando|220 Brightline|265 RedCoach
Chicago-Milwaukee|80 Amtrak|100 Coach USA
Dallas-Houston|-|260 RedCoach
Toronto-Montreal|330 VIA Rail|435 Megabus
Toronto-Ottawa|265 VIA Rail|315 FlixBus
Montreal-Quebec City|0 VIA Rail
Toronto-Niagara Falls||140 FlixBus
Tokyo-Kyoto|130 JR Central
Tokyo-Osaka|150 JR Central
Osaka-Hiroshima|90 JR West
Kyoto-Osaka|25 JR West
Seoul-Busan|150 Korail,SRT
Beijing-Shanghai|260 China Railway
Hong Kong-Guangzhou|50 MTR,China Railway
Bangkok-Chiang Mai|620 State Railway of Thailand
Hanoi-Ho Chi Minh City|1980 Vietnam Railways
Delhi-Agra|110 Indian Railways
Delhi-Jaipur|0 Indian Railways|410 FlixBus,RSRTC
Jakarta-Bandung|45+ Whoosh
Sydney-Melbourne|660 NSW TrainLink
Sydney-Canberra|250 NSW TrainLink`;
