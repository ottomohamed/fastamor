import { snapshotRest } from './snapshot.js';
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
    const q = col => `select=slug,${LANGS.map(l => `${col}_${l}`).join(',')}&status=eq.published&order=slug`;
    const [articles, destinations] = await Promise.all([snapshotRest('articles', q('title')), snapshotRest('destinations', q('name'))]);
    if (articles && destinations) cache = { at: Date.now(), data: { articles, destinations } };
  }
  return cache.data;
}

/** {slug: title in lang} for the slugs that appear in the text. */
export const titlesIn = (rows, col, lang, text) =>
  Object.fromEntries(rows.filter(r => text.includes(`"${r.slug}"`) && r[`${col}_${lang}`]).map(r => [r.slug, r[`${col}_${lang}`]]));

/** Same for destinations, but only when the place itself is being talked about (no Maldives page for a Japan question). */
export function placesIn(rows, lang, text, asked) {
  const talk = `${asked} ${text.replace(/\{[^{}]*"kind"\s*:\s*"(?:article|destination)"[^{}]*\}/g, '')}`.toLowerCase();
  const named = rows.filter(r => [r.slug.replace(/-/g, ' '), ...LANGS.map(l => r[`name_${l}`])].some(n => n && talk.includes(n.toLowerCase())));
  return titlesIn(named, 'name', lang, text);
}

// Country guides and the words (any of the five languages) that make them relevant.
const GUIDE_ABOUT = {
  'spain-mediterranean-treasure': /spa(in|nien|nish)|espa[gñ]n?|alhambra|granada|madrid|barcelon|sevil|seville|malaga|málaga|إسبانيا|اسبانيا/i,
  'spain-winter-guide': /spa(in|nien|nish)|espa[gñ]n?|madrid|barcelon|sevil|malaga|málaga|إسبانيا|اسبانيا/i,
  'italy-travel-guide': /ital|rome|roma\b|rom\b|milan|mailand|venice|florence|naples|sicil|sardin|إيطاليا|ايطاليا|روما/i,
  'greece-travel-guide': /gree|griech|grèce|grecia|athen|crete|kreta|santorin|اليونان|أثينا/i,
  'portugal-travel-guide': /portug|lisb|lissabon|porto|algarve|البرتغال|لشبونة/i,
  'lisbon-weekend-guide': /lisb|lissabon|لشبونة/i,
  'britain-travel-guide': /brit|england|angleterre|inglaterra|united kingdom|\buk\b|lond|scotland|بريطانيا|لندن/i,
  'morocco-magic-of-the-east': /moroc|marok|maroc|marrue|marrak|agadir|rabat|casabl|tang|fes\b|المغرب|مراكش/i,
  'morocco-sahara-desert-winter': /sahara|desert|merzouga|zagora|wüste|désert|desierto|صحراء|مرزوكة/i,
};
/** Article titles for the reply, without country guides that have nothing to do with the question. */
export function guidesIn(rows, lang, text, asked) {
  // Judge by the question and the first real link (its place or country), not by the model's wording.
  const main = (text.match(/\{[^{}]*\}/g) || []).find(x => !/"(?:article|destination)"/.test(x)) || '';
  const talk = `${asked} ${main}`;
  return titlesIn(rows.filter(r => !GUIDE_ABOUT[r.slug] || GUIDE_ABOUT[r.slug].test(talk)), 'title', lang, text);
}
