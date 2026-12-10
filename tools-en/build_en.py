#!/usr/bin/env python3
"""Build the English mirror of the العيادات / clinic directory.

Reads the Arabic pages in the repo root, translates the interface strings from
tools-en/ui.json plus the country/city tables taken from data/, and writes the
same pages into en/ with the same layout and the same data.

Rules:
  - Facility names, addresses, phone numbers and coordinates are data and are
    never rewritten. Only the Arabic country suffix inside an address line is
    mapped through the country table.
  - Anything that has no translation is left as it is and reported, so nothing
    is silently dropped or invented.
  - Nothing in the Arabic pages is modified by this script.

Usage: python3 tools-en/build_en.py [--report]
"""
import json, os, re, sys, html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EN = os.path.join(ROOT, 'en')
AR = re.compile(r'[\u0600-\u06FF]')
DIGITS = str.maketrans('٠١٢٣٤٥٦٧٨٩', '0123456789')

PAGES = ['index.html', 'c-eg.html', 'c-de.html', 'c-gb.html', 'c-ca.html', 'c-ae.html',
         'c-sa.html', 'data-status.html', 'niches.html', 'requests.html', 'app.html', '404.html']

# assets that live in the repo root and are shared by both languages
SHARED = ['style.css', 'static.css', 'country.css', 'console.css', 'restyle.css',
          'counter.js', 'manifest.webmanifest',
          'directory-hero.jpg', 'restyle-hero.jpg', 'icon-192.png', 'icon-512.png',
          'vendor/', 'fonts/', 'brand/', 'data/', 'images/']

leftovers = {}


def load():
    ui = json.load(open(os.path.join(ROOT, 'tools-en', 'ui.json'), encoding='utf-8'))
    ui = {k: v for k, v in ui.items() if not k.startswith('_')}
    country = json.load(open(os.path.join(ROOT, 'tools-en', 'country-ar-en.json'), encoding='utf-8'))
    city = json.load(open(os.path.join(ROOT, 'tools-en', 'city-ar-en.json'), encoding='utf-8'))
    return ui, country, city


UI, COUNTRY, CITY = load()


def norm(s):
    return s.translate(DIGITS).strip()


def tr(text):
    """Translate one interface string. Returns the input unchanged when unknown."""
    raw = text
    t = text.translate(DIGITS)
    s = t.strip()
    if not s:
        return text
    if not AR.search(s):
        return text
    if s in UI:
        return t.replace(s, UI[s])

    # "Hospital · <city>"
    m = re.match(r'^(مستشفى|عيادة|مركز طبي|مختبر|صيدلية)\s*·\s*(.+)$', s)
    if m:
        kind = UI.get(m.group(1), m.group(1))
        c = CITY.get(m.group(2).strip(), m.group(2).strip())
        return t.replace(s, f'{kind} · {c}')

    # counts
    m = re.match(r'^([\d,]+)\s*منشأة$', s)
    if m:
        n = int(m.group(1).replace(',', ''))
        return t.replace(s, '1 facility' if n == 1 else f'{m.group(1)} facilities')
    m = re.match(r'^([\d,]+)\s*دولة$', s)
    if m:
        return t.replace(s, f'{m.group(1)} countries')
    m = re.match(r'^([\d,]+)\s*منشأة في ([\d,]+) دولة$', s)
    if m:
        return t.replace(s, f'{m.group(1)} facilities in {m.group(2)} countries')
    m = re.match(r'^([\d,]+)\s*(إحداثيات|صف|رقم هاتف|ساعة منشورة)$', s)
    if m:
        unit = {'إحداثيات': 'coordinates', 'صف': 'rows', 'رقم هاتف': 'phone numbers',
                'ساعة منشورة': 'published hours'}[m.group(2)]
        return t.replace(s, f'{m.group(1)} {unit}')

    # address lines: keep the address, translate the trailing country
    m = re.match(r'^(.*·\s*)(.+)$', s)
    if m and m.group(2).strip() in COUNTRY:
        return t.replace(s, m.group(1) + COUNTRY[m.group(2).strip()])

    # "City (168)" tiles and "City · 168"
    m = re.match(r'^(.*?)\s*\(([\d,]+)\)$', s)
    if m:
        base = m.group(1).strip()
        if base in CITY:
            return t.replace(s, f'{CITY[base]} ({m.group(2)})')
        if base in COUNTRY:
            return t.replace(s, f'{COUNTRY[base]} ({m.group(2)})')

    # country page headings
    m = re.match(r'^مستشفيات وعيادات في (.+)$', s)
    if m:
        c = COUNTRY.get(m.group(1).strip(), m.group(1).strip())
        return t.replace(s, f'Hospitals and clinics in {c}')

    # country page titles
    m = re.match(r'^عيادات ومستشفيات في (.+?) — دليل بمصادر$', s)
    if m:
        c = COUNTRY.get(m.group(1).strip(), m.group(1).strip())
        return t.replace(s, f'Clinics and hospitals in {c} — a directory with sources')

    # "Specialty (27)"
    m = re.match(r'^(.+?)\s*\(([\d,]+)\)$', s)
    if m and m.group(1).strip() in UI:
        return t.replace(s, f'{UI[m.group(1).strip()]} ({m.group(2)})')

    # opening hours: weekday ranges and times
    if re.search(r'[صم]\s*$|–|-', s) and re.search(r'السبت|الأحد|الاثنين|الثلاثاء|الأربعاء|الخميس|الجمعة|يومي', s):
        days = {'السبت': 'Sat', 'الأحد': 'Sun', 'الاثنين': 'Mon', 'الثلاثاء': 'Tue',
                'الأربعاء': 'Wed', 'الخميس': 'Thu', 'الجمعة': 'Fri', 'يومي': 'Daily'}
        out = s
        for a, b in days.items():
            out = out.replace(a, b)
        out = re.sub(r'(\d)[:.]?(\d{0,2})\s*ص', lambda m: m.group(1) + ':' + (m.group(2) or '00') + ' am', out)
        out = re.sub(r'(\d)[:.]?(\d{0,2})\s*م', lambda m: m.group(1) + ':' + (m.group(2) or '00') + ' pm', out)
        return t.replace(s, out)

    # bare country or city name in a tile
    if s in COUNTRY:
        return t.replace(s, COUNTRY[s])
    if s in CITY:
        return t.replace(s, CITY[s])

    leftovers.setdefault(raw, 0)
    leftovers[raw] += 1
    return text


ATTRS = ('title', 'aria-label', 'alt', 'placeholder', 'content')


def translate_html(src):
    out = re.sub(r'>([^<>]+)<', lambda m: '>' + tr(m.group(1)) + '<', src)
    def fix_attr(m):
        name, val = m.group(1), m.group(2)
        return f'{name}="{tr(val)}"'
    out = re.sub(r'\b(' + '|'.join(ATTRS) + r')="([^"]*)"', fix_attr, out)
    return out


def prefix_shared(src):
    """Point shared assets at the repo root from inside /en/."""
    for name in SHARED:
        n = re.escape(name)
        src = re.sub(r'(href|src)="(?!\.\./|https?:|/|#)' + n, r'\1="../' + name, src)
    # inline fetches inside scripts: 'data/...' -> '../data/...'
    src = src.replace("'data/", "'../data/").replace('"data/', '"../data/')
    src = src.replace("fetch('home-rows-", "fetch('home-rows-")
    return src


def set_lang(src):
    src = re.sub(r'<html([^>]*)>', lambda m: '<html' + m.group(1).replace('lang="ar"', 'lang="en"').replace('dir="rtl"', 'dir="ltr"') + '>', src, count=1)
    if 'lang="en"' not in src.split('>')[0]:
        src = src.replace('<html', '<html lang="en" dir="ltr"', 1)
    return src


def add_switch(src, page):
    """Add the language switch next to the existing language control."""
    if 'lang-switch-en' in src:
        return src
    link = f'<a class="lang-switch-en" href="../{page}" hreflang="ar" lang="ar" title="العربية">العربية</a>'
    # put it right after <body ...> so it is present on every page even if the
    # header markup differs between the generated pages
    m = re.search(r'<body[^>]*>', src)
    if not m:
        return src
    css = ('<style>.lang-switch-en{position:fixed;inset-inline-end:12px;top:12px;z-index:9999;'
           'background:#12141a;color:#fff;border-radius:999px;padding:6px 12px;font:600 13px/1 system-ui,sans-serif;'
           'text-decoration:none;opacity:.92}.lang-switch-en:hover{opacity:1}</style>')
    return src[:m.end()] + css + link + src[m.end():]


def build(report_only=False):
    os.makedirs(EN, exist_ok=True)
    summary = []
    for page in PAGES:
        path = os.path.join(ROOT, page)
        if not os.path.exists(path):
            continue
        src = open(path, encoding='utf-8').read()
        before = len(re.findall(r'<tr ', src))
        out = translate_html(src)
        out = prefix_shared(out)
        out = set_lang(out)
        out = add_switch(out, page)
        after = len(re.findall(r'<tr ', out))
        summary.append((page, before, after, len(AR.findall(out))))
        if not report_only:
            open(os.path.join(EN, page), 'w', encoding='utf-8').write(out)
    # the deferred row files the home page loads
    for i in range(1, 5):
        name = f'home-rows-{i}.json'
        p = os.path.join(ROOT, 'data', name)
        if not os.path.exists(p):
            continue
        rows = json.load(open(p, encoding='utf-8'))
        new = [translate_html(r) for r in rows]
        summary.append((name, len(rows), len(new), sum(len(AR.findall(r)) for r in new)))
        if not report_only:
            json.dump(new, open(os.path.join(EN, name), 'w'), ensure_ascii=False)
    return summary


if __name__ == '__main__':
    rep = '--report' in sys.argv
    for row in build(rep):
        print('%-20s rows_in=%-5s rows_out=%-5s arabic_chars=%s' % row)
    print('\nUNTRANSLATED (%d distinct):' % len(leftovers))
    for k in sorted(leftovers, key=lambda s: -leftovers[s])[:60]:
        print(f'{leftovers[k]:4} | {k[:120]}')
