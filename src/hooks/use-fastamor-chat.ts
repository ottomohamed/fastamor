import { useState, useCallback, useRef } from 'react';
import { money, longDate } from '@/lib/ui-text';
import { trackSearch } from '@/lib/tracking';
import { ferrySearch, plain } from '@/lib/ferries';
import { groundSearch, tripFromTag, landNotice, replyLang, askCities, complete } from '@/lib/ground';

export type Message = { role: 'user' | 'assistant'; content: string; };
export type AffiliateLink = { name: string; desc: string; url: string; icon: string; };
/** name: as the user wrote it (for display); city: English city name (for partner searches). */
export type TripDest = { name: string; city: string; checkin?: string };
export type FlightResult = {
  id: string; airline: string; airline_logo: string;
  origin: string; destination: string; departure_time: string;
  duration: string; stops: string; price: number; currency: string;
  booking_url: string; gate: string; is_direct?: boolean;
  departure_date?: string; day_gap?: number; stops_count?: number;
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

type Copy = { found: (p: string) => string; onDay: (d: string, p: string) => string; near: (d: string, p: string) => string; live: (d: string) => string; liveDesc: string; direct: string; error: string };
const CHAT: Record<string, Copy> = {
  en: { found: p => `I found flights from ${p}. Check the date on each one.`, onDay: (d, p) => `I found saved fares for ${d} from ${p}.`, near: (d, p) => `I have no saved fare for ${d}, but there may still be flights that day: check with the live search link. These are the nearest days I have, from ${p}.`, live: d => `Live fares for ${d}`, liveDesc: 'Search on Aviasales', direct: 'All of them have a stop. Below are the nearest direct flights on other days: check the date.', error: "Connection problem. Please try again." },
  ar: { found: p => `وجدت رحلات تبدأ من ${p}. انتبه إلى تاريخ كل رحلة.`, onDay: (d, p) => `وجدت أسعاراً ليوم ${d} تبدأ من ${p}.`, near: (d, p) => `ليس لدي سعر محفوظ ليوم ${d}، وقد توجد رحلات في هذا اليوم: تحقق من زر الأسعار المباشرة. هذه أقرب الأيام المتوفرة لدي، ابتداءً من ${p}.`, live: d => `الأسعار المباشرة ليوم ${d}`, liveDesc: 'بحث على Aviasales', direct: 'كلها بتوقف. أضفت تحتها أقرب الرحلات المباشرة في أيام أخرى: انتبه إلى التاريخ.', error: "عذراً، مشكلة في الاتصال. الرجاء المحاولة مرة أخرى." },
  fr: { found: p => `J’ai trouvé des vols dès ${p}. Vérifiez la date de chacun.`, onDay: (d, p) => `J’ai trouvé des tarifs pour le ${d} dès ${p}.`, near: (d, p) => `Je n’ai pas de tarif enregistré pour le ${d}, mais il peut y avoir des vols ce jour-là : vérifiez avec le lien des prix en direct. Voici les jours les plus proches, dès ${p}.`, live: d => `Prix en direct pour le ${d}`, liveDesc: 'Recherche sur Aviasales', direct: 'Tous comportent une escale. J’ai ajouté les vols directs les plus proches, à d’autres dates : vérifiez le jour.', error: "Problème de connexion. Veuillez réessayer." },
  es: { found: p => `He encontrado vuelos desde ${p}. Fíjate en la fecha de cada uno.`, onDay: (d, p) => `He encontrado tarifas para el ${d} desde ${p}.`, near: (d, p) => `No tengo una tarifa guardada para el ${d}, pero puede haber vuelos ese día: compruébalo en el enlace de precios en directo. Estos son los días más cercanos, desde ${p}.`, live: d => `Precios en directo para el ${d}`, liveDesc: 'Búsqueda en Aviasales', direct: 'Todas tienen escala. Debajo van los vuelos directos más cercanos en otros días: fíjate en la fecha.', error: "Problema de conexión. Inténtalo de nuevo." },
  de: { found: p => `Ich habe Flüge ab ${p} gefunden. Achte bei jedem auf das Datum.`, onDay: (d, p) => `Für den ${d} habe ich Preise ab ${p} gefunden.`, near: (d, p) => `Für den ${d} habe ich keinen gespeicherten Preis. Trotzdem kann es an dem Tag Flüge geben: Sieh über den Link mit den aktuellen Preisen nach. Das sind die nächsten Tage, ab ${p}.`, live: d => `Aktuelle Preise für den ${d}`, liveDesc: 'Suche bei Aviasales', direct: 'Alle haben einen Stopp. Darunter stehen die nächsten Direktflüge an anderen Tagen: Achte auf das Datum.', error: "Verbindungsproblem. Bitte versuche es noch einmal." },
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
      return { flights: data.flights || [], fallbackUrl: data.fallback_url };
    } catch {
      return { flights: [], fallbackUrl: "https://aviasales.tpx.gr/yQxrYmk7" };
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
          // The answer follows the language of the question, on any page.
          const said = replyLang(content, searchData.lang, lang);
          const noLand = searchData.type === "bus" || searchData.type === "train" ? "" : landNotice(content, searchData.no_land, said);

          if (searchData.type === "ferry" && searchData.from && searchData.to) {
            const f = ferrySearch(String(searchData.from), String(searchData.to), String(searchData.date || ""), said);
            setFlightResults([]);
            // No line on file: Rome2Rio knows many small crossings that Ferryhopper does not sell.
            const other = f.known ? [] : [{ name: "Rome2Rio", desc: f.route, url: `https://www.rome2rio.com/map/${encodeURIComponent(String(searchData.from).replace(/[,\s]+/g, "-"))}/${encodeURIComponent(String(searchData.to).replace(/[,\s]+/g, "-"))}`, icon: "map" }];
            setDynamicLinks([...other, { name: "Ferryhopper", desc: f.route, url: f.url, icon: "ferry" }]);
            if (f.dest) setTripDest(f.dest);
            setHasResults(true);
            trackSearch();
            messagesRef.current = [...updatedHistory, { role: "assistant", content: noLand + f.message }];
            setMessages([...messagesRef.current]);
            return;
          }

          // Buses and trains: real times for the routes we know, and links that open the exact route.
          if ((searchData.type === "bus" || searchData.type === "train") && complete(searchData.origin, searchData.destination)) {
            const g = groundSearch(tripFromTag(searchData, content), said);
            setFlightResults([]);
            setTripDest(null);
            setDynamicLinks(g.links);
            setHasResults(true);
            trackSearch();
            messagesRef.current = [...updatedHistory, { role: "assistant", content: g.message }];
            setMessages([...messagesRef.current]);
            return;
          }

          if (searchData.type === "flight") {
            // DAK is Dakar: a question about Dakhla must open Dakhla.
            if (/dakhla|داخل/.test(plain(content))) for (const k of ["origin", "destination"]) if (searchData[k] === "DAK") searchData[k] = "VIL";
            const rawDest = String(searchData.destination || '').trim();
            if (searchData.origin) { const i = getIATA(searchData.origin); if (i) searchData.origin = i; }
            if (searchData.destination) { const i = getIATA(searchData.destination); if (i) searchData.destination = i; }
            // "YYYY-MM-DD" (a day), "YYYY-MM" (a month) or "" (no date given)
            searchData.date = String(searchData.date || "");

            if (searchData.origin && searchData.destination) {
              setShowSearchAnim(true);
              const { flights, fallbackUrl } = await searchFlights(searchData.origin, searchData.destination, searchData.date);
              setShowSearchAnim(false);

              if (rawDest) {
                const city = cityFromCode(searchData.destination) || cityFromCode(rawDest.toUpperCase()) || rawDest;
                // The model sometimes sends an airport code (e.g. FCO): show the city name instead.
                const shown = /^[A-Za-z]{3}$/.test(rawDest) ? city : rawDest;
                // An airport code we cannot name is no address for a hotel: offer no trip kit then.
                if (/^[A-Za-z]{3}$/.test(city)) setTripDest(null); else
                setTripDest({ name: lang === 'ar' ? (arabicCityFromCode(searchData.destination) || shown) : lang === 'de' ? (GERMAN_CITY[shown] || shown) : shown, city, checkin: searchData.date.length === 10 ? searchData.date : flights[0]?.departure_date });
              }
              if (flights.length > 0) {
                const talk = CHAT[said] || say;
                const day = /^\d{4}-\d{2}-\d{2}$/.test(searchData.date) ? longDate(searchData.date, said) : "";
                setFlightResults(flights);
                // A precise day: always offer the live search for that day under the saved fares.
                setDynamicLinks(day && fallbackUrl ? [{ name: talk.live(day), desc: talk.liveDesc, url: fallbackUrl, icon: "flight" }] : []);
                setHasResults(true);
                trackSearch();
                // Price of the day asked for, not of a cheaper flight on another day.
                const exact = flights.filter((f: FlightResult) => f.day_gap === 0);
                const base = day && exact.length ? exact : flights;
                const from = money(Math.round(Math.min(...base.map((f: FlightResult) => f.price))), flights[0].currency, said);
                const confirmMsg = noLand + (!day ? talk.found(from) : exact.length ? talk.onDay(day, from) + (exact.length < flights.length ? ` ${talk.direct}` : "") : talk.near(day, from));
                messagesRef.current = [...updatedHistory, { role: "assistant", content: confirmMsg }];
                setMessages([...messagesRef.current]);
              } else {
                const searchUrl = fallbackUrl || `https://www.aviasales.com/search/${searchData.origin}${searchData.destination}1?marker=709105`;
                setFlightResults([]);
                setDynamicLinks([{ name: "Aviasales", desc: `${searchData.origin} → ${searchData.destination}`, url: searchUrl, icon: "flight" }]);
                setHasResults(true);
                const noMsg = said === "ar" ? "اطّلع على الأسعار الحالية لهذه الرحلة مباشرة على Aviasales." : said === "fr" ? "Voyez les prix actuels de ce trajet directement sur Aviasales." : said === "es" ? "Consulta los precios actuales de este trayecto directamente en Aviasales." : said === "de" ? "Aktuelle Preise für diese Strecke siehst du direkt bei Aviasales." : "See live prices for this route on Aviasales.";
                messagesRef.current = [...updatedHistory, { role: "assistant", content: noLand + noMsg }];
                setMessages([...messagesRef.current]);
              }
              return;
            }
          }
        } catch (e) { console.error("Parse error:", e); }
        // A tag we could not use and no sentence with it: never leave the question unanswered.
        if (!cleanText) {
          messagesRef.current = [...updatedHistory, { role: "assistant", content: askCities(replyLang(content, "", lang)) }];
          setMessages([...messagesRef.current]);
        }
      }

      // Every other question: links built and checked by the server.
      const shown: AffiliateLink[] = Array.isArray(data.links) ? data.links : [];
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
