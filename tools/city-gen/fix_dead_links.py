#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يفكّ اللينكات اللي بتوّدي على 404 في صفحات المدن.

السبب اللي الملف ده موجود عشانه: جداول المدن بتربط عيادة بصفحة تفاصيل، وصفحات
تفاصيل ٨٠٦ عيادة مش موجودة (الجدول اتبنى على بيانات أحدث من الصفحات). ولينك
بيوّدي على ٤٠٤ أسوأ من مفيش لينك — فبنحوّل اللينك لنص عادي، والاسم والتليفون
والمواعيد بيفضلوا زي ما هم في الصف.

الاستخدام:
    python3 tools/city-gen/fix_dead_links.py            # معاينة بس
    python3 tools/city-gen/fix_dead_links.py --apply    # يكتب
"""
import glob
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
A = re.compile(r'<a\b([^>]*?)\bhref="([^"#?:]+\.html)(?:\?[^"]*)?"([^>]*)>(.*?)</a>', re.S)


def fix_file(path):
    html = open(path, encoding='utf-8').read()
    base = os.path.dirname(path)
    changed = [0]

    def rep(m):
        href = m.group(2)
        if href.startswith(('http', '//', 'mailto', 'tel', 'data')):
            return m.group(0)
        if os.path.exists(os.path.normpath(os.path.join(base, href))):
            return m.group(0)
        attrs = m.group(1) + m.group(3)
        cls = re.search(r'class="([^"]*)"', attrs)
        keep = (' class="%s"' % cls.group(1)) if cls else ''
        changed[0] += 1
        return '<span%s>%s</span>' % (keep, m.group(4))

    new = A.sub(rep, html)
    if changed[0] and new != html:
        return new, changed[0]
    return html, 0


def main():
    apply = '--apply' in sys.argv
    files = sorted(glob.glob(os.path.join(ROOT, 'dental', 'city', '**', '*.html'), recursive=True))
    files += sorted(glob.glob(os.path.join(ROOT, 'dental', 'en', 'city', '**', '*.html'), recursive=True))
    total = 0
    touched = 0
    for path in files:
        new, n = fix_file(path)
        if n:
            total += n
            touched += 1
            if apply:
                open(path, 'w', encoding='utf-8').write(new)
    print('لينكات ميتة: %d في %d صفحة%s' % (total, touched, '' if apply else '  (معاينة — استخدم --apply)'))
    return 0


if __name__ == '__main__':
    sys.exit(main())
