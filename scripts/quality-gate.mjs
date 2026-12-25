#!/usr/bin/env node
// Quality gate for Fastamor articles: mechanical checks that catch the pages Google
// tends to leave out ("Crawled - currently not indexed": thin, duplicate, templated or
// unhelpful pages). The independent quality agent (docs/quality-agent.md) runs this first,
// then judges the content itself. An article is published only if this script says PASS
// AND the agent accepts it.
//
// Usage: node scripts/quality-gate.mjs article.json [--existing existing.json] [--langs en,ar,fr,es,de]
//   article.json : { slug, featured_image, title_en, excerpt_en, body_en, title_ar, ... }
//   existing.json: [{ slug, title_en, body_en }, ...] published articles (from execute_sql),
//                  used for the duplicate check. Without it the duplicate check is skipped (WARN).
// Exit code 0 = PASS, 1 = FAIL, 2 = bad input. Prints a JSON report.
import { readFileSync } from 'node:fs';

const args = process.argv.slice(2);
if (!args[0]) { console.error('usage: quality-gate.mjs article.json [--existing existing.json] [--langs en,ar]'); process.exit(2); }
const opt = (k) => { const i = args.indexOf(k); return i > 0 ? args[i + 1] : null; };
const art = JSON.parse(readFileSync(args[0], 'utf8'));
const existing = opt('--existing') ? JSON.parse(readFileSync(opt('--existing'), 'utf8')) : null;
const LANGS = (opt('--langs') || 'en,ar,fr,es,de').split(',').filter(l => art[`body_${l}`]);

const fails = [], warns = [], info = {};
const fail = (m) => fails.push(m), warn = (m) => warns.push(m);

const text = (h) => String(h || '').replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&amp;|&quot;|&#39;/g, ' ').replace(/\s+/g, ' ').trim();
const words = (t) => (t.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || []);
const count = (h, re) => (String(h || '').match(re) || []).length;
const links = (h) => [...String(h || '').matchAll(/<a\b[^>]*href=["']([^"']+)["']/gi)].map(m => m[1]);
const isInternal = (u) => u.startsWith('/') || /^https?:\/\/(www\.)?fastamor\.com/i.test(u);
const isCredit = (u) => /wikimedia\.org|wikipedia\.org\/wiki\/File:|creativecommons\.org|unsplash\.com|pexels\.com/i.test(u);
const isAffiliate = (u) => /^\/go\/|tpx\.gr|tp\.st|travelpayouts|aviasales\.|\/api\/affiliate/i.test(u);

// Phrases that read as generic or machine-made, and leftovers that must never ship.
const BANNED = [
  /\bas an ai\b/i, /\blorem ipsum\b/i, /\bTODO\b/, /\bTBD\b/, /\[(insert|link|source|image)[^\]]*\]/i, /\{\{.*?\}\}/,
  /\bin today'?s fast[- ]paced world\b/i, /\bdelve into\b/i, /\bit is (important|worth) (to note|noting)\b/i,
  /\bin conclusion\b/i, /\bwhether you'?re a seasoned\b/i, /\bunlock the secrets\b/i, /\bhidden gem(s)?\b/i,
  /\bnestled (in|between)\b/i, /\ba testament to\b/i, /\btapestry\b/i, /\bembark on (a|your) journey\b/i,
  /\bbreathtaking\b/i, /\bmust-see\b.*\bmust-see\b/i, /\bultimate guide\b/i,
  /—/, // owner's house style: no em dashes
];

const en = art.body_en ? text(art.body_en) : '';
const enWords = words(en).length;
info.words = {};

// Main language: English if present, else the first language given.
const main = LANGS.includes('en') ? 'en' : LANGS[0];
if (!main) { console.error('no body_xx field found'); process.exit(2); }
const mainText = text(art[`body_${main}`]);
const mainWords = words(mainText).length;

if (!art.featured_image) fail('No featured image.');
if (!art.slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(art.slug) || art.slug.length > 70) fail(`Slug missing or not short kebab-case: "${art.slug}".`);

for (const l of LANGS) {
  const body = art[`body_${l}`] || '', title = String(art[`title_${l}`] || ''), ex = String(art[`excerpt_${l}`] || '');
  const t = text(body), w = words(t).length;
  info.words[l] = w;
  const tag = `[${l}]`;
  // Thin content
  if (l === main) {
    if (w < 800) fail(`${tag} Body has ${w} words: under 800 is thin for a guide (target 1,200-1,800).`);
    else if (w < 1100) warn(`${tag} Body has ${w} words: a bit short for a full guide (target 1,200-1,800).`);
  } else if (main && t.length < text(art[`body_${main}`]).length * 0.7) {
    fail(`${tag} Body is under 70% of the ${main} length (${t.length} vs ${mainText.length} characters): probably a partial translation.`);
  }
  // Structure
  const h2 = count(body, /<h2\b/gi), h3 = count(body, /<h3\b/gi), tables = count(body, /<table\b/gi), lists = count(body, /<(ul|ol)\b/gi);
  if (h2 < 4) fail(`${tag} Only ${h2} <h2> sections (need 4+ for a scannable guide).`);
  if (tables + lists < 2) fail(`${tag} Needs at least 2 tables or lists (found ${tables} tables, ${lists} lists).`);
  if (h3 < 3) warn(`${tag} Fewer than 3 <h3> (an FAQ with 4-5 questions is expected).`);
  const paras = [...body.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(m => words(text(m[1])).length);
  if (paras.some(n => n > 140)) warn(`${tag} A paragraph is over 140 words: split it.`);
  // Links
  const ls = links(body), ext = ls.filter(u => /^https?:/i.test(u) && !isInternal(u) && !isAffiliate(u) && !isCredit(u)), int = ls.filter(u => isInternal(u) && !isAffiliate(u)), aff = ls.filter(isAffiliate);
  if (ext.length < 3) fail(`${tag} Only ${ext.length} external source links (need 3+ official or primary sources).`);
  if (int.length < 2) fail(`${tag} Only ${int.length} internal links to other Fastamor pages (need 2+).`);
  if (aff.length > Math.max(3, Math.floor(w / 200))) fail(`${tag} ${aff.length} partner links for ${w} words: too many, reads as a thin affiliate page (max 1 per 200 words).`);
  if (aff.length > 0 && !/(partner|affiliate|commission|عمولة|شريك|شركاء|partenaire|socio|comisión|Partner|Provision|Werbung)/i.test(t)) fail(`${tag} Partner links without a disclosure sentence.`);
  // Images
  for (const m of body.matchAll(/<img\b[^>]*>/gi)) if (!/\balt=["'][^"']{4,}["']/i.test(m[0])) fail(`${tag} An image has no descriptive alt text.`);
  // Title and excerpt
  if (title.length < 20 || title.length > 65) fail(`${tag} Title is ${title.length} characters (20-65): "${title}".`);
  if (ex.length < 100 || ex.length > 165) fail(`${tag} Excerpt is ${ex.length} characters (100-165).`);
  if (/fastamor/i.test(title)) warn(`${tag} Title contains "Fastamor".`);
  // Generic or leftover text
  for (const re of BANNED) if (re.test(body) || re.test(title)) (re.source === '—' ? warn : fail)(`${tag} Contains "${(body.match(re) || title.match(re) || [re.source])[0]}" (generic, machine-made or leftover text).`);
  // Keyword stuffing: the same 3-word phrase repeated too often
  const ws = words(t.toLowerCase());
  const tri = new Map();
  for (let i = 0; i + 2 < ws.length; i++) { const k = ws.slice(i, i + 3).join(' '); tri.set(k, (tri.get(k) || 0) + 1); }
  const top = [...tri.entries()].sort((a, b) => b[1] - a[1])[0];
  if (top && top[1] > Math.max(8, w / 120)) warn(`${tag} The phrase "${top[0]}" appears ${top[1]} times: possible keyword stuffing.`);
  // Outdated years
  const yr = new Date().getUTCFullYear();
  const old = [...new Set((t.match(/\b20(1\d|2\d)\b/g) || []).map(Number).filter(y => y < yr - 1))];
  if (old.length) warn(`${tag} Mentions ${old.join(', ')}: check these are history, not outdated prices or rules.`);
}

// Same structure across languages (a translation that drops sections is thin in that language)
if (LANGS.length > 1) {
  const sig = (l) => ['h2', 'h3', 'table'].map(tg => count(art[`body_${l}`], new RegExp(`<${tg}\\b`, 'gi'))).join('/');
  const ref = sig(main);
  for (const l of LANGS) if (sig(l) !== ref) warn(`[${l}] Structure h2/h3/table is ${sig(l)}, ${main} has ${ref}.`);
}

// Duplicate check against published articles
const shingles = (t) => { const w = words(t.toLowerCase()); const s = new Set(); for (let i = 0; i + 4 < w.length; i++) s.add(w.slice(i, i + 5).join(' ')); return s; };
const jac = (a, b) => { let n = 0; for (const x of a) if (b.has(x)) n++; return n / Math.max(1, Math.min(a.size, b.size)); };
const titleWords = (s) => new Set(words(String(s || '').toLowerCase()).filter(x => x.length > 3));
if (existing && main === 'en') {
  const me = shingles(en), mt = titleWords(art.title_en);
  let worst = { slug: null, body: 0, title: 0 };
  for (const e of existing) {
    if (!e || e.slug === art.slug) continue;
    const b = e.body_en ? jac(me, shingles(text(e.body_en))) : 0;
    const et = titleWords(e.title_en); let n = 0; for (const x of mt) if (et.has(x)) n++;
    const tt = n / Math.max(1, Math.min(mt.size, et.size));
    if (b > worst.body) worst = { slug: e.slug, body: b, title: worst.title };
    if (tt >= 0.75) warn(`Title is very close to the existing article "${e.slug}": make sure the topic and search intent are really different.`);
  }
  info.closest = worst;
  if (worst.body > 0.2) fail(`Body shares ${(worst.body * 100).toFixed(0)}% of its 5-word phrases with "${worst.slug}": duplicate content.`);
  else if (worst.body > 0.08) warn(`Body shares ${(worst.body * 100).toFixed(0)}% of its phrases with "${worst.slug}".`);
} else if (!existing) warn('Duplicate check skipped: pass --existing with the published articles.');

const verdict = fails.length ? 'FAIL' : 'PASS';
console.log(JSON.stringify({ verdict, slug: art.slug, languages: LANGS, fails, warns, info }, null, 2));
process.exit(fails.length ? 1 : 0);
