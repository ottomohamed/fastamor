// api/car-page.js — "Fastamor Car": car rental comparison hub.
//   /car (English), /ar/car, /fr/car, /es/car, /de/car
//   ?to=<place, reader's language>&q=<place, English>&c=<country>&a=<IATA> puts that place's offers on top.
// Server-rendered static page; the rental search forms are Travelpayouts widgets
// (each one renders itself where its <script> tag is placed).
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { LANGS, isLang, urlFor } from './_lib/i18n.js';
import { getRoutes, routeLangs } from './route-page.js';
import { staticShell } from './_lib/static-shell.js';
import { T, go, mapSearch, carPage } from './_lib/answer-links.js';

const SITE = 'https://www.fastamor.com';
const IMAGE = 'https://www.fastamor.com/media/6172d55e66bb86428408.png';
const TRS = process.env.TRAVELPAYOUTS_TRS || '514622';
const MARKER = process.env.TRAVELPAYOUTS_MARKER || process.env.TP_MARKER || '709105';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let contentCache = null;
async function getContent() {
  if (contentCache) return contentCache;
  return (contentCache = JSON.parse(await readFile(path.join(process.cwd(), 'api/_data/car.json'), 'utf8')));
}
let templateCache = null;
async function getTemplate(req) {
  if (templateCache) return templateCache;
  try {
    const mod = await import('./_lib/template.generated.js');
    if (mod.default) return (templateCache = staticShell(mod.default));
  } catch {}
  const r = await fetch(`https://${req.headers.host}/app.html`);
  return (templateCache = staticShell(await r.text()));
}

// Travelpayouts widgets (campaign_id / promo_id from the account's widget builder).
const WL = { en: 'en', ar: 'ar', fr: 'fr', es: 'es', de: 'de' };
const BRAND = { bg: '%2314204A', button: '%23F2A93B' };
const WIDGETS = {
  economy: l => ({ campaign_id: 10, promo_id: 4480, locale: WL[l], powered_by: 'false', border_radius: 12, plain: 'true', show_logo: 'true',
    color_background: BRAND.bg, color_button: BRAND.button, color_text: '%23ffffff', color_input_text: '%23000000', color_button_text: '%2314204A' }),
  qeeq: l => ({ campaign_id: 172, promo_id: 4850, locale: WL[l], powered_by: 'false' }),
  autoeurope: l => ({ campaign_id: 143, promo_id: 4362, locale: WL[l], powered_by: 'false', border_radius: 12, plain: 'true', show_logo: 'true',
    color_background: BRAND.bg, color_button: BRAND.button }),
  getrentacar: l => ({ campaign_id: 222, promo_id: 8813, locale: l === 'en' ? 'en-US' : WL[l], powered_by: 'false' }),
  localrent: l => ({ campaign_id: 87, promo_id: 4322, lang: WL[l], powered_by: 'false', width: 100, background: 'light', logo: 'true', header: 'true', border: 'true', footer: 'true' }),
  bikes: l => ({ campaign_id: 57, promo_id: 5472, locale: WL[l], powered_by: 'false', border_radius: 12, plain: 'true', color_background: '%23ffffff', color_button: '%233550C8' }),
};
function widget(key, lang) {
  const p = WIDGETS[key](lang);
  // Colour values are already URL-encoded (%23 = #); keep them as-is.
  // SubID in shmarker ("709105.<subid>") attributes bookings to this tab.
  const qs = [`trs=${TRS}`, `shmarker=${MARKER}.car_${key}_${lang}`, ...Object.entries(p).map(([k, v]) => `${k}=${v}`)].join('&');
  return `<script async src="https://tpemd.com/content?${qs}" charset="utf-8"></script>`;
}

const CSS = `<style>
body{margin:0}.fc{font-family:Cairo,system-ui,sans-serif;color:#14204A;line-height:1.65}
.fc-hero{background:#14204A;color:#fff;padding:52px 20px 120px}
.fc-wrap{max-width:1040px;margin:0 auto}
.fc nav a{color:#c9d3ff;text-decoration:none;font-weight:700;margin-inline-end:14px;font-size:14px}
.fc-brand{display:flex;align-items:baseline;gap:12px;margin:26px 0 8px}
.fc-brand h1{font-size:clamp(2.6rem,7vw,4.8rem);line-height:1;margin:0;font-weight:800;letter-spacing:-.02em}
.fc-plate{display:inline-block;background:#F2A93B;color:#14204A;font-weight:800;border-radius:8px;padding:2px 10px;font-size:14px;transform:translateY(-6px)}
.fc-lead{max-width:640px;font-size:18px;color:rgba(255,255,255,.8);margin:12px 0 0}
.fc-main{max-width:1040px;margin:-84px auto 0;padding:0 20px 72px}
.fc-card{background:#fff;border-radius:22px;box-shadow:0 30px 80px -30px rgba(20,32,74,.45);padding:22px}
.fc-card h2{margin:0 0 4px;font-size:22px;font-weight:800}.fc-note{color:#5b6488;font-size:14px;margin:0 0 16px}
.fc-brand h1.fc-place{font-size:clamp(1.9rem,5vw,3.4rem);line-height:1.15}.fc-first{margin-bottom:18px}
.fc-offers{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:12px;margin-top:14px}
.fc-offer{display:flex;align-items:center;gap:14px;border:1.5px solid #E1E4F0;border-radius:16px;padding:16px;color:#14204A;text-decoration:none;transition:border-color .18s}.fc-offer:hover{border-color:#3550C8}.fc-offer:first-child{background:#14204A;border-color:#14204A;color:#fff}
.fc-offer strong{display:block;font-size:17px;line-height:1.4}.fc-offer small{display:block;font-size:14px;color:#5b6488;line-height:1.5}.fc-offer:first-child small{color:#c9d3ff}
.fc-ic{flex:none;display:grid;place-items:center;width:48px;height:48px;border-radius:13px;background:#EEF0F8;color:#3550C8}.fc-offer:first-child .fc-ic{background:#F2A93B;color:#14204A}
.fc-tabs{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 16px}
.fc-tabs button{border:1.5px solid #E1E4F0;background:#fff;color:#14204A;border-radius:13px;min-height:44px;padding:0 16px;font:700 14px Cairo,system-ui,sans-serif;cursor:pointer;transition:background-color .18s,border-color .18s,color .18s}
.fc-tabs button:hover{border-color:#3550C8;color:#3550C8}
.fc-tabs button[aria-selected=true]{background:#14204A;border-color:#14204A;color:#fff}
.fc-tabs button:focus-visible{outline:3px solid #F2A93B;outline-offset:2px}
.fc-panel{min-height:400px}.fc-panel[hidden]{display:none}
.fc-sec{margin-top:52px}.fc-sec h2{font-size:24px;font-weight:800;margin:0 0 14px}
.fc-air{display:flex;flex-wrap:wrap;gap:8px;padding:0;margin:0;list-style:none}
.fc-air li{border:1px solid #E1E4F0;background:#fff;border-radius:10px;padding:8px 12px;font-weight:700;font-size:14px}
.fc-guide{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:22px 32px}
.fc-guide h3{margin:0 0 4px;font-size:17px;font-weight:800}.fc-guide p{margin:0;color:#353d5c}
.fc details{border-bottom:1px solid #E1E4F0;padding:12px 0}.fc summary{font-weight:800;cursor:pointer}
.fc details p{margin:8px 0 0;color:#353d5c}
.fc-ask{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;background:#EEF0F8;border-radius:18px;padding:22px}
.fc-ask p{margin:0;max-width:560px}.fc-btn{display:inline-flex;align-items:center;min-height:50px;box-sizing:border-box;font-weight:700;border-radius:16px;padding:0 22px;text-decoration:none;color:#fff;background:linear-gradient(#14204A,#14204A) padding-box,conic-gradient(from 210deg,#5B7CFF,#67D6F5 25%,#F2A93B 50%,#8B6CFF 75%,#5B7CFF) border-box;border:2px solid transparent;box-shadow:0 12px 28px -14px rgba(91,124,255,.9)}.fc-btn:active{transform:scale(.97)}
.fc a:focus-visible,.fc summary:focus-visible{outline:3px solid #F2A93B;outline-offset:2px}
.fc-links{display:flex;flex-wrap:wrap;gap:8px}.fc-links a{display:inline-flex;align-items:center;min-height:44px;border:1.5px solid #E1E4F0;border-radius:13px;padding:0 16px;color:#14204A;text-decoration:none;font-size:14px;font-weight:700;background:#fff;transition:border-color .18s,color .18s}.fc-links a:hover{border-color:#3550C8;color:#3550C8}
.fc-disc{font-size:13px;color:#6b7280;margin-top:36px}
</style>`;

// Localrent's widget is fixed to Georgia, so it comes last and is labelled as such.
const TAB_ORDER = ['economy', 'qeeq', 'autoeurope', 'getrentacar', 'bikes', 'localrent'];

const ISO = {};
for (let a = 65; a <= 90; a++) for (let b = 65; b <= 90; b++) {
  const code = String.fromCharCode(a, b), n = new Intl.DisplayNames(['en'], { type: 'region', fallback: 'none' }).of(code);
  if (n) ISO[n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-')] ??= code;
}
const isoOf = c => ISO[c] || { uae: 'AE', uk: 'GB', usa: 'US', turkey: 'TR', czechia: 'CZ', 'czech-republic': 'CZ' }[c];

const PLACE = {
  en: { h1: 'Car hire:', lead: p => `Start with the offers for ${p}, then compare the same dates on two or three other sites.`, offers: 'Offers', other: 'Compare on other sites', note: p => `Enter “${p}” as the pick-up place and choose your dates.` },
  ar: { h1: 'كراء سيارة:', lead: p => `ابدأ بعروض ${p}، ثم قارن التواريخ نفسها في موقعين أو ثلاثة.`, offers: 'العروض', other: 'قارن في مواقع أخرى', note: p => `اكتب «${p}» في مكان الاستلام واختر تواريخك.` },
  fr: { h1: 'Location de voiture :', lead: p => `Commencez par les offres pour ${p}, puis comparez les mêmes dates sur deux ou trois autres sites.`, offers: 'Offres', other: 'Comparer sur d’autres sites', note: p => `Indiquez « ${p} » comme lieu de prise en charge et choisissez vos dates.` },
  es: { h1: 'Alquiler de coche:', lead: p => `Empieza por las ofertas de ${p} y compara las mismas fechas en dos o tres sitios más.`, offers: 'Ofertas', other: 'Compara en otros sitios', note: p => `Escribe «${p}» como lugar de recogida y elige tus fechas.` },
  de: { h1: 'Mietwagen:', lead: p => `Sieh dir zuerst die Angebote für ${p} an und vergleiche dann dieselben Daten auf zwei oder drei weiteren Portalen.`, offers: 'Angebote', other: 'Auf anderen Portalen vergleichen', note: p => `Gib „${p}“ als Abholort ein und wähle deine Daten.` },
};
const clean = v => (typeof v === 'string' ? v : '').replace(/[^\p{L}\p{M}\p{N} ,'’()-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
function getPlace(query) {
  const q = clean(query.q), to = clean(query.to) || q;
  if (!to) return null;
  return { to, q: q || to, c: /^[a-z-]{2,40}$/.test(query.c || '') ? query.c : '', a: /^[a-z]{3}$/.test(query.a || '') ? query.a : '' };
}
const placeCard = (icon, title, desc, href) => `<a class="fc-offer" href="${esc(href)}" target="_blank" rel="nofollow sponsored noopener"><span class="fc-ic">${icon}</span><span><strong>${esc(title)}</strong><small>${esc(desc)}</small></span></a>`;
const SVG = d => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const CAR_ICON = SVG('<path d="M5 17H3v-5l2-5h12l3 5h1v5h-2"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/><path d="M9.5 17h5M4 12h16"/>');
const PIN_ICON = SVG('<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>');

async function render(lang, template, place) {
  const all = await getContent();
  const c = all[lang];
  const p = '/car';
  const url = SITE + urlFor(p, lang);
  // Only routes that have a page in this language (the others would redirect to English).
  const routes = Object.entries(await getRoutes()).filter(([, r]) => routeLangs(r).includes(lang)).slice(0, 8);
  const name = (r, end) => r[`${end}Name`][lang] || r[`${end}Name`].en;

  const t = T[lang], pc = PLACE[lang];
  let offers = '';
  if (place) {
    const page = carPage(place.c, place.a);
    let country = '';
    if (page && !page.exact) {
      // The partner page covers the whole country: say so on the button.
      const code = isoOf(place.c);
      country = code ? new Intl.DisplayNames([lang], { type: 'region' }).of(code) : '';
    }
    const deal = page && placeCard(CAR_ICON, `${t.nCar}: ${page.exact ? place.to : country || place.to}`, t.carDeal, go('economybookings', 'carpage', lang, `https://www.economybookings.com/car-rental/${page.path}`));
    const map = placeCard(PIN_ICON, `${t.nCarMap}: ${place.to}`, t.carMap, mapSearch(`car rental ${place.q}`, lang));
    offers = `<section class="fc-card fc-first" aria-labelledby="off"><h2 id="off">${esc(pc.offers)}: ${esc(place.to)}</h2><div class="fc-offers">${(page?.exact ? [deal, map] : [map, deal]).filter(Boolean).join('')}</div></section>`;
  }
  const keep = () => {
    if (!place) return '';
    const q = new URLSearchParams({ to: place.q, q: place.q, ...(place.c ? { c: place.c } : {}), ...(place.a ? { a: place.a } : {}) });
    return `?${q}`;
  };

  // With a place, EconomyBookings already has its button above: start with another site.
  const order = place ? [...TAB_ORDER.filter(k => k !== 'economy'), 'economy'] : TAB_ORDER;
  const tabs =
    `<div class="fc-tabs" role="tablist">` +
    order.map((k, i) => `<button role="tab" id="t-${k}" aria-controls="p-${k}" aria-selected="${i === 0}" data-k="${k}">${esc(k === 'localrent' ? 'Localrent (GE)' : c.providers[k].split(':')[0])}</button>`).join('') +
    `</div>` +
    order.map((k, i) =>
      `<div class="fc-panel" role="tabpanel" id="p-${k}" aria-labelledby="t-${k}"${i === 0 ? '' : ' hidden'}>` +
      `<p class="fc-note">${esc(c.providers[k])}</p>` +
      // First panel loads immediately; the others load when their tab is opened.
      (i === 0 ? widget(k, lang) : `<template>${widget(k, lang)}</template>`) +
      `</div>`).join('');

  const tabScript = `<script>(function(){var b=document.querySelectorAll('.fc-tabs button');b.forEach(function(x){x.addEventListener('click',function(){b.forEach(function(y){y.setAttribute('aria-selected',y===x);document.getElementById('p-'+y.dataset.k).hidden=y!==x});var p=document.getElementById('p-'+x.dataset.k),t=p.querySelector('template');if(t){var s=document.createElement('script');var src=t.innerHTML.match(/src="([^"]+)"/);if(src){s.async=true;s.src=src[1].replace(/&amp;/g,'&');s.charset='utf-8';p.appendChild(s)}t.remove()}})})})();</script>`;

  const body =
    `<div class="fc">` +
    `<header class="fc-hero"><div class="fc-wrap"><nav><a href="${urlFor('/', lang)}">Fastamor</a><a href="${urlFor('/flights', lang)}">${esc(c.flights)}</a>` +
    LANGS.filter(l => l !== lang).map(l => `<a href="${esc(urlFor(p, l) + keep())}" hreflang="${l}">${l.toUpperCase()}</a>`).join('') + `</nav>` +
    `<div class="fc-brand">${place ? `<h1 class="fc-place">${esc(pc.h1)} ${esc(place.to)}</h1>` : `<h1>${esc(c.h1)}</h1>`}<span class="fc-plate">CAR</span></div><p class="fc-lead">${esc(place ? pc.lead(place.to) : c.lead)}</p></div></header>` +
    `<main class="fc-main">${offers}<section class="fc-card" aria-labelledby="cmp"><h2 id="cmp">${esc(place ? pc.other : c.compare)}</h2><p class="fc-note">${esc(place ? pc.note(lang === 'ar' ? place.q : place.to) : c.compareNote)}</p>${tabs}</section>` +
    `<section class="fc-sec"><h2>${esc(c.airportsTitle)}</h2><ul class="fc-air">${c.airports.map(a => `<li>${esc(a)}</li>`).join('')}</ul></section>` +
    `<section class="fc-sec"><h2>${esc(c.guideTitle)}</h2><div class="fc-guide">${c.guide.map(([h, t]) => `<div><h3>${esc(h)}</h3><p>${esc(t)}</p></div>`).join('')}</div></section>` +
    `<section class="fc-sec"><div class="fc-ask"><p><strong>${esc(c.assistant)}.</strong> ${esc(c.assistantText)}</p><a class="fc-btn" href="${urlFor('/', lang)}">${esc(c.assistant)}</a></div></section>` +
    `<section class="fc-sec"><h2>${{ en: 'FAQ', ar: 'الأسئلة الشائعة', fr: 'Questions fréquentes', es: 'Preguntas frecuentes', de: 'Häufige Fragen' }[lang]}</h2>${c.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>` +
    `<section class="fc-sec"><h2>${esc(c.flights)}</h2><div class="fc-links">${routes.map(([s, r]) => `<a href="${urlFor(`/flights/${s}`, lang)}">${esc(name(r, 'origin'))} ${lang === 'ar' ? '←' : '→'} ${esc(name(r, 'destination'))}</a>`).join('')}</div></section>` +
    `<p class="fc-disc">${esc(c.disclosure)}</p></main></div>` + tabScript;

  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: lang,
      mainEntity: c.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Fastamor', item: SITE + urlFor('/', lang) },
      { '@type': 'ListItem', position: 2, name: 'Fastamor Car', item: url } ] },
  ];
  const head = [
    `<title>${esc(place ? `${pc.h1} ${place.to} | Fastamor Car` : c.title)}</title>`,
    // Place versions are for visitors, not for Google: the main page is the one to index.
    ...(place ? ['<meta name="robots" content="noindex, follow" />'] : []),
    `<meta name="description" content="${esc(c.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    ...LANGS.map(l => `<link rel="alternate" hreflang="${l}" href="${SITE + urlFor(p, l)}" />`),
    `<link rel="alternate" hreflang="x-default" href="${SITE + p}" />`,
    `<meta property="og:title" content="${esc(c.title)}" />`,
    `<meta property="og:description" content="${esc(c.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:image" content="${IMAGE}" />`,
    ...jsonLd.map(j => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`),
    CSS,
  ].join('\n    ');

  return template
    .replace(/<html lang="[^"]*"/, `<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}"`)
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta name="description"[^>]*>/, '')
    .replace(/<meta property="og:(title|description|type|image)"[^>]*>/g, '')
    .replace(/<link rel="alternate" hreflang="x-default"[^>]*>/, '')
    .replace('</head>', `    ${head}\n  </head>`)
    .replace('<body class="bg-[#FFFDF7] m-0 p-0">', '<body class="m-0 p-0" style="background:#F7F8FC">')
    .replace('<div id="root"></div>', `<div id="root" data-static="1">${body}</div>`);
}

export default async function handler(req, res) {
  const lang = isLang(req.query.lang) ? req.query.lang : 'en';
  try {
    const template = await getTemplate(req);
    const html = await render(lang, template, getPlace(req.query));
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400, stale-if-error=604800');
    return res.status(200).send(html);
  } catch (e) {
    console.error('[car-page]', e);
    return res.status(500).send('Error');
  }
}
