import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { LANGS, localizedPath, type Lang } from '@/lib/i18n-url';

import { supabase } from '@/lib/supabase';
import { safeHtml } from '@/lib/sanitize';
import { useDocumentMeta } from '@/hooks/use-document-meta';
import { ArrowLeft, Star, MapPin, Calendar, Globe, ExternalLink } from 'lucide-react';
import { ui } from '@/lib/ui-text';
import { localizeDest, destTitle } from '../../api/_lib/dest-i18n.js';
import { trackClick, aff, sid, hotelSearchUrl } from '@/lib/tracking';

interface Destination {
  id: string;
  slug: string;
  name_ar: string;
  name_en: string;
  country_ar: string;
  country_en: string;
  description_ar: string;
  description_en: string;
  image_url: string;
  image_credit?: { author: string; license: string; page: string };
  best_time_ar: string;
  best_time_en: string;
  currency: string;
  rating: number;
  popular_attractions_ar?: string[];
  popular_attractions_en?: string[];
}

interface Article {
  id: string;
  slug: string;
  title_ar: string;
  title_en: string;
  title_fr?: string;
  title_es?: string;
  featured_image: string | null;
  category: string;
}

/** Field in the page's language, or English when it is missing. */
const pick = (row: any, field: string, lang: string): string => row[`${field}_${lang}`] || row[`${field}_en`] || '';

const FLY = { en: (c: string) => `Flights to ${c}`, ar: (c: string) => `رحلات إلى ${c}`, fr: (c: string) => `Vols : ${c}`, es: (c: string) => `Vuelos a ${c}` };
const HOTELS = { en: (c: string) => `Hotels in ${c}`, ar: (c: string) => `فنادق في ${c}`, fr: (c: string) => `Hôtels : ${c}`, es: (c: string) => `Hoteles en ${c}` };
const ARTICLES_ABOUT = { en: (c: string) => `Articles about ${c}`, ar: (c: string) => `مقالات عن ${c}`, fr: (c: string) => `Articles : ${c}`, es: (c: string) => `Artículos sobre ${c}` };

export default function DestinationView({ slug, lang: urlLang = 'en' }: { slug: string; lang?: Lang }) {
  const [, setLocation] = useLocation();
  const [destination, setDestination] = useState<Destination | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  // English and Arabic come from the database, French and Spanish from api/_lib/dest-i18n.js.
  const lang = urlLang;
  const setLang = (l: Lang) => setLocation(localizedPath(`/destination/${slug}`, l));
  const L = (p: string) => localizedPath(p, lang);

  useDocumentMeta({
    title: destination
      ? destTitle(pick(destination, 'name', lang), pick(destination, 'country', lang), ui('travelGuide', lang), lang)
      : undefined,
    description: destination ? pick(destination, 'description', lang) : undefined,
    image: destination?.image_url,
    path: localizedPath(`/destination/${slug}`, lang),
    lang,
  });

  useEffect(() => { loadData(); }, [slug]);

  const loadData = async () => {
    setLoading(true);
    const { data: dest } = await supabase
      .from('destinations')
      .select('*')
      .eq('slug', slug)
      // .eq('status', 'published')
      .single();

    if (dest) {
      setDestination(localizeDest(dest));
      const { data: arts } = await supabase
        .from('articles')
        .select('id,slug,title_ar,title_en,title_fr,title_es,featured_image,category')
        .eq('destination_id', dest.id)
        .eq('status', 'published')
        .limit(6);
      setArticles(arts || []);
    }
    setLoading(false);
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F8FC]">
      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"/>
    </div>
  );

  if (!destination) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F7F8FC]">
      <p className="text-2xl font-black mb-4">{ui('destNotFound', lang)}</p>
      <Link href={L('/blog')} className="text-primary hover:underline">← {ui('back', lang)}</Link>
    </div>
  );

  const name = pick(destination, 'name', lang);
  // "Marrakech: The Red City..." is the page title; buttons use just "Marrakech".
  const shortName = name.split(/\s*[:：]/)[0].trim();
  const country = pick(destination, 'country', lang);
  const description = pick(destination, 'description', lang);
  const bestTime = pick(destination, 'best_time', lang);
  const attractions: string[] | undefined = (destination as any)[`popular_attractions_${lang}`];

  const flightUrl = aff('https://aviasales.tpx.gr/yQxrYmk7', sid('dest', slug, 'fly', lang));
  const hotelUrl = hotelSearchUrl([...new Set([destination.name_en.split(':')[0].trim(), destination.country_en])].filter(Boolean).join(' '), sid('dest', slug, 'hotels', lang));

  return (
    <div className="min-h-screen bg-[#F7F8FC]" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* Header */}
      <header className="bg-white border-b border-black/10 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href={L('/blog')} className="flex items-center gap-2 text-sm text-muted hover:text-foreground">
            <ArrowLeft size={16} className={lang === 'ar' ? 'rotate-180' : ''}/>
            {ui('destinations', lang)}
          </Link>
          <div className="flex items-center gap-3">
            <div className="flex bg-[#EEF0F8] rounded-full p-1">
              {LANGS.map(l => (
                <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l}
                  className={`px-3 py-1.5 text-xs font-black rounded-full transition-colors ${lang === l ? 'bg-primary text-white' : 'text-secondary hover:text-primary'}`}>
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      {destination.image_url && (
        <div className="relative h-80 overflow-hidden bg-foreground">
          <img src={destination.image_url} alt={name} onError={e => { e.currentTarget.style.display = 'none'; }} className="w-full h-full object-cover" fetchPriority="high" decoding="async"/>
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"/>
          <div className="absolute bottom-6 left-6 right-6 text-white">
            <p className="text-sm font-medium opacity-80 flex items-center gap-1">
              {country && country !== name && <><MapPin size={14}/>{country}</>}
            </p>
            <h1 className="text-4xl font-black">{name}</h1>
            <div className="flex items-center gap-1 mt-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={14} fill={i < Math.round(destination.rating || 0) ? 'white' : 'none'} color="white"/>
              ))}
              <span className="text-sm ml-1">{destination.rating}</span>
            </div>
          </div>
        </div>
      )}

      {destination.image_credit && (
        <p className="max-w-6xl mx-auto px-4 pt-2 text-xs text-muted" dir="ltr">
          Photo: <a href={destination.image_credit.page} target="_blank" rel="noopener" className="underline">{destination.image_credit.author}</a>, {destination.image_credit.license}
        </p>
      )}

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main */}
          <div className="lg:col-span-2">
<div className="text-lg text-foreground leading-relaxed mb-8 prose prose-lg max-w-none" dangerouslySetInnerHTML={{ __html: safeHtml(description) }} />

            {attractions?.length ? (
              <div className="mb-8">
                <h2 className="text-xl font-black mb-4">{ui('attractions', lang)}</h2>
                <div className="grid grid-cols-2 gap-3">
                  {attractions.map((a, i) => (
                    <div key={i} className="flex items-center gap-2 p-3 bg-white border border-border rounded-xl">
                      <MapPin size={16} className="text-primary shrink-0"/>
                      <span className="text-sm font-medium">{a}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Related articles */}
            {articles.length > 0 && (
              <div>
                <h2 className="text-xl font-black mb-4">{ARTICLES_ABOUT[lang as 'en'](shortName)}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {articles.map(article => (
                    <Link key={article.id} href={L(`/article/${article.slug}`)} className="block group">
                      <div className="rounded-xl overflow-hidden border border-border bg-white hover:shadow-md transition-shadow">
                        {article.featured_image && (
                          <img loading="lazy" decoding="async" src={article.featured_image} alt="" className="w-full h-32 object-cover group-hover:scale-105 transition-transform duration-500"/>
                        )}
                        <div className="p-3">
                          <h3 className="font-bold text-sm group-hover:text-primary transition-colors line-clamp-2">
                            {pick(article, 'title', lang)}
                          </h3>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Quick info */}
            <div className="bg-white border border-border rounded-2xl p-5 space-y-3">
              <h3 className="font-black">{ui('quickInfo', lang)}</h3>
              {bestTime && (
                <div className="flex items-start gap-2 text-sm">
                  <Calendar size={16} className="text-primary mt-0.5 shrink-0"/>
                  <div>
                    <p className="font-medium">{ui('bestTime', lang)}</p>
                    <p className="text-muted">{bestTime}</p>
                  </div>
                </div>
              )}
              {destination.currency && (
                <div className="flex items-start gap-2 text-sm">
                  <Globe size={16} className="text-primary mt-0.5 shrink-0"/>
                  <div>
                    <p className="font-medium">{ui('currency', lang)}</p>
                    <p className="text-muted">{destination.currency}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Book CTA */}
            <a href={flightUrl} target="_blank" rel="sponsored nofollow noopener"
              onClick={() => trackClick(flightUrl)}
              className="flex items-center gap-3 p-4 bg-primary text-white rounded-xl hover:bg-primary/90 transition-colors">
              <span className="text-2xl">✈️</span>
              <div>
                <p className="font-bold">{FLY[lang as 'en'](shortName)}</p>
                <p className="text-xs opacity-90">{ui('viaAviasales', lang)}</p>
              </div>
              <ExternalLink size={16} className="ms-auto shrink-0"/>
            </a>

            <a href={hotelUrl} target="_blank" rel="sponsored nofollow noopener"
              onClick={() => trackClick(hotelUrl)}
              className="flex items-center gap-3 p-4 bg-foreground text-white rounded-xl hover:bg-foreground/90 transition-colors">
              <span className="text-2xl">🏨</span>
              <div>
                <p className="font-bold">{HOTELS[lang as 'en'](shortName)}</p>
                <p className="text-xs opacity-90">{ui('compareHotels', lang)}</p>
              </div>
              <ExternalLink size={16} className="ms-auto shrink-0"/>
            </a>

            {/* AI Chat promo */}
            <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl text-center">
              <p className="font-bold text-sm mb-2">{ui('planWithAi', lang)}</p>
              <Link href={L('/')} className="inline-flex items-center gap-1 text-primary text-sm font-medium hover:underline">
                {ui('chatWith', lang)} {lang === 'ar' ? '←' : '→'}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
