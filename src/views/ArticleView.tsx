import { ui, categoryLabel, longDate } from '@/lib/ui-text';
import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { localizedPath, CONTENT_LANGS, type Lang } from '@/lib/i18n-url';

import { supabase } from '@/lib/supabase';
import { snapArticle } from '@/lib/snapshot';
import { safeHtml } from '@/lib/sanitize';
import { useDocumentMeta } from '@/hooks/use-document-meta';
import { Eye, Heart, Plane, Sparkles, Smartphone, Ticket, CarTaxiFront } from 'lucide-react';
import { SiteNav } from '@/components/SiteNav';
import { BrandLogo } from '@/components/BrandLogo';
import { trackClick, aff, sid } from '@/lib/tracking';
import { TripKit } from '@/components/TripKit';
import { AdSlot, splitForAds } from '@/components/AdSlot';
import { seoArticle } from '../../api/_lib/seo.js';
import ARTICLE_DEST from '../../api/_data/article-dest.json';

type DestEntry = { city: string; name: Record<string, string> };

interface Article {
  id: string;
  slug: string;
  title_ar: string;
  title_en: string;
  title_es: string;
  title_fr: string;
  body_ar: string;
  body_en: string;
  body_es: string;
  body_fr: string;
  excerpt_ar: string;
  excerpt_en: string;
  excerpt_es: string;
  excerpt_fr: string;
  title_de?: string;
  body_de?: string;
  excerpt_de?: string;
  category: string;
  featured_image: string | null;
  author_slug: string;
  views: number;
  likes: number;
  published_at: string;
  tags_en?: string[];
  tags_ar?: string[];
}

const AFFILIATE_SIDEBAR = [
  { name: 'Aviasales', tagline: 'sideFlights' as const, url: 'https://aviasales.tpx.gr/yQxrYmk7', kind: 'flight', from: '#2F6BFF', to: '#1D3FD1', tint: '#EAF0FF' },
  { name: 'Yesim eSIM', tagline: 'sideEsim' as const, url: 'https://yesim.tpx.gr/9gzdax7m', kind: 'esim', from: '#9B5CFF', to: '#6A2BE0', tint: '#F2EBFF' },
  { name: 'Klook', tagline: 'sideTours' as const, url: 'https://klook.tpx.gr/vRUzaJbI', kind: 'experience', from: '#FF4D5E', to: '#E0193A', tint: '#FFECEF' },
  { name: 'Kiwitaxi', tagline: 'sideTransfer' as const, url: 'https://kiwitaxi.tpx.gr/Y6yrFeYN', kind: 'taxi', from: '#FFA62B', to: '#F26B0F', tint: '#FFF1E3' },
];
const SIDE_ICON: Record<string, typeof Plane> = { flight: Plane, esim: Smartphone, experience: Ticket, taxi: CarTaxiFront };
const DISCOVER: Record<string, string> = { en: 'Discover the world with', ar: 'اكتشف العالم مع', fr: 'Découvrez le monde avec', es: 'Descubre el mundo con', de: 'Entdecke die Welt mit' };

// A language version is published when it has a title and a real body (same rule as the server).
const hasLang = (a: Article, l: Lang) => ((a as any)[`body_${l}`] || '').length >= 1500 && !!(a as any)[`title_${l}`];

export default function ArticleView({ slug, lang: urlLang = 'en' }: { slug: string; lang?: Lang }) {
  const [, setLocation] = useLocation();
  const L = (p: string) => localizedPath(p, lang);
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const lang = urlLang;
  // Switching language navigates to that language's URL.
  const setLang = (l: Lang) => setLocation(localizedPath(`/article/${slug}`, l));
  const [liked, setLiked] = useState(false);

  // If this language has no real content for the article, move to one that does.
  useEffect(() => {
    if (!article) return;
    if (hasLang(article, lang)) return;
    const alt = CONTENT_LANGS.find(l => hasLang(article, l));
    if (alt) setLocation(localizedPath(`/article/${slug}`, alt), { replace: true });
  }, [article, lang, slug]);

  useDocumentMeta({
    title: article ? ((article as any)[`title_${lang}`] || article.title_en || article.title_ar) : undefined,
    description: article ? ((article as any)[`excerpt_${lang}`] || article.excerpt_en || article.excerpt_ar) : undefined,
    image: article?.featured_image,
    path: localizedPath(`/article/${slug}`, lang),
    lang,
    type: 'article',
  });

  useEffect(() => { loadArticle(); }, [slug]);

  const loadArticle = async () => {
    setLoading(true);
    const { data: live } = await supabase
      .from('articles').select('*').eq('slug', slug).eq('status', 'published').single();
    const data = live || (slug ? await snapArticle(slug) : null);
    if (data) {
      setArticle(seoArticle(data));
      // Server-side increment (see supabase/migrations). Falls back to the legacy update until the migration is applied.
      if (live) supabase.rpc('increment_article_views', { article_id: data.id });
    }
    setLoading(false);
  };

  const handleLike = async () => {
    if (!article || liked) return;
    setLiked(true);
    await supabase.rpc('increment_article_likes', { article_id: article.id });
    setArticle({ ...article, likes: (article.likes || 0) + 1 });
  };

  if (loading) return (
    <div className="min-h-screen bg-[#F7F8FC] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-8 h-8 border-2 border-[#3550C8] border-t-transparent rounded-full animate-spin"/>
        <p className="text-xs text-[#5B6488] font-bold">{ui('loading', lang)}</p>
      </div>
    </div>
  );

  if (!article) return (
    <div className="min-h-screen bg-[#F7F8FC] flex flex-col items-center justify-center">
      <Plane size={40} className="text-[#14204A]/60 mb-6"/>
      <p className="text-2xl font-serif font-black text-[#14204A] mb-4">{ui('notFound', lang)}</p>
      <Link href={L('/blog')} className="text-[#3550C8] font-bold text-sm hover:underline">← {ui('backToMagazine', lang)}</Link>
    </div>
  );

  // ✅ التعديل الأساسي: دعم جميع اللغات
  const getTitle = () => {
    switch (lang) {
      case 'ar': return article.title_ar;
      case 'es': return article.title_es;
      case 'fr': return article.title_fr;
      case 'de': return article.title_de || '';
      default: return article.title_en;
    }
  };

  const getBody = () => {
    switch (lang) {
      case 'ar': return article.body_ar;
      case 'es': return article.body_es;
      case 'fr': return article.body_fr;
      case 'de': return article.body_de || '';
      default: return article.body_en;
    }
  };

  const getTags = () => {
    return lang === 'ar' ? article.tags_ar : article.tags_en;
  };

  const isRtl = lang === 'ar';
  const title = getTitle();
  const body = getBody();
  const tags = getTags();
  const destEntry = (ARTICLE_DEST as unknown as Record<string, DestEntry>)[slug];
  const tripDest = destEntry ? { name: destEntry.name[lang] || destEntry.name.en, city: destEntry.city } : null;
  const kitPage = sid('art', slug);
  const PLAN: Record<string, { label: (d?: string) => string; cta: string; note: string }> = {
    en: { label: d => d ? `Planning a trip to ${d}?` : 'Planning a trip?', cta: 'Ask the AI', note: 'Partner links: Fastamor may earn a commission, at no extra cost to you.' },
    ar: { label: d => d ? `تخطط لرحلة إلى ${d}؟` : 'تخطط لرحلة؟', cta: 'اسأل المساعد', note: 'روابط شركاء: قد يحصل فاستامور على عمولة دون أي تكلفة إضافية عليك.' },
    fr: { label: d => d ? `Vous préparez un voyage en ${d.replace(/^(la |le |l’)/, '')} ?` : 'Vous préparez un voyage ?', cta: 'Demander à l’IA', note: 'Liens partenaires : Fastamor peut percevoir une commission, sans surcoût pour vous.' },
    es: { label: d => d ? `¿Planeas un viaje a ${d}?` : '¿Planeas un viaje?', cta: 'Pregunta a la IA', note: 'Enlaces de socios: Fastamor puede recibir una comisión, sin coste adicional para ti.' },
    de: { label: d => d ? `Reise nach ${d} geplant?` : 'Reise geplant?', cta: 'Frag die KI', note: 'Partnerlinks (Werbung): Fastamor erhält ggf. eine Provision, für dich ändert sich der Preis nicht.' },
  };
  const plan = PLAN[lang] || PLAN.en;

  return (
    <div className="min-h-screen bg-[#F7F8FC] selection:bg-indigo-100 pb-16 lg:pb-0" dir={isRtl ? 'rtl' : 'ltr'}>

      <SiteNav lang={lang} setLang={setLang} langs={CONTENT_LANGS.filter(l => l !== 'de' || hasLang(article, l))} active="magazine" />

      {/* Hero image */}
      {article.featured_image && (
        <div className="relative h-[50vh] overflow-hidden">
          <img src={article.featured_image} alt={title} className="w-full h-full object-cover" fetchPriority="high" decoding="async"/>
          <div className="absolute inset-0 bg-gradient-to-t from-[#F7F8FC] via-black/20 to-transparent"/>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">

          {/* Main article */}
          <article className="lg:col-span-8">
            <div className="fa-rise">

              {/* Meta */}
              <div className="flex items-center gap-3 mb-6 flex-wrap">
                <span className="text-xs font-black text-[#3550C8] bg-[#EAEEFD] px-3 py-1 rounded-full">
                  {categoryLabel(article.category, lang)}
                </span>
                <span className="flex items-center gap-1 text-xs text-[#5B6488] font-medium">
                  <Eye size={10}/> {article.views || 0}
                </span>
                <span className="text-xs text-[#14204A]/60 font-medium">
                  {longDate(article.published_at, lang)}
                </span>
              </div>

              {/* Title */}
              <h1 className="text-4xl md:text-[3.25rem] font-editorial font-bold text-[#14204A] leading-[1.15] tracking-tight mb-6">
                {title}
              </h1>

              {/* Divider */}
              <div className="w-12 h-1 bg-[#3550C8] mb-8"/>

              {/* Body */}
              {(body ? splitForAds(safeHtml(body)) : [`<p>${ui('noBody', lang)}</p>`]).map((part, i, all) => (
                <div key={i}>
                  <div
                    className="prose prose-lg max-w-[68ch] text-ink prose-headings:font-extrabold prose-headings:text-ink prose-h2:text-[1.6rem] prose-h2:mt-12 prose-h3:mt-8 prose-a:text-brand prose-li:my-1 prose-img:rounded-2xl prose-table:text-base"
                    dangerouslySetInnerHTML={{ __html: part }}
                  />
                  {i < all.length - 1 && <div className="max-w-[68ch]"><AdSlot place="inarticle" lang={lang} index={i} /></div>}
                </div>
              ))}

              {/* Ad place at the end of the article */}
              {body && <div className="max-w-[68ch]"><AdSlot place="end" lang={lang} index={1} /></div>}

              {/* Trip kit for this article's destination (hotel, eSIM, transfer, tours) */}
              <div className="mt-12 max-w-[68ch] rounded-2xl bg-[#EEF0F8] p-4 sm:p-5">
                <TripKit dest={tripDest} lang={lang} page={kitPage} wide />
                <p className="mt-3 text-xs text-[#5B6488]">{plan.note}</p>
              </div>

              {/* Tags */}
              {tags?.length ? (
                <div className="flex flex-wrap gap-2 mt-12 pt-8 border-t border-[#E1E4F0]/20">
                  {tags.map(tag => (
                    <span key={tag} className="px-3 py-1 bg-[#EEF0F8] text-[#353D5C] rounded-full text-xs font-bold">
                      #{tag}
                    </span>
                  ))}
                </div>
              ) : null}

              {/* Like button */}
              <div className="flex items-center gap-3 mt-8 pt-8 border-t border-[#E1E4F0]/20">
                <button onClick={handleLike}
                  aria-label={ui('helpful', lang)} aria-pressed={liked}
                  className={`btn btn-quiet ${liked ? '!bg-red-50 !border-red-200 !text-red-600' : ''}`}>
                  <Heart size={16} fill={liked ? 'currentColor' : 'none'}/>
                  {article.likes || 0}
                </button>
                <p className="text-xs text-[#5B6488]">
                  {ui('helpful', lang)}
                </p>
              </div>

              {/* CTA */}
              <div className="mt-12 p-8 bg-white border border-[#E1E4F0]/20 rounded-3xl text-center shadow-sm">
                <div className="inline-block px-3 py-1 bg-[#EAEEFD] text-[#3550C8] text-xs font-black mb-4 rounded-full">
                  {ui('concierge', lang)}
                </div>
                <p className="text-2xl font-serif font-black text-[#14204A] mb-2">
                  {ui('ready', lang)}
                </p>
                <p className="text-[#5B6488] text-sm mb-6">
                  {ui('letAi', lang)}
                </p>
                <Link href={L('/')} className="btn btn-ai btn-lg">
                  <Sparkles size={18} aria-hidden/>
                  {ui('startPlanning', lang)}
                </Link>
              </div>
            </div>
          </article>

          {/* Sidebar */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-4">
              <section className="rounded-3xl border border-[#E3E6F3] bg-gradient-to-b from-white to-[#F4F6FD] p-5 shadow-[0_18px_40px_-28px_rgba(20,32,74,.45)]">
                <header className="flex items-center gap-3 mb-5">
                  <span className="grid place-items-center w-11 h-11 rounded-2xl bg-[#EAF0FF] text-[#2F6BFF] shrink-0">
                    <Plane size={22} aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-xl font-extrabold text-[#14204A] leading-tight">{ui('bookTrip', lang)}</h2>
                    <p className="text-sm text-[#4A5275]">{DISCOVER[lang] || DISCOVER.en} <span className="font-bold text-[#2F6BFF] underline decoration-[#F7931E] decoration-2 underline-offset-4">Fastamor</span></p>
                  </div>
                </header>
                <ul className="flex flex-col gap-3">
                  {AFFILIATE_SIDEBAR.map(item => (
                    <li key={item.name}>
                      <a href={aff(item.url, sid('art', slug, 'sidebar', item.name, lang))} target="_blank" rel="sponsored nofollow noopener"
                        onClick={() => trackClick(item.url)}
                        style={{ backgroundImage: `linear-gradient(${isRtl ? 'to left' : 'to right'}, #FFFFFF 45%, ${item.tint})` }}
                        className="group flex items-center gap-4 p-3 rounded-2xl border border-white bg-white shadow-[0_6px_18px_-12px_rgba(20,32,74,.35)] hover:shadow-[0_12px_26px_-14px_rgba(20,32,74,.45)] hover:-translate-y-px transition">
                        <span className="grid place-items-center w-14 h-14 rounded-2xl text-white shrink-0 shadow-[0_8px_16px_-8px_rgba(0,0,0,.45)]"
                          style={{ backgroundImage: `linear-gradient(145deg, ${item.from}, ${item.to})` }}>
                          {(() => { const I = SIDE_ICON[item.kind] || Plane; return <I size={28} strokeWidth={2} aria-hidden="true" />; })()}
                        </span>
                        <span className="flex-1 min-w-0 border-s border-[#E3E6F3] ps-4">
                          <span className="block font-extrabold text-[1.05rem] text-[#14204A] leading-tight">{item.name}</span>
                          <span className="block text-sm text-[#4A5275] mt-0.5">{ui(item.tagline, lang)}</span>
                        </span>
                        <span className="grid place-items-center w-10 h-10 rounded-full text-white shrink-0 group-hover:scale-105 transition-transform"
                          style={{ backgroundColor: item.to }} aria-hidden="true">
                          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={isRtl ? 'rotate-180' : ''}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 flex items-center gap-3 rounded-2xl bg-white/80 border border-[#E3E6F3] px-4 py-3 text-xs text-[#4A5275] leading-relaxed">
                  <span className="text-[#2F6BFF] shrink-0" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M11 17l2 2a1.4 1.4 0 0 0 2-2M13 15l2.5 2.5a1.4 1.4 0 0 0 2-2l-3-3M8.5 11.5 12 8l4 4M3 12l4-4 2 1 3-2 3 1 3 2 3 1v4l-3 1M3 12v4l2 1" /></svg>
                  </span>
                  {ui('affiliateNote', lang)}
                </p>
              </section>

              {/* Ad place in the sidebar (desktop) */}
              <div className="hidden lg:block pt-4"><AdSlot place="sidebar" lang={lang} index={0} /></div>
            </div>
          </aside>
        </div>
      </div>

      {/* Mobile: sticky "plan this trip" bar */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 bg-white/95 backdrop-blur border-t border-[#E1E4F0] px-4 py-2.5 flex items-center justify-between gap-3">
        <span className="text-sm font-bold text-[#14204A] truncate">{plan.label(tripDest?.name)}</span>
        <Link href={L('/')} className="btn btn-ai shrink-0"><Sparkles size={16} aria-hidden/> {plan.cta}</Link>
      </div>

      {/* Footer */}
      <footer className="bg-[#14204A] text-[#14204A]/60 py-12 px-6 mt-16">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <BrandLogo tone="dark" />
          <p className="text-xs font-black text-white/70">© 2026 Fastamor. {ui('rights', lang)}</p>
          <Link href={L('/blog')} className="text-xs font-black text-[#F2A93B] hover:text-white transition-colors">
            {ui('backToMagazine', lang)}
          </Link>
        </div>
      </footer>
    </div>
  );
}