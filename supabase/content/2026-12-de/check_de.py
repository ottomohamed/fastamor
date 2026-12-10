#!/usr/bin/env python3
"""Checks German article SQL files against their English sources. Usage: check_de.py <slug> [...]"""
import json, re, sys, collections, os

D = os.path.dirname(os.path.abspath(__file__))
TAGS = re.compile(r'<\s*([a-zA-Z0-9]+)[\s>/]')


def tag_counts(html):
    return collections.Counter(t.lower() for t in TAGS.findall(html))


bad = 0
for slug in sys.argv[1:]:
    probs = []
    try:
        src = json.load(open(f'{D}/src/{slug}.json'))
        sql = open(f'{D}/{slug}.sql').read()
    except Exception as e:
        print(f'{slug}: MISSING ({e})'); bad += 1; continue
    m = re.fullmatch(
        r"update articles set\n  title_de = \$t\$(.*?)\$t\$,\n  excerpt_de = \$e\$(.*?)\$e\$,\n  body_de = \$b\$(.*?)\$b\$,\n  updated_at = now\(\)\nwhere slug = '([^']+)' and status = 'published';\n?",
        sql, re.S)
    if not m:
        print(f'{slug}: BAD FORMAT (must match the template in BRIEF_DE.md exactly)'); bad += 1; continue
    title, exc, body, s = m.groups()
    if s != slug: probs.append(f'slug in where clause is {s}')
    if len(title) > 60: probs.append(f'title {len(title)} chars > 60')
    if len(exc) > 155: probs.append(f'excerpt {len(exc)} chars > 155')
    if not title.strip() or not exc.strip(): probs.append('empty title or excerpt')
    if 'fastamor' in title.lower(): probs.append('Fastamor in title')
    for d in ('$t$', '$e$', '$b$'):
        if d in title + exc + body: probs.append(f'contains {d}')
    if '—' in title + exc + body: probs.append('contains em dash —')
    if re.search(r'\s–\s', title + exc + body): probs.append('contains en dash used as a dash')
    if re.search(r'<script', body, re.I) or (re.search(r'style\s*=', body, re.I) and not re.search(r'style\s*=', src['body_en'], re.I)):
        probs.append('inline style or script not in source')
    src_body = src['body_en']
    ratio = len(body) / max(1, len(src_body))
    if not 0.8 <= ratio <= 1.35: probs.append(f'body length ratio {ratio:.2f} (source {len(src_body)}, de {len(body)})')
    if len(body) < 1500: probs.append('body under 1500 chars: would not be published')
    a, b = tag_counts(src_body), tag_counts(body)
    for t in sorted(set(a) | set(b)):
        if t in ('br',):
            continue
        if a[t] != b[t]: probs.append(f'<{t}> count {b[t]} vs source {a[t]}')
    if len(re.findall(r'<img', src_body)) != len(re.findall(r'<img', body)): probs.append('image count differs')
    if re.search(r'\bSie\b(?! (sind|ist|war|waren|haben|hat)\b)', body) and body.count(' du ') + body.count(' dein') < 3:
        probs.append('reads as "Sie" form: use "du"')
    print(f'{slug}: ' + ('OK' if not probs else 'PROBLEMS: ' + '; '.join(probs)) + f'  [title {len(title)}, body {len(body)} vs {len(src_body)}]')
    bad += bool(probs)
sys.exit(1 if bad else 0)
