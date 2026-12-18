// Published articles and destinations, so the assistant can send readers to our own guides.
let cache = { at: 0, data: { articles: [], destinations: [] } };
const TTL = 10 * 60 * 1000;
const LANGS = ['en', 'ar', 'fr', 'es', 'de'];

export async function getSiteIndex() {
  if (Date.now() - cache.at < TTL) return cache.data;
  const url = process.env.VITE_SUPABASE_URL, key = process.env.VITE_SUPABASE_KEY;
  if (!url || !key) return cache.data;
  const get = async (table, col) => {
    const r = await fetch(`${url}/rest/v1/${table}?select=slug,${LANGS.map(l => `${col}_${l}`).join(',')}&status=eq.published&order=slug`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(3000),
    });
    if (!r.ok) throw new Error(`${table} ${r.status}`);
    return r.json();
  };
  try {
    const [articles, destinations] = await Promise.all([get('articles', 'title'), get('destinations', 'name')]);
    cache = { at: Date.now(), data: { articles, destinations } };
  } catch (e) {
    console.error('[site-index]', e.message);
  }
  return cache.data;
}

/** {slug: title in lang} for the slugs that appear in the text. */
export const titlesIn = (rows, col, lang, text) =>
  Object.fromEntries(rows.filter(r => text.includes(`"${r.slug}"`) && r[`${col}_${lang}`]).map(r => [r.slug, r[`${col}_${lang}`]]));

/** Same for destinations, but only when the place itself is being talked about (no Maldives page for a Japan question). */
export function placesIn(rows, lang, text, asked) {
  const talk = `${asked} ${text.replace(/\{[^{}]*"kind"\s*:\s*"destination"[^{}]*\}/g, '')}`.toLowerCase();
  const named = rows.filter(r => [r.slug.replace(/-/g, ' '), ...LANGS.map(l => r[`name_${l}`])].some(n => n && talk.includes(n.toLowerCase())));
  return titlesIn(named, 'name', lang, text);
}
