"""Post-pass over en/c-*.html: facility names from the data, and the repeated row sentences.

Nothing is invented: every facility name comes from data/all.json (name_ar -> name_en),
and the sentences are the same ones the Arabic pages use, in English.
"""
import re, glob, json, os
os.chdir('/tmp/cw')

d = json.load(open('data/all.json'))
NAME = {}
for r in d:
    ar, en = r[3], r[2]
    if ar and en and ar != en:
        NAME.setdefault(ar, en)

CITY = {}
for r in d:
    if r[5] and r[4]:
        CITY.setdefault(r[5], r[4])
try:
    CITY.update({k: v for k, v in json.load(open('tools-en/country-ar-en.json')).items() if k and v})
except Exception as e:
    print('country dict skipped:', e)
CITY.update({'شارع المرصد': 'El Marsad Street', 'عباسية': 'Abbassia', 'السيدة زينب': 'El Sayeda Zeinab', 'باب الخلق': 'Bab El Khalq',
             'مصر': 'Egypt', 'القاهرة': 'Cairo', 'جدة': 'Jeddah', 'الرياض': 'Riyadh'})
CITY_KEYS = sorted(CITY, key=len, reverse=True)

SENT = {
    'غير منشورة على مصدرها، فمش بنكتبها. اتأكد منها من':
        'not published on its source, so we do not write it down. Check it on',
    'كل واحدة مكتوب عليها مصدرها وتاريخ آخر مراجعة.':
        'Each one shows its source and the date it was last reviewed.',
    '٢٤ ساعة، ٧ أيام في الأسبوع (حسب صفحة المستشفى) · من':
        "24 hours, 7 days a week (per the hospital's page) · from",
    'بتاريخ': 'on',
}

RE_SENT = [
    (re.compile(r'(\d+) منشأة، منها (\d+) اترجعتت من صفحة المنشأة نفسها\.'),
     r'\1 facilities, \2 of them reviewed from the facility\'s own page.'),
    (re.compile(r'(\d+) منشأة على OpenStreetMap · أقرب نقطة مسجّلة: ([\d.]+), ([\d.]+)\.'),
     r'\1 facilities on OpenStreetMap · nearest recorded point: \2, \3.'),
    (re.compile(r'الخريطة التفاعلية بالدبابيس موجودة في صفحة البحث\.'),
     'The interactive map with pins is on the search page.'),
]

TAG = re.compile(r'(<[^>]+>)')


def fix_text(s):
    core = ' '.join(s.split())
    if not core:
        return s
    if core in NAME:
        lead = s[:len(s) - len(s.lstrip())]
        trail = s[len(s.rstrip()):]
        return lead + NAME[core] + trail
    if core in SENT:
        lead = s[:len(s) - len(s.lstrip())]
        trail = s[len(s.rstrip()):]
        return lead + SENT[core] + trail
    out = s
    # an address written twice, Arabic then the English in brackets: keep the English
    m = re.match(r'^\s*([^()]*[\u0600-\u06FF][^()]*)\((.+)\)\s*$', out)
    if m and not re.search(r'[\u0600-\u06FF]', m.group(2)):
        return m.group(2).strip()
    # place names inside a longer label, e.g. "Hospital · القاهرة · السيدة زينب"
    if '·' in out or ',' in out:
        bits = re.split(r'(\s*·\s*|\s*,\s*)', out)
        for i, b in enumerate(bits):
            k = b.strip()
            if k in CITY:
                bits[i] = b.replace(k, CITY[k])
        out = ''.join(bits)
    # count and map lines: the Arabic comma and wording vary, so match on shape
    out = re.sub(r'(\d+)\s*\u0645\u0646\u0634\u0623\u0629\u060c\s*\u0645\u0646\u0647\u0627\s*(\d+)[^.]*\.',
                 lambda m: '%s facilities, %s of them reviewed from the facility\'s own page.' % (m.group(1), m.group(2)),
                 out)
    out = re.sub(r'(\d+)\s*\u0645\u0646\u0634\u0623\u0629 \u0639\u0644\u0649 OpenStreetMap · [^:]+:\s*([\d.\-]+),\s*([\d.\-]+)\.',
                 lambda m: '%s facilities on OpenStreetMap · nearest recorded point: %s, %s.' % (m.group(1), m.group(2), m.group(3)),
                 out)
    for rx, rep in RE_SENT:
        out = rx.sub(rep, out)
    for k, v in SENT.items():
        if k in out:
            out = out.replace(k, v)

    return out


changed = {}
for p in sorted(glob.glob('en/c-*.html')):
    t = open(p, encoding='utf-8').read()
    parts = TAG.split(t)
    for i, part in enumerate(parts):
        if part.startswith('<'):
            continue
        if re.search(r'[\u0600-\u06FF]', part):
            parts[i] = fix_text(part)
    new = ''.join(parts)
    if new != t:
        open(p, 'w', encoding='utf-8').write(new)
    changed[p] = (len(t), len(new))

print('name pairs:', len(NAME))
for p, (a, b) in changed.items():
    print(f'  {p:22s} {a} -> {b}')
