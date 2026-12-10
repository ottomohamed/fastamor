# Translation brief: Fastamor articles into German (de)

Fastamor (www.fastamor.com) is a global AI travel assistant with a travel blog. German is a new language for the blog: German articles are served at `/de/article/<slug>`. Your job is to write the German version of published articles as SQL files. You have no database access and must not try to get any. Do not run git. Do not publish anything.

## Source

For each slug in your assignment, read:

    /home/claude/fastamor/supabase/content/2026-12-de/src/<slug>.json

It holds `{slug, category, title_en, excerpt_en, body_en}`. `body_en` is the exact HTML stored in the database. Translate from English.

For tone, read the existing German article first, it is the reference for style:

    /home/claude/fastamor/supabase/content/2026-12-de/marrakech-day-trips.sql

## Writing rules

### Natural German
- Write like a professional German travel editor (Reiseredakteur), native speaker. It must not read as a literal translation. Adapt idioms and sentence rhythm.
- Address the reader with **"du"** (informal), consistently, as in the reference article. Capitalisation of "du/dein" is lowercase.
- Standard German (Hochdeutsch) that works in Germany, Austria and Switzerland. Use "ß" (German standard), not Swiss spelling.
- Correct German typography: „Anführungszeichen" or plain quotes, decimal comma (2,5 Stunden), "ca." or "etwa" for approximations, currency as "100 EUR" or "100 €" consistently as the source does.
- Use the established German names for places: Marrakesch, Rom, Florenz, Venedig, Mailand, Neapel, Sizilien, Lissabon, Athen, Kreta, Vatikanstadt, Peking, Kairo, Dubai, Abu Dhabi, Nairobi, Mexiko-Stadt, etc.

### Audience
The audience is German-speaking travellers (Germany, Austria, Switzerland).
- "Getting there" sections: lead with connections from Germany, Austria and Switzerland (Frankfurt, München, Düsseldorf, Berlin, Hamburg, Wien, Zürich are the usual hubs) only where the source gives enough to say so without inventing facts. Otherwise generalise ("von vielen deutschen Flughäfen", "check current routes"). Never invent airlines, routes, flight times or prices.
- Visa and entry: German, Austrian and Swiss citizens are EU/Schengen (Switzerland is Schengen, not EU). Explain entry rules for that reader where the source gives the general rule, and always add "prüfe die aktuellen Regeln beim Auswärtigen Amt" (or the official site of the destination) instead of stating specifics you are not sure of. Do not invent visa rules.
- Content written for Arab or Muslim readers (halal food, mosques, prayer) can stay as useful information, but phrase it neutrally for a general audience; shorten it if it dominates a section.

### Facts
- Keep every fact. Never invent statistics, prices, airlines, routes, dates or laws.
- Keep approximate figures approximate.
- If something in the source looks wrong or outdated, soften it ("prüfe die aktuellen Regeln") rather than guess.

### HTML and structure
- Keep exactly the same HTML structure and tag types as the source: `<p>, <h2>, <h3>, <h4>, <ul>, <ol>, <li>, <strong>, <em>, <table>, <thead>, <tbody>, <tr>, <th>, <td>, <br>, <blockquote>`, plus `<a>` / `<img>` only if the source has them, copied with identical attributes (translate only `alt`).
- No scripts, no new links, no new inline styles. A few sources use decorative `<div style="...">` boxes: keep those exactly as in the source (same tags and attributes, translate only the text).
- Keep the FAQ section (translate it, adapting questions to German-speaking travellers).
- Keep the closing paragraph that invites the reader to plan with the Fastamor AI assistant ("KI-Reiseassistent von Fastamor"). It can help find flights from your city and plan an itinerary; never claim it books anything.
- Body length within about ±20% of the source (German runs longer; that is fine).

### Title and excerpt
- **Title:** at most 60 characters, natural for German search (e.g. "Italien Reiseführer: Rom, Florenz, Venedig und Sizilien"). Do not put "Fastamor" in the title.
- **Excerpt:** at most 155 characters, one or two sentences, no quotes.

### Style
- No hype words ("atemberaubend", "verstecktes Juwel", "ultimativ" unless in a proper name).
- No em dashes (—) and no en dashes used as dashes; use a colon, comma or a new sentence. A hyphen inside compound words or ranges like "3–5" written as "3 bis 5" is fine.
- Short paragraphs.

## Output

Write one file per slug:

    /home/claude/fastamor/supabase/content/2026-12-de/<slug>.sql

containing exactly:

    update articles set
      title_de = $t$<title>$t$,
      excerpt_de = $e$<excerpt>$e$,
      body_de = $b$<body html>$b$,
      updated_at = now()
    where slug = '<slug>' and status = 'published';

The text must not contain `$t$`, `$e$` or `$b$`.

## Self-check before finishing

Run this for your files and fix every problem it reports:

    python3 /home/claude/fastamor/supabase/content/2026-12-de/check_de.py <slug> [<slug> ...]

Then reply with one line per slug: slug, title, title length, body length vs source, and anything you softened or were unsure about. Keep the reply short; the files are the deliverable.
