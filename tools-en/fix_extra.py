"""The last leftovers: a few text nodes on four pages, and the deferred home rows in en/home-rows-*.json."""
import re, json, glob, os
os.chdir('/tmp/cw')

d = json.load(open('data/all.json'))
NAME = {r[3]: r[2] for r in d if r[3] and r[2] and r[3] != r[2]}
PLACE = {r[5]: r[4] for r in d if r[5] and r[4]}
try:
    PLACE.update({k: v for k, v in json.load(open('tools-en/country-ar-en.json')).items() if k and v})
except Exception as e:
    print('country dict:', e)
PLACE.update({'عباسية': 'Abbassia', 'السيدة زينب': 'El Sayeda Zeinab', 'باب الخلق': 'Bab El Khalq',
              'شارع المرصد': 'El Marsad Street', 'مصر': 'Egypt', 'القاهرة': 'Cairo'})

SENT = {
    'اترجعت من صفحة المنشأة الرسمية': "Reviewed from the facility's own page",
    'اتراجعت من صفحة المنشأة الرسمية': "Reviewed from the facility's own page",
    '2026-12-02، 2026-12-03': '2026-12-02, 2026-12-03',
    '← الدليل': '← Directory',
    '&#8592; الدليل': '&#8592; Directory',
    '341 شارع بور سعيد، باب الخلق، القاهرة (341 Port Said St, Bab El Khalq, Cairo) · Egypt':
        '341 Port Said St, Bab El Khalq, Cairo · Egypt',
    'بغداد - الكرادة - نهاية شارع العرصات (Baghdad, Karrada, end of Al-Arasat St) · Iraq':
        'Baghdad, Karrada, end of Al-Arasat St · Iraq',
    'دمشق - المجتهد (Al-Mujtahid, Damascus) · Syria': 'Al-Mujtahid, Damascus · Syria',
    'Provincia de Buenos Aires, Argentina · الأرج': 'Provincia de Buenos Aires, Argentina',
    'Bauru - SP, 17012-900 · البراز': 'Bauru - SP, 17012-900, Brazil',
    'الصفحة غير موجودة | العيادات': 'Page not found | Clinics',
    'الصفحة دي مش موجودة': 'This page is not here',
    'يمكن الرابط اتغيّر أو فيه خطأ في الكتابة.': 'The link may have changed, or there is a typo in it.',
    'الرجوع للعيادات': 'Back to the clinics',
    'كل مواقع مسار': 'All Masar sites',
}

TAG = re.compile(r'(<[^>]+>)')


def fix_node(s):
    core = ' '.join(s.split())
    if not core:
        return s
    if core in SENT:
        core = SENT[core]
    elif core in NAME:
        core = NAME[core]
    elif core in PLACE:
        core = PLACE[core]
    else:
        m = re.match(r'^\s*([^()]*[\u0600-\u06FF][^()]*)\((.+)\)\s*$', core)
        if m and not re.search(r'[\u0600-\u06FF]', m.group(2)):
            core = m.group(2).strip()
        elif core.endswith('· الأرج'):
            core = core[:-len('· الأرج')].rstrip(' ·')
        elif core.endswith('· البراز'):
            core = core[:-len('· البراز')].rstrip(' ·') + ', Brazil'
        elif '·' in core or ',' in core:
            bits = re.split(r'(\s*·\s*|\s*,\s*)', core)
            for i, b in enumerate(bits):
                k = b.strip()
                if k in PLACE:
                    bits[i] = b.replace(k, PLACE[k])
            core = ''.join(bits)
    lead = s[:len(s) - len(s.lstrip())]
    trail = s[len(s.rstrip()):]
    return lead + core + trail


def fix_text(t):
    parts = TAG.split(t)
    for i, part in enumerate(parts):
        if part.startswith('<') or not re.search(r'[\u0600-\u06FF]', part):
            continue
        parts[i] = fix_node(part)
    return ''.join(parts)


for p in sorted(glob.glob('en/*.html')):
    t = open(p, encoding='utf-8').read()
    new = fix_text(t)
    if new != t:
        open(p, 'w', encoding='utf-8').write(new)
        print('fixed', p)

for p in sorted(glob.glob('en/home-rows-*.json')):
    data = json.load(open(p, encoding='utf-8'))

    def fix_row(html):
        html = fix_text(html)
        def city(m):
            v = m.group(1)
            return 'data-city="%s"' % PLACE.get(v, v)
        return re.sub(r'data-city="([^"]*)"', city, html)

    def walk(o):
        if isinstance(o, str):
            return fix_row(o)
        if isinstance(o, list):
            return [walk(x) for x in o]
        if isinstance(o, dict):
            return {k: walk(v) for k, v in o.items()}
        return o

    new = walk(data)
    open(p, 'w', encoding='utf-8').write(json.dumps(new, ensure_ascii=False, separators=(',', ':')))
    left = len(re.findall(r'[\u0600-\u06FF]', open(p, encoding='utf-8').read()))
    print('home rows', p, 'arabic chars left', left)
