// Privacy policy in the four interface languages, used by /privacy (SPA) and api/render.js.
// Update PRIVACY_DATE only when the text changes.
export const PRIVACY_DATE = '2026-12-19';
const MAIL = 'contact@fastamor.com';

export const PRIVACY = {
  en: {
    title: 'Privacy policy', updated: 'Last updated',
    intro: 'Fastamor (www.fastamor.com) is a travel magazine with an AI assistant. You can use it without creating an account. This page says what data the site handles and why.',
    sections: [
      ['What you type in the assistant', ['Your messages are sent to Anthropic, the company behind the Claude model, through its API so that it can write the answer.', 'Fastamor does not keep your conversations in its database. They disappear from the page when you close or reload it.', 'If you use the microphone, your browser turns your voice into text, and some browsers use their own online service for this. When our own speech service is on, the recording goes instead through Vercel AI Gateway to a speech provider (OpenAI), and answers may be read aloud by Google’s speech service. Fastamor does not keep the recordings.', 'If a link or a Siri shortcut opens the site with your question in the address, our host receives that address too. The page then removes the question from it.', 'Do not write passport numbers, card numbers or other sensitive data in the chat.']],
      ['Flight searches', ['The departure city, destination and date you ask for are sent to Travelpayouts (Aviasales) to find fares. They are not linked to your name.']],
      ['Visit statistics', ['We count visits with Vercel Web Analytics, which does not use cookies. We also count how many times an article is read or liked, without knowing by whom.']],
      ['Partner links and cookies', ['Links to flights, hotels, transfers, tours, eSIM and car hire lead to partner sites such as Aviasales, Stay22, Booking.com, Kiwitaxi, Klook, Tiqets, Yesim and Economybookings. We may earn a commission, at no extra cost to you.', 'The Travelpayouts script, and the partner sites themselves, may use cookies to know that a booking came from Fastamor. Each partner has its own privacy policy.', 'Your browser also stores small counters and preferences for this site. You can delete them at any time in its settings.']],
      ['Hosting', ['The site runs on Vercel and its content is stored with Supabase. Like any host, they process technical data such as IP addresses to deliver and protect the site.']],
      ['Your rights', ['Under the GDPR you can ask for access to your data, its correction or deletion, and object to its use. You can also complain to your data protection authority.']],
    ],
    contact: 'Questions or requests:', email: MAIL,
  },
  ar: {
    title: 'سياسة الخصوصية', updated: 'آخر تحديث',
    intro: 'فاستامور (www.fastamor.com) مجلة سفر فيها مساعد يعمل بالذكاء الاصطناعي. يمكنك استعمالها دون إنشاء حساب. توضح هذه الصفحة البيانات التي يتعامل معها الموقع وسبب ذلك.',
    sections: [
      ['ما تكتبه للمساعد', ['تُرسل رسائلك إلى Anthropic، الشركة المطورة لنموذج Claude، عبر واجهتها البرمجية لكتابة الجواب.', 'لا يحتفظ فاستامور بمحادثاتك في قاعدة بياناته، وتختفي من الصفحة عند إغلاقها أو إعادة تحميلها.', 'إذا استعملت الميكروفون، يحوّل متصفحك صوتك إلى نص، وبعض المتصفحات تستعمل خدمتها الخاصة عبر الإنترنت لذلك. وعندما تكون خدمة الصوت في موقعنا مفعلة، يُرسل التسجيل بدلاً من ذلك عبر Vercel AI Gateway إلى مزوّد خدمة الصوت (OpenAI)، وقد تقرأ خدمة الصوت من Google الأجوبة. لا يحتفظ فاستامور بالتسجيلات.', 'إذا فتح رابط أو اختصار Siri الموقع وفي العنوان سؤالك، فإن شركة الاستضافة تستقبل هذا العنوان أيضاً، ثم تحذف الصفحة السؤال منه.', 'لا تكتب في المحادثة رقم جواز السفر أو البطاقة البنكية أو أي بيانات حساسة.']],
      ['البحث عن الرحلات', ['تُرسل مدينة الانطلاق والوجهة والتاريخ إلى Travelpayouts ‏(Aviasales) للعثور على الأسعار، دون ربطها باسمك.']],
      ['إحصاءات الزيارات', ['نحصي الزيارات بخدمة Vercel Web Analytics التي لا تستعمل ملفات تعريف الارتباط. ونحصي أيضاً عدد قراءات المقالات والإعجابات دون معرفة أصحابها.']],
      ['روابط الشركاء وملفات تعريف الارتباط', ['تؤدي روابط الطيران والفنادق والنقل والجولات وشرائح eSIM وكراء السيارات إلى مواقع شركاء مثل Aviasales وStay22 وBooking.com وKiwitaxi وKlook وTiqets وYesim وEconomybookings. قد نحصل على عمولة دون أي تكلفة إضافية عليك.', 'قد يستعمل برنامج Travelpayouts ومواقع الشركاء ملفات تعريف الارتباط لمعرفة أن الحجز جاء من فاستامور. ولكل شريك سياسة خصوصية خاصة به.', 'يحفظ متصفحك أيضاً عدادات وتفضيلات صغيرة لهذا الموقع، ويمكنك حذفها من إعداداته متى شئت.']],
      ['الاستضافة', ['يعمل الموقع على خوادم Vercel ويُخزَّن محتواه لدى Supabase. وكأي مستضيف، يعالجان بيانات تقنية مثل عناوين IP لعرض الموقع وحمايته.']],
      ['حقوقك', ['بموجب النظام الأوروبي العام لحماية البيانات، يمكنك طلب الاطلاع على بياناتك أو تصحيحها أو حذفها، والاعتراض على استعمالها، وتقديم شكوى إلى هيئة حماية البيانات في بلدك.']],
    ],
    contact: 'للأسئلة والطلبات:', email: MAIL,
  },
  fr: {
    title: 'Politique de confidentialité', updated: 'Dernière mise à jour',
    intro: 'Fastamor (www.fastamor.com) est un magazine de voyage doté d’un assistant IA. Vous pouvez l’utiliser sans créer de compte. Cette page explique quelles données le site traite et pourquoi.',
    sections: [
      ['Ce que vous écrivez à l’assistant', ['Vos messages sont envoyés à Anthropic, l’entreprise qui développe le modèle Claude, via son API, afin de rédiger la réponse.', 'Fastamor ne conserve pas vos conversations dans sa base de données. Elles disparaissent quand vous fermez ou rechargez la page.', 'Si vous utilisez le micro, votre navigateur transforme votre voix en texte ; certains navigateurs passent pour cela par leur propre service en ligne. Quand notre service vocal est activé, l’enregistrement passe plutôt par Vercel AI Gateway vers un fournisseur vocal (OpenAI), et les réponses peuvent être lues par le service vocal de Google. Fastamor ne conserve pas les enregistrements.', 'Si un lien ou un raccourci Siri ouvre le site avec votre question dans l’adresse, notre hébergeur reçoit aussi cette adresse. La page en retire ensuite la question.', 'N’écrivez pas de numéro de passeport, de carte bancaire ni d’autres données sensibles dans la conversation.']],
      ['Recherches de vols', ['La ville de départ, la destination et la date demandées sont envoyées à Travelpayouts (Aviasales) pour trouver des tarifs. Elles ne sont pas liées à votre nom.']],
      ['Statistiques de visite', ['Nous comptons les visites avec Vercel Web Analytics, qui n’utilise pas de cookies. Nous comptons aussi les lectures et les mentions « j’aime » des articles, sans savoir de qui elles viennent.']],
      ['Liens partenaires et cookies', ['Les liens vers les vols, hôtels, transferts, activités, eSIM et voitures mènent à des sites partenaires comme Aviasales, Stay22, Booking.com, Kiwitaxi, Klook, Tiqets, Yesim et Economybookings. Nous pouvons percevoir une commission, sans surcoût pour vous.', 'Le script Travelpayouts et les sites partenaires peuvent utiliser des cookies pour savoir qu’une réservation vient de Fastamor. Chaque partenaire a sa propre politique de confidentialité.', 'Votre navigateur enregistre aussi de petits compteurs et préférences pour ce site. Vous pouvez les supprimer à tout moment dans ses réglages.']],
      ['Hébergement', ['Le site est hébergé par Vercel et son contenu est stocké chez Supabase. Comme tout hébergeur, ils traitent des données techniques, dont les adresses IP, pour afficher et protéger le site.']],
      ['Vos droits', ['Le RGPD vous permet de demander l’accès à vos données, leur rectification ou leur suppression, et de vous opposer à leur utilisation. Vous pouvez aussi saisir votre autorité de protection des données.']],
    ],
    contact: 'Questions ou demandes :', email: MAIL,
  },
  es: {
    title: 'Política de privacidad', updated: 'Última actualización',
    intro: 'Fastamor (www.fastamor.com) es una revista de viajes con un asistente de IA. Puedes usarla sin crear una cuenta. Esta página explica qué datos trata el sitio y por qué.',
    sections: [
      ['Lo que escribes al asistente', ['Tus mensajes se envían a Anthropic, la empresa que desarrolla el modelo Claude, a través de su API para redactar la respuesta.', 'Fastamor no guarda tus conversaciones en su base de datos. Desaparecen al cerrar o recargar la página.', 'Si usas el micrófono, tu navegador convierte tu voz en texto, y algunos navegadores utilizan para ello su propio servicio en línea. Cuando nuestro servicio de voz está activado, la grabación pasa en su lugar por Vercel AI Gateway a un proveedor de voz (OpenAI), y las respuestas puede leerlas el servicio de voz de Google. Fastamor no guarda las grabaciones.', 'Si un enlace o un atajo de Siri abre la web con tu pregunta en la dirección, nuestro alojamiento también recibe esa dirección. Después la página quita la pregunta de ella.', 'No escribas en el chat números de pasaporte, de tarjeta ni otros datos sensibles.']],
      ['Búsquedas de vuelos', ['La ciudad de salida, el destino y la fecha que pides se envían a Travelpayouts (Aviasales) para encontrar tarifas. No se vinculan a tu nombre.']],
      ['Estadísticas de visitas', ['Contamos las visitas con Vercel Web Analytics, que no usa cookies. También contamos las lecturas y los «me gusta» de los artículos, sin saber de quién son.']],
      ['Enlaces de socios y cookies', ['Los enlaces a vuelos, hoteles, traslados, actividades, eSIM y coches llevan a sitios de socios como Aviasales, Stay22, Booking.com, Kiwitaxi, Klook, Tiqets, Yesim y Economybookings. Podemos recibir una comisión, sin coste adicional para ti.', 'El script de Travelpayouts y los sitios de los socios pueden usar cookies para saber que una reserva viene de Fastamor. Cada socio tiene su propia política de privacidad.', 'Tu navegador también guarda pequeños contadores y preferencias de este sitio. Puedes borrarlos cuando quieras en sus ajustes.']],
      ['Alojamiento', ['El sitio está alojado en Vercel y su contenido se guarda en Supabase. Como cualquier proveedor, tratan datos técnicos, como las direcciones IP, para mostrar y proteger el sitio.']],
      ['Tus derechos', ['El RGPD te permite pedir acceso a tus datos, su corrección o eliminación, y oponerte a su uso. También puedes reclamar ante tu autoridad de protección de datos.']],
    ],
    contact: 'Preguntas o solicitudes:', email: MAIL,
  },
  de: {
    title: 'Datenschutzerklärung', updated: 'Letzte Aktualisierung',
    intro: 'Fastamor (www.fastamor.com) ist ein Reisemagazin mit KI-Assistent. Du kannst es ohne Benutzerkonto nutzen. Hier steht, welche Daten die Website verarbeitet und warum.',
    sections: [
      ['Was du dem Assistenten schreibst', ['Deine Nachrichten gehen über eine Schnittstelle (API) an Anthropic, den Anbieter des KI-Modells Claude, damit es die Antwort schreiben kann.', 'Fastamor speichert deine Unterhaltungen nicht in seiner Datenbank. Sie verschwinden, wenn du die Seite schließt oder neu lädst.', 'Wenn du das Mikrofon nutzt, wandelt dein Browser die Sprache in Text um. Manche Browser verwenden dafür ihren eigenen Onlinedienst. Ist unser eigener Sprachdienst eingeschaltet, geht die Aufnahme stattdessen über Vercel AI Gateway an einen Sprachanbieter (OpenAI), und der Sprachdienst von Google kann die Antworten vorlesen. Fastamor speichert die Aufnahmen nicht.', 'Öffnet ein Link oder ein Siri-Kurzbefehl die Seite mit deiner Frage in der Adresse, erhält auch unser Hoster diese Adresse. Die Seite entfernt die Frage danach daraus.', 'Schreibe keine Passnummern, Kartennummern oder andere sensible Daten in den Chat.']],
      ['Flugsuche', ['Abflugort, Ziel und Datum werden an Travelpayouts (Aviasales) übermittelt, um Preise zu finden. Sie werden nicht mit deinem Namen verknüpft.']],
      ['Besucherstatistik', ['Wir zählen Besuche mit Vercel Web Analytics, das ohne Cookies arbeitet. Außerdem zählen wir, wie oft ein Artikel gelesen oder mit „Gefällt mir“ markiert wird, ohne zu wissen, von wem.']],
      ['Partnerlinks und Cookies', ['Links zu Flügen, Hotels, Transfers, Touren, eSIM und Mietwagen führen zu Partnerseiten wie Aviasales, Stay22, Booking.com, Kiwitaxi, Klook, Tiqets, Yesim und Economybookings. Das ist Werbung: Wir erhalten eventuell eine Provision, für dich ändert sich der Preis nicht.', 'Das Skript von Travelpayouts und die Partnerseiten können Cookies verwenden, um zu erkennen, dass eine Buchung von Fastamor kommt. Für jeden Partner gilt dessen eigene Datenschutzerklärung.', 'Dein Browser speichert außerdem kleine Zähler und Einstellungen für diese Website. Du kannst sie jederzeit in den Browsereinstellungen löschen.']],
      ['Hosting', ['Die Website läuft bei Vercel, ihre Inhalte liegen bei Supabase. Wie jeder Hoster verarbeiten beide technische Daten wie IP-Adressen, um die Website auszuliefern und zu schützen.']],
      ['Deine Rechte', ['Nach der DSGVO kannst du Auskunft über deine Daten, deren Berichtigung oder Löschung verlangen und der Verarbeitung widersprechen. Du kannst dich auch bei einer Datenschutzbehörde beschweren.']],
    ],
    contact: 'Fragen und Anfragen:', email: MAIL,
  },
};
