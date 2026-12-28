// POST /api/go {href: "/go/<partner>?s=..."} -> {url}: the partner address, only for visitors that
// pass Vercel BotID (the page's script sends the BotID headers; see src/lib/partner-click.ts).
import { checkBotId } from 'botid/server';
import { resolvePartner, visitor } from './affiliate.js';
import { logPartnerClick } from './_lib/click-log.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'POST') return res.status(405).end();
  const country = req.headers['x-vercel-ip-country'] || '-';
  let href = '';
  try { href = String((typeof req.body === 'string' ? JSON.parse(req.body) : req.body)?.href || ''); } catch {}
  let u;
  try { u = new URL(href, 'https://www.fastamor.com'); } catch { return res.status(400).end(); }
  const m = u.pathname.match(/^\/go\/([a-z0-9-]+)$/i);
  if (!m) return res.status(400).end();
  let bot = visitor(req.headers) === 'bot', why = 'ua';
  if (!bot) {
    try {
      const v = await checkBotId({ advancedOptions: { headers: req.headers } });
      bot = !!v.isBot; why = 'botid';
    } catch { bot = true; why = 'botid-error'; }
  }
  console.log(`go-check ${m[1]} bot=${bot} why=${why} country=${country}`);
  await logPartnerClick(req, { partner: m[1], sub: u.searchParams.get('s'), bot, reason: why });
  if (bot) return res.status(403).json({ error: 'Partner links are for people only.' });
  const r = await resolvePartner(m[1], u.searchParams.get('s'), u.searchParams.get('to'));
  if (!r) return res.status(404).end();
  return res.json({ url: r.target });
}
