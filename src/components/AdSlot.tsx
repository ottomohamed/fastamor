import { useEffect, useRef } from 'react';
import { localizedPath, type Lang } from '@/lib/i18n-url';

// Ad places reserved for Google AdSense.
// Until AdSense is approved, each place shows a Fastamor house ad of the same size,
// so nothing jumps when the real ads arrive. To switch on AdSense, set in Vercel:
//   VITE_ADSENSE_CLIENT = ca-pub-XXXXXXXXXXXXXXXX
//   VITE_ADSENSE_SLOT_INARTICLE / VITE_ADSENSE_SLOT_SIDEBAR / VITE_ADSENSE_SLOT_END = the ad unit ids
// and add public/ads.txt with the line Google gives.
const CLIENT = ((import.meta as any).env.VITE_ADSENSE_CLIENT as string | undefined) || '';
const SLOTS: Record<Place, string> = {
  inarticle: ((import.meta as any).env.VITE_ADSENSE_SLOT_INARTICLE as string | undefined) || '',
  sidebar: ((import.meta as any).env.VITE_ADSENSE_SLOT_SIDEBAR as string | undefined) || '',
  end: ((import.meta as any).env.VITE_ADSENSE_SLOT_END as string | undefined) || '',
};
type Place = 'inarticle' | 'sidebar' | 'end';

const LABEL: Record<string, string> = { en: 'Advertisement', ar: 'إعلان', fr: 'Publicité', es: 'Publicidad', de: 'Anzeige' };
const HOUSE: { href: string; title: Record<string, string>; text: Record<string, string>; cta: Record<string, string> }[] = [
  {
    href: '/car',
    title: { en: 'Fastamor Car', ar: 'فاستامور كار', fr: 'Fastamor Car', es: 'Fastamor Car', de: 'Fastamor Car' },
    text: { en: 'Compare car rental prices worldwide in one search.', ar: 'قارن أسعار كراء السيارات حول العالم في بحث واحد.', fr: 'Comparez la location de voiture dans le monde en une recherche.', es: 'Compara el alquiler de coches en todo el mundo en una búsqueda.', de: 'Mietwagenpreise weltweit mit einer Suche vergleichen.' },
    cta: { en: 'Compare cars', ar: 'قارن السيارات', fr: 'Comparer', es: 'Comparar', de: 'Vergleichen' },
  },
  {
    href: '/',
    title: { en: 'Plan your trip with AI', ar: 'خطط لرحلتك بالذكاء الاصطناعي', fr: 'Planifiez avec l’IA', es: 'Planea tu viaje con IA', de: 'Reise mit KI planen' },
    text: { en: 'Ask in your own words: flights, ferries, hotels and transfers.', ar: 'اسأل بكلماتك: طيران وبواخر وفنادق ونقل من المطار.', fr: 'Demandez avec vos mots : vols, ferries, hôtels et transferts.', es: 'Pregunta con tus palabras: vuelos, ferris, hoteles y traslados.', de: 'Frag in deinen Worten: Flüge, Fähren, Hotels und Transfers.' },
    cta: { en: 'Start planning', ar: 'ابدأ التخطيط', fr: 'Commencer', es: 'Empezar', de: 'Loslegen' },
  },
];

let scriptAdded = false;
function loadAdsense() {
  if (scriptAdded || !CLIENT || typeof document === 'undefined') return;
  scriptAdded = true;
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENT}`;
  s.crossOrigin = 'anonymous';
  document.head.appendChild(s);
}

export function AdSlot({ place, lang, index = 0 }: { place: Place; lang: Lang; index?: number }) {
  const ins = useRef<HTMLModElement>(null);
  const live = !!(CLIENT && SLOTS[place]);
  useEffect(() => {
    if (!live) return;
    loadAdsense();
    try { ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({}); } catch { /* blocked */ }
  }, [live]);

  const minH = place === 'sidebar' ? 'min-h-[250px]' : 'min-h-[180px]';
  return (
    <aside aria-label={LABEL[lang] || LABEL.en} className={`not-prose my-10 ${place === 'sidebar' ? 'my-0' : ''}`}>
      <p className="text-[11px] tracking-wide text-[#7A82A3] text-center mb-1.5">{LABEL[lang] || LABEL.en}</p>
      {live ? (
        <ins ref={ins} className={`adsbygoogle block ${minH}`} style={{ display: 'block' }}
          data-ad-client={CLIENT} data-ad-slot={SLOTS[place]}
          {...(place === 'inarticle' ? { 'data-ad-layout': 'in-article', 'data-ad-format': 'fluid' } : { 'data-ad-format': 'auto', 'data-full-width-responsive': 'true' })} />
      ) : (() => {
        const h = HOUSE[index % HOUSE.length];
        return (
          <a href={localizedPath(h.href, lang)}
            className={`${minH} flex flex-col items-center justify-center text-center gap-2 rounded-2xl border border-dashed border-[#C9CEE3] bg-gradient-to-br from-white to-[#EEF0FD] px-6 py-6 hover:border-[#3550C8] transition-colors`}>
            <span className="font-bold text-[#14204A] text-lg">{h.title[lang] || h.title.en}</span>
            <span className="text-sm text-[#4A5275] max-w-sm">{h.text[lang] || h.text.en}</span>
            <span className="mt-1 inline-flex items-center min-h-10 px-4 rounded-full bg-[#14204A] text-white text-sm font-semibold">{h.cta[lang] || h.cta.en}</span>
          </a>
        );
      })()}
    </aside>
  );
}

/** Split article HTML into parts at top-level blocks, to place ads between them:
 *  after the 3rd paragraph, and before a heading near the middle. */
export function splitForAds(html: string): string[] {
  if (typeof DOMParser === 'undefined' || html.length < 2500) return [html];
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
  const nodes = Array.from(doc.body.firstElementChild?.childNodes || []);
  const out = (a: number, b: number) => nodes.slice(a, b).map(n => (n as Element).outerHTML ?? n.textContent ?? '').join('');
  let paras = 0, first = -1;
  nodes.forEach((n, i) => { if (first < 0 && (n as Element).tagName === 'P' && ++paras === 3) first = i + 1; });
  if (first < 0 || first >= nodes.length - 2) return [html];
  const mid = Math.floor(nodes.length * 0.6);
  let second = -1;
  for (let i = Math.max(first + 4, mid - 3); i < nodes.length - 2; i++) {
    const t = (nodes[i] as Element).tagName;
    if (t === 'H2' || t === 'H3') { second = i; break; }
  }
  return second > 0 ? [out(0, first), out(first, second), out(second, nodes.length)] : [out(0, first), out(first, nodes.length)];
}
