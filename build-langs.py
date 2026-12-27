#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""بناء نسخ اللغات لسور."""
import json, os, re, shutil

ROOT = os.path.dirname(os.path.abspath(__file__))
DIST = os.path.join(ROOT, 'dist')
SRC = os.path.join(ROOT, 'i18n', 'src')
BASE = 'https://qalabi.github.io/clinic-directory-world'
LANGS = ['ar', 'en', 'fr', 'es', 'de', 'pt', 'ru', 'zh', 'hi', 'id', 'tr', 'ur']
RTL = {'ar', 'ur'}
PAGES = ['index', 'app', 'c-ae', 'c-ca', 'c-de', 'c-eg', 'c-gb', 'c-sa', 'niches', 'requests', 'data-status', '404']
KEEP = {'.git', 'dist', 'i18n', 'node_modules'}

cat = json.load(open(os.path.join(ROOT, 'i18n', 'cat.json'), encoding='utf-8'))
for _lg in LANGS:
    if _lg in ('ar',):
        continue
    _p = os.path.join(ROOT, 'i18n', 'cat-%s.json' % _lg)
    if os.path.exists(_p):
        try:
            cat[_lg] = json.load(open(_p, encoding='utf-8'))
        except Exception:
            pass
cat.setdefault('en', {})
try:
    _pl = json.load(open(os.path.join(ROOT, 'i18n', 'place-labels.json'), encoding='utf-8'))
    for _ar, _v in _pl.items():
        if _v.get('fr'):
            cat.setdefault('fr', {}).setdefault(_ar, _v['fr'])
        for _lg2 in LANGS:
            if _lg2 in ('ar',) or not _v.get(_lg2):
                continue
            cat.setdefault(_lg2, {}).setdefault(_ar, _v[_lg2])
except Exception:
    pass
RUNTIME_EN = set(PAGES)  # كل الصفحات الإنجليزية بتاخد طبقة الترجمة وقت التشغيل
PLACE_KEYS = {}
try:
    _pl2 = json.load(open(os.path.join(ROOT, 'i18n', 'place-labels.json'), encoding='utf-8'))
    for _lg3 in LANGS:
        PLACE_KEYS[_lg3] = {k for k, v in _pl2.items() if isinstance(v, dict) and v.get(_lg3)}
except Exception:
    pass

AVAIL = [l for l in LANGS if l in ('ar', 'en') or l in cat]  # بنعلن بس اللغات اللي اتبنت فعلًا


def url(page, lang):
    if lang == 'ar':
        return BASE + '/' if page == 'index' else BASE + '/' + page + '.html'
    if lang == 'en':
        return BASE + '/en/' + ('' if page == 'index' else page + '.html')
    if page == 'index':
        return BASE + '/' + lang + '/'   # صيغة واحدة: الشرطة في التلاتة (canonical · hreflang · sitemap)
    return BASE + '/' + lang + '/' + page + '.html'


def link_target(name, lang):
    if name == 'index.html':
        return '/' if lang == 'ar' else '/' + lang + '/'
    stem = name[:-5]
    if lang == 'ar':
        return '/' + name
    return '/' + lang + '/' + name


TAG = re.compile(r'<[^>]*>')


PREFIX_BY_LANG = {
    'fr': [('مستشفى · ', 'Hôpital · '), ('عيادة · ', 'Clinique · '), ('مركز · ', 'Centre · '),
           ('مختبر · ', 'Laboratoire · '), ('صيدلية · ', 'Pharmacie · ')],
    'en': [('مستشفى · ', 'Hospital · '), ('عيادة · ', 'Clinic · '), ('مركز · ', 'Centre · '),
           ('مختبر · ', 'Laboratory · '), ('صيدلية · ', 'Pharmacy · ')],
    'es': [('مستشفى · ', 'Hospital · '), ('عيادة · ', 'Consulta · '), ('مركز · ', 'Centro · '),
           ('مختبر · ', 'Laboratorio · '), ('صيدلية · ', 'Farmacia · ')],
    'de': [('مستشفى · ', 'Krankenhaus · '), ('عيادة · ', 'Praxis · '), ('مركز · ', 'Zentrum · '),
           ('مختبر · ', 'Labor · '), ('صيدلية · ', 'Apotheke · ')],
    'pt': [('مستشفى · ', 'Hospital · '), ('عيادة · ', 'Clínica · '), ('مركز · ', 'Centro · '),
           ('مختبر · ', 'Laboratório · '), ('صيدلية · ', 'Farmácia · ')],
    'ru': [('مستشفى · ', 'Больница · '), ('عيادة · ', 'Клиника · '), ('مركز · ', 'Центр · '),
           ('مختبر · ', 'Лаборатория · '), ('صيدلية · ', 'Аптека · ')],
    'zh': [('مستشفى · ', '医院 · '), ('عيادة · ', '诊所 · '), ('مركز · ', '中心 · '),
           ('مختبر · ', '实验室 · '), ('صيدلية · ', '药房 · ')],
    'hi': [('مستشفى · ', 'अस्पताल · '), ('عيادة · ', 'क्लिनिक · '), ('مركز · ', 'केंद्र · '),
           ('مختبر · ', 'प्रयोगशाला · '), ('صيدلية · ', 'फ़ार्मेसी · ')],
    'id': [('مستشفى · ', 'Rumah sakit · '), ('عيادة · ', 'Klinik · '), ('مركز · ', 'Pusat · '),
           ('مختبر · ', 'Laboratorium · '), ('صيدلية · ', 'Apotek · ')],
    'tr': [('مستشفى · ', 'Hastane · '), ('عيادة · ', 'Klinik · '), ('مركز · ', 'Merkez · '),
           ('مختبر · ', 'Laboratuvar · '), ('صيدلية · ', 'Eczane · ')],
}
PREFIX = PREFIX_BY_LANG['fr']


def _lookup(chunk, table, lang=None):
    """يترجم نص عقدة كاملة (بعد توحيد المسافات) — مش استبدال جزئي جوه الكلمة."""
    raw = chunk
    if not raw:
        return raw
    if not re.search(r'[\u0600-\u06FF]', raw) and ' '.join(raw.split()) not in table \
            and not re.match(r'^[—–-]\s*\(\d', raw.strip()):
        return raw
    lead = raw[:len(raw) - len(raw.lstrip())]
    trail = raw[len(raw.rstrip()):]
    key = ' '.join(raw.split())
    v = table.get(key)
    if v is None:
        # «اسم مكان (عدد)» → نترجم اسم المكان ونسيب العدد
        _cc = re.match(r'^(.+?) \(([\d,]+)\)$', key)
        if _cc:
            _p = table.get(_cc.group(1).strip())
            if _p:
                return lead + _p + ' (' + _cc.group(2) + ')' + trail
        for _pre, _rep in PREFIX_BY_LANG.get(lang or 'fr', PREFIX):
            if key.startswith(_pre):
                rest = key[len(_pre):]
                rest2 = _lookup(rest, table, lang).strip()
                # النوع بيترجم دايمًا حتى لو باقي السطر لسه عربي — الاتساق أهم من الجمال
                return lead + _rep + rest2 + trail
        # عنوان · اسم دولة  →  نترجم اسم الدولة بس (العنوان نفسه يفضل زي ما هو)
        ADDR_SUFFIX = re.match(r'^(.+?) · ([\u0600-\u06FF][^·]*)$', key)
        if ADDR_SUFFIX:
            _c = table.get(ADDR_SUFFIX.group(2).strip())
            if _c:
                return lead + ADDR_SUFFIX.group(1) + ' · ' + _c + trail
    if v is None:
        # قوالب فيها أرقام: «{0} منشأة» ← «{0} établissements»
        for tk, tv in sorted(table.items(), key=lambda kv: -len(kv[0])):
            if '{' not in tk:
                continue
            segs = re.split(r'(\{\d+\})', tk)
            rx = ''
            names = []
            for seg in segs:
                if re.match(r'^\{\d+\}$', seg):
                    rx += r'(.+?)'
                    names.append(int(seg[1:-1]))
                else:
                    rx += re.escape(seg)
            m = re.match('^' + rx + '$', key)
            if m and all(re.search(r'[0-9\u0660-\u0669\u06F0-\u06F9]', g or '') for g in m.groups()):
                vals = list(m.groups())
                out = tv
                for i, val in enumerate(vals):
                    out = out.replace('{%d}' % names[i], val)
                if out.startswith('1 établissements'):
                    out = out.replace('1 établissements', '1 établissement', 1)
                return lead + out + trail
        return raw
    if v.startswith('1 établissements'):
        v = v.replace('1 établissements', '1 établissement', 1)
    return lead + v + trail


def translate(html, table, lang=None):
    out = []
    pos = 0
    skip_until = None
    for m in TAG.finditer(html):
        text = html[pos:m.start()]
        if skip_until is None:
            out.append(_lookup(text, table, lang))
        else:
            out.append(text)
        tag = m.group(0)
        low = tag.lower()
        if skip_until is None and re.match(r'<(script|style)\b', low):
            skip_until = '</' + low[1:].split()[0].rstrip('>')
        elif skip_until is not None and low.startswith(skip_until):
            skip_until = None
        def attr_sub(mm):
            name, val = mm.group(1), mm.group(2)
            if name.lower() in ('placeholder', 'aria-label', 'title', 'alt', 'content'):
                v2 = table.get(' '.join(val.split()))
                if v2 is not None:
                    return '%s="%s"' % (name, v2)
            return mm.group(0)
        out.append(re.sub(r'([a-zA-Z-]+)="([^"]*)"', attr_sub, tag))
        pos = m.end()
    out.append(_lookup(html[pos:], table, lang))
    return ''.join(out)


def fix_links(html, lang):
    html = re.sub(r'(href|src)="([a-z0-9-]+\.html)"',
                  lambda m: m.group(1) + '="' + link_target(m.group(2), lang) + '"', html)
    def abs_(m):
        attr, v = m.group(1), m.group(2)
        if v.startswith(('http://', 'https://', '//', '#', 'mailto:', 'data:', 'javascript:', '/')):
            return m.group(0)
        return attr + '="' + BASE + '/' + v + '"'
    return re.sub(r'(href|src)="([^"]+)"', abs_, html)


def head_block(page, lang):
    out = ['<link rel="canonical" href="%s">' % url(page, lang)]
    for l in AVAIL:
        out.append('<link rel="alternate" hreflang="%s" href="%s">' % (l, url(page, l)))
    out.append('<link rel="alternate" hreflang="x-default" href="%s">' % url(page, 'ar'))
    return ''.join(out)


def fix_head(html, page, lang):
    d = 'rtl' if lang in RTL else 'ltr'
    html = re.sub(r'<html lang="[a-z]+" dir="(?:rtl|ltr)"', '<html lang="%s" dir="%s"' % (lang, d), html, count=1)
    html = re.sub(r'<link rel="canonical"[^>]*>', '', html)
    html = re.sub(r'<link rel="alternate" hreflang="[^"]*"[^>]*>', '', html)
    html = re.sub(r'(<meta property="og:url" content=")[^"]*(")', lambda m: m.group(1) + url(page, lang) + m.group(2), html)
    if lang not in ('ar', 'en'):
        html = html.replace('"inLanguage": "ar"', '"inLanguage": "%s"' % lang)
    return html.replace('</head>', head_block(page, lang) + '</head>', 1)



def _split_places(lang):
    """نص الواجهة يفضل مدمج؛ أسماء الأماكن تروح ملف منفصل يتحمّل مرة ويتخزن."""
    full = cat[lang]
    pl = PLACE_KEYS.get(lang, set())
    ui = {k: v for k, v in full.items() if k not in pl}
    places = {k: v for k, v in full.items() if k in pl}
    return ui, places


def write_places(lang):
    ui, places = _split_places(lang)
    d = os.path.join(DIST, 'i18n')
    os.makedirs(d, exist_ok=True)
    body = 'window.CLN_PLACES=' + json.dumps(places, ensure_ascii=False).replace('</', '<\\/') + ';'
    open(os.path.join(d, 'places-%s.js' % lang), 'w', encoding='utf-8').write(body)
    return len(places)


def runtime(html, page, lang):
    ui, _places = _split_places(lang)
    data = json.dumps(ui, ensure_ascii=False).replace('</', '<\\/')
    boot = ('<script src="%s/i18n/places-%s.js" defer></script>'
            '<script>window.CLN_FIXED_LANG=%s;window.CLN_DICT=%s;</script>'
            '<script src="%s/clinic-lang.js?v=21" defer></script>') % (BASE, lang, json.dumps(lang), data, BASE)
    redirect = ("<script>(function(){var m=/[?&]lang=([a-z]{2})(?:&|$)/.exec(location.search);"
                "if(m&&m[1]!=='%s'){var p=location.pathname.split('/').pop()||'index.html';"
                "var b='%s/';location.replace(b+(m[1]==='ar'?'':(m[1]==='en'?p.replace(/\\.html$/,'-en.html'):m[1]+'/'+p))+location.hash);}})();</script>") % (lang, BASE)
    # اللغة لازم تتعرّف قبل أي سكربت في الهيد (i18n.js بيسأل عنها)
    html = html.replace('</head>', redirect + boot + '</head>', 1)
    return html


def sitemap():
    rows = []
    for page in PAGES:
        if page == '404':
            continue
        for l0 in AVAIL:
            rows.append('  <url><loc>%s</loc>' % url(page, l0))
            for l in AVAIL:
                rows.append('    <xhtml:link rel="alternate" hreflang="%s" href="%s"/>' % (l, url(page, l)))
            rows.append('    <xhtml:link rel="alternate" hreflang="x-default" href="%s"/>' % url(page, 'ar'))
            rows.append('  </url>')
    return ('<?xml version="1.0" encoding="UTF-8"?>\n'
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
            + '\n'.join(rows) + '\n</urlset>\n')


def main():
    if os.path.isdir(DIST):
        shutil.rmtree(DIST)
    os.makedirs(DIST)
    for name in os.listdir(ROOT):
        if name in KEEP or name.endswith('.html') or name == 'sitemap.xml':
            continue
        s = os.path.join(ROOT, name)
        d = os.path.join(DIST, name)
        shutil.copytree(s, d) if os.path.isdir(s) else shutil.copy2(s, d)
    n = 0
    for page in PAGES:
        ar = open(os.path.join(SRC, page + '.html'), encoding='utf-8').read()
        en = ar
        for lang in AVAIL:
            if lang == 'ar':
                html = ar
            elif lang == 'en':
                html = translate(ar, cat['en'], 'en')
            else:
                html = translate(ar, cat[lang], lang)
            html = fix_head(html, page, lang)
            html = fix_links(html, lang)
            if lang not in ('ar', 'en') or (lang == 'en' and page in RUNTIME_EN):
                html = runtime(html, page, lang)
                if page == 'index':
                    write_places(lang)
            if lang == 'ar':
                out = os.path.join(DIST, 'index.html' if page == 'index' else page + '.html')
            elif lang == 'en':
                os.makedirs(os.path.join(DIST, 'en'), exist_ok=True)
                out = os.path.join(DIST, 'en', 'index.html' if page == 'index' else page + '.html')
            else:
                os.makedirs(os.path.join(DIST, lang), exist_ok=True)
                out = os.path.join(DIST, lang, 'index.html' if page == 'index' else page + '.html')
            open(out, 'w', encoding='utf-8').write(html)
            n += 1
    open(os.path.join(DIST, 'sitemap.xml'), 'w', encoding='utf-8').write(sitemap())
    print('langs:', ', '.join(AVAIL), '| pages:', len(PAGES), '| files:', n, '| cats:', {k: len(v) for k, v in cat.items()})


if __name__ == '__main__':
    main()
