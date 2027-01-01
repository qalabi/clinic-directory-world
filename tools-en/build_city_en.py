#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""بناء صفحة مدينة إنجليزية من صفحة عربية — بدون لمس العربي.

القاعدة: النص العربي في الصفحة العربية بيتستبدل بالإنجليزي من ui-city.json
(نصوص + قواعد أعداد). اللي بيفضل عربي بعد كده إما بيانات (أسماء عيادات،
عناوين، أرقام) أو نص واجهة ناقص — والتاني بيفشل البناء.

الاستخدام:
    python3 tools-en/build_city_en.py --one SI/maribor        # يكتب في /tmp فقط
    python3 tools-en/build_city_en.py --check SI/maribor      # تقرير بس
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AR = re.compile(r'[\u0600-\u06FF]')
DICT = json.load(open(os.path.join(ROOT, 'tools-en', 'ui-city.json'), encoding='utf-8'))
STRINGS = {k: v for k, v in DICT['_strings'].items() if not k.startswith('_')}
PATTERNS = [(re.compile(p), r) for p, r in DICT['_patterns']]
COUNTRY = json.load(open(os.path.join(ROOT, 'tools-en', 'country-ar-en.json'), encoding='utf-8'))
EXTRA = json.load(open(os.path.join(ROOT, 'tools-en', 'ui-city.json'), encoding='utf-8')).get('_city_extra', {})
CITY = json.load(open(os.path.join(ROOT, 'tools-en', 'city-ar-en.json'), encoding='utf-8'))
CITY.update(EXTRA)
DAYS = DICT.get('_weekdays', {})


def tr_text(t):
    """نص واحد: قاموس ← قواعد ← أسماء بلاد/مدن ← None لو فاضل عربي."""
    s = t.strip()
    if not s or not AR.search(s):
        return t
    if s in STRINGS:
        return t.replace(s, STRINGS[s])
    for rx, rep in PATTERNS:
        m = rx.match(s)
        if m:
            out = rep
            for i, g in enumerate(m.groups(), 1):
                g2 = COUNTRY.get(g.strip(), CITY.get(g.strip(), g))
                if AR.search(g2):
                    g2 = tr_text(g2) or g2
                out = out.replace('{%d}' % i, g2)
            for a3, e3 in sorted(STRINGS.items(), key=lambda x: -len(x[0])):
                if a3 in out:
                    out = out.replace(a3, e3)
            if AR.search(out):
                return None
            return t.replace(s, out)
    if ' · ' in s:
        parts = [x.strip() for x in s.split(' · ')]
        if all(x in STRINGS for x in parts):
            return t.replace(s, ' · '.join(STRINGS[x] for x in parts))
    if s in COUNTRY:
        return t.replace(s, COUNTRY[s])
    if s in CITY:
        return t.replace(s, CITY[s])
    if '،' in s or ',' in s:
        segs = [x.strip() for x in re.split(r'[،,]', s)]
        ok = True
        outs = []
        for seg in segs:
            if not seg:
                outs.append(''); continue
            if AR.search(seg):
                if seg in STRINGS: outs.append(STRINGS[seg]); continue
                o = seg
                for a2, e2 in list(DAYS.items()) + list(STRINGS.items()):
                    o = o.replace(a2, e2)
                if not AR.search(o):
                    outs.append(o); continue
                ok = False; break
            outs.append(seg)
        if ok and any(o for o in outs):
            return t.replace(s, ', '.join(outs))
    # سطر ساعات بيبدأ بيوم وينتهي بأوقات لاتينية: «الثلاثاء–الأحد 11 am–7:30 pm»
    if re.split(r'[\s–-]', s)[0] in DAYS:
        o = s
        for a2, e2 in sorted(DAYS.items(), key=lambda x: -len(x[0])):
            o = o.replace(a2, e2)
        if not AR.search(o):
            return t.replace(s, o)
    wd = DAYS
    # «الاثنين–الجمعة» مدى، و«، الثلاثاء، الأربعاء» قايمة، و«الاثنين» مفرد
    if all(part.strip(' ،') in wd for part in re.split(r'[،–-]', s) if part.strip(' ،')):
        out = s
        for ar, en in wd.items():
            out = out.replace(ar, en)
        out = out.replace('–', '–').replace('، ', ', ')
        return t.replace(s, out)
    return None


def build(html):
    left = {}
    def sub(m):
        whole, text = m.group(0), m.group(1)
        out = tr_text(text)
        if out is None:
            key = text.strip()
            if key and AR.search(key):
                left[key] = left.get(key, 0) + 1
            return whole
        return '>' + out + '<'
    MASK = {}
    def mask(mm):
        k = '\x00DATA%d\x00' % len(MASK)
        MASK[k] = mm.group(2)
        return mm.group(1) + k + mm.group(3)
    html = re.sub(r'(<a href="[^"]*/c/[^"]*"[^>]*>)([^<]+)(</a>)', mask, html)
    html = re.sub(r'>([^<>{}]+)<', sub, html)
    for k, v in MASK.items():
        html = html.replace(k, v)
    return html, left


def fix_paths(html):
    """AR page sits at dental/city/XX/, EN at dental/en/city/XX/ — one level deeper."""
    def rep(m):
        v = m.group(2)
        if v.startswith('../'):
            v = '../' + v
        return m.group(1) + v + m.group(3)
    html = re.sub(r'(\b(?:href|src)=")([^"]+)(")', rep, html)
    html = re.sub(r'(url\()(\.\./[^)]+)(\))', lambda m: m.group(1) + '../' + m.group(2) + m.group(3), html)
    return html


def fix_jsonld(html, left):
    """JSON-LD names are not text nodes; translate their Arabic strings too."""
    import json as _j

    def rep(m):
        raw = m.group(1)
        try:
            obj = _j.loads(raw)
        except Exception:
            return m.group(0)

        def walk(o):
            if isinstance(o, dict):
                return {k: (tr_text(o[k]) if isinstance(o[k], str) else walk(o[k])) for k in o}
            if isinstance(o, list):
                return [walk(x) for x in o]
            return o

        try:
            return '<script type="application/ld+json">' + _j.dumps(walk(obj), ensure_ascii=False) + '</script>'
        except Exception:
            return m.group(0)

    return re.sub(r'<script type="application/ld\+json">(.*?)</script>', rep, html, flags=re.S)


def fix_links(html):
    """كل لينكات الصفحة العربية بتوّدي للعربي — لازم توّدي للإنجليزي."""
    # ١) العنوان المطلق للصفحة العربية (من hreflang) — للينك تبديل اللغة
    m = re.search(r'<link rel="alternate" hreflang="ar" href="([^"]+)"', html)
    ar_url = m.group(1) if m else None

    # ٢) اللينكات النسبية → شجرة /en/
    def rep(mm):
        pre, href, post = mm.group(1), mm.group(2), mm.group(3)
        if href.startswith(('http', '#', 'mailto:', 'tel:', 'data:')):
            return mm.group(0)
        path, _, query = href.partition('?')
        q = ('?' + query) if query else ''
        if path.endswith('index.html') or path == '' or path.startswith('?'):
            return pre + '../../../en/index.html' + q + post
        if path.startswith('../../c/') or path.startswith('../../../c/'):
            return pre + '../../../en/c/' + path.split('/c/', 1)[1] + q + post
        return mm.group(0)

    html = re.sub(r'(\bhref=")([^"]+)(")', rep, html)

    # ٢ب) canonical و og:url لازم يشاوروا على النسخة الإنجليزية نفسها
    def abs_en(mm):
        u = mm.group(2)
        u = u.replace('/dental/city/', '/dental/en/city/')
        return mm.group(1) + u + mm.group(3)
    html = re.sub(r'(<link rel="canonical" href=")([^"]+)(")', abs_en, html)
    html = re.sub(r'(<meta property="og:url" content=")([^"]+)(")', abs_en, html)

    # ٣) لينك تبديل اللغة: كان بيشاور على الصفحة الإنجليزية نفسها → يشاور على العربية
    if ar_url:
        def sw(mm):
            return mm.group(1) + ar_url + mm.group(2) + 'العربية' + mm.group(3)
        html = re.sub(r'(<span class="dtoplinks">.*?</a><a href=")([^"]+)("[^>]*>)[^<]*(</a>)',
                      lambda mm: mm.group(1) + ar_url + mm.group(3) + 'العربية' + mm.group(4),
                      html, count=1, flags=re.S)
    return html


def fix_classed(html):
    """ملاحظات الصفحة (class=d*) — جواها وسوم متداخلة، فبنفكّها وحدها."""
    rx = re.compile(r'(<(?:p|div)[^>]*class="d(?:note|sub|facts)[^"]*"[^>]*>)(.*?)(</(?:p|div)>)', re.S)

    def rep(m):
        inner = m.group(2)
        if not AR.search(inner):
            return m.group(0)
        head, sep, tail = inner.partition('<a ')
        parts = []

        def cut(mm):
            parts.append((mm.group(1), mm.group(2), mm.group(3)))
            return mm.group(3)

        flat = head
        for _ in range(4):
            nxt = INLINE.sub(cut, flat)
            if nxt == flat:
                break
            flat = nxt
        new = tr_text(flat)
        if new is None:
            return m.group(0)
        for t2, a2, txt in parts:
            if txt and txt in new:
                new = new.replace(txt, '<%s%s>%s</%s>' % (t2, a2, txt, t2), 1)
        return m.group(1) + new + (('<a ' + tail) if sep else '') + m.group(3)

    return rx.sub(rep, html)


def fix_head(html):
    """<title> and meta description are not body text nodes."""
    def rep(m):
        return m.group(1) + (tr_text(m.group(2)) or m.group(2)) + m.group(3)
    html = re.sub(r'(<title>)(.*?)(</title>)', rep, html, flags=re.S)
    html = re.sub(r'(<meta name="description" content=")([^"]*)(")', rep, html)
    html = re.sub(r'(<meta property="og:title" content=")([^"]*)(")', rep, html)
    html = re.sub(r'(<meta property="og:description" content=")([^"]*)(")', rep, html)
    return html


CLASSED = re.compile(r'(<(?:p|div)[^>]*class="d(?:note|sub|facts|chips|muted)[^"]*"[^>]*>)(.*?)(</(?:p|div)>)', re.S)
BLOCK = re.compile(r'<(p|li|td|div|dd|dt|h1|h2|h3)((?:\s[^>]*)?)>(.*?)</\1>', re.S)
INLINE = re.compile(r'<(bdi|b|span|em|strong)((?:\s[^>]*)?)>(.*?)</\1>', re.S)


def fix_blocks(html):
    """جملة مقسومة على <bdi>/<b>: نفكّها، نترجمها، نرجّع الوسوم."""
    def rep(m):
        tag, attrs, inner = m.group(1), m.group(2), m.group(3)
        if not AR.search(inner) or '<' not in inner:
            return m.group(0)
        if re.search(r'<(p|div|li|td|dd|dt|h1|h2|h3)[\s>]', inner):
            return '<%s%s>%s</%s>' % (tag, attrs, fix_blocks(inner), tag)
        cut_at = min([x for x in (inner.find('<a '), inner.find('<b aria-current')) if x >= 0] or [-1])
        if cut_at >= 0:
            head, sep, tail = inner[:cut_at], inner[cut_at:cut_at+1], inner[cut_at:]
            inner = head
        else:
            sep, tail = '', ''
        parts = []

        def cut(mm):
            parts.append((mm.group(1), mm.group(2), mm.group(3)))
            return mm.group(3)

        flat = inner
        for _ in range(4):
            nxt = INLINE.sub(cut, flat)
            if nxt == flat:
                break
            flat = nxt
        if not parts:
            return m.group(0)
        new = tr_text(flat)
        if new is None:
            return m.group(0)
        for t2, a2, txt in parts:
            if txt and txt in new:
                new = new.replace(txt, '<%s%s>%s</%s>' % (t2, a2, txt, t2), 1)
        return '<%s%s>%s</%s>%s' % (tag, attrs, new, tag, tail if sep else '')

    def _unused(mm):
        return rep(type('M', (), {'group': lambda self, i: (mm.group(1), '', mm.group(2), '')[i-1] if i == 1 else (mm.group(1) if i == 1 else ('' if i == 2 else (mm.group(2) if i == 3 else mm.group(3))))})())
    for _ in range(4):
        nxt = BLOCK.sub(rep, html)
        if nxt == html:
            break
        html = nxt
    return html


def final_gate(html):
    """الفحص الحقيقي: على الملف النهائي، مش على نص الترجمة الأول."""
    h = re.sub(r'(<a href="[^"]*/c/[^"]*"[^>]*>)([^<]+)(</a>)', r'\1\3', html)
    left = {}
    for m in re.finditer(r'>([^<>]+)<', h):
        t = m.group(1).strip()
        if t and t != 'العربية' and AR.search(t):
            left[t] = left.get(t, 0) + 1
    body = re.sub(r'<[^>]+>', '', h).replace('العربية', '')
    return left, len(AR.findall(body))


def main():
    args = sys.argv[1:]
    slug = None
    if '--one' in args:
        slug = args[args.index('--one') + 1]
    if not slug:
        print(__doc__)
        return 2
    src = os.path.join(ROOT, 'dental', 'city', slug + '.html')
    if not os.path.exists(src):
        print('missing', src)
        return 2
    html = open(src, encoding='utf-8').read()
    html = fix_blocks(html)
    out, left = build(html)
    out = out.replace('<html lang="ar" dir="rtl"', '<html lang="en" dir="ltr"', 1)
    out = fix_paths(out)
    out = fix_jsonld(out, left)
    out = fix_head(out)
    out = fix_blocks(out)
    out = fix_links(out)
    out = fix_classed(out)
    dst = '/tmp/city-en-' + slug.replace('/', '-')
    open(dst, 'w', encoding='utf-8').write(out)
    print('wrote', dst)
    left, chars = final_gate(out)
    print('leftover arabic nodes:', sum(left.values()), 'distinct:', len(left), '| arabic chars in text:', chars)
    for k, v in sorted(left.items(), key=lambda x: -x[1])[:12]:
        print('   %2d  %s' % (v, k[:70]))
    return 0


if __name__ == '__main__':
    sys.exit(main())
