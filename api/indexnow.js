// Tells Bing, Yandex, Seznam, Naver and the other IndexNow search engines about new and
// changed pages. Runs once a day (vercel.json, crons). The key is public by design: the
// engines check it against /<key>.txt on this site. Only our own sitemap is ever sent.
import { rateLimited } from './_lib/guard.js';

const KEY = '8c747ffadf5caa1e8a7cb9341e048756';
const SITE = 'https://www.fastamor.com';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).end();
  if (rateLimited(req, { limit: 2, windowMs: 3_600_000 })) return res.status(429).json({ error: 'Too many requests' });
  try {
    const xml = await fetch(`${SITE}/sitemap.xml`).then(r => (r.ok ? r.text() : ''));
    const since = new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10);
    const urlList = [...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>([\s\S]*?)<\/url>/g)]
      .filter(([, , rest]) => req.query.all === '1' || (rest.match(/<lastmod>([^<]+)/)?.[1] || '') >= since)
      .map(([, loc]) => loc.replace(/&amp;/g, '&'))
      .filter(u => u.startsWith(`${SITE}/`));
    if (!urlList.length) return res.status(200).json({ sent: 0 });
    const r = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: 'www.fastamor.com', key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList }),
    });
    const answer = (await r.text()).slice(0, 300);
    if (!r.ok) console.error('[indexnow]', r.status, answer);
    return res.status(r.ok ? 200 : 502).json({ sent: urlList.length, status: r.status, answer });
  } catch (e) {
    console.error('[indexnow] error', e?.message);
    return res.status(500).json({ error: 'IndexNow error' });
  }
}
