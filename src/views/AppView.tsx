import { LANGS } from '@/lib/i18n-url';
import { money, shortDay, ui } from '@/lib/ui-text';
import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plane, Building2, Ticket, Car, Bus, Ship, ArrowLeft, ArrowUp, ArrowUpRight, Mic, MapPin, Sparkles } from 'lucide-react';
import { I18N, SERVICES, AFFILIATE_LINKS } from '@/lib/data';
import { openTracked, trackClick, sid } from '@/lib/tracking';
import { TripKit } from '@/components/TripKit';
import { IconTile, Go, LangSwitch } from '@/components/ui-kit';
import { useFastamorChat, detectService } from '@/hooks/use-fastamor-chat';
import type { FlightResult } from '@/hooks/use-fastamor-chat';
import { useSpeech } from '@/hooks/use-speech';

interface AppViewProps {
  onClose: () => void;
  initialService?: string;
  lang: string;
  setLang: (l: string) => void;
}

interface Place {
  code: string;
  name: string;
  city_name?: string;
  country_name: string;
  type: string;
}

function useAutocomplete(lang: string) {
  const [suggestions, setSuggestions] = useState<Place[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const search = useCallback((term: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (term.length < 2) { setSuggestions([]); return; }
    debounceRef.current = setTimeout(async () => {
      setIsLoading(true);
      try {
        const locale = ['ar','en','fr','es','de'].includes(lang) ? lang : 'en';
        const res = await fetch(`https://autocomplete.travelpayouts.com/places2?term=${encodeURIComponent(term)}&locale=${locale}&types[]=city&types[]=airport`);
        const data: Place[] = await res.json();
        setSuggestions(data.slice(0, 5));
      } catch { setSuggestions([]); }
      finally { setIsLoading(false); }
    }, 300);
  }, [lang]);

  return { suggestions, isLoading, search, clear: () => setSuggestions([]) };
}

const STOPS: Record<string, (n: number) => string> = { en: n => `${n} stop(s)`, ar: n => `توقف: ${n}`, fr: n => `${n} escale(s)`, es: n => `${n} escala(s)`, de: n => `${n} Zwischenstopp(s)` };

function FlightCard({ flight, lang }: { flight: FlightResult; lang: string }) {
  const bookLabel = ui('bookLabel', lang);
  const directLabel = ui('direct', lang);

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      className="bg-white/80 backdrop-blur border border-[#C9CFE4] rounded-2xl p-4 shadow-sm hover:shadow-md transition-all">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#EEF0F8] flex items-center justify-center shrink-0">
          <img src={flight.airline_logo} alt={flight.airline} className="w-7 h-7 object-contain"
            onError={(e) => { (e.target as HTMLImageElement).src = ''; (e.target as HTMLImageElement).style.display='none'; }} />
        </div>
        <div className="flex-1 flex items-center justify-between gap-2">
          <div className="text-center">
            <div className="text-xl font-black text-[#14204A]">{flight.origin}</div>
            <div className="text-xs font-bold text-[#14204A] whitespace-nowrap">{shortDay(flight.departure_date, lang)}</div>
            <div className="text-xs text-[#5B6488]">{flight.departure_time !== flight.departure_date && flight.departure_time}</div>
          </div>
          <div className="flex-1 flex flex-col items-center gap-1 px-2">
            <div className="text-xs text-[#5B6488]">{flight.duration}</div>
            <div className="w-full flex items-center gap-1">
              <div className="flex-1 h-px bg-[#C9CFE4]"/>
              <Plane size={10} className="text-[#3550C8] shrink-0"/>
              <div className="flex-1 h-px bg-[#C9CFE4]"/>
            </div>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${flight.stops === 'Direct' || flight.stops === 'مباشر' ? 'bg-[#EAEEFD] text-[#3550C8]' : 'bg-[#ffdad6] text-[#ba1a1a]'}`}>
              {flight.stops === 'Direct' ? directLabel : (STOPS[lang] || STOPS.en)(flight.stops_count ?? parseInt(flight.stops, 10))}
            </span>
          </div>
          <div className="text-center">
            <div className="text-xl font-black text-[#14204A]">{flight.destination}</div>
            <div className="text-xs text-[#5B6488]">{flight.gate || ''}</div>
          </div>
        </div>
        <div className="text-end shrink-0">
          <div className="text-2xl font-black text-[#14204A]">{money(flight.price, flight.currency, lang)}</div>
          <button onClick={() => { openTracked(flight.booking_url, sid('app', 'flightcard')); }}
            className="btn btn-primary mt-1 !min-h-10 !px-3.5">
            {bookLabel} <ArrowUpRight size={15} className="rtl:-scale-x-100" aria-hidden/>
          </button>
        </div>
      </div>
    </motion.div>
  );
}

const SERVICES_NAV = [
  { id: 'flight', icon: Plane, label: { en: 'Flights', ar: 'طيران', fr: 'Vols', es: 'Vuelos', de: 'Flüge' } },
  { id: 'hotel', icon: Building2, label: { en: 'Hotels', ar: 'فنادق', fr: 'Hôtels', es: 'Hoteles', de: 'Hotels' } },
  { id: 'experience', icon: Ticket, label: { en: 'Tours', ar: 'جولات', fr: 'Tours', es: 'Tours', de: 'Touren' } },
  { id: 'taxi', icon: Car, label: { en: 'Transfers', ar: 'نقل', fr: 'Transferts', es: 'Traslados', de: 'Transfers' } },
  { id: 'bus', icon: Bus, label: { en: 'Buses', ar: 'حافلات', fr: 'Bus', es: 'Buses', de: 'Busse' } },
  { id: 'cruise', icon: Ship, label: { en: 'Cruises', ar: 'كروز', fr: 'Croisières', es: 'Cruceros', de: 'Bootsausflüge' } },
];

const SIDEBAR_LINKS = [
  { name: 'Aviasales', desc: 'sideFlights' as const, url: 'https://aviasales.tpx.gr/yQxrYmk7', kind: 'flight' },
  { name: 'Yesim eSIM', desc: 'sideEsim' as const, url: 'https://yesim.tpx.gr/9gzdax7m', kind: 'esim' },
  { name: 'Klook', desc: 'sideTours' as const, url: 'https://klook.tpx.gr/vRUzaJbI', kind: 'experience' },
  { name: 'Kiwitaxi', desc: 'sideTransfer' as const, url: 'https://kiwitaxi.tpx.gr/Y6yrFeYN', kind: 'taxi' },
];

export function AppView({ onClose, initialService, lang, setLang }: AppViewProps) {
  const [activeSvc, setActiveSvc] = useState<string>(initialService || '');
  const [inputText, setInputText] = useState('');
  const [voiceMode, setVoiceMode] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [suggestions, setSuggestions] = useState<Place[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);

  const t = I18N[lang as keyof typeof I18N] || I18N.en;
  const isRtl = lang === 'ar';

  const { messages, isTyping, showSearchAnim, hasResults, dynamicLinks, flightResults, tripDest, sendMessage, clearChat } = useFastamorChat(activeSvc || 'flight', lang);
  const { isListening, supported, listen, speak, cancelSpeech } = useSpeech(lang);
  const { search: autoSearch, clear: autoClear } = useAutocomplete(lang);

  useEffect(() => { if (initialService) handleServiceSelect(initialService); }, [initialService]);
  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, isTyping, flightResults]);
  useEffect(() => {
    if (voiceMode && messages.length > 0) {
      const last = messages[messages.length - 1];
      if (last.role === 'assistant' && last.content) speak(last.content);
    }
  }, [messages, voiceMode]);

  const handleServiceSelect = (svc: string) => {
    setActiveSvc(svc);
    const svcData = SERVICES[svc as keyof typeof SERVICES];
    const greeting = svcData?.greetings?.[lang as keyof typeof svcData.greetings] || svcData?.greetings?.en || 'Hi! How can I help you travel today?';
    clearChat(greeting);
    cancelSpeech();
  };

  const handleSend = (fromHome = false) => {
    if (!inputText.trim()) return;
    setShowDropdown(false);
    if (fromHome || !activeSvc) {
      const detected = detectService(inputText);
      handleServiceSelect(detected);
    }
    sendMessage(inputText);
    setInputText('');
  };

  const handleMic = () => {
    if (!supported) return;
    setVoiceMode(true);
    listen((text) => {
      if (!activeSvc) handleServiceSelect(detectService(text));
      sendMessage(text);
    });
  };

  const handleInputChange = (val: string) => {
    setInputText(val);
    const last = val.split(/[\s,،]/g).pop() || '';
    if (last.length >= 2) {
      autoSearch(last);
      setShowDropdown(true);
    } else {
      autoClear();
      setShowDropdown(false);
    }
  };



  return (
    <div className="fixed inset-0 z-50 flex" style={{ background: '#F7F8FC' }} dir={isRtl ? 'rtl' : 'ltr'}>

      {/* ── LEFT SIDEBAR */}
      <aside className="hidden lg:flex flex-col w-72 h-full border-r border-[#E1E4F0] bg-[#F7F8FC] p-6 gap-5 overflow-y-auto">
        {/* Logo */}
        <div className="flex items-center gap-2 mb-2">
          <img src="/media/6172d55e66bb86428408.png" alt="Fastamor" width="36" height="36" className="h-9 w-auto"/>
          <div>
            <div className="font-black text-lg text-[#14204A] tracking-tight">Fastamor</div>
            <div className="text-[10px] text-[#5B6488] font-medium tracking-wider uppercase">{ui('concierge', lang)}</div>
          </div>
        </div>

        {/* Services nav */}
        <nav className="flex flex-col gap-1">
          {SERVICES_NAV.map(svc => (
            <button key={svc.id} onClick={() => handleServiceSelect(svc.id)}
              aria-pressed={activeSvc === svc.id}
              className="chip w-full !min-h-12 !ps-1.5 !gap-3">
              <IconTile kind={svc.id} size={36} />
              {svc.label[lang as keyof typeof svc.label] || svc.label.en}
            </button>
          ))}
        </nav>

        {/* Sponsor deals */}
        <div className="mt-2">
          <p className="text-xs font-bold text-[#5B6488] mb-3">{ui('partnerOffers', lang)}</p>
          <div className="space-y-3">
            {SIDEBAR_LINKS.map(link => (
              <button key={link.name} onClick={() => { openTracked(link.url, sid('app', 'sidebar', link.name, lang)); }}
                className="row-link">
                <IconTile kind={link.kind} size={38} />
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold text-[#14204A] truncate">{link.name}</div>
                  <div className="text-[10px] text-[#5B6488] truncate">{ui(link.desc as 'sideEsim', lang)}</div>
                </div>
                <Go />
              </button>
            ))}
          </div>
        </div>

      </aside>

      {/* ── MAIN CHAT AREA */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">

        {/* Top bar */}
        <header className="flex items-center justify-between px-4 md:px-6 py-4 border-b border-[#E1E4F0] bg-white/80 backdrop-blur-sm shrink-0">
          <div className="flex items-center gap-3">
            <button onClick={onClose} aria-label={ui('back', lang)} className="icon-btn">
              <ArrowLeft size={20} className={isRtl ? 'rotate-180' : ''}/>
            </button>
            <div className="lg:hidden font-black text-lg text-[#14204A]">Fastamor</div>
          </div>

          {/* Language + close */}
          <div className="flex items-center gap-2">
            <LangSwitch lang={lang} onSelect={setLang} />
          </div>
        </header>

        {/* Chat messages */}
        <div className="flex-1 overflow-y-auto no-scrollbar px-4 md:px-8 py-6">
          <div className="max-w-2xl mx-auto space-y-4">

            {/* Empty state */}
            {messages.length === 0 && !activeSvc && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-12">
                <h2 className="text-3xl font-black text-[#14204A] mb-3">
                  {ui('whereTo', lang)}
                </h2>
                <p className="text-[#5B6488] text-sm max-w-md mx-auto mb-10">{ui('assistantIntro', lang)}</p>
                <div className="grid grid-cols-3 gap-3 max-w-sm mx-auto">
                  {SERVICES_NAV.map(svc => (
                    <button key={svc.id} onClick={() => handleServiceSelect(svc.id)}
                      className="row-link group !flex-col">
                      <IconTile kind={svc.id} />
                      <span className="text-xs font-bold text-[#353D5C] group-hover:text-[#3550C8]">
                        {svc.label[lang as keyof typeof svc.label] || svc.label.en}
                      </span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Messages */}
            {messages.map((msg, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-full bg-[#EAEEFD] flex items-center justify-center me-2 shrink-0 mt-1">
                    <Sparkles size={15} className="text-[#3550C8]"/>
                  </div>
                )}
                <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[#3550C8] text-white rounded-tr-none'
                    : 'bg-[#EEF0F8] text-[#14204A] rounded-tl-none border border-[#E1E4F0]'
                }`}>
                  {msg.content}
                </div>
              </motion.div>
            ))}

            {/* Typing indicator */}
            {isTyping && (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#EAEEFD] flex items-center justify-center shrink-0">
                  <Sparkles size={15} className="text-[#3550C8]"/>
                </div>
                <div className="bg-[#EEF0F8] border border-[#E1E4F0] rounded-2xl rounded-tl-none px-4 py-3 flex gap-1.5">
                  {[0,1,2].map(i => <div key={i} className="w-2 h-2 rounded-full bg-[#5B6488] typing-dot" style={{ animationDelay: `${i * 0.16}s` }}/>)}
                </div>
              </div>
            )}

            {/* Search animation */}
            {showSearchAnim && (
              <div className="flex justify-center py-2">
                <div className="flex items-center gap-2 text-xs text-[#3550C8] font-medium bg-[#EAEEFD] px-4 py-2 rounded-full">
                  <div className="w-3 h-3 border-2 border-[#3550C8] border-t-transparent rounded-full animate-spin"/>
                  {ui('searching', lang)}
                </div>
              </div>
            )}

            {/* Flight results */}
            {flightResults.length > 0 && (
              <div className="space-y-2 mt-2">
                {flightResults.map((f, i) => <FlightCard key={i} flight={f} lang={lang}/>)}
              </div>
            )}

            {/* Trip kit: hotel, eSIM, transfer, tours for the same destination */}
            {tripDest && hasResults && <TripKit dest={tripDest} lang={lang} page="app" />}

            {/* Dynamic links */}
            {hasResults && dynamicLinks.length > 0 && flightResults.length === 0 && (
              <div className="grid grid-cols-1 gap-2">
                {dynamicLinks.map((link, i) => (
                  <button key={i} onClick={() => { if (link.url.startsWith('/') && !link.url.startsWith('/go/')) window.location.assign(link.url); else openTracked(link.url, sid('app', activeSvc || 'chat', link.name, lang)); }}
                    className="row-link">
                    <IconTile kind={link.icon || activeSvc || 'flight'} />
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm text-[#14204A]">{link.name}</div>
                      <div className="text-xs text-[#5B6488]">{link.desc}</div>
                    </div>
                    <Go />
                  </button>
                ))}
              </div>
            )}

            <div ref={chatEndRef}/>
          </div>
        </div>

        {/* Input area */}
        <div className="shrink-0 px-4 md:px-8 py-4 bg-gradient-to-t from-[#F7F8FC] via-[#F7F8FC] to-transparent border-t border-[#E1E4F0]">
          <div className="max-w-2xl mx-auto">
            {/* Quick service buttons */}
            {activeSvc && (
              <div className="flex gap-1 mb-3 overflow-x-auto no-scrollbar">
                {SERVICES_NAV.map(svc => (
                  <button key={svc.id} onClick={() => handleServiceSelect(svc.id)}
                    aria-pressed={activeSvc === svc.id} className="chip shrink-0">
                    <svc.icon size={16} aria-hidden/> {svc.label[lang as keyof typeof svc.label] || svc.label.en}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div className="relative">
              {showDropdown && suggestions.length > 0 && (
                <AnimatePresence>
                  <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    className="absolute bottom-full mb-2 left-0 right-0 bg-white border border-[#E1E4F0] rounded-2xl shadow-xl overflow-hidden z-50">
                    {suggestions.map((place, i) => (
                      <button key={i} onMouseDown={(e) => { e.preventDefault(); setInputText(place.city_name || place.name); setSuggestions([]); setShowDropdown(false); }}
                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[#EAEEFD] transition-colors text-left border-b border-[#E1E4F0] last:border-0">
                        <div className="w-7 h-7 rounded-lg bg-[#EAEEFD] flex items-center justify-center shrink-0">
                          {place.type === 'airport' ? <Plane size={12} className="text-[#3550C8]"/> : <MapPin size={12} className="text-[#3550C8]"/>}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-sm text-[#14204A] truncate">{place.city_name || place.name}</div>
                          <div className="text-xs text-[#5B6488]">{place.country_name}</div>
                        </div>
                        <span className="text-xs font-black text-[#3550C8] bg-[#EAEEFD] px-2 py-0.5 rounded-lg shrink-0">{place.code}</span>
                      </button>
                    ))}
                  </motion.div>
                </AnimatePresence>
              )}

              <div className="flex items-center gap-2 bg-white border-[1.5px] border-[#C9CFE4] rounded-[20px] p-2 shadow-lg focus-within:border-brand">
                <input ref={inputRef} type="text" value={inputText}
                  onChange={e => handleInputChange(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') handleSend(!activeSvc); if (e.key === 'Escape') setShowDropdown(false); }}
                  onBlur={() => setTimeout(() => setShowDropdown(false), 150)}
                  placeholder={isListening ? t.listening : (t.placeholder || 'Ask anything about your trip...')}
                  className="flex-1 bg-transparent border-none text-[#14204A] px-4 py-2 !outline-none focus:ring-0 placeholder:text-[#5B6488] text-base min-w-0"
                  dir={isRtl ? 'rtl' : 'ltr'}
                />
                <button onClick={handleMic} aria-label={ui('speak', lang)} aria-pressed={isListening}
                  className={`icon-btn ${isListening ? '!bg-brand !text-white animate-pulse' : ''}`}>
                  <Mic size={18}/>
                </button>
                <button onClick={() => handleSend(!activeSvc)}
                  aria-label={ui('send', lang)} className="btn btn-ai !px-0 w-11 shrink-0">
                  <ArrowUp size={20} strokeWidth={2.4} aria-hidden/>
                </button>
              </div>
            </div>

          </div>
        </div>
      </main>

      {/* ── RIGHT PANEL */}
      <aside className="hidden xl:flex w-80 h-full border-l border-[#E1E4F0] bg-[#F1F3FA] p-6 flex-col gap-6 overflow-y-auto">
        <div>
          <h2 className="text-2xl font-black text-[#3550C8] mb-2 leading-tight">
            {ui('assistantTitle', lang)}
          </h2>
          <p className="text-sm text-[#353D5C] leading-relaxed">
            {ui('assistantIntro', lang)}
          </p>
        </div>

        <div className="p-5 bg-white border border-[#E1E4F0] rounded-2xl shadow-sm">
          <p className="text-xs font-bold text-[#3550C8] uppercase tracking-widest mb-3">
            {ui('goodToKnow', lang)}
          </p>
          <ul className="space-y-2.5 text-sm text-[#353D5C]">
            {[ui('know1', lang), ui('know2', lang), ui('know3', lang)].map((perk, i) => (
              <li key={i} className="flex items-center gap-2 text-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-[#3550C8] shrink-0"/>
                {perk}
              </li>
            ))}
          </ul>
        </div>

      </aside>
    </div>
  );
}
