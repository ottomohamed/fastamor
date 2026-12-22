// Partner links (/go/...) only lead to the partner after Vercel BotID has checked the visitor.
// A robot running a real browser clicked our partner links from many countries in December 2026;
// every click counted in the Travelpayouts reports. Now a click asks /api/go (protected by BotID)
// for the partner address, and only then the visitor is sent on.
import { initBotId } from 'botid/client/core';

const GO = '/api/go';

export function initPartnerLinks() {
  initBotId({ protect: [{ path: GO, method: 'POST' }] });

  // Every <a href="/go/..."> on any page, whatever rendered it.
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0) return;
    const a = (e.target as Element | null)?.closest?.('a[href^="/go/"]') as HTMLAnchorElement | null;
    if (!a) return;
    e.preventDefault();
    const newTab = a.target === '_blank' || e.ctrlKey || e.metaKey || e.shiftKey;
    openPartner(a.getAttribute('href') || '', newTab);
  }, true);

  // The /go/ address opened by itself (new tab, typed, shared): check, then go on in this tab.
  if (location.pathname.startsWith('/go/')) openPartner(location.pathname + location.search, false, true);
}

/** Asks the server for the partner address of a /go/ link and opens it. */
export async function openPartner(href: string, newTab: boolean, replace = false) {
  // A tab opened inside the click is allowed; one opened after the answer would be blocked.
  const tab = newTab ? window.open('about:blank', '_blank') : null;
  try {
    const r = await fetch(GO, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ href }) });
    const j = r.ok ? await r.json() : null;
    if (!j?.url) throw new Error(String(r.status));
    if (tab) { tab.opener = null; tab.location.replace(j.url); }
    else if (replace) location.replace(j.url);
    else location.assign(j.url);
  } catch {
    tab?.close();
    if (replace) document.body.textContent = 'Fastamor: this partner link could not be opened. Please go back and try again.';
  }
}
