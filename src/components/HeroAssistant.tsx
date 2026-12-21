import { useEffect, useRef, useState } from 'react';
import { Plane, Building2, Ship, Car, Smartphone, Ticket, ArrowUp, Maximize2, RotateCcw, Mic, Square, Volume2, VolumeX, KeyRound, Headphones, X } from 'lucide-react';
import { localizedPath, isLang } from '@/lib/i18n-url';
import { useVoice } from '@/hooks/use-voice';
import { SPEECH_LANGS } from '@/lib/speech-langs';
import { useFastamorChat, detectService } from '@/hooks/use-fastamor-chat';
import { trackClick, aff, sid } from '@/lib/tracking';
import { money, shortDay } from '@/lib/ui-text';
import { TripKit } from './TripKit';
import { IconTile, Go } from './ui-kit';

type L = 'en' | 'ar' | 'fr' | 'es' | 'de';

const COPY: Record<L, {
  h1: string; sub: string; placeholder: string; send: string; full: string; reset: string;
  passenger: string; from: string; boarding: string; anywhere: string; stubTitle: string; stubEmpty: string; typing: string; book: string; open: string; disclosure: string;
  chips: string[]; tabs: Record<string, string>; direct: string; stops: (n: string) => string;
  carLink: string; mic: string; micStop: string; listening: string; voiceOn: string; voiceOff: string; micDenied: string; noSpeech: string;
}> = {
  en: {
    h1: 'Tell me where you’re going.',
    sub: 'Ask in your own words. Fastamor finds the flight, the ferry, the hotel and the ride from the airport.',
    placeholder: 'e.g. London to Dubai in March', send: 'Search', full: 'Open full screen', reset: 'New trip',
    passenger: 'Passenger', from: 'Your trip', boarding: 'Boarding pass', anywhere: 'Anywhere', stubTitle: 'Results', stubEmpty: 'Fares and booking links appear here as soon as I find them.',
    typing: 'Looking for the best options…', book: 'Book', open: 'Open', disclosure: 'Prices can change. Fastamor may earn a commission from partners, at no extra cost to you.',
    chips: ['Flight from London to Dubai in March', 'Weekend in Rome for two', 'Car rental in Málaga for a week', 'eSIM for 10 days in Japan'],
    tabs: { flight: 'Flights', hotel: 'Hotels', ferry: 'Ferries', taxi: 'Transfers', experience: 'Tours', esim: 'eSIM' },
    direct: 'Direct', stops: n => `${n} stop(s)`,
    carLink: 'Need a car when you land? Compare rentals on Fastamor Car', mic: 'Speak your question', micStop: 'Stop listening', listening: 'Listening… speak now', voiceOn: 'Read replies aloud', voiceOff: 'Stop reading replies aloud',
    micDenied: 'Microphone access is blocked. Allow it in your browser settings, then try again.', noSpeech: 'I didn’t hear anything. Tap the microphone and speak.',
  },
  ar: {
    h1: 'قل لي إلى أين تسافر.',
    sub: 'اكتب بكلماتك. فاستامور يجد لك الطيران والباخرة والفندق والنقل من المطار.',
    placeholder: 'مثال: من الرياض إلى إسطنبول في مارس', send: 'ابحث', full: 'ملء الشاشة', reset: 'رحلة جديدة',
    passenger: 'المسافر', from: 'رحلتك', boarding: 'بطاقة صعود', anywhere: 'أي وجهة', stubTitle: 'النتائج', stubEmpty: 'ستظهر هنا الأسعار وروابط الحجز فور العثور عليها.',
    typing: 'أبحث عن أفضل الخيارات…', book: 'احجز', open: 'افتح', disclosure: 'الأسعار قابلة للتغيير. قد يحصل فاستامور على عمولة من الشركاء دون أي تكلفة إضافية عليك.',
    chips: ['رحلة من الرياض إلى إسطنبول في مارس', 'عطلة نهاية أسبوع في دبي لشخصين', 'كراء سيارة في مالقة لأسبوع', 'شريحة eSIM لعشرة أيام في اليابان'],
    tabs: { flight: 'طيران', hotel: 'فنادق', ferry: 'بواخر', taxi: 'نقل', experience: 'جولات', esim: 'eSIM' },
    direct: 'مباشرة', stops: n => `توقف: ${n}`,
    carLink: 'تحتاج سيارة عند الوصول؟ قارن أسعار الكراء في فاستامور كار', mic: 'اسأل بصوتك', micStop: 'إيقاف الاستماع', listening: 'أستمع إليك… تكلم الآن', voiceOn: 'قراءة الردود بصوت مسموع', voiceOff: 'إيقاف قراءة الردود',
    micDenied: 'الوصول إلى الميكروفون محظور. اسمح به من إعدادات المتصفح ثم أعد المحاولة.', noSpeech: 'لم أسمع شيئاً. اضغط على الميكروفون وتكلم.',
  },
  fr: {
    h1: 'Dites-moi où vous partez.',
    sub: 'Écrivez avec vos mots. Fastamor trouve le vol, le ferry, l’hôtel et le transfert depuis l’aéroport.',
    placeholder: 'ex. Paris – New York en mai', send: 'Rechercher', full: 'Plein écran', reset: 'Nouveau voyage',
    passenger: 'Passager', from: 'Votre voyage', boarding: 'Carte d’embarquement', anywhere: 'Partout', stubTitle: 'Résultats', stubEmpty: 'Les prix et liens de réservation apparaissent ici dès que je les trouve.',
    typing: 'Je cherche les meilleures options…', book: 'Réserver', open: 'Ouvrir', disclosure: 'Les prix peuvent changer. Fastamor peut percevoir une commission des partenaires, sans surcoût pour vous.',
    chips: ['Vol de Paris à New York en mai', 'Week-end à Lisbonne pour deux', 'Location de voiture en Sicile, une semaine', 'eSIM pour 10 jours au Japon'],
    tabs: { flight: 'Vols', hotel: 'Hôtels', ferry: 'Ferries', taxi: 'Transferts', experience: 'Activités', esim: 'eSIM' },
    direct: 'Direct', stops: n => `${n} escale(s)`,
    carLink: 'Besoin d’une voiture à l’arrivée ? Comparez sur Fastamor Car', mic: 'Posez votre question à voix haute', micStop: 'Arrêter l’écoute', listening: 'Je vous écoute… parlez maintenant', voiceOn: 'Lire les réponses à voix haute', voiceOff: 'Arrêter la lecture des réponses',
    micDenied: 'L’accès au micro est bloqué. Autorisez-le dans les réglages du navigateur, puis réessayez.', noSpeech: 'Je n’ai rien entendu. Touchez le micro et parlez.',
  },
  es: {
    h1: 'Dime adónde vas.',
    sub: 'Escribe con tus palabras. Fastamor encuentra el vuelo, el ferri, el hotel y el traslado desde el aeropuerto.',
    placeholder: 'p. ej. Madrid a Roma en abril', send: 'Buscar', full: 'Pantalla completa', reset: 'Nuevo viaje',
    passenger: 'Pasajero', from: 'Tu viaje', boarding: 'Tarjeta de embarque', anywhere: 'Cualquier lugar', stubTitle: 'Resultados', stubEmpty: 'Los precios y enlaces de reserva aparecen aquí en cuanto los encuentro.',
    typing: 'Buscando las mejores opciones…', book: 'Reservar', open: 'Abrir', disclosure: 'Los precios pueden cambiar. Fastamor puede recibir una comisión de los socios, sin coste adicional para ti.',
    chips: ['Vuelo de Madrid a Roma en abril', 'Fin de semana en París para dos', 'Alquiler de coche en Lisboa, una semana', 'eSIM para 10 días en Japón'],
    tabs: { flight: 'Vuelos', hotel: 'Hoteles', ferry: 'Ferris', taxi: 'Traslados', experience: 'Actividades', esim: 'eSIM' },
    direct: 'Directo', stops: n => `${n} escala(s)`,
    carLink: '¿Necesitas coche al llegar? Compara en Fastamor Car', mic: 'Haz tu pregunta en voz alta', micStop: 'Dejar de escuchar', listening: 'Te escucho… habla ahora', voiceOn: 'Leer las respuestas en voz alta', voiceOff: 'Dejar de leer las respuestas',
    micDenied: 'El acceso al micrófono está bloqueado. Permítelo en los ajustes del navegador y vuelve a intentarlo.', noSpeech: 'No he oído nada. Toca el micrófono y habla.',
  },
  de: {
    h1: 'Sag mir, wohin du reist.',
    sub: 'Schreib einfach drauflos. Fastamor findet Flug, Fähre, Hotel und den Transfer vom Flughafen.',
    placeholder: 'z. B. Frankfurt nach Marrakesch im März', send: 'Suchen', full: 'Vollbild', reset: 'Neue Reise',
    passenger: 'Passagier', from: 'Deine Reise', boarding: 'Bordkarte', anywhere: 'Irgendwohin', stubTitle: 'Ergebnisse', stubEmpty: 'Preise und Buchungslinks erscheinen hier, sobald ich sie gefunden habe.',
    typing: 'Ich suche passende Angebote…', book: 'Buchen', open: 'Öffnen', disclosure: 'Preise können sich ändern. Partnerlinks (Werbung): Fastamor erhält eventuell eine Provision, für dich ändert sich der Preis nicht.',
    chips: ['Flug von Frankfurt nach Marrakesch im März', 'Wochenende in Lissabon zu zweit', 'Mietwagen auf Mallorca für eine Woche', 'eSIM für 10 Tage Japan'],
    tabs: { flight: 'Flüge', hotel: 'Hotels', ferry: 'Fähren', taxi: 'Transfers', experience: 'Touren', esim: 'eSIM' },
    direct: 'Direktflug', stops: n => `${n} Zwischenstopp(s)`,
    carLink: 'Brauchst du vor Ort ein Auto? Vergleiche Mietwagen mit Fastamor Car', mic: 'Frage einsprechen', micStop: 'Aufnahme beenden', listening: 'Ich höre zu… sprich jetzt', voiceOn: 'Antworten vorlesen', voiceOff: 'Antworten nicht mehr vorlesen',
    micDenied: 'Der Zugriff auf das Mikrofon ist blockiert. Erlaube ihn in den Browsereinstellungen und versuche es erneut.', noSpeech: 'Ich habe nichts gehört. Tippe auf das Mikrofon und sprich.',
  },
};

const AIRLINES: Record<string, string> = { AT: 'Royal Air Maroc', '3O': 'Air Arabia', TO: 'Transavia', HV: 'Transavia', FR: 'Ryanair', U2: 'easyJet', EC: 'easyJet',
  VY: 'Vueling', IB: 'Iberia', UX: 'Air Europa', V7: 'Volotea', AF: 'Air France', KL: 'KLM', SN: 'Brussels Airlines', TB: 'TUI fly', EW: 'Eurowings',
  LH: 'Lufthansa', W6: 'Wizz Air', TK: 'Turkish Airlines', PC: 'Pegasus', EK: 'Emirates', QR: 'Qatar Airways', MS: 'EgyptAir', SV: 'Saudia', FZ: 'flydubai' };
const airlineName = (c: string) => AIRLINES[c] || c;

/** A page of this site (opens in the same tab), not a partner redirect. */
const isOwnPage = (url: string) => url.startsWith('/') && !url.startsWith('/go/');

const TABS = [
  { id: 'flight', Icon: Plane },
  { id: 'ferry', Icon: Ship },
  { id: 'hotel', Icon: Building2 },
  { id: 'taxi', Icon: Car },
  { id: 'experience', Icon: Ticket },
  { id: 'esim', Icon: Smartphone },
] as const;

// Eight-point zellige star, tiled at low opacity behind the hero.
const ZELLIGE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Cg fill='none' stroke='%23ffffff' stroke-opacity='.07' stroke-width='1.2'%3E%3Cpath d='M32 6l7.6 18.4L58 32l-18.4 7.6L32 58l-7.6-18.4L6 32l18.4-7.6z'/%3E%3Crect x='17' y='17' width='30' height='30' transform='rotate(45 32 32)'/%3E%3C/g%3E%3C/svg%3E\")";

const TALK: Record<L, { open: string; hint: string; end: string; lang: string; any: string; think: string; say: string; idle: string; noVoice: string; failed: string }> = {
  en: { open: 'Voice conversation', hint: 'Speak and hear the answer, in your language', end: 'End', lang: 'I speak', any: 'Any language', think: 'One moment…', say: 'Answering. Tap to interrupt', idle: 'Tap to speak', noVoice: 'This device has no voice for this language, so the answer is in writing.', failed: 'The microphone stopped. Tap to try again.' },
  ar: { open: 'محادثة صوتية', hint: 'تكلم واسمع الجواب بلغتك', end: 'إنهاء', lang: 'أتكلم', any: 'أي لغة', think: 'لحظة من فضلك…', say: 'أجيبك الآن. اضغط للمقاطعة', idle: 'اضغط وتكلم', noVoice: 'لا يوجد في جهازك صوت لهذه اللغة، لذلك الجواب مكتوب.', failed: 'توقف الميكروفون. اضغط للمحاولة مرة أخرى.' },
  fr: { open: 'Conversation vocale', hint: 'Parlez et écoutez la réponse, dans votre langue', end: 'Terminer', lang: 'Je parle', any: 'Toutes les langues', think: 'Un instant…', say: 'Je réponds. Touchez pour interrompre', idle: 'Touchez pour parler', noVoice: 'Cet appareil n’a pas de voix pour cette langue : la réponse est écrite.', failed: 'Le micro s’est arrêté. Touchez pour réessayer.' },
  es: { open: 'Conversación por voz', hint: 'Habla y escucha la respuesta, en tu idioma', end: 'Terminar', lang: 'Hablo', any: 'Cualquier idioma', think: 'Un momento…', say: 'Te respondo. Toca para interrumpir', idle: 'Toca para hablar', noVoice: 'Este dispositivo no tiene voz para este idioma, así que la respuesta va por escrito.', failed: 'El micrófono se ha parado. Toca para volver a intentarlo.' },
  de: { open: 'Sprachgespräch', hint: 'Sprich und hör die Antwort, in deiner Sprache', end: 'Beenden', lang: 'Ich spreche', any: 'Jede Sprache', think: 'Einen Moment…', say: 'Ich antworte. Tippe zum Unterbrechen', idle: 'Tippen und sprechen', noVoice: 'Dieses Gerät hat keine Stimme für diese Sprache. Die Antwort steht oben.', failed: 'Das Mikrofon hat gestoppt. Tippe, um es noch einmal zu versuchen.' },
};

export function HeroAssistant({ lang, onOpenApp }: { lang: string; onOpenApp: (svc?: string) => void }) {
  const l = (['en', 'ar', 'fr', 'es', 'de'].includes(lang) ? lang : 'en') as L;
  const c = COPY[l];
  const isRtl = l === 'ar';
  const [service, setService] = useState<string>('flight');
  const [input, setInput] = useState('');
  const [pending, setPending] = useState<string | null>(null);
  const { messages, isTyping, showSearchAnim, dynamicLinks, flightResults, tripDest, answer, sendMessage, clearChat } = useFastamorChat(service, l);
  const scrollRef = useRef<HTMLDivElement>(null);
  const stubRef = useRef<HTMLElement>(null);
  const [voiceReplies, setVoiceReplies] = useState(false);
  const t = TALK[l];
  // Voice conversation: listen, answer aloud, listen again, until the visitor ends it.
  const [talk, setTalk] = useState(false);
  const talking = useRef(false);
  const silences = useRef(0);
  const voice = useVoice(l,
    text => { silences.current = 0; if (!talking.current) setVoiceReplies(true); now.current.warmVoice(l); submit(text); },
    () => { if (talking.current) endTalk.current(); }); // the visitor said nothing: the conversation ends by itself
  const endTalk = useRef(() => {});
  const now = useRef(voice);
  now.current = voice;
  const setTalking = (on: boolean) => {
    talking.current = on; silences.current = 0; setTalk(on);
    if (on) { voice.unlock(); voice.warmVoice(l); voice.start(); } else voice.cancel();
  };
  endTalk.current = () => { talking.current = false; silences.current = 0; setTalk(false); };
  const orb = () => {
    silences.current = 0;
    if (voice.listening) voice.stop();
    else if (voice.speaking) voice.stopSpeaking(); // listening starts again by itself
    else if (!isTyping && !voice.working) voice.start();
  };
  useEffect(() => {
    if (!answer || !(talking.current || voiceReplies)) return;
    now.current.speak(answer.text, answer.lang).then(ok => {
      if (talking.current) setTimeout(() => { if (talking.current) now.current.start(); }, ok ? 350 : 4000);
    });
  }, [answer]);

  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Send after the service state has updated, so the request uses the right service.
  useEffect(() => {
    if (pending) {
      sendMessage(pending);
      setPending(null);
    }
  }, [pending, service, sendMessage]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, isTyping]);

  const submit = (text: string) => {
    const t = text.trim();
    if (!t || isTyping) return;
    if (messages.length === 0) {
      const detected = detectService(t);
      if (detected !== service && service === 'flight') setService(detected);
    }
    setInput('');
    setPending(t);
  };

  // A question that came with the address (?q=, read in index.html): ask it once.
  useEffect(() => {
    const w = window as unknown as { __faAsk?: string };
    const ask = w.__faAsk;
    delete w.__faAsk;
    if (ask) submit(ask);
  }, []);

  const started = messages.length > 0;
  const hasStub = flightResults.length > 0 || dynamicLinks.length > 0;
  // On phones the results sit below the chat: bring them into view.
  useEffect(() => {
    if (hasStub && window.innerWidth < 1024) stubRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [hasStub, flightResults, dynamicLinks]);
  const firstAsk = messages.find(m => m.role === 'user')?.content || '';
  const tripLabel = firstAsk ? (firstAsk.length > 28 ? firstAsk.slice(0, 27) + '…' : firstAsk) : c.anywhere;

  return (
    <section
      className="fa-hero relative overflow-hidden text-white"
      dir={isRtl ? 'rtl' : 'ltr'}
      style={{ backgroundColor: '#14204A', backgroundImage: ZELLIGE }}
    >
      <style>{`
        .fa-hero ::selection{background:#F2A93B;color:#14204A}
        .fa-pass{--notch:18px}
        .fa-band{background:linear-gradient(90deg,#3550C8,#2A3FA6)}
        .fa-barcode{background:repeating-linear-gradient(90deg,#14204A 0 2px,transparent 2px 4px,#14204A 4px 5px,transparent 5px 8px,#14204A 8px 11px,transparent 11px 13px);opacity:.85}
        .fa-perf{background-image:linear-gradient(to bottom,#C9CEDF 50%,transparent 0);background-size:2px 12px;background-repeat:repeat-y;background-position:center}
        @media (max-width:1023px){.fa-perf{background-image:linear-gradient(to right,#C9CEDF 50%,transparent 0);background-size:12px 2px;background-repeat:repeat-x}}
        .fa-print{animation:fa-print .5s cubic-bezier(.2,.8,.2,1) both}
        @keyframes fa-print{from{clip-path:inset(0 0 100% 0);transform:translateY(-6px)}to{clip-path:inset(0 0 0 0);transform:none}}
        .fa-dot{animation:fa-blink 1.2s infinite both}.fa-dot:nth-child(2){animation-delay:.2s}.fa-dot:nth-child(3){animation-delay:.4s}
        @keyframes fa-blink{0%,80%,100%{opacity:.25}40%{opacity:1}}
        @media (max-width:639px){.fa-tabs{-webkit-mask-image:linear-gradient(to right,#000 calc(100% - 28px),transparent);mask-image:linear-gradient(to right,#000 calc(100% - 28px),transparent);scrollbar-width:none}[dir=rtl] .fa-tabs{-webkit-mask-image:linear-gradient(to left,#000 calc(100% - 28px),transparent);mask-image:linear-gradient(to left,#000 calc(100% - 28px),transparent)}}
        .fa-listening{box-shadow:0 0 0 0 rgba(53,80,200,.55);animation:fa-pulse 1.4s infinite}
        @keyframes fa-pulse{0%{box-shadow:0 0 0 0 rgba(53,80,200,.55)}70%{box-shadow:0 0 0 14px rgba(53,80,200,0)}100%{box-shadow:0 0 0 0 rgba(53,80,200,0)}}
        @media (prefers-reduced-motion:reduce){.fa-print,.fa-dot,.fa-listening{animation:none}}
        .fa-hero textarea:focus-visible,.fa-hero button:focus-visible,.fa-hero a:focus-visible{outline:3px solid #F2A93B;outline-offset:2px}
      `}</style>

      <div className="max-w-6xl mx-auto px-5 pt-5 pb-12 md:pt-6 md:pb-16">
        <h1 className="font-extrabold leading-[1.05] tracking-tight max-w-3xl" style={{ fontSize: 'clamp(1.9rem, 4vw, 2.9rem)' }}>
          {c.h1}
        </h1>
        <p className="mt-2 max-w-2xl text-white/75 text-base md:text-[17px] leading-relaxed">{c.sub}</p>

        {/* Boarding pass */}
        <div className="fa-pass mt-5 grid lg:grid-cols-[1fr_2px_340px] bg-white text-[#14204A] rounded-[22px] shadow-[0_30px_80px_-20px_rgba(0,0,0,.55)] overflow-hidden">
          {/* Main part: conversation */}
          <div className="flex flex-col lg:min-h-[250px] min-w-0">
            {/* Ticket band */}
            <div className="fa-band flex items-center justify-between gap-3 px-5 py-2 text-white">
              <span className="flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-[.16em]"><Plane size={15} className={isRtl ? '-scale-x-100' : ''} aria-hidden /> Fastamor · {c.boarding}</span>
              <span className="hidden sm:flex items-center gap-5 text-[11px] uppercase tracking-[.12em]">
                <span><span className="text-white/60">{c.passenger}</span> <strong className="ms-1">★</strong></span>
                <span className="max-w-[220px] truncate"><span className="text-white/60">{c.from}</span> <strong className="ms-1 normal-case tracking-normal">{tripLabel}</strong></span>
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 px-5 pt-3 pb-2.5 border-b border-dashed border-[#D9DDEA]">
              <div className="fa-tabs flex gap-1 overflow-x-auto min-w-0 flex-1" role="tablist" aria-label={c.from}>
                {TABS.map(({ id, Icon }) => (
                  <button key={id} role="tab" aria-selected={service === id}
                    onClick={() => setService(id)}
                    className="chip">
                    <Icon size={15} aria-hidden /> {c.tabs[id]}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {voice.canSpeak && (
                  <button onClick={() => { if (voiceReplies) voice.stopSpeaking(); else { voice.unlock(); voice.warmVoice(l); } setVoiceReplies(v => !v); }}
                    className={`icon-btn ${voiceReplies ? '!text-brand bg-[#EAEEFD]' : ''}`}
                    aria-pressed={voiceReplies} aria-label={voiceReplies ? c.voiceOff : c.voiceOn} title={voiceReplies ? c.voiceOff : c.voiceOn}>
                    {voiceReplies ? <Volume2 size={16} /> : <VolumeX size={16} />}
                  </button>
                )}
                {started && (
                  <button onClick={() => { voice.cancel(); if (talk) setTalking(false); clearChat(); }} className="icon-btn" aria-label={c.reset} title={c.reset}>
                    <RotateCcw size={16} />
                  </button>
                )}
                <button onClick={() => onOpenApp(service)} className="icon-btn hidden sm:inline-grid" aria-label={c.full} title={c.full}>
                  <Maximize2 size={16} />
                </button>
              </div>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-3 space-y-3 max-h-[260px]" aria-live="polite">
              {!started && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {c.chips.map(chip => (
                    <button key={chip} onClick={() => submit(chip)}
                      className="btn btn-quiet max-w-full !whitespace-normal text-start !font-semibold">
                      {chip}
                    </button>
                  ))}
                </div>
              )}
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] whitespace-pre-wrap leading-relaxed text-[15px] px-4 py-2.5 rounded-2xl ${m.role === 'user' ? 'bg-[#3550C8] text-white' : 'bg-[#F1F2F8] text-[#14204A]'}`}>
                    {m.content}
                  </div>
                </div>
              ))}
              {(isTyping || showSearchAnim) && (
                <div className="flex items-center gap-2 text-sm text-[#14204A]/60">
                  <span className="flex gap-1" aria-hidden>
                    <span className="fa-dot w-1.5 h-1.5 rounded-full bg-[#3550C8]" />
                    <span className="fa-dot w-1.5 h-1.5 rounded-full bg-[#3550C8]" />
                    <span className="fa-dot w-1.5 h-1.5 rounded-full bg-[#3550C8]" />
                  </span>
                  {c.typing}
                </div>
              )}
            </div>

            {talk ? (
              <div className="flex items-center gap-4 px-5 pb-4 pt-2">
                <button type="button" onClick={orb} aria-label={voice.listening ? c.micStop : voice.speaking ? t.say : t.idle}
                  className={`shrink-0 grid place-items-center w-[72px] h-[72px] rounded-full text-white transition-colors ${voice.listening ? 'bg-[#3550C8] fa-listening' : voice.speaking ? 'bg-[#14204A] fa-listening' : 'bg-[#3550C8]'}`}>
                  {voice.speaking ? <Headphones size={30} aria-hidden /> : voice.listening ? <Square size={22} fill="currentColor" aria-hidden /> : <Mic size={30} aria-hidden />}
                </button>
                <div className="flex-1 min-w-0">
                  <p role="status" className="font-extrabold text-[17px] leading-snug line-clamp-2" dir="auto">
                    {voice.listening ? voice.interim || c.listening : voice.speaking ? t.say : isTyping || voice.working ? t.think : t.idle}
                  </p>
                  {voice.anyLanguage ? <p className="text-sm text-[#14204A]/70 mt-1">{t.any}</p> : (
                    <label className="mt-1.5 flex items-center gap-2 text-sm text-[#14204A]/70"><span className="sr-only sm:not-sr-only">{t.lang}</span>
                      <select value={voice.speechLang} onChange={e => { voice.setSpeechLang(e.target.value); voice.cancel(); }}
                        className="min-w-0 w-full max-w-[210px] h-10 rounded-xl border border-[#D9DDEA] bg-white px-2 text-[16px] font-bold text-[#14204A]">
                        {SPEECH_LANGS.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
                      </select>
                    </label>
                  )}
                </div>
                <button type="button" onClick={() => setTalking(false)} className="btn btn-quiet shrink-0 !px-3.5"><X size={17} aria-hidden /> <span className="sr-only sm:not-sr-only">{t.end}</span></button>
              </div>
            ) : (<>
            <form onSubmit={e => { e.preventDefault(); submit(input); }} className="flex items-end gap-2 px-4 pb-4 pt-1">
              <label className="sr-only" htmlFor="fa-q">{c.placeholder}</label>
              <textarea id="fa-q" ref={inputRef} rows={1} value={voice.listening ? voice.interim : input} readOnly={voice.listening}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(input); } }}
                placeholder={voice.listening ? c.listening : c.placeholder}
                className="flex-1 min-w-0 resize-none rounded-2xl placeholder-shown:whitespace-nowrap placeholder-shown:overflow-hidden placeholder-shown:text-ellipsis bg-[#F1F2F8] px-4 py-3.5 text-[16px] font-semibold placeholder:text-[#14204A]/60 focus:outline-none" />
              {voice.canListen && (
                <button type="button" onClick={() => { if (voice.listening) voice.stop(); else { voice.unlock(); voice.start(); } }} disabled={isTyping || voice.working}
                  aria-pressed={voice.listening} aria-label={voice.listening ? c.micStop : c.mic} title={voice.listening ? c.micStop : c.mic}
                  className={`fa-mic shrink-0 grid place-items-center w-[52px] h-[52px] rounded-[14px] transition-colors disabled:opacity-50 ${voice.listening ? 'bg-[#3550C8] text-white fa-listening' : 'bg-[#EAEEFD] text-[#3550C8] hover:bg-[#DCE3FB]'}`}>
                  {voice.listening ? <Square size={18} fill="currentColor" aria-hidden /> : <Mic size={21} aria-hidden />}
                </button>
              )}
              <button type="submit" disabled={!input.trim() || isTyping || voice.listening}
                className="btn btn-amber shrink-0 h-[52px]">
                <ArrowUp size={20} strokeWidth={2.4} aria-hidden /> <span className="hidden sm:inline">{c.send}</span><span className="sr-only sm:hidden">{c.send}</span>
              </button>
            </form>
            {voice.canListen && (
              <button type="button" onClick={() => setTalking(true)} disabled={isTyping}
                className="mx-4 mb-4 flex items-center gap-3 rounded-2xl border border-[#D9DDEA] px-4 py-2.5 text-start hover:border-[#3550C8] transition-colors disabled:opacity-50">
                <Headphones size={22} className="shrink-0 text-[#3550C8]" aria-hidden />
                <span className="min-w-0"><span className="block font-extrabold text-[15px]">{t.open}</span><span className="block text-sm text-[#14204A]/70">{t.hint}</span></span>
              </button>
            )}
            </>)}
            {voice.error && !(talk && voice.error === 'nospeech' && voice.listening) && (
              <p role="status" className="px-5 pb-3 -mt-1 text-sm font-semibold text-[#B4441B]">
                {voice.error === 'denied' ? c.micDenied : voice.error === 'novoice' ? t.noVoice : voice.error === 'failed' ? t.failed : c.noSpeech}
              </p>
            )}
          </div>

          {/* Perforation; ticket notches on wide screens */}
          <div className="fa-perf relative h-[2px] lg:h-auto mx-5 lg:mx-0 lg:my-5" aria-hidden>
            <span className="hidden lg:block absolute left-1/2 -translate-x-1/2 -top-[34px] w-7 h-7 rounded-full bg-[#14204A]" />
            <span className="hidden lg:block absolute left-1/2 -translate-x-1/2 -bottom-[34px] w-7 h-7 rounded-full bg-[#14204A]" />
          </div>

          {/* Stub: results */}
          <aside ref={stubRef} className={`bg-[#F7F8FC] flex-col ${hasStub ? 'flex' : 'hidden lg:flex'}`} aria-label={c.stubTitle}>
            <div className="fa-band flex items-center justify-between px-5 py-2 text-white text-[12px] font-extrabold uppercase tracking-[.16em]">
              <span>{c.boarding}</span><Plane size={15} className={isRtl ? '-scale-x-100' : ''} aria-hidden />
            </div>
            <div className="px-5 pt-3 pb-4 flex-1 flex flex-col">
            <div className="flex items-baseline justify-between">
              <h2 className="text-lg font-extrabold">{c.stubTitle}</h2>
              <span className="text-xs font-bold text-[#14204A]/70">FASTAMOR</span>
            </div>

            {!hasStub && <p className="mt-3 text-[15px] text-[#14204A]/60 leading-relaxed">{c.stubEmpty}</p>}

            {flightResults.length > 0 && (
              <ul className="fa-print mt-3 space-y-2">
                {flightResults.slice(0, 4).map((f, i) => (
                  <li key={i} className="bg-white rounded-xl border border-[#E7E9F2] px-3.5 py-3 flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="font-extrabold text-[15px] truncate">{f.origin} → {f.destination}</div>
                      <div className="text-sm font-bold text-[#14204A]">
                        {[shortDay(f.departure_date, l), f.departure_time !== f.departure_date && f.departure_time].filter(Boolean).join(' · ')}
                      </div>
                      <div className="text-xs text-[#14204A]/70 truncate">
                        {airlineName(f.airline)} · {f.is_direct ? c.direct : c.stops(String(f.stops_count ?? parseInt(f.stops, 10)))}
                      </div>
                    </div>
                    <div className="text-end">
                      <div className="font-extrabold text-[17px]">{money(f.price, f.currency, l)}</div>
                      <a href={aff(f.booking_url, sid('home', 'ai-flight', l))} target="_blank" rel="nofollow sponsored noopener" onClick={() => trackClick(f.booking_url)}
                        className="btn btn-primary mt-1 !min-h-9 !px-3.5 !rounded-xl !text-sm">{c.book}</a>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {dynamicLinks.length > 0 && (
              <ul className="fa-print mt-3 space-y-2">
                {dynamicLinks.map((d, i) => (
                  <li key={i}>
                    <a href={aff(d.url, sid('home', 'ai', service, d.name, l))} onClick={() => trackClick(d.url)}
                      {...(isOwnPage(d.url) ? {} : { target: '_blank', rel: 'nofollow sponsored noopener' })}
                      className="row-link">
                      <IconTile kind={d.icon || service} size={40} />
                      <span className="flex-1 min-w-0">
                        <span className="block font-extrabold text-[15px] leading-snug line-clamp-2">{d.name}</span>
                        <span className="block text-xs text-[#14204A]/70 leading-snug">{d.desc}</span>
                      </span>
                      <span className="sr-only">{c.open}</span><Go external={!isOwnPage(d.url)} />
                    </a>
                  </li>
                ))}
              </ul>
            )}

            {tripDest && (flightResults.length > 0 || dynamicLinks.length > 0) && (
              <TripKit dest={tripDest} lang={l} page="home" />
            )}

            {(flightResults.length > 0 || dynamicLinks.length > 0) && (
              <p className="mt-3 text-xs leading-relaxed text-[#14204A]/60">{c.disclosure}</p>
            )}
            {!hasStub && <div className="fa-barcode mt-auto h-10 rounded-sm" aria-hidden />}
            </div>
          </aside>
        </div>
        <a href={localizedPath('/car', isLang(l) ? l : 'en')}
          className="btn mt-6 py-2 max-w-full !whitespace-normal bg-white/10 border-white/20 hover:bg-white/20 text-white">
          <KeyRound size={16} aria-hidden /> {c.carLink}
        </a>
      </div>
    </section>
  );
}
