import { useState, useCallback, useRef } from 'react';
import { money } from '@/lib/ui-text';
import { trackSearch } from '@/lib/tracking';
import { answerLinks, fallbackLink } from '@/lib/answer-links';
import { ferrySearch, plain } from '@/lib/ferries';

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

type Copy = { bus: (a: string, b: string) => string; found: (p: string) => string; error: string };
const CHAT: Record<string, Copy> = {
  en: { bus: (a, b) => `Buses and trains from ${a} to ${b}: compare journey times, operators and prices with the link.`, found: p => `I found flights from ${p}. Check the date on each one.`, error: "Connection problem. Please try again." },
  ar: { bus: (a, b) => `الحافلات والقطارات من ${a} إلى ${b}: قارن المدة والشركات والأسعار من الرابط.`, found: p => `وجدت رحلات تبدأ من ${p}. انتبه إلى تاريخ كل رحلة.`, error: "عذراً، مشكلة في الاتصال. الرجاء المحاولة مرة أخرى." },
  fr: { bus: (a, b) => `Bus et trains de ${a} à ${b} : comparez durées, compagnies et prix avec le lien.`, found: p => `J’ai trouvé des vols dès ${p}. Vérifiez la date de chacun.`, error: "Problème de connexion. Veuillez réessayer." },
  es: { bus: (a, b) => `Autobuses y trenes de ${a} a ${b}: compara duración, compañías y precios en el enlace.`, found: p => `He encontrado vuelos desde ${p}. Fíjate en la fecha de cada uno.`, error: "Problema de conexión. Inténtalo de nuevo." },
  de: { bus: (a, b) => `Busse und Züge von ${a} nach ${b}: Über den Link vergleichst du Dauer, Anbieter und Preise.`, found: p => `Ich habe Flüge ab ${p} gefunden. Achte bei jedem auf das Datum.`, error: "Verbindungsproblem. Bitte versuche es noch einmal." },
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

      if (!response.ok) throw new Error(`assistant ${response.status}`);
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

          if (searchData.type === "ferry" && searchData.from && searchData.to) {
            const f = ferrySearch(String(searchData.from), String(searchData.to), String(searchData.date || ""), lang);
            setFlightResults([]);
            setDynamicLinks([{ name: "Ferryhopper", desc: f.route, url: f.url, icon: "ferry" }]);
            if (f.dest) setTripDest(f.dest);
            setHasResults(true);
            trackSearch();
            messagesRef.current = [...updatedHistory, { role: "assistant", content: f.message }];
            setMessages([...messagesRef.current]);
            return;
          }

          // Buses and trains: Rome2Rio opens the route from plain city names.
          if ((searchData.type === "bus" || searchData.type === "train") && searchData.origin && searchData.destination) {
            const slug = (c: string) => encodeURIComponent(c.trim().replace(/\s+/g, "-"));
            const origin = String(searchData.origin), destination = String(searchData.destination);
            setFlightResults([]);
            setDynamicLinks([{ name: "Rome2Rio", desc: `${origin} – ${destination}`, url: `https://www.rome2rio.com/map/${slug(origin)}/${slug(destination)}`, icon: "bus" }]);
            setHasResults(true);
            trackSearch();
            messagesRef.current = [...updatedHistory, { role: "assistant", content: say.bus(origin, destination) }];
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
                setDynamicLinks([{ name: "Aviasales", desc: `${searchData.origin} → ${searchData.destination}`, url: searchUrl, icon: "flight" }]);
                setHasResults(true);
                const noMsg = lang === "ar" ? "اطّلع على الأسعار الحالية لهذه الرحلة مباشرة على Aviasales." : lang === "fr" ? "Voyez les prix actuels de ce trajet directement sur Aviasales." : lang === "es" ? "Consulta los precios actuales de este trayecto directamente en Aviasales." : lang === "de" ? "Aktuelle Preise für diese Strecke siehst du direkt bei Aviasales." : "See live prices for this route on Aviasales.";
                messagesRef.current = [...withReply, { role: "assistant", content: noMsg }];
                setMessages([...messagesRef.current]);
              }
              return;
            }
          }
        } catch (e) { console.error("Parse error:", e); }
      }

      // Every other question: real links for what the traveller asked about.
      const links = answerLinks(linksMatch?.[1], lang, 'chat', { articles: data.articles, destinations: data.destinations });
      const asking = /[?؟]\s*$/.test(cleanText);
      const shown = links.length ? links : asking && !linksMatch ? [] : fallbackLink(content, lang);
      if (shown.length) {
        setFlightResults([]);
        setTripDest(null);
        setDynamicLinks(shown);
        setHasResults(true);
        trackSearch();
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
  const l = ` ${plain(text)} `;
  if (/ (ferry|ferries|ferri|ferris|ferrys|barco|bateau|fahre|fahren|boat) |باخر|بواخر|عبار|بابور| باره /.test(l)) return "ferry";
  if (/cruise|crucero|croisiere|kreuzfahrt|كروز/.test(l)) return "cruise";
  if (/ (bus|buses|autobus|autobuses|train|trains|tren|trenes|zug|zuge|busse) |باص|حافل|قطار/.test(l)) return "bus";
  if (/hotel|فندق|فنادق/.test(l)) return "hotel";
  if (/taxi|transfer|تاكسي/.test(l)) return "taxi";
  if (/ (tour|tours|touren|experiences?) |جوله|رحله سياحيه/.test(l)) return "experience";
  if (/esim|شريحه/.test(l)) return "esim";
  if (/delay|cancel|تاخير|الغاء/.test(l)) return "compensation";
  return "flight";
}
