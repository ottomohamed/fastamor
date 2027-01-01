// Copy of the published articles and destinations, used when Supabase refuses a request
// (for example HTTP 402 once the free plan's quota is used up). Answers the small subset of
// PostgREST queries this site sends: select, eq filters, order and limit.
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const LANGS = ['en', 'ar', 'fr', 'es', 'de'];
const LIGHT_COLS = ['id', 'slug', 'status', 'category', 'destination_id', 'featured_image', 'published_at', 'updated_at',
  ...LANGS.map(l => `title_${l}`), ...LANGS.map(l => `excerpt_${l}`), ...LANGS.map(l => `body_${l}`)];
let data;

async function load() {
  if (!data) {
    const read = f => readFile(path.join(process.cwd(), 'api/_data/snapshot', f), 'utf8').then(JSON.parse);
    const [articles, destinations] = await Promise.all([read('articles.json'), read('destinations.json')]);
    const articles_light = articles.map(a => {
      const o = {};
      for (const c of LIGHT_COLS) o[c] = c.startsWith('body_') && a[c] ? a[c].slice(0, 1600) : a[c] ?? null;
      return o;
    });
    data = { articles, articles_light, destinations };
  }
  return data;
}

export async function snapshotRest(table, query) {
  try {
    const d = await load();
    let rows = d[table];
    if (!rows) return null;
    const p = new URLSearchParams(query);
    for (const [k, v] of p) {
      if (['select', 'order', 'limit', 'offset'].includes(k)) continue;
      if (v.startsWith('eq.')) rows = rows.filter(r => String(r[k]) === v.slice(3));
      else if (v.startsWith('neq.')) rows = rows.filter(r => String(r[k]) !== v.slice(4));
      else if (v.startsWith('in.(')) { const s = v.slice(4, -1).split(','); rows = rows.filter(r => s.includes(String(r[k]))); }
    }
    const order = p.get('order');
    if (order) {
      const [col, dir] = order.split('.');
      rows = [...rows].sort((a, b) => (a[col] > b[col] ? 1 : a[col] < b[col] ? -1 : 0) * (dir === 'desc' ? -1 : 1));
    }
    const off = +(p.get('offset') || 0), lim = p.get('limit');
    rows = rows.slice(off, lim ? off + +lim : undefined);
    const sel = p.get('select');
    if (sel && sel !== '*') {
      const cols = sel.split(',');
      rows = rows.map(r => Object.fromEntries(cols.map(c => [c, r[c] ?? null])));
    }
    return rows;
  } catch (e) {
    console.error('[snapshot]', e.message);
    return null;
  }
}
