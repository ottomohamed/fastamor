import { useState, useCallback, useRef } from 'react';
import { money, longDate } from '@/lib/ui-text';
import { trackSearch } from '@/lib/tracking';
import { ferrySearch, plain } from '@/lib/ferries';
import { tripGuide } from '@/lib/trip-guides';
import { linkIntro } from '@/lib/link-intro';
import { cityCode, knownCity } from '@/lib/cities';
import { groundSearch, tripFromTag, landNotice, replyLang, askCities, complete } from '@/lib/ground';

export type Message = { role: 'user' | 'assistant'; content: string; };
/** The finished reply to the last question, with its language, for reading it aloud. */
export type Answer = { id: number; text: string; lang: string };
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
  const [answer, setAnswer] = useState<Answer | null>(null);
  const toldRef = useRef('');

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

  const ask = useCallback(async (content: string) => {
    toldRef.current = '';
    // Ready-made sentences exist in five languages; the assistant translates them into any other.
    const tell = async (text: string) => {
      if (!text || !toldRef.current || toldRef.current in CHAT) return text;
      try {
        const r = await fetch('/api/claude', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ translate: { text, to: toldRef.current } }) });
        return (r.ok && (await r.json()).text) || text;
      } catch { return text; }
    };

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
      const told: string = typeof data.lang === 'string' ? data.lang : '';
      toldRef.current = told;
      const langOf = (tag: unknown) => (told in CHAT ? told : told ? (lang in CHAT ? lang : 'en') : replyLang(content, tag, lang));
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
          const said = langOf(searchData.lang);
          const noLand = searchData.type === "bus" || searchData.type === "train" ? "" : landNotice(content, searchData.no_land, said);

          if (searchData.type === "ferry" && searchData.from && searchData.to) {
            const f = ferrySearch(String(searchData.from), String(searchData.to), String(searchData.date || ""), said);
            setFlightResults([]);
            // No line on file: Rome2Rio knows many small crossings that Ferryhopper does not sell.
            const other = f.known ? [] : [{ name: "Rome2Rio", desc: f.route, url: `https://www.rome2rio.com/map/${encodeURIComponent(String(searchData.from).replace(/[,\s]+/g, "-"))}/${encodeURIComponent(String(searchData.to).replace(/[,\s]+/g, "-"))}`, icon: "map" }];
            setDynamicLinks([...other, { name: "Ferryhopper", desc: f.route, url: f.url, icon: "ferry" }, ...(f.alt ? [{ name: "Ferryhopper", desc: f.alt.route, url: f.alt.url, icon: "ferry" }] : []), ...(f.codes ? tripGuide("ferry", f.codes[0], f.codes[1], f.route, said) : [])]);
            if (f.dest) setTripDest(f.dest);
            setHasResults(true);
            trackSearch();
            messagesRef.current = [...updatedHistory, { role: "assistant", content: await tell(noLand + f.message) }];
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
            messagesRef.current = [...updatedHistory, { role: "assistant", content: await tell(g.message) }];
            setMessages([...messagesRef.current]);
            return;
          }

          if (searchData.type === "flight") {
            // DAK is Dakar: a question about Dakhla must open Dakhla.
            if (/dakhla|داخل/.test(plain(content))) for (const k of ["origin", "destination"]) if (searchData[k] === "DAK") searchData[k] = "VIL";
            const rawDest = String(searchData.destination || '').trim();
            searchData.origin = cityCode(searchData.origin, searchData.origin_city, searchData.origin_country) || searchData.origin;
            searchData.destination = cityCode(searchData.destination, searchData.destination_city, searchData.destination_country) || searchData.destination;
            // "YYYY-MM-DD" (a day), "YYYY-MM" (a month) or "" (no date given)
            searchData.date = String(searchData.date || "");

            if (searchData.origin && searchData.destination) {
              setShowSearchAnim(true);
              const { flights, fallbackUrl } = await searchFlights(searchData.origin, searchData.destination, searchData.date);
              setShowSearchAnim(false);

              // Trip kit for every destination: our own names when we know the city, else the assistant's.
              const known = knownCity(searchData.destination);
              const cityEn = String(searchData.destination_city || '').trim() || (/^[A-Za-z]{3}$/.test(rawDest) ? '' : rawDest);
              const label = String(searchData.destination_label || '').trim();
              const checkin = searchData.date.length === 10 ? searchData.date : flights[0]?.departure_date;
              if (known) {
                setTripDest({ name: lang === 'ar' ? known.ar : lang === 'de' ? known.de : said === lang && label ? label : known.en, city: known.en, checkin });
              } else if (cityEn) {
                // The country keeps hotels out of a city of the same name elsewhere.
                const cc = String(searchData.destination_country || '').toUpperCase();
                const country = /^[A-Z]{2}$/.test(cc) ? new Intl.DisplayNames(['en'], { type: 'region' }).of(cc) : '';
                setTripDest({ name: said === lang && label ? label : cityEn, city: country ? `${cityEn}, ${country}` : cityEn, checkin });
              } else setTripDest(null);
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
                messagesRef.current = [...updatedHistory, { role: "assistant", content: await tell(confirmMsg) }];
                setMessages([...messagesRef.current]);
              } else {
                const searchUrl = fallbackUrl || `https://www.aviasales.com/search/${searchData.origin}${searchData.destination}1?marker=709105`;
                setFlightResults([]);
                setDynamicLinks([{ name: "Aviasales", desc: `${searchData.origin} → ${searchData.destination}`, url: searchUrl, icon: "flight" }]);
                setHasResults(true);
                const noMsg = said === "ar" ? "اطّلع على الأسعار الحالية لهذه الرحلة مباشرة على Aviasales." : said === "fr" ? "Voyez les prix actuels de ce trajet directement sur Aviasales." : said === "es" ? "Consulta los precios actuales de este trayecto directamente en Aviasales." : said === "de" ? "Aktuelle Preise für diese Strecke siehst du direkt bei Aviasales." : "See live prices for this route on Aviasales.";
                messagesRef.current = [...updatedHistory, { role: "assistant", content: await tell(noLand + noMsg) }];
                setMessages([...messagesRef.current]);
              }
              return;
            }
          }
        } catch (e) { console.error("Parse error:", e); }
        // A tag we could not use and no sentence with it: never leave the question unanswered.
        if (!cleanText) {
          messagesRef.current = [...updatedHistory, { role: "assistant", content: await tell(askCities(langOf(""))) }];
          setMessages([...messagesRef.current]);
        }
      }

      // Every other question: links built and checked by the server.
      const shown: AffiliateLink[] = Array.isArray(data.links) ? data.links : [];
      if (shown.length) {
        // Buttons alone are no answer: always say what they open.
        if (!cleanText && !searchMatch) {
          messagesRef.current = [...updatedHistory, { role: "assistant", content: await tell(linkIntro(shown[0].icon, langOf(""))) }];
          setMessages([...messagesRef.current]);
        }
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
  }, [service, lang]);

  const busy = useRef(false);
  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || busy.current) return;
    busy.current = true;
    try { await ask(content); } finally { busy.current = false; }
    const last = messagesRef.current[messagesRef.current.length - 1];
    if (last?.role === 'assistant') setAnswer(a => ({ id: (a?.id || 0) + 1, text: last.content, lang: toldRef.current || replyLang(last.content, '', lang) }));
  }, [ask, lang]);

  const clearChat = useCallback((greeting?: string) => {
    const initial: Message[] = greeting ? [{ role: "assistant", content: greeting }] : [];
    messagesRef.current = initial;
    setMessages([...initial]);
    setFlightResults([]);
    setHasResults(false);
    setDynamicLinks([]);
    setTripDest(null);
  }, []);

  return { messages, isTyping, showSearchAnim, hasResults, dynamicLinks, flightResults, tripDest, answer, sendMessage, clearChat };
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
