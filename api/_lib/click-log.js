// Saves every partner-link click (people and blocked robots) in Supabase, table partner_clicks,
// so the owner can see which article and which partner each click came from.
// The table can't be read or written with the public key: rows go in only through the
// function log_partner_click, which checks PARTNER_CLICK_TOKEN (its hash is kept in private.app_secrets).
// A failure here never stops the visitor from reaching the partner.

export async function logPartnerClick(req, { partner, sub, bot, reason }) {
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_KEY;
  const token = process.env.PARTNER_CLICK_TOKEN;
  if (!url || !key || !token) return;
  let page = null;
  try { page = new URL(String(req.headers.referer || '')).pathname; } catch {}
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 1500);
  try {
    await fetch(`${url}/rest/v1/rpc/log_partner_click`, {
      method: 'POST',
      signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', apikey: key, Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        p_token: token,
        p_partner: partner,
        p_sub: sub || null,
        p_page: page,
        p_country: req.headers['x-vercel-ip-country'] || null,
        p_bot: !!bot,
        p_reason: reason || null,
      }),
    });
  } catch (e) {
    console.log(`click-log failed ${e?.name || e}`);
  } finally {
    clearTimeout(timer);
  }
}
