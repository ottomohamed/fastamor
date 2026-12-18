import { useState } from 'react';
import { Link } from 'wouter';
import { LANGS, localizedPath, type Lang } from '@/lib/i18n-url';
import { ui } from '@/lib/ui-text';
import { useDocumentMeta } from '@/hooks/use-document-meta';
import { VOICE_HELP, SHORTCUT_LINK, askUrl } from '../../api/_lib/voice-help.js';

export default function VoiceView({ lang }: { lang: Lang }) {
  const v = VOICE_HELP[lang] || VOICE_HELP.en;
  const [copied, setCopied] = useState(false);
  useDocumentMeta({ title: v.title, description: v.intro, path: localizedPath('/voice', lang), lang });
  const address = askUrl(lang), example = address + encodeURIComponent(v.example);
  const copy = () => navigator.clipboard?.writeText(address).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2500); }).catch(() => {});
  const box = 'mt-3 bg-white border border-line rounded-xl p-3 font-mono text-sm break-all';

  return (
    <div className="min-h-screen bg-[#F7F8FC] text-ink" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <header className="bg-white border-b border-line">
        <div className="max-w-3xl mx-auto px-5 py-4 flex items-center justify-between gap-4">
          <Link href={localizedPath('/', lang)} className="text-xl font-black tracking-tighter">FASTAMOR</Link>
          <nav className="seg" aria-label={ui('language', lang)}>
            {LANGS.map(l => (
              <Link key={l} href={localizedPath('/voice', l)} hrefLang={l} aria-current={l === lang ? 'true' : undefined}>{l}</Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-5 py-12">
        <h1 className="text-4xl font-black mb-4">{v.title}</h1>
        <p className="text-lg leading-relaxed">{v.intro}</p>

        <h2 className="text-2xl font-extrabold mt-10 mb-3">{v.mic[0]}</h2>
        <ol className="list-decimal ps-6 space-y-2 leading-relaxed">{v.mic[1].map(s => <li key={s}>{s}</li>)}</ol>

        <h2 className="text-2xl font-extrabold mt-10 mb-3">{v.siri[0]}</h2>
        {SHORTCUT_LINK && <p className="mb-5"><a className="btn btn-primary" href={SHORTCUT_LINK} rel="noopener">{v.get}</a></p>}
        <p className="leading-relaxed mb-3">{v.siri[1]}</p>
        <ol className="list-decimal ps-6 space-y-2 leading-relaxed">{v.siri[2].map(s => <li key={s}>{s}</li>)}</ol>
        <p className="mt-5 font-bold">{v.address}</p>
        <div className={box} dir="ltr">{address}</div>
        <button type="button" onClick={copy} className="btn btn-primary mt-3" aria-live="polite">{copied ? v.copied : v.copy}</button>

        <h2 className="text-2xl font-extrabold mt-10 mb-3">{v.use[0]}</h2>
        <ul className="list-disc ps-6 space-y-2 leading-relaxed">{v.use[1].map(s => <li key={s}>{s}</li>)}</ul>

        <h2 className="text-2xl font-extrabold mt-10 mb-3">{v.link[0]}</h2>
        <p className="leading-relaxed">{v.link[1]}</p>
        <div className={box} dir="ltr"><bdi>{address}{v.example}</bdi></div>
        <p className="mt-3"><a className="text-primary underline font-bold" href={example}>{v.open}</a></p>
      </main>
    </div>
  );
}
