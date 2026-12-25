# Fastamor quality agent (pre-publish gate)

Owner's rule (25 Dec 2026): no article is published on fastamor.com until an independent
quality agent has checked it, so Google Search Console does not drop it as thin, duplicate
or low-quality content ("Crawled - currently not indexed", "Duplicate without user-selected
canonical", soft 404).

An article is published only when BOTH pass:
1. `node scripts/quality-gate.mjs article.json --existing existing.json` prints `"verdict": "PASS"`.
2. The reviewer agent below returns `ACCEPTED`.
Otherwise fix and recheck, at most 3 rounds; still failing means `status='draft'` and a note to the owner.

## 1. Mechanical gate (scripts/quality-gate.mjs)

Fails (block publishing):
- Main-language body under 800 words (target 1,200-1,800); a translation under 70% of the main length.
- Fewer than 4 `<h2>`; fewer than 2 tables or lists.
- Fewer than 3 external source links (official or primary sources; photo credit and licence links do not count).
- Fewer than 2 internal links to other Fastamor pages.
- More than 1 partner (`/go/...`) link per 200 words (minimum allowance 3); partner links without a disclosure sentence.
- Image without descriptive alt; missing featured image; bad slug.
- Title outside 20-65 characters, excerpt outside 100-165.
- Placeholder or machine residue: "as an AI", lorem ipsum, TODO, [insert ...], "delve into", "in today's fast-paced world", "hidden gem", "nestled", "tapestry", "embark on a journey", "breathtaking", "ultimate guide", "in conclusion".
- Body sharing more than 20% of its 5-word phrases with an existing published article (duplicate).

Warnings (the reviewer must look at them): 800-1,100 words, fewer than 3 `<h3>`, paragraphs over 140 words,
the same 3-word phrase repeated too often, years older than last year, title close to an existing article,
different h2/h3/table counts between languages, em dashes.

`article.json` holds `slug, featured_image, title_xx, excerpt_xx, body_xx` for each language.
`existing.json` is `select json_agg(t) from (select slug, title_en, body_en from articles where status='published') t`.

## 2. Reviewer agent (independent, does not edit)

Spawn a separate general-purpose agent that has not seen the writing. Give it the article files, facts.txt,
the gate report and this file. It answers with:

1. **Search intent.** The query a real traveller would type, and whether the article answers it fully within
   the first 150 words and then in depth. A page that only restates what every top result says fails.
2. **Information gain.** At least 3 concrete things a reader cannot get from a generic page: verified
   figures with dates, a comparison table built from sources, step-by-step procedure, local specifics,
   common mistakes, prices as sourced ranges. List them.
3. **Accuracy.** Every fact, price, rule, schedule and date is in facts.txt with a source; nothing invented
   (routes, airlines, prices, visa rules). Changeable facts carry "check the official site".
4. **Sources visible to readers.** A "Sources" section (or inline links) to at least 3 official or primary
   pages, and each link plausibly supports what it is attached to.
5. **Helpfulness over SEO.** No keyword stuffing, no filler intros, no padding to reach a word count, no
   doorway pattern (same template with only a city swapped), headings that say something.
6. **Affiliate balance.** Partner links serve the reader (placed where a booking decision happens), are
   disclosed, and the article would still be worth reading with every partner link removed.
7. **Duplication.** Not the same topic and intent as an existing article (check the titles list); if close,
   say how it differs or reject.
8. **Languages.** Each translation is complete, natural, same facts and structure, no leftover English.
9. **Page experience.** Featured image relevant and licensed; alt text; no broken or non-existent internal
   links (never /train).

Score out of 100: intent and depth 25, information gain 20, accuracy and sources 25, helpfulness and
originality 15, languages and form 15. Verdict `ACCEPTED` only if the gate passed, no accuracy error
remains, and the score is at least 80. Otherwise `REJECTED` with numbered fixes.
