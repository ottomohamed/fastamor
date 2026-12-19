// Speech for the assistant, through Vercel AI Gateway (no key of our own: the deployment's
// OIDC token signs in). GET says whether it can be used; POST turns speech into text
// ({ audio, mediaType } -> { text, lang }) or text into speech ({ text, lang } -> { audio }).
// While the gateway has no credit, the page uses the speech built into the browser.
import { applyCors, rateLimited } from './_lib/guard.js';

const GATEWAY = 'https://ai-gateway.vercel.sh';
const HEAR = 'openai/gpt-transcribe';
const SAY = 'google/gemini-3.8-flash-lite-tts';
const MAX_AUDIO = 2_000_000; // base64 characters, about a minute of speech
const MAX_TEXT = 700;

let credit = { at: 0, ok: false };
async function hasCredit(headers) {
  if (Date.now() - credit.at < 600_000) return credit.ok;
  const r = await fetch(`${GATEWAY}/v1/credits`, { headers }).then(x => (x.ok ? x.json() : {})).catch(() => ({}));
  credit = { at: Date.now(), ok: Number(r.balance) > 0.05 };
  return credit.ok;
}

async function call(kind, model, headers, body) {
  const r = await fetch(`${GATEWAY}/v4/ai/${kind}-model`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json', 'ai-gateway-protocol-version': '0.0.1', [`ai-${kind}-model-specification-version`]: '4', 'ai-model-id': model },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20_000),
  });
  const j = await r.json().catch(() => ({}));
  if (r.ok) return j;
  console.error('[voice]', kind, r.status, j?.error?.type);
  if (r.status === 402 || r.status === 403) credit = { at: Date.now(), ok: false };
  return null;
}

export default async function handler(req, res) {
  if (applyCors(req, res, 'GET, POST, OPTIONS')) return;
  const token = req.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN;
  const headers = { Authorization: `Bearer ${token}` };
  if (req.method === 'GET') {
    const ready = !!token && (await hasCredit(headers));
    res.setHeader('Cache-Control', 's-maxage=600');
    return res.status(200).json({ ready });
  }
  if (req.method !== 'POST') return res.status(405).end();
  if (rateLimited(req, { limit: 20, windowMs: 60_000 })) return res.status(429).json({ error: 'Too many requests' });
  if (!token || !(await hasCredit(headers))) return res.status(503).json({ error: 'Speech not available' });
  try {
    const { audio, mediaType, text, lang } = req.body || {};
    if (typeof audio === 'string') {
      if (!audio || audio.length > MAX_AUDIO || !/^audio\/(webm|mp4|ogg|wav|mpeg)$/.test(mediaType)) return res.status(400).json({ error: 'Bad audio' });
      const j = await call('transcription', HEAR, headers, { audio, mediaType });
      return j ? res.status(200).json({ text: String(j.text || '').trim(), lang: String(j.language || '').slice(0, 2).toLowerCase() }) : res.status(502).json({ error: 'Not understood' });
    }
    const say = typeof text === 'string' ? text.trim().slice(0, MAX_TEXT) : '';
    if (!say) return res.status(400).json({ error: 'Nothing to say' });
    const j = await call('speech', SAY, headers, { text: say, outputFormat: 'mp3', ...(/^[a-z]{2,3}$/.test(lang) ? { language: lang } : {}) });
    if (!j?.audio) return res.status(502).json({ error: 'No speech' });
    const wav = Buffer.from(j.audio.slice(0, 8), 'base64').subarray(0, 4).toString() === 'RIFF';
    return res.status(200).json({ audio: j.audio, mediaType: wav ? 'audio/wav' : 'audio/mpeg' });
  } catch (e) {
    console.error('[voice] error', e?.name);
    return res.status(502).json({ error: 'Speech error' });
  }
}
