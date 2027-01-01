#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""فحص آلي لصفحات دليل العيادات.

بيمسح dental/city/** و dental/en/city/** وبيطلّع:
  1. صفحة فاضية       — الجدول فيه صفر صفوف.
  2. صفحة متناقضة     — بتقول «انتهت النتائج» وفي نفس الوقت ترقيمها بيقول «صفحة ١ من ٤».
  3. عربي في الإنجليزي — أي حرف عربي في صفحة /en/ بره أسماء العيادات (اللي هي داتا).
  4. لينك مكسور        — أي href داخلي بيوّدي على ملف مش موجود.
  5. عنوان مكرر       — نفس الـ<title> في أكتر من صفحة (بيضرّ السيو).

الاستخدام:
    python3 tools/city-gen/verify.py            # تقرير بس
    python3 tools/city-gen/verify.py --fail     # يخرج بكود 1 لو فيه أي مشكلة (للبوابة)

مفيش مكتبات برّه الستاندرد.
"""
import glob
import os
import re
import sys
from collections import Counter, defaultdict

# استثناءات مقصودة: صفحات إنجليزية فيها نص عربي بالتصميم، مش سهو ترجمة.
# القاعدة: كل استثناء ليه سبب مكتوب هنا — وإلا الفحص بيفضل أحمر والناس بتتعلم تتجاهله.
EXEMPT_ARABIC = {
    'dental/en/city/DE/berlin-arabic.html':
        'صفحة عن عيادات فريقها بيتكلم عربي في برلين — الاسم والجملة العربية هما موضوع الصفحة.',
}

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
AR = re.compile(r'[\u0600-\u06FF]')
SCRIPT = re.compile(r'<script\b.*?</script>', re.S | re.I)
TAG = re.compile(r'<[^>]+>')
HREF = re.compile(r'href="([^"#?:]+\.html)(?:\?[^"]*)?"')
TITLE = re.compile(r'<title>(.*?)</title>', re.S)


def text_of(html):
    return TAG.sub(' ', html)


def is_data_anchor(m):
    """أسماء العيادات عربي في النسخة الإنجليزية — داتا مقصودة."""
    return '/c/' in m.group(1)


def scan():
    report = {
        'empty': [],
        'contradictory': [],
        'arabic_in_en': [],
        'broken': [],
        'dup_titles': [],
        'pages': 0,
    }
    titles = defaultdict(list)
    files = sorted(glob.glob(os.path.join(ROOT, 'dental', 'city', '**', '*.html'), recursive=True))
    files += sorted(glob.glob(os.path.join(ROOT, 'dental', 'en', 'city', '**', '*.html'), recursive=True))

    for path in files:
        rel = os.path.relpath(path, ROOT)
        try:
            html = open(path, encoding='utf-8', errors='ignore').read()
        except OSError:
            continue
        report['pages'] += 1
        rows = html.count('<tr>')
        ended = (('انتهت النتائج' in html) or ('No more results' in html)
                 or ('end of results' in html) or ('خلصت النتائج' in html))
        paged = re.search(r'صفحة \d+ من (\d+)|page \d+ of (\d+)', html)
        total_pages = int(paged.group(1) or paged.group(2)) if paged else 1

        if rows == 0 and '<tbody>' in html:
            report['empty'].append(rel)
        if ended and total_pages > 1:
            report['contradictory'].append((rel, total_pages))

        if '/en/' in rel:
            stripped = SCRIPT.sub('', html)
            stripped = re.sub(r'(<a href="[^"]*/c/[^"]*"[^>]*>)([^<]+)(</a>)', r'\1\3', stripped)
            stripped = stripped.replace('العربية', '')  # اسم اللغة في مبدّل اللغة — مقصود
            if AR.search(text_of(stripped)) and rel.replace(os.sep, '/') not in EXEMPT_ARABIC:
                bad = sorted({t.strip() for t in re.findall(r'>([^<>]+)<', stripped)
                              if t.strip() and AR.search(t.strip())})
                report['arabic_in_en'].append((rel, bad[:5]))

        base = os.path.dirname(path)
        for href in set(HREF.findall(html)):
            if href.startswith(('http', '//', 'mailto', 'tel', 'data')):
                continue
            if not os.path.exists(os.path.normpath(os.path.join(base, href))):
                report['broken'].append((rel, href))

        m = TITLE.search(html)
        if m:
            titles[m.group(1).strip()].append(rel)

    for title, where in titles.items():
        if len(where) > 1:
            report['dup_titles'].append((title, len(where), where[:3]))
    return report


def main():
    r = scan()
    print('صفحات المدينة الممسوحة: %d' % r['pages'])
    print()
    print('١) صفحات فاضية: %d' % len(r['empty']))
    for x in r['empty'][:15]:
        print('   ', x)
    print()
    print('٢) صفحات متناقضة (فاضية + ترقيم بيقول فيه صفحات): %d' % len(r['contradictory']))
    for rel, n in r['contradictory'][:15]:
        print('    %s  (بتقول %d صفحات)' % (rel, n))
    print()
    print('٣) عربي في النسخة الإنجليزية: %d' % len(r['arabic_in_en']))
    for rel, sample in r['arabic_in_en'][:15]:
        print('    %s  ←  %s' % (rel, ' · '.join(sample)))
    print()
    print('٤) لينكات مكسورة: %d' % len(r['broken']))
    for rel, href in r['broken'][:15]:
        print('    %s → %s' % (rel, href))
    print()
    print('٥) عناوين مكررة: %d' % len(r['dup_titles']))
    for title, n, where in r['dup_titles'][:10]:
        print('    %d×  %s' % (n, title[:70]))
        for w in where:
            print('        ', w)

    bad = (len(r['empty']) + len(r['contradictory']) + len(r['arabic_in_en'])
           + len(r['broken']) + len(r['dup_titles']))
    print()
    print('الإجمالي: %d مشكلة' % bad)
    if '--fail' in sys.argv and bad:
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
