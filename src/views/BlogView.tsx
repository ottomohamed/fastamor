import { seoArticle } from '../../api/_lib/seo.js';
import { ui, categoryLabel, longDate } from '@/lib/ui-text';
import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { localizedPath, type Lang } from '@/lib/i18n-url';

import { supabase } from '@/lib/supabase';
import { snapArticles } from '@/lib/snapshot';
import { useDocumentMeta } from '@/hooks/use-document-meta';
import { Plane, MapPin, Search } from 'lucide-react';
import { SiteNav } from '@/components/SiteNav';
import { BrandLogo } from '@/components/BrandLogo';

interface Article {
  id: string;
  slug: string;
  title_ar: string;
  title_en: string;
  title_es: string;   // ✅ أضف
  title_fr: string;   // ✅ أضف
  excerpt_ar: string;
  excerpt_en: string;
  excerpt_es: string; // ✅ أضف
  excerpt_fr: string; // ✅ أضف
  title_de?: string;
  excerpt_de?: string;
  body_de?: string;
  category: string;
  featured_image: string | null;
  author_slug: string;
  views: number;
  published_at: string;
}

// Filter chips: each groups the categories stored in the database.
const CATEGORIES: { id: string; cats: string[]; en: string; ar: string; fr: string; es: string; de: string }[] = [
  { id: 'all', cats: [], en: 'All stories', ar: 'كل المقالات', fr: 'Tout', es: 'Todo', de: 'Alle Artikel' },
  { id: 'dest', cats: ['travel', 'destination_guide'], en: 'Destinations', ar: 'الوجهات', fr: 'Destinations', es: 'Destinos', de: 'Reiseziele' },
  { id: 'hotels', cats: ['hotels', 'hotel_review'], en: 'Hotels', ar: 'الفنادق', fr: 'Hôtels', es: 'Hoteles', de: 'Hotels' },
  { id: 'tips', cats: ['tips', 'travel_tips'], en: 'Travel tips', ar: 'نصائح السفر', fr: 'Conseils', es: 'Consejos', de: 'Reisetipps' },
  { id: 'trips', cats: ['itinerary', 'tours'], en: 'Itineraries', ar: 'برامج رحلات', fr: 'Itinéraires', es: 'Itinerarios', de: 'Reiserouten' },
  { id: 'culture', cats: ['culture', 'food', 'restaurants', 'shopping'], en: 'Culture & food', ar: 'ثقافة وطعام', fr: 'Culture et cuisine', es: 'Cultura y gastronomía', de: 'Kultur & Essen' },
];

// Same texts as the server-rendered page (api/render.js).
const BLOG_META: Record<string, { title: string; description: string }> = {
  en: { title: 'Travel Blog — Guides, Tips & Itineraries', description: 'Travel guides, destination tips and itineraries from Fastamor, your AI travel concierge.' },
  ar: { title: 'مدونة السفر — أدلة ونصائح وبرامج رحلات', description: 'أدلة سفر ونصائح للوجهات وبرامج رحلات من فاستامور، مساعد السفر الذكي.' },
  fr: { title: 'Blog voyage — Guides, conseils et itinéraires', description: 'Guides de voyage, conseils et itinéraires par Fastamor, votre assistant de voyage IA.' },
  es: { title: 'Blog de viajes — Guías, consejos e itinerarios', description: 'Guías de viaje, consejos e itinerarios de Fastamor, tu asistente de viajes con IA.' },
  de: { title: 'Reiseblog: Reiseführer, Tipps und Ausflüge', description: 'Reiseführer, Ausflugstipps und Reiserouten von Fastamor, deinem KI-Reiseassistenten.' },
};

export default function BlogView({ lang: urlLang = 'en' }: { lang?: Lang }) {
  const [, setLocation] = useLocation();
  useDocumentMeta({
    ...(BLOG_META[urlLang] || BLOG_META.en),
    path: localizedPath('/blog', urlLang),
    lang: urlLang,
  });
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const lang = urlLang;
  const setLang = (l: Lang) => setLocation(localizedPath('/blog', l));
  const L = (p: string) => localizedPath(p, lang);
  const [category, setCategory] = useState('all');

  useEffect(() => { loadArticles(); }, [lang]);
  const [q, setQ] = useState('');
  useEffect(() => { if (typeof window !== 'undefined' && window.location.hash === '#search') setTimeout(() => document.getElementById('search')?.focus(), 300); }, []);

  const loadArticles = async () => {
    setLoading(true);
    // Light rows (bodies cut to 1600 characters) are enough for the list and keep database traffic low.
    const { data } = await supabase
      .from('articles_light')
      .select('*')
      .eq('status', 'published')
      .order('published_at', { ascending: false });
    // List only the articles that exist in this language.
    const rows = (data || (await snapArticles())) as Article[];
    const bodyLen = (a: any) => Math.max((a[`body_${lang}`] || '').length, a[`body_len_${lang}`] || 0);
    setArticles(rows.map(seoArticle).filter(a => (a as any)[`title_${lang}`] && bodyLen(a) >= 1500));
    setLoading(false);
  };

  // ✅ التعديل الأساسي: دعم جميع اللغات للعنوان
  const getTitle = (a: Article) => {
    switch (lang) {
      case 'ar': return a.title_ar;
      case 'es': return a.title_es;
      case 'fr': return a.title_fr;
      case 'de': return a.title_de || '';
      default: return a.title_en;
    }
  };

  // ✅ التعديل الأساسي: دعم جميع اللغات للمقتطف
  const getExcerpt = (a: Article) => {
    switch (lang) {
      case 'ar': return a.excerpt_ar;
      case 'es': return a.excerpt_es;
      case 'fr': return a.excerpt_fr;
      case 'de': return a.excerpt_de || '';
      default: return a.excerpt_en;
    }
  };

  const catLabel = (c: typeof CATEGORIES[0]) => c[lang as keyof typeof c] || c.en;

  const cat = CATEGORIES.find(c => c.id === category) || CATEGORIES[0];
  const needle = q.trim().toLowerCase();
  const shown = articles.filter(a => (cat.id === 'all' || cat.cats.includes(a.category))
    && (!needle || `${getTitle(a)} ${getExcerpt(a)}`.toLowerCase().includes(needle)));
  const chips = CATEGORIES.filter(c => c.id === 'all' || articles.some(a => c.cats.includes(a.category)));
  const featured = shown[0];
  const rest = shown.slice(1);
  const readMin = (a: Article) => Math.max(2, Math.round(((a as any)[`body_${lang}`] || '').replace(/<[^>]+>/g, ' ').split(/\s+/).length / 220));
  const trending = [...articles].filter(a => a.id !== featured?.id).sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 3);
  const guides = articles.filter(a => ['travel', 'destination_guide', 'itinerary'].includes(a.category) && a.id !== featured?.id && !trending.includes(a)).slice(0, 3);
  const Thumb = ({ a }: { a: Article }) => a.featured_image
    ? <img loading="lazy" decoding="async" src={a.featured_image} alt="" className="w-16 h-16 rounded-xl object-cover shrink-0" />
    : <div className="w-16 h-16 rounded-xl bg-[#EEF0F8] grid place-items-center shrink-0"><MapPin size={18} className="text-[#3550C8]/60" /></div>;
  const SideList = ({ title, items }: { title: string; items: Article[] }) => items.length ? (
    <section className="bg-white rounded-2xl border border-[#E6E8F2] p-5">
      <h2 className="font-bold text-[#14204A] text-base mb-4">{title}</h2>
      <ul className="flex flex-col gap-4">
        {items.map(a => (
          <li key={a.id}>
            <Link href={L(`/article/${a.slug}`)} className="flex gap-3 items-center group">
              <Thumb a={a} />
              <span className="min-w-0">
                <span className="block text-xs text-[#5B6488] mb-0.5">{readMin(a)} {ui('minRead', lang)}</span>
                <span className="block text-sm font-semibold text-[#14204A] leading-snug line-clamp-2 group-hover:text-[#3550C8]">{getTitle(a)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  ) : null;

  return (
    <div className="min-h-screen bg-[#F6F7FB] selection:bg-indigo-100" dir={lang === 'ar' ? 'rtl' : 'ltr'}>

      <SiteNav lang={lang} setLang={setLang} active="magazine" />

      {/* Hero header */}
      <header className="max-w-3xl mx-auto px-6 pt-14 pb-10 text-center">
        <span className="inline-block px-3.5 py-1 bg-[#EAEEFD] text-[#3550C8] text-sm font-semibold mb-5 rounded-full">
          {ui('travelMagazine', lang)}
        </span>
        <h1 className="font-editorial font-bold text-[#14204A] text-5xl md:text-7xl leading-[1.05] tracking-tight mb-5">
          {lang === 'ar' ? 'مجلة السفر' : lang === 'fr' ? 'Le Magazine.' : lang === 'es' ? 'La Revista.' : lang === 'de' ? 'Das Reisemagazin.' : 'The Magazine.'}
        </h1>
        <p className="text-[#4A5275] text-lg leading-relaxed max-w-xl mx-auto">
          {lang === 'ar' ? 'أدلة وجهات، ونصائح سفر عملية، وبرامج رحلات لرحلتك القادمة' :
           lang === 'fr' ? 'Guides de destinations, conseils pratiques et itinéraires pour votre prochain voyage' :
           lang === 'es' ? 'Guías de destinos, consejos prácticos e itinerarios para tu próximo viaje' :
           lang === 'de' ? 'Reiseführer, praktische Tipps und Reiserouten für deine nächste Reise' :
           'Destination guides, practical travel tips and itineraries for your next trip'}
        </p>
      </header>

      {/* Filters + search */}
      <div className="max-w-7xl mx-auto px-6 mb-8 flex flex-col lg:flex-row lg:items-center gap-4">
        <div className="flex gap-1.5 flex-wrap flex-1">
          {chips.map(c => (
            <button key={c.id} onClick={() => setCategory(c.id)} aria-pressed={category === c.id}
              className={`min-h-11 px-4 rounded-xl text-sm font-semibold transition-colors ${category === c.id ? 'bg-[#14204A] text-white shadow-sm' : 'text-[#1C2340] hover:bg-white'}`}>
              {catLabel(c as any)}
            </button>
          ))}
        </div>
        <label className="relative lg:w-80">
          <span className="sr-only">{ui('search', lang)}</span>
          <Search size={17} className="absolute top-1/2 -translate-y-1/2 start-3.5 text-[#5B6488]" aria-hidden />
          <input id="search" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={ui('searchArticles', lang)}
            className="w-full h-11 ps-10 pe-3 rounded-xl border border-[#DADDEA] bg-white text-sm text-[#14204A] placeholder:text-[#7A82A3] focus:outline-none focus:border-[#3550C8] focus:ring-2 focus:ring-[#3550C8]/20" />
        </label>
      </div>

      <div className="max-w-7xl mx-auto px-6 pb-24">
        {loading ? (
          <div className="flex items-center justify-center py-32">
            <div className="flex flex-col items-center gap-4">
              <div className="w-8 h-8 border-2 border-[#3550C8] border-t-transparent rounded-full animate-spin"/>
              <p className="text-xs text-[#5B6488] font-bold">{ui('loading', lang)}</p>
            </div>
          </div>
        ) : shown.length === 0 ? (
          <div className="text-center py-32">
            <Plane size={40} className="mx-auto mb-6 text-[#14204A]/60"/>
            <p className="text-[#14204A] font-black text-xl mb-2">{ui('noStories', lang)}</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10">
              {/* Featured story */}
              {featured && (
                <Link href={L(`/article/${featured.slug}`)} className="lg:col-span-8 group block">
                  <article className="h-full grid grid-cols-1 md:grid-cols-[1.45fr_1fr] rounded-2xl overflow-hidden bg-white border border-[#E6E8F2] shadow-[0_10px_30px_-18px_rgba(20,32,74,.35)] hover:shadow-[0_18px_40px_-18px_rgba(20,32,74,.45)] transition-shadow">
                    {featured.featured_image ? (
                      <div className="relative aspect-[4/3] md:aspect-auto md:min-h-[22rem] overflow-hidden">
                        <img src={featured.featured_image} alt={getTitle(featured)} fetchPriority="high" decoding="async"
                          className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"/>
                      </div>
                    ) : <div className="aspect-[4/3] bg-[#EEF0F8] grid place-items-center"><Plane size={48} className="text-[#3550C8] opacity-30"/></div>}
                    <div className="p-7 md:p-8 flex flex-col justify-center">
                      <span className="self-start text-sm font-semibold text-[#3550C8] bg-[#EAEEFD] px-3 py-1 rounded-full mb-5">{categoryLabel(featured.category, lang)}</span>
                      <h2 className="font-editorial font-bold text-[#14204A] text-[1.75rem] md:text-[2rem] leading-[1.2] mb-4 group-hover:text-[#3550C8] transition-colors">{getTitle(featured)}</h2>
                      <p className="text-[#4A5275] text-[0.95rem] leading-relaxed line-clamp-3 mb-5">{getExcerpt(featured)}</p>
                      <p className="text-sm text-[#5B6488]">{readMin(featured)} {ui('minRead', lang)} · {longDate(featured.published_at, lang)}</p>
                    </div>
                  </article>
                </Link>
              )}
              {/* Sidebar */}
              <aside className="lg:col-span-4 flex flex-col gap-6">
                <SideList title={ui('trending', lang)} items={trending} />
                <SideList title={ui('popularGuides', lang)} items={guides} />
              </aside>
            </div>

            {/* Grid */}
            {rest.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {rest.map(article => (
                  <Link key={article.id} href={L(`/article/${article.slug}`)} className="group block h-full">
                    <article className="h-full flex flex-col bg-white rounded-2xl overflow-hidden border border-[#E6E8F2] hover:shadow-[0_16px_36px_-20px_rgba(20,32,74,.45)] transition-shadow">
                      {article.featured_image ? (
                        <div className="aspect-[16/10] overflow-hidden">
                          <img loading="lazy" decoding="async" src={article.featured_image} alt={getTitle(article)}
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"/>
                        </div>
                      ) : <div className="aspect-[16/10] bg-[#EEF0F8] grid place-items-center"><MapPin size={32} className="text-[#14204A]/50"/></div>}
                      <div className="p-5 flex flex-col flex-1">
                        <span className="self-start text-xs font-semibold text-[#3550C8] bg-[#EAEEFD] px-2.5 py-0.5 rounded-full mb-3">{categoryLabel(article.category, lang)}</span>
                        <h3 className="font-editorial font-bold text-[#14204A] text-[1.2rem] leading-snug mb-2 line-clamp-2 group-hover:text-[#3550C8] transition-colors">{getTitle(article)}</h3>
                        <p className="text-[#5B6488] text-sm leading-relaxed line-clamp-2 mb-4 flex-1">{getExcerpt(article)}</p>
                        <p className="text-xs text-[#5B6488]">{readMin(article)} {ui('minRead', lang)} · {longDate(article.published_at, lang)}</p>
                      </div>
                    </article>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-[#14204A] text-[#14204A]/60 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <BrandLogo tone="dark" />
          <p className="text-xs font-black text-white/70">
            © 2026 Fastamor. {ui('rights', lang)}
          </p>
          <Link href={L('/')} className="text-xs font-black text-[#F2A93B] hover:text-white transition-colors">
            {ui('concierge', lang)}
          </Link>
        </div>
      </footer>
    </div>
  );
}