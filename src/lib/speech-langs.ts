// Languages the visitor can speak to the assistant in, when the browser does the listening:
// it has to be told the language beforehand. Names are shown in the language itself.
export const SPEECH_LANGS: [string, string][] = [
  ['ar-MA', 'العربية (المغرب)'], ['ar-SA', 'العربية (السعودية)'], ['ar-EG', 'العربية (مصر)'], ['ar-DZ', 'العربية (الجزائر)'], ['ar-TN', 'العربية (تونس)'], ['ar-AE', 'العربية (الإمارات)'],
  ['en-US', 'English (US)'], ['en-GB', 'English (UK)'], ['en-IN', 'English (India)'],
  ['fr-FR', 'Français'], ['es-ES', 'Español (España)'], ['es-MX', 'Español (México)'], ['de-DE', 'Deutsch'],
  ['it-IT', 'Italiano'], ['pt-PT', 'Português (Portugal)'], ['pt-BR', 'Português (Brasil)'], ['nl-NL', 'Nederlands'], ['ca-ES', 'Català'],
  ['tr-TR', 'Türkçe'], ['pl-PL', 'Polski'], ['ro-RO', 'Română'], ['cs-CZ', 'Čeština'], ['sk-SK', 'Slovenčina'], ['hu-HU', 'Magyar'], ['el-GR', 'Ελληνικά'], ['bg-BG', 'Български'], ['hr-HR', 'Hrvatski'], ['sr-RS', 'Српски'],
  ['sv-SE', 'Svenska'], ['da-DK', 'Dansk'], ['nb-NO', 'Norsk'], ['fi-FI', 'Suomi'], ['ru-RU', 'Русский'], ['uk-UA', 'Українська'],
  ['he-IL', 'עברית'], ['fa-IR', 'فارسی'], ['ur-PK', 'اردو'], ['hi-IN', 'हिन्दी'], ['bn-BD', 'বাংলা'], ['ta-IN', 'தமிழ்'],
  ['zh-CN', '中文（普通话）'], ['zh-TW', '中文（台灣）'], ['ja-JP', '日本語'], ['ko-KR', '한국어'], ['th-TH', 'ไทย'], ['vi-VN', 'Tiếng Việt'], ['id-ID', 'Bahasa Indonesia'], ['ms-MY', 'Bahasa Melayu'], ['fil-PH', 'Filipino'], ['sw-KE', 'Kiswahili'],
];
const PAGE: Record<string, string> = { ar: 'ar-MA', fr: 'fr-FR', en: 'en-US', es: 'es-ES', de: 'de-DE' };
const KEY = 'fa_speech_lang';
const base = (l: string) => l.slice(0, 2).toLowerCase();

/** The language chosen before; else the browser's own variant of the page language; else, on
 *  the English page, the browser's language (an Italian visitor has no Italian page). */
export function startLang(page: string): string {
  try { const kept = localStorage.getItem(KEY); if (kept && SPEECH_LANGS.some(([c]) => c === kept)) return kept; } catch { /* private mode */ }
  const own = (navigator.languages || [navigator.language]).filter(Boolean);
  const pick = own.find(l => base(l) === page) || (page === 'en' ? own.find(l => !(base(l) in PAGE)) : '') || '';
  return (SPEECH_LANGS.find(([c]) => c.toLowerCase() === pick.toLowerCase()) || (pick && base(pick) !== page ? SPEECH_LANGS.find(([c]) => base(c) === base(pick)) : undefined))?.[0] || PAGE[page] || 'en-US';
}
export function keepLang(code: string) { try { localStorage.setItem(KEY, code); } catch { /* private mode */ } }
