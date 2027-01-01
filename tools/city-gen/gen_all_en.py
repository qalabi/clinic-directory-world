#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يولّد صفحات المدن الإنجليزية الـ٣٦٧ من العربية.

القاعدة: الصفحة ما تتكتبش لو الفحص لقى فيها أي عربي. الفلتر اللي بيفشل هو اللي
بيمنع ٣٦٧ صفحة ناقصة.

    python3 tools/city-gen/gen_all_en.py            # معاينة: يقول كام هيكتب وكام هيفشل
    python3 tools/city-gen/gen_all_en.py --apply    # يكتب
"""
import glob
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
SKIP = ('index', 'all-', 'city-')
# صفحات خاصة مكتوبة بإيد، مش من مولّد المدن
SPECIAL = {'berlin-arabic', 'berlin-saturday'}


def cities():
    out = []
    for p in sorted(glob.glob(os.path.join(ROOT, 'dental', 'city', '*', '*.html'))):
        b = os.path.basename(p)[:-5]
        if b.startswith(SKIP) or b in SPECIAL:
            continue
        cc = os.path.basename(os.path.dirname(p))
        out.append((cc, b))
    return out


def main():
    apply = '--apply' in sys.argv
    ok = bad = 0
    failures = []
    for cc, slug in cities():
        r = subprocess.run(['python3', os.path.join(ROOT, 'tools-en', 'build_city_en.py'), '--one', f'{cc}/{slug}'],
                           capture_output=True, text=True)
        m = re.search(r'leftover arabic nodes: (\d+) distinct: \d+ \| arabic chars in text: (\d+)', r.stdout)
        if not m:
            bad += 1
            failures.append((cc, slug, 'مفيش ناتج'))
            continue
        if int(m.group(1)) or int(m.group(2)):
            bad += 1
            failures.append((cc, slug, r.stdout.splitlines()[2][:60] if len(r.stdout.splitlines()) > 2 else ''))
            continue
        src = '/tmp/city-en-' + f'{cc}-{slug}'.replace('/', '-')
        if not os.path.exists(src):
            bad += 1
            failures.append((cc, slug, 'الملف مش موجود'))
            continue
        dst = os.path.join(ROOT, 'dental', 'en', 'city', cc, slug + '.html')
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        if apply:
            open(dst, 'w', encoding='utf-8').write(open(src, encoding='utf-8').read())
        ok += 1
    print('مدن: %d · جاهزة: %d · فشلت: %d%s' % (ok + bad, ok, bad, '' if apply else '  (معاينة)'))
    for f in failures[:15]:
        print('   ', f)
    return 0


if __name__ == '__main__':
    sys.exit(main())
