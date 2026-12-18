// api/affiliate.js
// Converts any travel URL to a Travelpayouts affiliate link

const TOKEN = process.env.TRAVELPAYOUTS_TOKEN;
const MARKER = process.env.TRAVELPAYOUTS_MARKER || '709105';
const TRS = process.env.TRAVELPAYOUTS_TRS || '514622';

// ---------------------------------------------------------------------------
// GET /go/:partner?s=<subid>[&to=<url on the partner's site>]
//   (rewritten to /api/affiliate?p=:partner)
// Asks the Travelpayouts Links API for a partner link carrying our SubID, so each
// click is attributed to the page/feature that produced it (Reports -> group by
// SubID). Links are cached in memory; if the API is
// unavailable we fall back to the plain short link, so the user never hits an error.
import { readFileSync } from 'node:fs';
import path from 'node:path';

const PARTNERS = JSON.parse(readFileSync(path.join(process.cwd(), 'api/_data/partners.json'), 'utf8'));

const linkCache = new Map();

async function partnerLink(partner, subid, to) {
  const p = PARTNERS[partner];
  const key = `${partner}|${subid}|${to || ''}`;
  if (linkCache.has(key)) return linkCache.get(key);
  let url = p.short;
  if (TOKEN && (subid || to)) {
    const r = await fetch('https://api.travelpayouts.com/links/v1/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Access-Token': TOKEN },
      body: JSON.stringify({ trs: Number(TRS), marker: Number(MARKER), shorten: true,
        links: [{ url: to || p.url, ...(subid ? { sub_id: subid } : {}) }] }),
    });
    const data = await r.json().catch(() => null);
    const l = data?.result?.links?.[0];
    if (l?.code === 'success' && l.partner_url) url = l.partner_url;
  }
  linkCache.set(key, url);
  return url;
}

// Robots followed these links by the hundred although robots.txt forbids it, and each visit
// counted as a click in the partner reports. Robots that say so get no partner link.
const BOT = /(?<!cu)bot|crawl|spider|slurp|scrap|preview|facebookexternalhit|meta-external|headless|lighthouse|python|curl|wget|okhttp|axios|node-fetch|undici|go-http|java\/|libwww|httpclient|scrapy|ahrefs|semrush|bytespider|claude-|perplexity-|chatgpt-/i;

/** 'bot', 'unsure' (claims to be a browser but lacks what browsers send) or 'person'. */
export function visitor(h = {}) {
  const ua = String(h['user-agent'] || '');
  if (!/^mozilla\//i.test(ua) || BOT.test(ua)) return 'bot';
  return h['sec-fetch-mode'] === 'navigate' && h['accept-language'] ? 'person' : 'unsure';
}

async function go(req, res) {
  const partner = String(req.query.p || '').toLowerCase();
  if (!Object.hasOwn(PARTNERS, partner)) return res.status(404).end();
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  // The answer depends on who asks, so it is never shared from the cache.
  res.setHeader('Cache-Control', 'private, no-store');
  const who = visitor(req.headers);
  if (who === 'bot') return res.status(403).send('Partner links are for people only.');
  // Older browsers land here too: a script sends them on at once, a simple robot stops.
  if (who === 'unsure' && req.query.c !== '1') {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send('<!doctype html><meta name="viewport" content="width=device-width"><title>Fastamor</title><p>Fastamor…</p><script>var u=new URL(location.href);u.searchParams.set("c","1");location.replace(u)</script>');
  }
  const subid = String(req.query.s || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 60);
  // Deep links are only allowed on the partner's own domain.
  let to = '';
  if (req.query.to) {
    try {
      const u = new URL(String(req.query.to));
      const base = new URL(PARTNERS[partner].url).hostname.replace(/^www\./, '');
      if (u.protocol === 'https:' && (u.hostname === base || u.hostname.endsWith('.' + base))) to = u.toString();
    } catch {}
  }
  let target = PARTNERS[partner].short;
  try { target = await partnerLink(partner, subid, to); } catch {}
  if (req.query.debug === '1' && process.env.VERCEL_ENV === 'preview') return res.json({ partner, subid, to, target });
  return res.redirect(302, target);
}

export default async function handler(req, res) {
  if (req.method === 'GET' && req.query.p) return go(req, res);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).end();

  const { urls } = req.body;
  if (!urls?.length) return res.status(400).json({ error: 'urls array required' });

  try {
    const response = await fetch('https://api.travelpayouts.com/links/v1/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Access-Token': TOKEN,
      },
      body: JSON.stringify({
        trs: Number(TRS),
        marker: Number(MARKER),
        shorten: true,
        links: urls.slice(0, 10).map(url => ({ url })),
      }),
    });

    const data = await response.json();

    if (data.code === 'success') {
      const converted = data.result.links.map(l => ({
        original: l.url,
        affiliate: l.code === 'success' ? l.partner_url : l.url,
        success: l.code === 'success',
        // Why a link was refused (for example: the programme is not joined yet).
        ...(l.code === 'success' ? {} : { reason: l.message || l.code }),
      }));
      return res.json({ success: true, links: converted });
    }

    return res.json({ success: false, error: data });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
