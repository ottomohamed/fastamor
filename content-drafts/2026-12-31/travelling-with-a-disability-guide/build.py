import json
m={
"slug":"travelling-with-a-disability-guide","category":"tips",
"featured_image":"https://upload.wikimedia.org/wikipedia/commons/thumb/e/e7/2023-07-02_Station_Leiden_Lammenschans_reisassistentie.jpg/1280px-2023-07-02_Station_Leiden_Lammenschans_reisassistentie.jpg",
"image_file_page":"https://commons.wikimedia.org/wiki/File:2023-07-02_Station_Leiden_Lammenschans_reisassistentie.jpg",
"image_author":"Fantaglobe11","image_licence":"CC BY-SA 4.0","image_licence_url":"https://creativecommons.org/licenses/by-sa/4.0/",
"title_en":"Travelling With a Disability: Planning Tips",
"title_ar":"السفر مع الإعاقة: نصائح للتخطيط وحقوقك",
"title_fr":"Voyager avec un handicap : conseils et droits",
"title_es":"Viajar con discapacidad: consejos y derechos",
"title_de":"Reisen mit Behinderung: Tipps und Rechte",
"excerpt_en":"How to request free airport assistance, what to tell airlines about wheelchairs and batteries, plus trains, hotels, medication and a timeline.",
"excerpt_ar":"كيف تطلب المساعدة المجانية في المطار، وما تخبر به شركة الطيران عن الكرسي المتحرك والبطاريات، مع نصائح للقطارات والفنادق والأدوية وجدول زمني.",
"excerpt_fr":"Demander l'assistance gratuite à l'aéroport, déclarer fauteuil et batteries, organiser train, hôtel et médicaments : guide et calendrier.",
"excerpt_es":"Cómo pedir asistencia gratuita en el aeropuerto, qué decir a la aerolínea sobre sillas y baterías, y consejos de tren, hotel y medicamentos.",
"excerpt_de":"So beantragst du kostenlose Hilfe am Flughafen, meldest Rollstuhl und Akku richtig an und planst Zug, Hotel und Medikamente mit Zeitplan.",
}
for k in [k for k in m if k.startswith(('title_','excerpt_'))]: print(k,len(m[k]))
json.dump(m,open('meta.json','w'),ensure_ascii=False,indent=1)
a=dict(m)
for l in ['en','ar','fr','es','de']: a['body_'+l]=open(f'body_{l}.html').read()
json.dump(a,open('article.json','w'),ensure_ascii=False,indent=1)
