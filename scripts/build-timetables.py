#!/usr/bin/env python3
"""Copy the timetables of api/_data/trips.json into src/lib/timetables.json (used by the assistant).
Run after any change to a "schedule" block:  python3 scripts/build-timetables.py
Schedule rows: [departure, arrival ("+1" = next day), [keys]]; keys are labelled in api/_lib/trip-page.js (KEYS)."""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
t = json.loads((root / 'api/_data/trips.json').read_text())
# Stops of one city: a bus calling at two of them is the same bus (counted once by the assistant).
CITYKEY = {'laayoune': 'Laayoune', 'port': 'Laayoune', 'maarif': 'Casablanca', 'far': 'Casablanca', 'ainsebaa': 'Casablanca'}
out = {}
for slug, r in t.items():
    if 'schedule' not in r: continue
    gs, ded = r['schedule']['groups'], {}
    for d in ('go', 'back'):
        orig = r['from']['en'] if d == 'go' else r['to']['en']
        cities = {CITYKEY[k] for g in gs if g['dir'] == d for x in g['rows'] for k in (x[2] if len(x) > 2 else []) if k in CITYKEY}
        ded[d] = 'a' if orig in cities else 'd' if cities else ''
    # Day codes (lv Mon-Fri, ls Mon-Sat, sdf weekends and holidays) go with the row; other keys stay on the page.
    days = lambda x: [d for d in (x[2] if len(x) > 2 else []) if d in ('lv', 'ls', 'sdf')][:1]
    out[slug] = {'mode': r['mode'], 'from': r['from']['en'], 'to': r['to']['en'], 'checked': r['schedule']['checked'], 'dedupe': ded,
                 'tz': 'Europe/Madrid' if r.get('country') == 'ES' else 'Africa/Casablanca',
                 'groups': [{'dir': g['dir'], 'op': g['op'], 'rows': [x[:2] + days(x) for x in g['rows']]} for g in gs]}
(root / 'src/lib/timetables.json').write_text(json.dumps(out, separators=(',', ':')))
print(len(out), 'routes')
