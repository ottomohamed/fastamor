import { Link } from 'wouter';
import { langFromPath, localizedPath } from '@/lib/i18n-url';
import { ui } from '@/lib/ui-text';

export default function NotFound() {
  const lang = langFromPath(window.location.pathname);
  return (
    <main className="min-h-screen bg-[#F7F8FC] text-ink grid place-items-center px-6 text-center" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <div>
        <p className="text-6xl font-black text-primary mb-4">404</p>
        <h1 className="text-2xl font-extrabold mb-6">{ui('pageNotFound', lang)}</h1>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href={localizedPath('/', lang)} className="rounded-full bg-primary text-white font-bold px-6 py-3">{ui('home', lang)}</Link>
          <Link href={localizedPath('/blog', lang)} className="rounded-full border border-line bg-white font-bold px-6 py-3">{ui('allStories', lang)}</Link>
        </div>
      </div>
    </main>
  );
}
