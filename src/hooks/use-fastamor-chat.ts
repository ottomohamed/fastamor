import { useState, useCallback, useRef } from 'react';
import { money } from '@/lib/ui-text';
import { trackSearch } from '@/lib/tracking';
import { toAffiliateLink } from '@/lib/convertLinks';
import { buildFerryBookingLink, isValidRoute, formatFerrySummary } from '@/lib/ferryBooking';
import { findPort, autoCorrectPortName } from '@/lib/ferryPorts';

export type Message = { role: 'user' | 'assistant'; content: string; };
export type AffiliateLink = { name: string; desc: string; url: string; icon: string; };
/** name: as the user wrote it (for display); city: English city name (for partner searches). */
export type TripDest = { name: string; city: string; checkin?: string };
export type FlightResult = {
  id: string; airline: string; airline_logo: string;
  origin: string; destination: string; departure_time: string;
  duration: string; stops: string; price: number; currency: string;
  booking_url: string; gate: string; is_direct?: boolean;
  departure_date?: string; stops_count?: number;
};

const PORT_CODES: Record<string, string> = {
  "tangier": "TNG",
  "tanger med": "TNM",
  "tanger ville": "TAV",
  "nador": "NDR",
  "algeciras": "ALG",
  "malaga": "MLG",
  "almeria": "ALM",
  "barcelona": "BCN",
  "tarifa": "TAR",
  "ceuta": "CEU",
  "motril": "MOT",
  "gran canaria": "LPA",
  "las palmas": "LPA",
  "tenerife": "TFS",
  "marseille": "MRS",
  "sete": "SET",
  "genoa": "GOA",
  "naples": "NAP",
  "tunis": "TUN",
  "la goulette": "LAG",
  "oran": "ORN",
  "algiers": "ALG",
};

// City codes (all airports of a city) give the fare API the most results.
const CITY_TO_IATA: Record<string, string> = {
  "paris": "PAR", "باريس": "PAR", "london": "LON", "لندن": "LON", "brussels": "BRU", "bruxelles": "BRU", "بروكسل": "BRU",
  "amsterdam": "AMS", "أمستردام": "AMS", "madrid": "MAD", "مدريد": "MAD", "barcelona": "BCN", "barcelone": "BCN", "برشلونة": "BCN",
  "marseille": "MRS", "مرسيليا": "MRS", "lyon": "LYS", "ليون": "LYS", "nice": "NCE", "toulouse": "TLS", "dusseldorf": "DUS", "düsseldorf": "DUS", "دوسلدورف": "DUS",
  "frankfurt": "FRA", "milan": "MIL", "ميلانو": "MIL", "rome": "ROM", "روما": "ROM", "malaga": "AGP", "seville": "SVQ", "sevilla": "SVQ",
  "casablanca": "CMN", "الدار البيضاء": "CMN", "marrakech": "RAK", "مراكش": "RAK", "agadir": "AGA", "أكادير": "AGA", "nador": "NDR", "الناظور": "NDR",
  "oujda": "OUD", "وجدة": "OUD", "tangier": "TNG", "tanger": "TNG", "طنجة": "TNG", "fes": "FEZ", "fès": "FEZ", "فاس": "FEZ", "rabat": "RBA", "الرباط": "RBA",
  "dakhla": "VIL", "الداخلة": "VIL", "essaouira": "ESU", "الصويرة": "ESU", "ouarzazate": "OZZ", "ورزازات": "OZZ", "al hoceima": "AHU", "الحسيمة": "AHU", "tetouan": "TTU", "تطوان": "TTU",
  "dubai": "DXB", "دبي": "DXB", "istanbul": "IST", "إسطنبول": "IST", "اسطنبول": "IST", "cairo": "CAI", "القاهرة": "CAI", "jeddah": "JED", "جدة": "JED",
  "riyadh": "RUH", "الرياض": "RUH", "doha": "DOH", "الدوحة": "DOH", "tunis": "TUN", "تونس": "TUN", "algiers": "ALG", "الجزائر": "ALG",
  "abu dhabi": "AUH", "أبوظبي": "AUH", "muscat": "MCT", "kuwait": "KWI", "bahrain": "BAH", "beirut": "BEY", "amman": "AMM", "new york": "NYC", "tokyo": "TYO",
};

const SERVICE_LINKS: Record<string, AffiliateLink[]> = {
  hotel: [{ name: "Hotels (Stay22)", desc: "Hotels and apartments, best price across sites", url: "https://www.stay22.com/allez/booking?aid=fastamor&link=https%3A%2F%2Fwww.booking.com%2F", icon: "" }],
  taxi: [
    { name: "Kiwitaxi", desc: "Pre-booked airport transfers", url: "https://kiwitaxi.tpx.gr/Y6yrFeYN", icon: "" },
    { name: "Welcome Pickups", desc: "Airport pickup with a local driver", url: "https://tpx.gr/n6krgEY3", icon: "" },
    { name: "Economybookings", desc: "Compare car hire", url: "https://economybookings.tpx.gr/ONZ6dOjM", icon: "" },
  ],
  experience: [
    { name: "Klook", desc: "Tours & experiences", url: "https://klook.tpx.gr/vRUzaJbI", icon: "" },
    { name: "Tiqets", desc: "Museums & attractions", url: "https://tiqets.tpx.gr/ot4HK9Pf", icon: "" },
  ],
  bus: [{ name: "Intui", desc: "Transfers from the station or airport", url: "https://intui.tpx.gr/kguAoKIU", icon: "" }],
  ferry: [
    { name: "DirectFerries", desc: "Spain/France/Italy  Morocco", url: "https://www.directferries.com", icon: "" },
    { name: "Balearia", desc: "Spain  Morocco ferries", url: "https://www.balearia.com", icon: "" },
  ],
  cruise: [{ name: "Klook", desc: "Boat trips and day cruises", url: "https://klook.tpx.gr/vRUzaJbI", icon: "" }],
  esim: [{ name: "Yesim", desc: "eSIM for travelers", url: "https://yesim.tpx.gr/9gzdax7m", icon: "" }],
  compensation: [
    { name: "Compensair", desc: "Flight compensation", url: "https://compensair.tpx.gr/MGUDRrY2", icon: "" },
    { name: "AirHelp", desc: "Get your refund", url: "https://airhelp.tpx.gr/baeI5YIf", icon: "" },
  ],
  flight: [{ name: "Aviasales", desc: "Search all airlines", url: "https://aviasales.tpx.gr/yQxrYmk7", icon: "" }],
};

const AIRPORT_TO_CITY: Record<string, string> = { CDG: "PAR", ORY: "PAR", BVA: "PAR", LHR: "LON", LGW: "LON", STN: "LON", CRL: "BRU", JFK: "NYC", NRT: "TYO", FCO: "ROM", MXP: "MIL", BGY: "MIL", SAW: "IST" };

function getIATA(text: string): string | undefined {
  if (!text) return undefined;
  const up = text.trim().toUpperCase();
  if (/^[A-Z]{3}$/.test(up)) return AIRPORT_TO_CITY[up] || up;
  const lower = text.toLowerCase().trim();
  for (const [city, iata] of Object.entries(CITY_TO_IATA)) {
    if (lower.includes(city)) return iata;
  }
  return undefined;
}

/** English city name for a city/airport code, from the first Latin-script entry in CITY_TO_IATA. */
function cityFromCode(code?: string): string | undefined {
  if (!code) return undefined;
  const c = AIRPORT_TO_CITY[code] || code;
  for (const [city, iata] of Object.entries(CITY_TO_IATA)) {
    if (iata === c && /^[a-z .'-]+$/.test(city)) return city.replace(/\b\w/g, ch => ch.toUpperCase());
  }
  return undefined;
}

/** Arabic city name for a code (first Arabic-script entry in CITY_TO_IATA). */
function arabicCityFromCode(code?: string): string | undefined {
  if (!code) return undefined;
  const c = AIRPORT_TO_CITY[code] || code;
  for (const [city, iata] of Object.entries(CITY_TO_IATA)) {
    if (iata === c && /[\u0600-\u06FF]/.test(city)) return city;
  }
  return undefined;
}

/** German names of cities whose English name differs. */
const GERMAN_CITY: Record<string, string> = { Marrakech: 'Marrakesch', Tangier: 'Tanger', Rome: 'Rom', Milan: 'Mailand', Nice: 'Nizza', Brussels: 'Brüssel', Seville: 'Sevilla', Cairo: 'Kairo', Dusseldorf: 'Düsseldorf', Algiers: 'Algier', Doha: 'Doha', Riyadh: 'Riad', Jeddah: 'Dschidda', Muscat: 'Maskat', Lisbon: 'Lissabon', Athens: 'Athen', Venice: 'Venedig', Florence: 'Florenz', Vienna: 'Wien', Tokyo: 'Tokio' };

function getDefaultDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toISOString().split("T")[0];
}

function buildFerryLink(from: string, to: string, date: string): string {
  const correctedFrom = autoCorrectPortName(from);
  const correctedTo = autoCorrectPortName(to);
  const encodedFrom = encodeURIComponent(correctedFrom);
  const encodedTo = encodeURIComponent(correctedTo);
  return `https://www.balearia.com/es/web/balearia-booking/funnel?origin=${encodedFrom}&destination=${encodedTo}`;
}


type Copy = { ferry: string; bus: (a: string, b: string, d: string) => string; found: (p: string) => string; error: string };
const CHAT: Record<string, Copy> = {
  en: { ferry: "⛴️ Here is your ferry booking link", bus: (a, b, d) => `🚌 Buses from ${a} to ${b} on ${d}. See times and prices with the link below.`, found: p => `✈️ I found flights from ${p}. Check the date on each one.`, error: "Connection problem. Please try again." },
  ar: { ferry: "⛴️ إليك رابط حجز الباخرة", bus: (a, b, d) => `🚌 حافلات من ${a} إلى ${b} يوم ${d}. اطّلع على المواعيد والأسعار من الرابط أدناه.`, found: p => `✈️ وجدت رحلات تبدأ من ${p}. انتبه إلى تاريخ كل رحلة.`, error: "عذراً، مشكلة في الاتصال. الرجاء المحاولة مرة أخرى." },
  fr: { ferry: "⛴️ Voici votre lien de réservation de ferry", bus: (a, b, d) => `🚌 Bus de ${a} à ${b} le ${d}. Voyez horaires et prix avec le lien ci-dessous.`, found: p => `✈️ J’ai trouvé des vols dès ${p}. Vérifiez la date de chacun.`, error: "Problème de connexion. Veuillez réessayer." },
  es: { ferry: "⛴️ Aquí tienes el enlace para reservar el ferri", bus: (a, b, d) => `🚌 Autobuses de ${a} a ${b} el ${d}. Consulta horarios y precios en el enlace de abajo.`, found: p => `✈️ He encontrado vuelos desde ${p}. Fíjate en la fecha de cada uno.`, error: "Problema de conexión. Inténtalo de nuevo." },
  de: { ferry: "⛴️ Hier ist dein Link zur Fährbuchung", bus: (a, b, d) => `🚌 Busse von ${a} nach ${b} am ${d}. Zeiten und Preise findest du über den Link unten.`, found: p => `✈️ Ich habe Flüge ab ${p} gefunden. Achte bei jedem auf das Datum.`, error: "Verbindungsproblem. Bitte versuche es noch einmal." },
};

// Descriptions of the partner links, by their English text.
const LINK_DESC: Record<string, Record<string, string>> = {
  ar: { "Hotels and apartments, best price across sites": "فنادق وشقق من عدة مواقع", "Pre-booked airport transfers": "نقل من المطار بحجز مسبق", "Airport pickup with a local driver": "استقبال في المطار مع سائق محلي", "Compare car hire": "قارن كراء السيارات", "Tours & experiences": "جولات وأنشطة", "Museums & attractions": "متاحف ومعالم", "Transfers from the station or airport": "نقل من المحطة أو المطار", "Boat trips and day cruises": "رحلات بحرية", "eSIM for travelers": "شريحة eSIM للمسافرين", "Flight compensation": "تعويض عن الرحلات", "Get your refund": "استرجع حقك", "Search all airlines": "ابحث في كل شركات الطيران" },
  fr: { "Hotels and apartments, best price across sites": "Hôtels et appartements sur plusieurs sites", "Pre-booked airport transfers": "Transferts aéroport réservés à l’avance", "Airport pickup with a local driver": "Accueil à l’aéroport par un chauffeur local", "Compare car hire": "Comparez la location de voiture", "Tours & experiences": "Visites et activités", "Museums & attractions": "Musées et monuments", "Transfers from the station or airport": "Transferts depuis la gare ou l’aéroport", "Boat trips and day cruises": "Sorties en bateau", "eSIM for travelers": "eSIM pour voyageurs", "Flight compensation": "Indemnisation de vol", "Get your refund": "Obtenez votre indemnisation", "Search all airlines": "Toutes les compagnies" },
  de: { "Hotels and apartments, best price across sites": "Hotels und Apartments auf mehreren Portalen", "Pre-booked airport transfers": "Flughafentransfer vorab buchen", "Airport pickup with a local driver": "Abholung am Flughafen mit lokalem Fahrer", "Compare car hire": "Mietwagen vergleichen", "Tours & experiences": "Touren und Aktivitäten", "Museums & attractions": "Museen und Sehenswürdigkeiten", "Transfers from the station or airport": "Transfer ab Bahnhof oder Flughafen", "Boat trips and day cruises": "Bootsausflüge", "eSIM for travelers": "eSIM für Reisende", "Flight compensation": "Entschädigung bei Flugproblemen", "Get your refund": "Entschädigung einfordern", "Search all airlines": "Flüge aller Airlines suchen" },
  es: { "Hotels and apartments, best price across sites": "Hoteles y apartamentos en varios sitios", "Pre-booked airport transfers": "Traslados al aeropuerto con reserva", "Airport pickup with a local driver": "Recogida en el aeropuerto con conductor local", "Compare car hire": "Compara alquiler de coches", "Tours & experiences": "Tours y experiencias", "Museums & attractions": "Museos y monumentos", "Transfers from the station or airport": "Traslados desde la estación o el aeropuerto", "Boat trips and day cruises": "Paseos en barco", "eSIM for travelers": "eSIM para viajeros", "Flight compensation": "Compensación por vuelos", "Get your refund": "Reclama tu dinero", "Search all airlines": "Busca en todas las aerolíneas" },
};

export function useFastamorChat(service: string, lang: string) {
  const say = CHAT[lang] || CHAT.en;
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [showSearchAnim, setShowSearchAnim] = useState(false);
  const [hasResults, setHasResults] = useState(false);
  const [dynamicLinks, setDynamicLinks] = useState<AffiliateLink[]>([]);
  const [flightResults, setFlightResults] = useState<FlightResult[]>([]);
  // Destination of the current trip, used by the trip kit (hotel, eSIM, transfer, tours).
  const [tripDest, setTripDest] = useState<TripDest | null>(null);
  const messagesRef = useRef<Message[]>([]);

  const searchFlights = async (origin: string, destination: string, date: string) => {
    try {
      const response = await fetch("/api/flights/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ origin, destination, date, currency: ['de', 'fr', 'es'].includes(lang) ? 'eur' : 'usd' }),
      });
      const data = await response.json();
      return { flights: data.flights || [], hasDirectFlights: data.has_direct || false, fallbackUrl: data.fallback_url };
    } catch {
      return { flights: [], hasDirectFlights: false, fallbackUrl: "https://aviasales.tpx.gr/yQxrYmk7" };
    }
  };

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || isTyping) return;

    const newMsg: Message = { role: "user", content };
    const updatedHistory = [...messagesRef.current, newMsg];
    messagesRef.current = updatedHistory;
    setMessages([...updatedHistory]);
    setIsTyping(true);
    setShowSearchAnim(true);

    try {
      const response = await fetch("/api/claude", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang,
          service,
          messages: updatedHistory.map(m => ({ role: m.role, content: m.content })),
        }),
      });

      const data = await response.json();
      const fullText: string = data.content?.[0]?.text || "";
      const searchMatch = fullText.match(/<search>([\s\S]*?)<\/search>/);
      const linksMatch = fullText.match(/<links>([\s\S]*?)<\/links>/);
      const cleanText = fullText.replace(/<search>[\s\S]*?<\/search>/g, "").replace(/<links>[\s\S]*?<\/links>/g, "").replace(/<\/?(search|links)>/g, "").replace(/\*\*/g, "").trim();

      const withReply = cleanText || !(searchMatch || linksMatch)
        ? [...updatedHistory, { role: "assistant" as const, content: cleanText || "..." }]
        : updatedHistory;
      messagesRef.current = withReply;
      setMessages([...withReply]);
      setIsTyping(false);
      setShowSearchAnim(false);

      if (searchMatch) {
        try {
          const searchData = JSON.parse(searchMatch[1].trim());

          if (searchData.type === "ferry") {
            const rawUrl = buildFerryLink(searchData.from, searchData.to, searchData.date);
            if (rawUrl) {
              const affUrl = await toAffiliateLink(rawUrl);
              setDynamicLinks([{ name: "Balearia", desc: `${searchData.from} → ${searchData.to}`, url: affUrl, icon: "⛴️" }]);
              setHasResults(true);
              trackSearch();
              const confirmMsg = say.ferry;
              messagesRef.current = [...withReply, { role: "assistant", content: confirmMsg }];
              setMessages([...messagesRef.current]);
              return;
            }
          }

          // ✅ البحث عن الحافلات مع Deep Link المباشر
          if (searchData.type === "bus") {
            const origin = encodeURIComponent(searchData.origin);
            const destination = encodeURIComponent(searchData.destination);
            const date = searchData.date || getDefaultDate();
            
            // رابط FlixBus مع معلمات البحث المباشرة
            const directUrl = `https://www.flixbus.com/search?departureCity=${origin}&arrivalCity=${destination}&rideDate=${date}&adult=1`;
            
            // تحويل إلى رابط عمولة
            const affiliateUrl = await toAffiliateLink(directUrl);
            
            console.log("Bus search URL:", affiliateUrl);
            
            setDynamicLinks([{ 
              name: "FlixBus", 
              desc: `${searchData.origin} → ${searchData.destination} • ${date}`, 
              url: affiliateUrl, 
              icon: "🚌" 
            }]);
            
            setHasResults(true);
            trackSearch();
            
            const confirmMsg = say.bus(searchData.origin, searchData.destination, date);
            
            messagesRef.current = [...messagesRef.current, { role: "assistant", content: confirmMsg }];
            setMessages([...messagesRef.current]);
            return;
          }

          if (searchData.type === "flight") {
            const rawDest = String(searchData.destination || '').trim();
            if (searchData.origin) { const i = getIATA(searchData.origin); if (i) searchData.origin = i; }
            if (searchData.destination) { const i = getIATA(searchData.destination); if (i) searchData.destination = i; }
            // "YYYY-MM-DD" (a day), "YYYY-MM" (a month) or "" (no date given)
            searchData.date = String(searchData.date || "");

            if (searchData.origin && searchData.destination) {
              setShowSearchAnim(true);
              const { flights, hasDirectFlights, fallbackUrl } = await searchFlights(searchData.origin, searchData.destination, searchData.date);
              setShowSearchAnim(false);

              if (rawDest) {
                const city = cityFromCode(searchData.destination) || cityFromCode(rawDest.toUpperCase()) || rawDest;
                // The model sometimes sends an airport code (e.g. FCO): show the city name instead.
                const shown = /^[A-Za-z]{3}$/.test(rawDest) ? city : rawDest;
                setTripDest({ name: lang === 'ar' ? (arabicCityFromCode(searchData.destination) || shown) : lang === 'de' ? (GERMAN_CITY[shown] || shown) : shown, city, checkin: searchData.date.length === 10 ? searchData.date : flights[0]?.departure_date });
              }
              if (flights.length > 0) {
                setFlightResults(flights);
                setDynamicLinks([]);
                setHasResults(true);
                trackSearch();
                const cheapest = Math.round(Math.min(...flights.map((f: FlightResult) => f.price)));
                const confirmMsg = say.found(money(cheapest, flights[0].currency, lang));
                messagesRef.current = [...withReply, { role: "assistant", content: confirmMsg }];
                setMessages([...messagesRef.current]);
              } else {
                const searchUrl = fallbackUrl || `https://www.aviasales.com/search/${searchData.origin}${searchData.destination}1?marker=709105`;
                setFlightResults([]);
                setDynamicLinks([{ name: "Aviasales", desc: `${searchData.origin} → ${searchData.destination}`, url: searchUrl, icon: "✈️" }]);
                setHasResults(true);
                const noMsg = lang === "ar" ? "اطّلع على الأسعار الحالية لهذه الرحلة مباشرة على Aviasales." : lang === "fr" ? "Voyez les prix actuels de ce trajet directement sur Aviasales." : lang === "es" ? "Consulta los precios actuales de este trayecto directamente en Aviasales." : lang === "de" ? "Aktuelle Preise für diese Strecke siehst du direkt bei Aviasales." : "See live prices for this route on Aviasales.";
                messagesRef.current = [...withReply, { role: "assistant", content: noMsg }];
                setMessages([...messagesRef.current]);
              }
            }
          }
        } catch (e) { console.error("Parse error:", e); }
      }

      // ✅ معالجة الروابط (Links Processing) - للخدمات الأخرى
      if (linksMatch) {
        try {
          const links = JSON.parse(linksMatch[1].trim());
          // معالجة الروابط لتحويلها إلى Affiliate Links بشكل حي
          const processedLinks = await Promise.all(links.map(async (link: any) => ({
            ...link,
            url: await toAffiliateLink(link.url)
          })));
          setFlightResults([]);
          setDynamicLinks(processedLinks);
          setHasResults(true);
          trackSearch();
        } catch (e) { console.error("Links parsing error:", e); }
      }

      if (!searchMatch && !linksMatch && service && service !== "flight") {
        const links = SERVICE_LINKS[service];
        if (links) {
          const shown = await Promise.all(links.map(async link => ({
            ...link, desc: LINK_DESC[lang]?.[link.desc] || link.desc, url: await toAffiliateLink(link.url),
          })));
          setDynamicLinks(shown);
          setHasResults(true);
        }
      }

    } catch (err) {
      console.error("SendMessage error:", err);
      setIsTyping(false);
      setShowSearchAnim(false);
      const errMsg = say.error;
      messagesRef.current = [...messagesRef.current, { role: "assistant", content: errMsg }];
      setMessages([...messagesRef.current]);
    }
  }, [isTyping, service, lang]);

  const clearChat = useCallback((greeting?: string) => {
    const initial: Message[] = greeting ? [{ role: "assistant", content: greeting }] : [];
    messagesRef.current = initial;
    setMessages([...initial]);
    setFlightResults([]);
    setHasResults(false);
    setDynamicLinks([]);
    setTripDest(null);
  }, []);

  return { messages, isTyping, showSearchAnim, hasResults, dynamicLinks, flightResults, tripDest, sendMessage, clearChat };
}

export function detectService(text: string): string {
  const l = text.toLowerCase();
  if (/ferry|bakhra|عبارة/.test(l)) return "ferry";
  if (/cruise|كروز/.test(l)) return "cruise";
  if (/bus|autobus|باص|حافلة/.test(l)) return "bus";
  if (/hotel|فندق/.test(l)) return "hotel";
  if (/taxi|transfer|تاكسي/.test(l)) return "taxi";
  if (/tour|experience|جولة|رحلة سياحية/.test(l)) return "experience";
  if (/esim|شريحة/.test(l)) return "esim";
  if (/delay|cancel|تأخير|إلغاء/.test(l)) return "compensation";
  return "flight";
}