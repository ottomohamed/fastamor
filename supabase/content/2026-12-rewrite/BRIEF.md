# Rewrite brief: Fastamor (Dec 2026)

Fastamor (www.fastamor.com) is a worldwide travel magazine with an AI assistant. Today is 18 December 2026. The pages listed in your assignment are too thin to be useful (some are 200 words of adjectives). Rewrite each one from scratch as a page a traveller can really use, in four languages: en, ar, fr, es.
Do not touch git, the database, browsers or any other file. Do not spawn other agents.

Existing text: `src/<slug>.json` (articles) or `src/<slug>.dest.json` (destinations), in this folder. Use it for topic and images only. Do not trust its facts. For the level we want, look at one good article first: `curl -s https://www.fastamor.com/article/venice-nice-carnival-2027`.

## Facts come first
- Check with WebSearch/WebFetch every fact that can change or be wrong: dates, prices, opening days, ticket rules, entry rules, transport, whether a place is still open. Prefer official sites (tourism boards, the attraction itself, governments, operators).
- Budget: at most 8 web calls per article, at most 3 per destination. Batch searches. If a fact cannot be confirmed, leave it out. Never invent prices, dates, airlines, times, quotes, statistics, names.
- Give prices and rules with their moment ("in December 2026", "for 2027") and tell the reader to check the official site when they change often. Visa rules: explain by system, never promise entry.
- Write in your own words. Never copy or closely paraphrase a source.
- Do not pretend personal experience ("we visited", "our team tested").

## Articles: what to write
- English 1,300 to 1,700 words. Other languages: the same content and structure, naturally written, not literal (Arabic may be about 15% fewer words).
- Open with the direct answer to the reader's question in 2 or 3 sentences, then a short "in brief" list. Then practical sections with `<h2>`/`<h3>`: what, when, where, how to get there, how much, how to book, common mistakes. At least one useful `<table>` (max 4 columns). End with an FAQ (`<h2>`, then 4 or 5 `<h3>` questions with `<p>` answers) and one closing sentence inviting the reader to ask the Fastamor AI assistant (it finds flights and links to partners; it does not book).
- Keep 2 to 4 of the images listed in the source JSON, as `<img src="..." alt="..." loading="lazy">` alone between blocks. Some are illustrations, so the alt says what is shown and never presents it as a photo of a specific real event.
- 4 to 7 internal links, only to paths in `src/internal_paths.txt`, with the language prefix: `/article/x` in en, `/ar/article/x`, `/fr/...`, `/es/...`.
- 2 to 5 links to official external sites, `<a href="https://...">`, for things the reader must check or book.

## Destinations: what to write
- English 450 to 650 words, same content in the others. Sections: a 2-sentence opening, what to see (concrete, with why), how many days, when to go, getting there and around, one practical or money tip, what to eat, common mistake. 2 or 3 `<h2>` minimum plus a list. No images, no table, no FAQ, 2 or 3 internal links, 0 to 2 official external links.
- Stay useful for travellers from anywhere in the world.
- Dakhla: strictly practical and neutral, no politics.

## Languages
- Each version must read as if written by a native travel editor. en: plain British English. fr: standard international, "vous". es: "tú", neutral for Spain and Latin America. ar: clear modern standard Arabic, Western digits (2027, 45), Latin names in brackets where the traveller needs them on signs.
- Short sentences and paragraphs. No hype ("breathtaking", "hidden gem", "must-see", "joyau caché", "imprescindible" as filler, "ساحر" as filler). No em dash or en dash used as a dash (— –) in any language, no emoji, no exclamation marks.
- Geography names: usual form in each language.

## Output format
Articles: `articles/<slug>/<lang>.html`
    line 1: title (max 60 characters, says what the page answers, no "Fastamor")
    line 2: excerpt (110 to 155 characters, plain text)
    line 3: empty
    line 4 on: body HTML
Destinations: `destinations/<slug>/<lang>.html`
    line 1: name (short: just the place, e.g. "Marrakech")
    line 2: country (if the destination is itself a country, the same name again)
    line 3: best time to visit (max 60 characters)
    line 4: empty
    line 5 on: body HTML (its first paragraph is also the Google description, so make it 110 to 160 characters)
Allowed tags only: p h2 h3 ul ol li strong em table thead tbody tr th td a img br. No attributes except href, src, alt, loading. No wrapper div, no h1.

## Before finishing
Run `python3 check.py <slug> [<slug>...]` in this folder and fix everything it reports. Then reread each Arabic, French and Spanish file once for naturalness and for facts that differ from the English.
Reply in under 200 words: one line per slug, plus any fact you are less than sure of and the sources behind prices and dates. The files are the deliverable.
