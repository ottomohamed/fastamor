// "Ask Fastamor by voice" page in five languages, used by /voice (SPA) and api/render.js.
// SHORTCUT_LINK: the iCloud link of the ready-made shortcut, once the owner has shared it
// from his iPhone. While it is empty, the page only explains how to make the shortcut.
export const SHORTCUT_LINK = '';
export const askUrl = lang => `https://www.fastamor.com/${lang === 'en' ? '' : lang}?q=`;

export const VOICE_HELP = {
  en: {
    title: 'Ask Fastamor by voice',
    intro: 'Say where you want to go and let Fastamor search. Here are two ways: the microphone on our site, and Siri on an iPhone.',
    mic: ['With the microphone on the site', ['Open Fastamor and tap the microphone next to the search box.', 'Allow access to the microphone the first time.', 'Say your trip, for example: “flight from London to Rome next Friday”.']],
    siri: ['With Siri on an iPhone', 'You set this up once, in Apple’s free Shortcuts app. Names in brackets are the English ones; on your iPhone they may be in your language.',
      ['Open the Shortcuts app and tap + to make a new shortcut.', 'Add the action that turns speech into text (Dictate Text) and choose your language.', 'Add the action that prepares text for a web address (URL Encode).', 'Add the action that opens a web address (Open URLs). Paste the address below, then add the result of the previous step right after the = sign.', 'Name the shortcut Fastamor, or any name Siri understands easily.']],
    address: 'Address to paste', copy: 'Copy', copied: 'Copied', get: 'Get the ready-made shortcut',
    use: ['How to use it', ['Say “Hey Siri, Fastamor”, then say your trip when the phone starts listening. Fastamor opens and searches straight away.', 'If the iPhone is locked, Siri asks you to unlock it first.', 'You always choose and pay yourself, on the partner’s site.']],
    link: ['Send a search as a link', 'Put your question after the same address to share a search that is ready to open, for example in WhatsApp:'], example: 'ferry from Tarifa to Tangier', open: 'Try it',
  },
  ar: {
    title: 'اسأل فاستامور بصوتك',
    intro: 'قل إلى أين تريد السفر ودع فاستامور يبحث. هناك طريقتان: الميكروفون في موقعنا، وSiri على iPhone.',
    mic: ['بالميكروفون في الموقع', ['افتح فاستامور واضغط على الميكروفون بجانب خانة البحث.', 'اسمح باستعمال الميكروفون في المرة الأولى.', 'قل رحلتك، مثلاً: «طيران من الرباط إلى باريس يوم الجمعة القادم».']],
    siri: ['مع Siri على iPhone', 'تُعدّ هذا مرة واحدة في تطبيق الاختصارات (Shortcuts) المجاني من Apple. الأسماء بين قوسين هي الأسماء الإنجليزية، وقد تظهر في هاتفك بلغتك.',
      ['افتح تطبيق الاختصارات واضغط على + لإنشاء اختصار جديد.', 'أضف الإجراء الذي يحول الكلام إلى نص (Dictate Text) واختر العربية.', 'أضف الإجراء الذي يجهّز النص لعنوان الويب (URL Encode).', 'أضف الإجراء الذي يفتح عنوان ويب (Open URLs). الصق العنوان الموجود أدناه، ثم أضف نتيجة الخطوة السابقة مباشرة بعد علامة =.', 'سمِّ الاختصار «فاستامور»، أو أي اسم يفهمه Siri بسهولة.']],
    address: 'العنوان الذي تلصقه', copy: 'انسخ', copied: 'تم النسخ', get: 'احصل على الاختصار الجاهز',
    use: ['طريقة الاستعمال', ['نادِ Siri وقل اسم الاختصار، ثم قل رحلتك عندما يبدأ الهاتف بالاستماع. يفتح فاستامور ويبحث فوراً.', 'إذا كان iPhone مقفلاً، فسيطلب Siri فتح القفل أولاً.', 'أنت من يختار ويدفع دائماً في موقع الشريك.']],
    link: ['أرسل بحثاً على شكل رابط', 'ضع سؤالك بعد العنوان نفسه لتشارك بحثاً جاهزاً، مثلاً في واتساب:'], example: 'باخرة من طريفة الى طنجة', open: 'جرّبه',
  },
  fr: {
    title: 'Interroger Fastamor à la voix',
    intro: 'Dites où vous voulez aller et laissez Fastamor chercher. Deux possibilités : le micro de notre site et Siri sur iPhone.',
    mic: ['Avec le micro du site', ['Ouvrez Fastamor et touchez le micro à côté du champ de recherche.', 'Autorisez l’accès au micro la première fois.', 'Dites votre trajet, par exemple : « vol de Paris à Marrakech vendredi prochain ».']],
    siri: ['Avec Siri sur iPhone', 'Vous faites ce réglage une seule fois, dans l’app gratuite Raccourcis d’Apple. Les noms entre parenthèses sont les noms anglais ; ils peuvent s’afficher dans votre langue.',
      ['Ouvrez l’app Raccourcis et touchez + pour créer un raccourci.', 'Ajoutez l’action qui transforme la parole en texte (Dictate Text) et choisissez votre langue.', 'Ajoutez l’action qui prépare un texte pour une adresse web (URL Encode).', 'Ajoutez l’action qui ouvre une adresse web (Open URLs). Collez l’adresse ci-dessous, puis ajoutez le résultat de l’étape précédente juste après le signe =.', 'Nommez le raccourci Fastamor, ou choisissez un nom que Siri comprend facilement.']],
    address: 'Adresse à coller', copy: 'Copier', copied: 'Copié', get: 'Obtenir le raccourci prêt à l’emploi',
    use: ['Comment l’utiliser', ['Dites « Dis Siri, Fastamor », puis votre trajet quand le téléphone écoute. Fastamor s’ouvre et lance la recherche.', 'Si l’iPhone est verrouillé, Siri demande d’abord de le déverrouiller.', 'C’est toujours vous qui choisissez et payez, sur le site du partenaire.']],
    link: ['Envoyer une recherche sous forme de lien', 'Placez votre question après la même adresse pour partager une recherche prête à ouvrir, par exemple sur WhatsApp :'], example: 'ferry de Tarifa à Tanger', open: 'Essayer',
  },
  es: {
    title: 'Pregunta a Fastamor con la voz',
    intro: 'Di adónde quieres ir y deja que Fastamor busque. Hay dos formas: el micrófono de nuestra web y Siri en un iPhone.',
    mic: ['Con el micrófono de la web', ['Abre Fastamor y toca el micrófono junto al cuadro de búsqueda.', 'Permite el acceso al micrófono la primera vez.', 'Di tu viaje, por ejemplo: «vuelo de Madrid a Roma el próximo viernes».']],
    siri: ['Con Siri en un iPhone', 'Se configura una sola vez, en la app gratuita Atajos de Apple. Los nombres entre paréntesis están en inglés; en tu iPhone pueden aparecer en tu idioma.',
      ['Abre la app Atajos y toca + para crear un atajo.', 'Añade la acción que convierte la voz en texto (Dictate Text) y elige tu idioma.', 'Añade la acción que prepara un texto para una dirección web (URL Encode).', 'Añade la acción que abre una dirección web (Open URLs). Pega la dirección de abajo y añade el resultado del paso anterior justo después del signo =.', 'Llama al atajo Fastamor, o ponle un nombre que Siri entienda bien.']],
    address: 'Dirección para pegar', copy: 'Copiar', copied: 'Copiado', get: 'Obtener el atajo ya hecho',
    use: ['Cómo usarlo', ['Di «Oye, Siri, Fastamor» y después tu viaje, cuando el teléfono empiece a escuchar. Fastamor se abre y busca al momento.', 'Si el iPhone está bloqueado, Siri te pide antes que lo desbloquees.', 'Siempre eliges y pagas tú, en la web del socio.']],
    link: ['Envía una búsqueda como enlace', 'Escribe tu pregunta después de la misma dirección para compartir una búsqueda lista para abrir, por ejemplo en WhatsApp:'], example: 'ferri de Tarifa a Tánger', open: 'Probar',
  },
  de: {
    title: 'Fastamor per Stimme fragen',
    intro: 'Sag, wohin du willst, und lass Fastamor suchen. Dafür gibt es zwei Wege: das Mikrofon auf unserer Website und Siri auf dem iPhone.',
    mic: ['Mit dem Mikrofon auf der Website', ['Öffne Fastamor und tippe auf das Mikrofon neben dem Suchfeld.', 'Erlaube beim ersten Mal den Zugriff auf das Mikrofon.', 'Sag deine Reise, zum Beispiel: „Flug von Frankfurt nach Rom am nächsten Freitag“.']],
    siri: ['Mit Siri auf dem iPhone', 'Das richtest du einmal ein, in der kostenlosen App Kurzbefehle von Apple. Die Namen in Klammern sind die englischen; auf deinem iPhone können sie in deiner Sprache stehen.',
      ['Öffne die App Kurzbefehle und tippe auf +, um einen Kurzbefehl anzulegen.', 'Füge die Aktion hinzu, die Sprache in Text umwandelt (Dictate Text), und wähle deine Sprache.', 'Füge die Aktion hinzu, die Text für eine Webadresse vorbereitet (URL Encode).', 'Füge die Aktion hinzu, die eine Webadresse öffnet (Open URLs). Setz die Adresse unten ein und häng das Ergebnis des vorherigen Schritts direkt hinter das =-Zeichen.', 'Nenn den Kurzbefehl Fastamor oder gib ihm einen Namen, den Siri gut versteht.']],
    address: 'Adresse zum Einfügen', copy: 'Kopieren', copied: 'Kopiert', get: 'Fertigen Kurzbefehl holen',
    use: ['So benutzt du ihn', ['Sag „Hey Siri, Fastamor“ und dann deine Reise, sobald das Handy zuhört. Fastamor öffnet sich und sucht sofort.', 'Ist das iPhone gesperrt, bittet dich Siri zuerst, es zu entsperren.', 'Auswählen und bezahlen musst du immer selbst, auf der Seite des Partners.']],
    link: ['Eine Suche als Link verschicken', 'Häng deine Frage an dieselbe Adresse, um eine fertige Suche zu teilen, zum Beispiel per WhatsApp:'], example: 'Fähre von Tarifa nach Tanger', open: 'Ausprobieren',
  },
};
