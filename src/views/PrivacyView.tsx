import { Link } from 'wouter';
import { LANGS, localizedPath, type Lang } from '@/lib/i18n-url';
import { longDate, ui } from '@/lib/ui-text';
import { useDocumentMeta } from '@/hooks/use-document-meta';
import { PRIVACY, PRIVACY_DATE } from '../../api/_lib/privacy.js';

export default function PrivacyView({ lang }: { lang: Lang }) {
  const p = PRIVACY[lang] || PRIVACY.en;
  useDocumentMeta({ title: p.title, description: p.intro, path: localizedPath('/privacy', lang), lang });
  return (
    <div className="min-h-screen bg-[#F7F8FC] text-ink" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <header className="bg-white border-b border-line">
        <div className="max-w-3xl mx-auto px-5 py-4 flex items-center justify-between gap-4">
          <Link href={localizedPath('/', lang)} className="text-xl font-black tracking-tighter">FASTAMOR</Link>
          <nav className="flex gap-1" aria-label={ui('language', lang)}>
            {LANGS.map(l => (
              <Link key={l} href={localizedPath('/privacy', l)} hrefLang={l}
                className={`px-3 py-1.5 rounded-full text-xs font-black ${l === lang ? 'bg-primary text-white' : 'hover:text-primary'}`}>{l}</Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-5 py-12">
        <h1 className="text-4xl font-black mb-2">{p.title}</h1>
        <p className="text-sm text-muted mb-8">{p.updated}: {longDate(PRIVACY_DATE, lang)}</p>
        <p className="text-lg leading-relaxed">{p.intro}</p>
        {p.sections.map(([h, items]) => (
          <section key={h} className="mt-10">
            <h2 className="text-2xl font-extrabold mb-3">{h}</h2>
            {items.map(t => <p key={t} className="leading-relaxed mb-3">{t}</p>)}
          </section>
        ))}
        <p className="mt-10 font-bold">{p.contact} <a className="text-primary underline" href={`mailto:${p.email}`}>{p.email}</a></p>
      </main>
    </div>
  );
}
