-- First German-only article: day trips from Marrakech (/de/article/marrakech-day-trips).
-- Needs supabase/migrations/20261210_german_article_columns.sql first.
-- If the insert fails on a NOT NULL column (for example title_en), add that column
-- with an empty string ('') to the column list and values below.
insert into public.articles (slug, category, status, published_at, title_de, excerpt_de, body_de)
select
  'marrakech-day-trips',
  'itinerary',
  'published',
  now(),
  $t$Ausflüge ab Marrakesch: Die 8 besten Tagesausflüge$t$,
  $e$Die besten Tagesausflüge ab Marrakesch: Ourika-Tal, Agafay-Wüste, Ouzoud, Essaouira und mehr, mit Fahrzeiten und ehrlichen Tipps.$e$,
  $b$<p>Marrakesch ist laut, bunt und faszinierend. Nach zwei oder drei Tagen in der Medina sehnen sich aber viele Reisende nach Ruhe, Bergen oder Meer. Das Gute: Rund um die Stadt liegen einige der schönsten Landschaften Marokkos, und fast alle sind als Tagesausflug erreichbar. Hier findest du die acht lohnendsten Ziele, die ungefähren Fahrzeiten und worauf du bei der Buchung achten solltest.</p>

<h2>Die 8 besten Tagesausflüge ab Marrakesch</h2>

<h3>1. Ourika-Tal: grüne Berge in einer Stunde</h3>
<p>Das Ourika-Tal liegt rund eine Stunde Fahrt südlich von Marrakesch am Fuß des Hohen Atlas. Berberdörfer, Terrassenfelder und ein Wanderweg zu den Wasserfällen von Setti Fatma machen es zum beliebtesten Kurzausflug. Ideal, wenn du nur einen halben oder ganzen Tag Zeit hast.</p>
<p><strong>Tipp:</strong> Nimm feste Schuhe mit, denn der Weg zu den oberen Wasserfällen ist steinig. Vor Ort bieten lokale Guides ihre Begleitung an. Vereinbare den Preis vorher klar.</p>

<h3>2. Agafay-Wüste: Wüstengefühl ohne lange Anreise</h3>
<p>Keine Zeit für die Sahara? Die Agafay-Wüste liegt nur etwa 45 Minuten von Marrakesch entfernt. Kamelritt, Quad-Tour oder Abendessen im Wüstencamp mit Blick auf den Atlas: Besonders der Sonnenuntergang lohnt sich.</p>
<p><strong>Ehrlich gesagt:</strong> Agafay ist eine Stein- und Geröllwüste, keine Landschaft mit hohen Sanddünen. Wer goldene Dünen sehen will, braucht die mehrtägige Tour nach Merzouga.</p>

<h3>3. Ouzoud-Wasserfälle: Wasser, Felsen und Berberaffen</h3>
<p>Rund drei Stunden Fahrt nordöstlich stürzen die Ouzoud-Wasserfälle über mehrere Stufen in eine Schlucht. Sie gehören zu den höchsten Wasserfällen Marokkos. Mit etwas Glück siehst du Berberaffen am Wegesrand. Ein langer, aber lohnender Tag.</p>
<p><strong>Tipp:</strong> Fahr früh los, damit du vor den großen Gruppen ankommst.</p>

<h3>4. Essaouira: Atlantikluft und entspannte Medina</h3>
<p>Die weiße Hafenstadt am Atlantik ist etwa drei Stunden entfernt und das perfekte Gegenprogramm zu Marrakesch: frischer Wind, Fischerboote, Galerien und eine ruhige Altstadt, die zum UNESCO-Welterbe gehört. Unterwegs halten viele Touren an einer Arganöl-Kooperative.</p>
<p><strong>Tipp:</strong> Lass dir frischen Fisch direkt am Hafen grillen. Wenn du kannst, bleib lieber eine Nacht.</p>

<h3>5. Aït-Ben-Haddou: das Lehmdorf aus Film und Fernsehen</h3>
<p>Über den Tizi-n'Tichka-Pass mit seinen Serpentinen geht es zum UNESCO-Welterbe Aït-Ben-Haddou, einem befestigten Lehmdorf, das als Filmkulisse bekannt wurde. Die Fahrt dauert pro Strecke rund vier Stunden. Plane also einen sehr langen Tag ein.</p>
<p><strong>Tipp:</strong> Wenn du zu Reiseübelkeit neigst, sorge für die Passstraße vor.</p>

<h3>6. Imlil und der Hohe Atlas: Wandern mit Bergblick</h3>
<p>Das Bergdorf Imlil, etwa anderthalb Stunden von Marrakesch entfernt, ist Ausgangspunkt für Wanderungen im Toubkal-Nationalpark. Schon eine leichte Tageswanderung zu den umliegenden Berberdörfern bietet weite Ausblicke, oft mit Minztee bei einer Familie.</p>

<h3>7. Heißluftballon bei Sonnenaufgang</h3>
<p>Frühaufsteher werden belohnt: Die Ballonfahrt startet vor Sonnenaufgang über der Ebene vor Marrakesch, mit Blick auf die Gipfel des Atlas. Meist sind Hoteltransfer und ein Frühstück inklusive.</p>

<h3>8. Kochkurs mit Marktbesuch</h3>
<p>Kein klassischer Ausflug, aber eines der schönsten Erlebnisse: Gemeinsam auf dem Markt einkaufen und danach Tajine, Salate und Brot selbst zubereiten.</p>

<h2>Gruppentour oder privat mit Fahrer?</h2>
<p><strong>Gruppentouren</strong> sind günstig und unkompliziert. Du teilst aber den Bus und hältst an festen Stopps, oft auch an Verkaufsstellen.</p>
<p><strong>Private Touren mit Fahrer</strong> kosten mehr, lohnen sich aber ab zwei bis vier Personen: flexible Abfahrtszeit, eigene Stopps, kein Gedränge. Gerade für Familien oder bei langen Strecken wie Aït-Ben-Haddou ist das deutlich entspannter.</p>

<h2>Tipps für die Buchung</h2>
<ol>
<li><strong>Bewertungen lesen:</strong> vor allem die neuesten, nicht nur die Sternezahl.</li>
<li><strong>Abholung klären:</strong> Kommt der Fahrer zum Riad oder nur zu einem Treffpunkt am Rand der Medina?</li>
<li><strong>Leistungen prüfen:</strong> Mittagessen, Guide vor Ort und Eintritte sind nicht immer enthalten.</li>
<li><strong>Kostenlose Stornierung wählen,</strong> falls sich deine Pläne ändern.</li>
<li><strong>Bargeld in Dirham mitnehmen</strong> für Trinkgeld und kleine Einkäufe.</li>
</ol>

<h2>Häufige Fragen</h2>
<h3>Welcher Ausflug ab Marrakesch ist der beste?</h3>
<p>Für einen halben Tag das Ourika-Tal oder die Agafay-Wüste. Für Meerliebhaber Essaouira, für Fotofans Aït-Ben-Haddou.</p>
<h3>Kann man Ausflüge auch vor Ort buchen?</h3>
<p>Ja, aber Qualität und Preise schwanken stark. Eine Online-Buchung mit Bewertungen und Stornierungsoption ist meist sicherer.</p>
<h3>Wann ist die beste Zeit für Ausflüge?</h3>
<p>Frühling und Herbst sind ideal. Im Hochsommer wird es im Landesinneren sehr heiß, im Winter kann im Atlas Schnee liegen.</p>
<h3>Brauche ich für Tagesausflüge meinen Reisepass?</h3>
<p>Nimm ihn sicherheitshalber mit, denn an Kontrollpunkten kann danach gefragt werden.</p>

<p>Du planst deine Marokko-Reise? Frag den KI-Reiseassistenten von Fastamor: Er findet Flüge ab deiner Stadt und hilft dir, deine Tage in Marrakesch und Umgebung zu planen.</p>$b$
where not exists (select 1 from public.articles where slug = 'marrakech-day-trips');
